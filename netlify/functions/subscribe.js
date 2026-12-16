// netlify/functions/subscribe.js
//
// Public subscribe endpoint used by every form on the site (footer, popup,
// full card). POSTs the visitor's data to Brevo's contacts API, then fires
// a transactional welcome email if the contact is new.
//
// Called from the browser via fetch("/.netlify/functions/subscribe", {POST})
//
// Env vars required:
//   BREVO_API_KEY   — full-access Brevo key (already set in Netlify)
//
// Config:
//   LIST_ID         — 3 (MFM Newsletter — Main)
//   SENDER          — MFM Mega Region 2 <newsletter@mfmmegaregion2usa.org>

const BREVO_BASE = 'https://api.brevo.com/v3';
const LIST_ID = 3;

const SENDER = {
  name: 'MFM Mega Region 2',
  email: 'newsletter@mfmmegaregion2usa.org',
};

const ALLOWED_ORIGINS = [
  'https://mfmmegaregion2usa.org',
  'https://www.mfmmegaregion2usa.org',
  'https://mfmmegaregion2usa.netlify.app',
  // pastorolumideoni.com does NOT call this directly: it uses subscribe-partner.mjs, which adds the bot checks
  // (site check, honeypot, time trap, 5 sign-ups an hour) and then hands over to this code (Dawn, Dec 6 2026).
];

const CORS = (origin) => ({
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'access-control-allow-origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'Content-Type',
  'vary': 'Origin',
});

function respond(statusCode, obj, origin) {
  return {
    statusCode,
    headers: CORS(origin),
    body: JSON.stringify(obj),
  };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

exports.handler = async (event) => {
  const origin = event.headers.origin || event.headers.Origin || '';

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers: CORS(origin), body: '' };
  }
  if (event.httpMethod !== 'POST') {
    return respond(405, { error: 'method_not_allowed' }, origin);
  }
  if (!process.env.BREVO_API_KEY) {
    return respond(500, { error: 'server_misconfigured' }, origin);
  }

  // Parse body
  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch {
    return respond(400, { ok: false, error: 'invalid_json' }, origin);
  }

  // Honeypot — bots fill hidden fields, humans don't
  if (payload.hp_website && String(payload.hp_website).trim() !== '') {
    // Pretend success so bots don't retry
    return respond(200, { ok: true, silent: true }, origin);
  }

  const email = String(payload.EMAIL || payload.email || '').trim().toLowerCase();
  const firstNameRaw = String(payload.FIRSTNAME || payload.firstName || '').trim();
  // Auto-split: keep only the first word so FIRSTNAME is always a first name,
  // even when the popup form asks for "Name" and the user types their full name.
  const firstName = firstNameRaw.split(/\s+/)[0] || '';
  const country = String(payload.COUNTRY || payload.country || '').trim();
  const source = String(payload.source || 'website').trim().slice(0, 40);

  if (!email || !EMAIL_RE.test(email)) {
    return respond(400, { ok: false, error: 'invalid_email' }, origin);
  }

  // 1. Add contact to Brevo. updateEnabled:false means duplicates are rejected
  //    by the API — which is exactly the behavior Dawn wants: DB record stays
  //    intact, second submit doesn't overwrite anything.
  const contactBody = {
    email,
    listIds: [LIST_ID],
    updateEnabled: false,
    attributes: {},
  };
  if (firstName) contactBody.attributes.FIRSTNAME = firstName;
  if (country) contactBody.attributes.COUNTRY = country;
  if (source) contactBody.attributes.SIGNUP_SOURCE = source;

  let brevoRes, brevoData;
  try {
    brevoRes = await fetch(`${BREVO_BASE}/contacts`, {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
      },
      body: JSON.stringify(contactBody),
    });
    const text = await brevoRes.text();
    try { brevoData = JSON.parse(text); } catch { brevoData = { raw: text }; }
  } catch (e) {
    return respond(502, { ok: false, error: 'upstream_unreachable' }, origin);
  }

  // 201 = created new contact. Send welcome.
  // 400 with duplicate_parameter usually = already exists → treat as success, no welcome.
  const alreadyExists =
    brevoRes.status === 400 &&
    (brevoData?.code === 'duplicate_parameter' ||
      /already (exists|associated)/i.test(brevoData?.message || ''));

  if (brevoRes.status !== 201 && !alreadyExists) {
    return respond(502, {
      ok: false,
      error: 'brevo_error',
      brevoStatus: brevoRes.status,
      brevoMessage: brevoData?.message || 'Unknown Brevo error',
    }, origin);
  }

  // 2. Send welcome email (transactional — separate quota from marketing).
  //    Skip if contact already existed — they already got it.
  if (!alreadyExists) {
    try {
      await fetch(`${BREVO_BASE}/smtp/email`, {
        method: 'POST',
        headers: {
          accept: 'application/json',
          'content-type': 'application/json',
          'api-key': process.env.BREVO_API_KEY,
        },
        body: JSON.stringify(buildWelcomeEmail(email, firstName)),
      });
      // Ignore failures here — the subscribe itself succeeded, welcome is
      // best-effort. Brevo dashboard shows the delivery log.
    } catch (_) { /* noop */ }
  }

  return respond(200, {
    ok: true,
    status: alreadyExists ? 'already_subscribed' : 'subscribed',
    email,
  }, origin);
};

