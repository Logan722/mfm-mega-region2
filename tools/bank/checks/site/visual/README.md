# Intensive visual scan (Dawn, Dec 2 2026)

Dawn asked that the quality scans catch what a person sees: social icons that are badly drawn or invisible,
colours that can't be read, designs that look broken, and photos or data that exist but don't show on the page
they belong to. Run all of these before every push; then LOOK at the sheets, page by page.

1. `visual_scan.js` (server on :8095, `pages.txt` = pages to check, phone 390 + computer 1440):
   - every icon in a link or button: its colour against what is behind it (flags < 3:1, e.g. navy icon on navy);
   - icon rows (social links etc.): sizes, alignment and backgrounds that don't match;
   - broken images and any 404 on the page; sideways overflow; leftover text ("coming soon", "undefined", "NaN");
   - axe: colour contrast, image alt text, link and button names.
   Writes `out/report.json` + a full-page picture per page. `AXE=/path/to/axe.min.js` if axe-core isn't resolvable.
2. `stitch.js` takes the page one screen at a time (so fade-in sections and lazy pictures are really showing),
   `sheet.py st sheets` lays each page out (computer left, phone right) for a page-by-page look.
3. Content links to check by hand each time: every gallery album shows on its ministry / branch page
   (gen218 page strip: tools/sync_media.py; branch pages: tools/branch_albums.py); leader social links use one
   icon set (tools/social_icons.py).
