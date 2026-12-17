/* Newsletter pages header (owner request, Oct 21 2026): every newsletter page gets a way back.
   Fills <header class="site-header" data-nav> on /newsletter and on each /newsletter/issue-N page:
     - logo + "Mega Region 2 USA"  -> the website homepage (/)
     - on an issue page: "All issues" -> /newsletter, and "Home" -> /
     - on /newsletter itself: "Back to the website" -> /
   The issue pages are archived emails, so the header is a small, self-contained bar (no site CSS needed). */
(function(){try{
  var h=document.querySelector('header[data-nav]');if(!h||h.getAttribute('data-nav-done'))return;
  h.setAttribute('data-nav-done','1');
  var path=location.pathname.replace(/\/+$/,'').replace(/\.html$/,'');
  var onHub=/\/newsletter(\/index)?$/.test(path);
  var arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5"/><path d="m11 18-6-6 6-6"/></svg>';
  var css=document.createElement('style');
  css.textContent='.nl-bar{position:sticky;top:0;z-index:60;background:#142240;border-bottom:1px solid rgba(201,149,44,.35);font-family:"Inter Tight",Inter,-apple-system,Helvetica,Arial,sans-serif}'+
    '.nl-bar-in{max-width:1180px;margin:0 auto;height:64px;padding:0 20px;display:flex;align-items:center;justify-content:space-between;gap:16px}'+
    '.nl-brand{display:flex;align-items:center;gap:10px;color:#f0e6d0;text-decoration:none;min-width:0}'+
    '.nl-brand img{width:38px;height:38px;flex:none;object-fit:contain}.nl-brand b{font-family:Georgia,Fraunces,serif;font-weight:400;font-size:17px;white-space:nowrap}'+
    '.nl-brand small{display:block;font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:#c9952c;margin-top:1px}'+
    '.nl-links{display:flex;align-items:center;gap:8px;flex:none}'+
    '.nl-links a{display:inline-flex;align-items:center;gap:7px;min-height:40px;padding:0 14px;color:#f0e6d0;text-decoration:none;font-size:13px;font-weight:600;letter-spacing:.04em;border:1px solid transparent;border-radius:2px}'+
    '.nl-links a.pri{border-color:rgba(201,149,44,.6);color:#c9952c}.nl-links a:hover{background:rgba(255,255,255,.06)}'+
    '.nl-links a:focus-visible,.nl-brand:focus-visible{outline:3px solid #f0c760;outline-offset:2px}'+
    '.nl-links svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'+
    '.nl-sm{display:none}@media(max-width:470px){.nl-lg{display:none}.nl-sm{display:inline}}@media(max-width:380px){.nl-brand b{display:none}}@media(max-width:560px){.nl-brand b{font-size:15px}.nl-brand small{display:none}.nl-links a{padding:0 10px;font-size:12px}.nl-links a.home{display:none}}';
  document.head.appendChild(css);
  h.className+=' nl-bar';
  h.innerHTML='<div class="nl-bar-in"><a class="nl-brand" href="/" aria-label="MFM Mega Region 2 USA home"><img src="/img/logo.png" alt="" width="38" height="38"><span><b>Mega Region 2 USA</b><small>The Newsletter</small></span></a>'+
    '<nav class="nl-links" aria-label="Newsletter">'+
    (onHub?'<a class="pri" href="/">'+arrow+'<span class="nl-lg">Back to the website</span><span class="nl-sm">Website</span></a>'
          :'<a class="pri" href="/newsletter">'+arrow+'All issues</a><a class="home" href="/">Home</a>')+
    '</nav></div>';
}catch(e){}})();

/* Newsletter pages footer (owner request, Oct 22 2026): the website's own footer (Explore / Ministries / Connect,
   copyright line), with the ministry logo + name replaced by the newsletter sign-up: First name, Email, Subscribe.
   The separate "Never miss an issue" block above it is hidden, since the footer now carries the sign-up.
   On /subscribe (the page is itself the sign-up form) the footer keeps the logo + name instead. */