function buildWelcomeEmail(to, firstName) {
  const name = firstName || 'friend';
  // One combined welcome email (Dawn, Dec 8 2026): the thank-you plus the
  // "Pray with us this week" content. There is no follow-up series.
  const shareText = encodeURIComponent(
    'https://www.mfmmegaregion2usa.org/subscribe?utm_source=newsletter&utm_medium=email&utm_campaign=welcome-share\n\n' +
    '\u{1F525} MFM Mega Region 2 USA\n' +
    'Free weekly prayer guide + live prayer nights every Tuesday and Thursday.\n\n' +
    '\u{1F449} Tap the link above to join.'
  );
  const html = `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Welcome. Pray with us this week.</title></head>
<body style="margin:0;padding:0;background:#f8f6f1;font-family:-apple-system,'Inter Tight',Helvetica,Arial,sans-serif;color:#3a3f4a;">
<div style="display:none;max-height:0;overflow:hidden;">A free prayer guide every week, and two live prayer nights.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f6f1;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;">

<tr><td align="center" style="background:#142240;padding:34px 28px 32px;text-align:center;">
  <img src="https://res.cloudinary.com/crkbyb3a/image/upload/c_fill,w_168,h_168/r_max/f_png/mfm-email/brand/mfm-logo-circle" width="84" height="84" alt="Mountain of Fire and Miracles Ministries" style="display:block;margin:0 auto 18px;width:84px;height:84px;border:0;">
  <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:.28em;text-transform:uppercase;color:#c9952c;font-weight:600;margin-bottom:12px;">Welcome to the family</div>
  <h1 style="margin:0;font-family:Georgia,serif;font-weight:500;font-size:32px;line-height:1.18;color:#f0e6d0;">Pray with us<br>this week.</h1>
</td></tr>

<tr><td style="padding:34px 28px 0;background:#ffffff;text-align:left;">
  <p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#3a3f4a;">Hello ${escapeHtml(name)},</p>
  <p style="margin:0 0 14px;font-size:16px;line-height:1.6;color:#3a3f4a;">Thank you for joining MFM Mega Region 2 USA. We&rsquo;re glad you&rsquo;re here.<br>Prayer is where this family meets first. Here are two simple ways to start.</p>
</td></tr>

<tr><td style="padding:22px 28px 0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf6ea;border-top:3px solid #c9952c;">
    <tr><td align="center" style="padding:18px 14px;text-align:center;">
      <p style="margin:0;font-family:Georgia,serif;font-size:18px;line-height:1.45;color:#1a1f2e;"><strong>Fire for the Week</strong><br>A free weekly prayer guide.</p>
    </td></tr>
  </table>
</td></tr>
<tr><td align="center" style="padding:24px 28px 0;background:#ffffff;text-align:center;">
  <a href="https://www.mfmmegaregion2usa.org/fire-for-the-week?utm_source=newsletter&utm_medium=email&utm_campaign=welcome" style="display:inline-block;background:#c4461a;color:#ffffff;font-size:14px;font-weight:700;letter-spacing:.08em;text-decoration:none;padding:14px 28px;border-radius:2px;">GET THE PRAYER GUIDE &rarr;</a>
</td></tr>

<tr><td style="padding:30px 28px 0;background:#ffffff;text-align:left;">
  <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:.26em;text-transform:uppercase;color:#8a6a1f;font-weight:600;margin-bottom:12px;">Pray with us live &middot; online</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td style="padding:12px 0 12px 14px;border-left:3px solid #c9952c;">
      <div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b7079;margin-bottom:3px;">Every Tue &middot; 7:00 PM CT</div>
      <div style="font-family:Georgia,serif;font-size:18px;line-height:1.35;color:#1a1f2e;">Healing &amp; Deliverance Hour</div>
    </td></tr>
    <tr><td style="height:8px;line-height:8px;font-size:0;">&nbsp;</td></tr>
    <tr><td style="padding:12px 0 12px 14px;border-left:3px solid #e8e4da;">
      <div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#6b7079;margin-bottom:3px;">Every Thu &middot; 6:00 PM CT</div>
      <div style="font-family:Georgia,serif;font-size:18px;line-height:1.35;color:#1a1f2e;">Open Heaven Encounter</div>
    </td></tr>
  </table>
</td></tr>
<tr><td align="center" style="padding:14px 28px 0;background:#ffffff;text-align:center;"><p style="margin:0;font-size:15px;line-height:1.5;color:#3a3f4a;">Both stream live on <a href="https://youtube.com/@mfmmegaregion2usa" style="color:#8a6a1f;text-decoration:underline;">our YouTube channel</a>.</p></td></tr>

<tr><td style="padding:30px 28px 0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fbf6ea;border-top:3px solid #c9952c;">
    <tr><td align="center" style="padding:20px 16px;text-align:center;">
      <p style="margin:0 0 14px;font-family:Georgia,serif;font-size:18px;line-height:1.45;color:#1a1f2e;"><strong>Catch up on our latest issue</strong><br>Read what the region has been praying about.</p>
      <a href="https://www.mfmmegaregion2usa.org/newsletter?utm_source=newsletter&utm_medium=email&utm_campaign=welcome" style="display:inline-block;background:#142240;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:.08em;text-decoration:none;padding:12px 24px;border-radius:2px;">READ THE LATEST ISSUE &rarr;</a>
    </td></tr>
  </table>
</td></tr>

<tr><td style="padding:26px 28px 0;background:#ffffff;">
  <p style="margin:0;font-size:13px;line-height:1.6;color:#6b7079;"><strong style="color:#142240;">One quick favor:</strong> add newsletter@mfmmegaregion2usa.org to your contacts so our letters land in your inbox, not Promotions or Spam.</p>
</td></tr>

<tr><td style="padding:26px 28px 0;background:#ffffff;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f6f1;border:1px solid #e8e4da;">
    <tr><td align="center" style="padding:22px 16px;text-align:center;">
      <div style="font-family:Georgia,serif;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#8a6a1f;font-weight:600;margin-bottom:8px;">Pass it on</div>
      <p style="margin:0 0 16px;font-family:Georgia,serif;font-size:18px;line-height:1.4;color:#1a1f2e;">Who should pray with you<br>this week?</p>
      <a href="https://wa.me/?text=${shareText}" style="display:inline-block;background:#25D366;color:#ffffff;font-size:13px;font-weight:700;letter-spacing:.06em;text-decoration:none;padding:12px 22px;border-radius:2px;"><img src="https://www.mfmmegaregion2usa.org/img/social/whatsapp-white-mark.png" width="16" height="16" alt="" style="vertical-align:-3px;margin-right:8px;border:0;">SHARE ON WHATSAPP</a>
    </td></tr>
  </table>
</td></tr>

<tr><td style="padding:34px 28px 34px;background:#ffffff;text-align:left;">
  <p style="margin:0 0 4px;font-size:16px;line-height:1.6;color:#3a3f4a;">Standing with you in prayer,</p>
  <p style="margin:0;font-family:Georgia,serif;font-style:italic;font-size:17px;color:#7d5f1a;">MFM Mega Region 2 USA</p>
</td></tr>

<tr><td align="center" style="background:#142240;padding:20px 28px;text-align:center;">
  <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:#c9a876;">MFM Mega Region 2 USA &middot; 10000 Kleckley Dr, Houston, TX 77075</p>
  <p style="margin:0;font-size:12px;line-height:1.6;color:#aab3c5;">You joined the MFM Mega Region 2 mailing list. <a href="mailto:newsletter@mfmmegaregion2usa.org?subject=Unsubscribe%20request" style="color:#e0c27a;text-decoration:underline;">Unsubscribe</a> &middot; <a href="https://www.mfmmegaregion2usa.org/privacy.html" style="color:#aab3c5;text-decoration:underline;">Privacy Policy</a></p>
</td></tr>

</table>
</td></tr></table>
</body></html>
`;

  const text = `Welcome to the MFM Mega Region 2 family. Pray with us this week.

Hello ${name},

Thank you for joining MFM Mega Region 2 USA. We're glad you're here.
Prayer is where this family meets first. Here are two simple ways to start.

FIRE FOR THE WEEK: a free weekly prayer guide.
https://www.mfmmegaregion2usa.org/fire-for-the-week

PRAY WITH US LIVE (online):
- Healing & Deliverance Hour: every Tuesday, 7:00 PM CT
- Open Heaven Encounter: every Thursday, 6:00 PM CT
Both stream live on YouTube: https://youtube.com/@mfmmegaregion2usa

CATCH UP ON OUR LATEST ISSUE:
https://www.mfmmegaregion2usa.org/newsletter

One quick favor: add newsletter@mfmmegaregion2usa.org to your contacts
so our letters land in your inbox, not Promotions or Spam.

Who should pray with you this week? Share this:
https://www.mfmmegaregion2usa.org/subscribe

Standing with you in prayer,
MFM Mega Region 2 USA

—
MFM Mega Region 2 USA · 10000 Kleckley Dr, Houston, TX 77075
You joined the MFM Mega Region 2 mailing list.
Unsubscribe: email newsletter@mfmmegaregion2usa.org with the subject "Unsubscribe"
Privacy: https://www.mfmmegaregion2usa.org/privacy.html
`;

  return {
    sender: SENDER,
    to: [{ email: to, name: name === 'friend' ? undefined : name }],
    subject: 'Welcome to the family. Pray with us this week',
    htmlContent: html,
    textContent: text,
    replyTo: { name: 'MFM Mega Region 2', email: 'info@mfmmegaregion2usa.org' },
    tags: ['welcome'],
  };
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}
