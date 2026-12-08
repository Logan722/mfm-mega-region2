# Play & Grow Studio — the weekly run (Dawn, Dec 4 2026)

Dawn's words (Dec 4 2026): a new game must come out every week, automatically; "the new game research as well … a scheduler
has to be working on that … my laptop is not on every time"; and "the new games should go live on their own".
"That's what the quality pass is for, especially for the game part of the website. Every single build … I'm not supposed to
be the one identifying all of these issues."

This file is the run book for the cloud scheduled task **Play & Grow Studio** (every Wednesday afternoon CT, no laptop needed).
Read `README.md` and `RULES.md` (sections 1–7) first; they win over anything here.

## What one run delivers

1. **A new game, three Mondays ahead.** `python3 tools/bank/checks/site/calendar_check.py` lists the Mondays. The Studio fills the
   first Monday that has no `DEBUT` entry, up to 3 weeks out. One game per run (two only if a Monday within 2 weeks is empty).
2. **Next week's Bible Stories** if the coming Monday or the one after has none (2 characters + 1 event, `README.md` "Weekly Bible Stories run").
3. **Every check green**, then **one push to `main`** carrying only that game and those stories, dated so they switch on by themselves.
4. **A short report to Dawn** with screenshots of the new game on a phone (390 px) and on a computer.

## Choosing the game (research)

- Look at what is popular right now in casual word, trivia and puzzle games on phones (app-store charts, the daily-puzzle games
  people share, Bible-game apps), and at our own numbers: the leaderboard function's play counts and what Dawn has said she likes.
- Keep a short list in `tools/bank/storylines/games.json` (`ideas`, `built`, `rejected` with Dawn's reason). Never repeat a built
  or rejected idea. Never: brain-taxing word guessing like Word of the Day, hymns, anything about Christmas or other celebrations
  MFM does not keep, anything that needs scrolling during play on a phone, gambling mechanics, anything that shames a wrong answer.
- Fun first and it teaches every time (RULES 3b). All ages with Easy / Normal / Challenge written at the same time (no Kids level since Dec 7; Easy works for children).
  Say how the ministry fits (RULES 4). Every clue, card or item carries its KJV verse, taken from the KJV files, never retyped.
- Good fits so far: quick rounds (1–3 minutes), one tap per answer, a reveal that teaches, a share line, Team mode on one phone.

## Building the game

- Data builder `tools/bank/gen/gen_<id>.py` (checks every verse against the 3 KJV texts and exits 1 on a problem) →
  `js/games/<id>.json`. Code in `js/games2.js` next to the other new games, using the shared helpers (`L.frame`, `intro`,
  `pickLevel`, `L.result`, team play) and the answer pop-up: after each answer call
  `if (X.sheet) X.sheet('<result + verse + Next selectors>', ok, 'pop')` (or `'bar'` for a review screen).
- Register it: `G` in `js/gotw.js` with `from: '<its Monday>'`, an icon and colours, `DEBUT` in **both** `js/gotw.js` and
  `netlify/functions/leaderboard.mjs` (force-add the function: `git add -f netlify/functions/leaderboard.mjs`), its How-to-play
  lines, its scoring cap in the leaderboard function, its page in `tools/game_pages.py` if the other games have one, and a share image.
- Site palette only (navy, white/cream, gold #c9952c, fire orange never as a button), centred layouts, Fraunces + Inter Tight.

## The checks (all must pass; a failing game is held, never shipped)

```bash
python3 tools/bank/checks/site/bank_qc.py
python3 tools/bank/checks/site/wording_lint.py
python3 tools/bank/checks/site/calendar_check.py
node tools/bank/server/server.mjs . 8095 &
node tools/bank/checks/site/games_qc.js
AT=<the new game's Monday>T18:00:00Z node tools/bank/checks/site/games2_qc.js      # add the new game to its list first
AT=<the new game's Monday>T18:00:00Z node tools/bank/checks/site/games2_team.js
AT=<the new game's Monday>T18:00:00Z node tools/bank/checks/site/answer_flow_qc.js # extend it with the new game's reveal
(cd tools/bank/checks && AT=<Monday>T18:00:00Z node site/axe_games2.js)
node tools/bank/checks/site/gotw_test.mjs && node tools/bank/checks/site/lb2_test.mjs && node tools/bank/checks/site/lb2_g.mjs
```

Also look at the screenshots yourself at 320, 390 and 1440 px: nothing cut off, nothing overlapping, no left-aligned blocks,
the result pop-up readable, no scrolling needed during play. Then play every level once from start to finish.
Before the new game's Monday it must not show anywhere (no tile, no "coming soon"); from 9:00 AM CT that Monday it is the Game of the Week.

## Publishing

- Work on a branch made from `origin/main`. The push to `main` carries only the new game, its data, its checks and the week's
  stories. Never carry other waiting changes from `art-preview`; those wait for Dawn's word.
- If `js/play2.js` on main has no `X.sheet` yet, the waiting batch has not gone live: guard every call with `if (X.sheet)` and
  run `answer_flow_qc.js` from an `art-preview` checkout instead.
- After the push, merge `origin/main` into `art-preview` (bot-owned files: take main's) so the preview stays in step, and push `art-preview`.
- Check the Netlify deploy finished (Netlify connector, site 7d8992c3-c38c-422e-95ef-99b9f62d7a04) and that the live game file
  loads (`https://mfmmegaregion2usa.org/js/games/<id>.json`).
- If the push to `main` is refused, keep everything committed on `art-preview`, and tell Dawn plainly that it is waiting for her word.

## Report (SendUserMessage + SendUserFile)

Short, for a phone: the new game's name and Monday, one line on what it is and why it was picked, how the ministry is in it,
the levels, the checks (passed counts), screenshots (phone + computer, question and pop-up), the stories added, anything held and
why, and the calendar for the next 4 Mondays. Log the run in the project doc `claude/play-grow-studio-log.md`.
