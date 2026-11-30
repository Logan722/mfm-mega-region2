"""Tell Bing (and the other IndexNow search engines: Yandex, Seznam, Naver, Yep) about new and changed pages
right after a publish, instead of waiting for them to crawl (Dawn, Nov 30 2026). Google does not use IndexNow;
Google reads sitemap.xml through Search Console.

Sends the sitemap pages whose <lastmod> is within the last DAYS days (default 2). --all sends every page.
The key file /<KEY>.txt sits at the site root; it proves the site sent the list. No account is needed.
Run by .github/workflows/indexnow.yml a few minutes after each publish to main."""
import datetime, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
HOST = 'mfmmegaregion2usa.org'
KEY = 'bc62095249d1df05d8f2c54007473c53'
DAYS = 2


def urls(all_pages=False):
    sm = (ROOT / 'sitemap.xml').read_text(encoding='utf-8')
    rows = re.findall(r'<loc>([^<]+)</loc>\s*<lastmod>([^<]+)</lastmod>', sm)
    if all_pages:
        return [u for u, _ in rows]
    since = (datetime.date.today() - datetime.timedelta(days=DAYS)).isoformat()
    return [u for u, d in rows if d[:10] >= since]


def main():
    assert (ROOT / (KEY + '.txt')).read_text().strip() == KEY, 'key file missing'
    us = urls('--all' in sys.argv)
    if not us:
        print('IndexNow: no changed pages')
        return
    body = json.dumps({'host': HOST, 'key': KEY, 'keyLocation': 'https://%s/%s.txt' % (HOST, KEY), 'urlList': us[:10000]}).encode()
    if '--dry' in sys.argv:
        print('IndexNow (dry run): %d pages' % len(us)); print('\n'.join(us[:20])); return
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body, method='POST',
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print('IndexNow: sent %d pages, HTTP %s' % (len(us), r.status))
    except urllib.error.HTTPError as e:   # 202 = accepted; 403 = key not found yet (deploy not live); 422 = bad URLs
        print('IndexNow: HTTP %s %s' % (e.code, e.read()[:200]))
        if e.code not in (202, 403):
            sys.exit(1)


if __name__ == '__main__':
    main()