(function(){try{
  var f=document.querySelector('footer[data-footer]');if(!f||f.getAttribute('data-footer-done'))return;
  f.setAttribute('data-footer-done','1');
  var onSub=/\/subscribe(\.html)?\/?$/.test(location.pathname);
  var css=document.createElement('style');
  css.textContent='footer.nl-foot{background:#0b1328;color:#fff;font-family:"Inter Tight",Inter,-apple-system,Helvetica,Arial,sans-serif;padding:0 0 max(18px,env(safe-area-inset-bottom));margin:0;border-top:0;text-align:left}'+
    '.nl-foot *{box-sizing:border-box}'+
    '.nl-foot .fg{display:grid;grid-template-columns:1.7fr repeat(3,.7fr);gap:55px;max-width:1288px;margin:0 auto;padding:72px 24px}'+
    '.nl-foot .fg>div.col{display:flex;flex-direction:column;gap:9px;font-size:12px;color:#9ba9bd}'+
    '.nl-foot .fg>div.col b{color:#c9952c;text-transform:uppercase;letter-spacing:.14em;font-size:10px;margin-bottom:8px}'+
    '.nl-foot a{color:inherit;text-decoration:none;transition:color .15s}.nl-foot .fg a:hover{color:#fff}'+
    '.nl-foot .id{display:grid;grid-template-columns:64px 1fr;gap:14px;align-content:start}.nl-foot .id img{width:64px;height:64px;object-fit:contain}'+
    '.nl-foot .id strong{font-family:Fraunces,Georgia,serif;font-size:20px;color:#fff;font-weight:500;display:block}'+
    '.nl-foot .id p{font-size:10px;color:#8493aa;text-transform:uppercase;letter-spacing:.12em;margin:4px 0 0}'+
    '.nl-foot .su h3{font-family:Fraunces,Georgia,serif;font-weight:400;font-size:24px;line-height:1.2;color:#fff;margin:0 0 6px}'+
    '.nl-foot .su>p{font-size:13px;line-height:1.55;color:#9ba9bd;margin:0 0 18px;max-width:440px}'+
    '.nl-foot .su form{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:480px}'+
    '.nl-foot .su label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}'+
    '.nl-foot .su input{width:100%;min-height:46px;padding:0 14px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-size:14px;border-radius:2px}'+
    '.nl-foot .su input::placeholder{color:#8493aa}.nl-foot .su input:focus{outline:2px solid #c9952c;outline-offset:1px;border-color:#c9952c}'+
    '.nl-foot .su button{grid-column:1/-1;min-height:46px;border:0;background:#c9952c;color:#0b1322;font:inherit;font-weight:800;font-size:12px;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;border-radius:2px}'+
    '.nl-foot .su button:hover{background:#c9952c}.nl-foot .su button:disabled{opacity:.7;cursor:default}.nl-foot .su button:focus-visible{outline:3px solid #f0c760;outline-offset:2px}'+
    '.nl-foot .su .msg{grid-column:1/-1;font-size:12.5px;line-height:1.45;margin:2px 0 0;min-height:1em}.nl-foot .su .msg.ok{color:#9be2b0}.nl-foot .su .msg.err{color:#ffb4a6}'+
    '.nl-foot .su small{display:block;font-size:11px;color:#718099;margin-top:10px}'+
    '.nl-foot .foot-social{display:flex;flex-direction:column;align-items:center;gap:12px;padding:26px 24px 24px;max-width:1288px;margin:0 auto;border-top:1px solid #ffffff17;text-align:center}.nl-foot .foot-social p{margin:0;font:700 11px/1 "Inter Tight",Inter,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#c9952c}'+
    '.nl-foot .fs-row{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}.nl-foot .fs-row a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:rgba(255,255,255,.08);border:1px solid rgba(201,149,44,.55);color:#f4efe2}.nl-foot .fs-row a svg{width:20px;height:20px;fill:currentColor;display:block}.nl-foot .fs-row a:hover{background:#c9952c;border-color:#c9952c;color:#142240}.nl-foot .foot-social+.fb{border-top:0}'+
    '.nl-foot .fb{border-top:1px solid #ffffff17;padding:18px 24px;display:flex;justify-content:space-between;gap:12px;color:#718099;font-size:10px;max-width:1288px;margin:0 auto}'+
    '@media(max-width:900px){.nl-foot .fg{grid-template-columns:1fr 1fr;gap:30px;padding:52px 22px}.nl-foot .fg>.first{grid-column:1/-1}}'+
    '@media(max-width:560px){.nl-foot .fg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:30px 20px}.nl-foot .fg>div.col:last-child{grid-column:1/-1}.nl-foot .fg>div.col a{min-height:32px;display:flex;align-items:center}'+
      '.nl-foot .su form{grid-template-columns:1fr}.nl-foot .fb{flex-direction:column;text-align:center}}'+
    '@media(max-width:560px){body:has(.mag-share-float) footer.nl-foot{padding-bottom:96px}}'+
    (onSub?'':'.mag-sub,.hub-sub{display:none!important}');
  document.head.appendChild(css);
  var first=onSub
    ?'<div class="first"><blockquote style="margin:0;font:400 17px/1.6 Fraunces,Georgia,serif;color:#b3bed0;max-width:420px">&ldquo;But upon mount Zion shall be deliverance, and there shall be holiness.&rdquo;<span style="display:block;color:#c9952c;font:600 10px/1 \'Inter Tight\',Arial,sans-serif;text-transform:uppercase;letter-spacing:.12em;margin-top:10px">Obadiah 1:17</span></blockquote></div>'
    :'<div class="first su"><h3>Never miss an issue.</h3><p>Join the newsletter &mdash; sermons, prayer points and what&rsquo;s next from our region, about twice a month.</p>'+
      '<form novalidate><label for="nlf-name">First name</label><input id="nlf-name" type="text" name="firstName" autocomplete="given-name" placeholder="First name">'+
      '<label for="nlf-email">Email address</label><input id="nlf-email" type="email" name="email" autocomplete="email" required placeholder="Email address">'+
      '<button type="submit">Subscribe</button><p class="msg" role="status" aria-live="polite"></p></form>'+
      '<small>No spam. One-click unsubscribe in every issue.</small></div>';
  f.className+=' nl-foot';
  f.innerHTML='<div class="fg">'+first+
    '<div class="col"><b>Explore</b><a href="/about">About</a><a href="/branches">Find a Church</a><a href="/ministries">Ministries</a><a href="/events">Events</a></div>'+
    '<div class="col"><b>Ministries</b><a href="/women">Women Foundation</a><a href="/gen218">Gen218 Singles</a><a href="https://www.mfmmegaregion2yc.org/" target="_blank" rel="noopener">Youth Church</a><a href="/live">Watch</a></div>'+
    '<div class="col"><b>Connect</b><a href="/#new-here">New Here?</a><a href="/reach-out/prayer">Prayer Request</a><a href="/reach-out/contact">Reach Out to Us</a><a href="/links">Contact &amp; Social</a><a href="/privacy">Privacy</a></div>'+
    '</div><div class="foot-social"><p>Follow Mega Region 2</p><nav class="fs-row" aria-label="Mega Region 2 on social media"><a href="https://www.facebook.com/profile.php?id=61556716678081" target="_blank" rel="noopener noreferrer" aria-label="MFM Mega Region 2 USA on Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12a12 12 0 1 0-13.88 11.85v-8.38H7.08V12h3.04V9.36c0-3 1.79-4.66 4.53-4.66 1.31 0 2.68.24 2.68.24v2.95h-1.51c-1.49 0-1.95.92-1.95 1.87V12h3.32l-.53 3.47h-2.79v8.38A12 12 0 0 0 24 12z"/></svg></a><a href="https://instagram.com/mfmmegaregion2usa" target="_blank" rel="noopener noreferrer" aria-label="MFM Mega Region 2 USA on Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.15-3.23 1.66-4.77 4.92-4.92C8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.62-6.78-6.98-6.98C15.67.01 15.26 0 12 0zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32zm0 10.16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.41-11.85a1.44 1.44 0 1 0 0 2.89 1.44 1.44 0 0 0 0-2.89z"/></svg></a><a href="https://youtube.com/@mfmmegaregion2usa" target="_blank" rel="noopener noreferrer" aria-label="MFM Mega Region 2 USA on YouTube"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z"/></svg></a><a href="https://www.tiktok.com/@mfmmegaregion2usa" target="_blank" rel="noopener noreferrer" aria-label="MFM Mega Region 2 USA on TikTok"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.53.02C13.84 0 15.14.01 16.44 0c.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg></a><a href="https://whatsapp.com/channel/0029VaO63PADJ6H057Ikrl3G" target="_blank" rel="noopener noreferrer" aria-label="MFM Mega Region 2 USA WhatsApp channel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35M12.05 21.79h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.43 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.49-8.41"/></svg></a></nav></div><div class="fb"><span>&copy; 2026 MFM Mega Region 2 USA</span><span>Prayer &middot; Deliverance &middot; The Word</span></div>';
  var form=f.querySelector('form');if(!form)return;
  var msg=form.querySelector('.msg'),btn=form.querySelector('button');
  form.addEventListener('submit',function(e){
    e.preventDefault();msg.className='msg';msg.textContent='';
    var email=form.email.value.trim(),fn=form.firstName.value.trim();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){msg.textContent='Please enter a valid email address.';msg.className='msg err';form.email.focus();return;}
    btn.disabled=true;btn.textContent='Subscribing…';
    fetch('/.netlify/functions/subscribe',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:email,firstName:fn,source:'newsletter-footer'})})
      .then(function(r){return r.json().catch(function(){return {};}).then(function(d){return {s:r.status,b:d};});})
      .then(function(res){
        if(res.s>=200&&res.s<300){msg.textContent='Welcome! Check your inbox for a note from newsletter@mfmmegaregion2usa.org.';msg.className='msg ok';form.reset();}
        else{msg.textContent=(res.b&&res.b.error)?res.b.error:'Something went wrong. Please try again.';msg.className='msg err';}
      })
      .catch(function(){msg.textContent='Network error. Please check your connection and try again.';msg.className='msg err';})
      .then(function(){btn.disabled=false;btn.textContent='Subscribe';});
  });
}catch(e){}})();
