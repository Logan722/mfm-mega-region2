"""FAQ sections + FAQPage schema on /events and /branches (discoverability step 7, Dec 9 2026). Idempotent: replaces
the block between <!-- faq:start --> and <!-- faq:end --> before </main>. Same look as the Live page FAQ (.lv-faq)."""
import html, json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]
CSS = ('<style>.lv-faq .lv-faq-head{text-align:center;margin-bottom:22px}.lv-faq-list{max-width:760px;margin:0 auto}.lv-faq-q{border-bottom:1px solid #e6e1d6}'
       '.lv-faq-q summary{cursor:pointer;list-style:none;padding:16px 36px 16px 4px;position:relative;font-weight:600;color:#142240;font-size:1.02rem;min-height:24px}'
       '.lv-faq-q summary::-webkit-details-marker{display:none}.lv-faq-q summary::after{content:"+";position:absolute;right:8px;top:50%;transform:translateY(-50%);font-size:1.3rem;color:#8a6a1f}'
       '.lv-faq-q[open] summary::after{content:"\\2013"}.lv-faq-q:not([open]) p{display:none}.lv-faq-q p{margin:0 4px 18px;color:#4f5868;line-height:1.6}.lv-faq-q a{color:#142240;text-decoration:underline}</style>')
FAQ = {
 'events.html': ('Events: your questions', [
  ('Who can attend MFM Mega Region 2 events?', 'Everyone is welcome. Our conferences, crusades, retreats and services are open to members, visitors and first-timers alike.'),
  ('How do I register or get a ticket?', 'Open the event and tap its register or ticket button. Many events are free; for ticketed events the button takes you to the ticket page. When an event is full, it is marked Sold out.'),
  ('Where do the events take place?', 'At our branches and hosting venues across Texas, Florida, Georgia, North Carolina, Oklahoma and Tennessee. Each event page shows the venue, address, date and time.'),
  ('Can I add an event to my calendar?', 'Yes. Every event page has an Add to Calendar button.'),
  ('Can I join online?', 'The weekly prayer services are online for everyone: Healing &amp; Deliverance Hour on Tuesdays at 7:00 PM Central and Open Heaven Encounter on Thursdays at 6:00 PM Central, on <a href="/live">our Live page</a>, YouTube and Instagram.'),
 ]),
 'branches.html': ('Finding a church: your questions', [
  ('How many MFM churches are in Mega Region 2 USA?', 'Mega Region 2 has 34 branches in six states: Texas, Florida, Georgia, North Carolina, Oklahoma and Tennessee.'),
  ('How do I find the MFM church nearest to me?', 'Search by city, state or branch name at the top of this page, or filter by state. Each branch has its own page with the address, directions and contact details.'),
  ('What is a service like?', 'Expect heartfelt praise and worship, fervent prayer and the preaching of the Word, in the tradition of Mountain of Fire and Miracles Ministries.'),
  ('I am visiting for the first time. Is that okay?', 'Yes, you are welcome. Come as you are; someone will be glad to greet you and help you find a seat.'),
  ('Can I pray with you if there is no branch near me?', 'Yes. Join Healing &amp; Deliverance Hour on Tuesdays at 7:00 PM Central and Open Heaven Encounter on Thursdays at 6:00 PM Central on <a href="/live">our Live page</a>, or send a <a href="/reach-out/prayer">prayer request</a>.'),
 ]),
}
def block(title, qas):
    items = ''.join('<details class="lv-faq-q"><summary>%s</summary><p>%s</p></details>' % (q, a) for q, a in qas)
    ld = {'@context': 'https://schema.org', '@type': 'FAQPage', 'mainEntity': [
        {'@type': 'Question', 'name': html.unescape(q), 'acceptedAnswer': {'@type': 'Answer', 'text': html.unescape(re.sub('<[^>]+>', '', a))}} for q, a in qas]}
    return ('<!-- faq:start --><section class="section lv-faq" aria-labelledby="faqTitle"><div class="wrap"><div class="lv-faq-head"><span class="eyebrow">Questions</span>'
            '<h2 id="faqTitle">%s</h2></div><div class="lv-faq-list">%s</div></div></section>%s<script type="application/ld+json">%s</script><!-- faq:end -->') % (
        title, items, CSS, json.dumps(ld, ensure_ascii=False))
for f, (title, qas) in FAQ.items():
    p = ROOT / f; t = p.read_text(encoding='utf-8')
    t = re.sub(r'<!-- faq:start -->.*?<!-- faq:end -->', '', t, flags=re.S)
    i = t.rindex('</main>')
    p.write_text(t[:i] + block(title, qas) + t[i:], encoding='utf-8')
    print('faq ->', f)
