# Play & Grow bank — the rules

These are Dawn's standing rules for everything the bank feeds: questions, games, Bible Stories, the live room.
Every weekly run and every new chat must follow them. When a rule here and an older note disagree, this file wins;
when Dawn says something new in chat, add it here in the same session.

## 1. Accuracy (firm)

- Every Bible chapter, story, event, question and answer is **100% accurate to the Bible (KJV)**.
- Each story chapter passes **three checks** before it can go live:
  1. **Story check:** every scene, line, action and question is traced to its chapter and verse (no invented events, people or words).
  2. **Quote check:** every quotation is compared word for word against three independent public-domain KJV texts
     (`checks/story/verify2.py`; texts from `sources/fetch_kjv.py`, checked by SHA-256). A verse counts only when all three agree.
  3. **Play check:** the chapter is played start to finish on computer (1440×900) and phone (390×844) with
     `checks/story/play.js`. It must score correctly, show no JS errors, and have nothing hidden under captions or off camera.
- A chapter that passes all three checks may go live automatically, with no review by Dawn (approved Nov 27 2026).
- A chapter that fails a check is held and reported. It never goes live half-checked.
- Never pad a story to reach a chapter count. If the Bible gives 2 chapters' worth, make 2.
- Bible questions: a verse is used only when all three KJV texts agree. Authored Bible questions are checked word for word against the verses they cite.
- Family-friendly filter: KJV verses with unsuitable words stay out of every verse-based game.

## 2. Content

- **Topics:** the Bible, MFM, Dr. D.K. Olukoya, Pastor (Mrs.) Shade Olukoya, the G.O.'s books, and Pastor Olumide Oni's books, plus our own messages.
- **Never:** Women Foundation questions; Christian-celebration topics (MFM doesn't keep them); general church history; "finish the prayer point" questions.
  Quotes from the books and messages are fine.
- **Ministry questions** must be sensible and things people want to know (for example, when the leaders married).
  Never anything that could shame the ministry or be controversial. Use official sources only.
- **Current-ministry questions** (this month's PMCH theme, this year's 70 Days theme, service quotes) come from MFM's Instagram image posts.
  Keep them recent, roughly the last 3 months unless still relevant.
- **Difficulty:** easy, medium or hard on every question. Games lean easy by default; the Quiz offers Easy, Normal and Challenge.
- **Repeats:** questions should rarely repeat. A repeat is allowed but must be unlikely, so keep growing the bank.
- All questions are designed by us. A live-room host never writes or edits questions; the server picks from the bank.

## 3. Bible Stories (story game)

- Storybook flow: a wrong answer never stops the story. Show what was right, then carry on.
  The result shows for 7 seconds when right and 10 seconds when wrong; a tap skips ahead.
- Style B: bold outlined cartoon. The drawing must always look sound, with nothing weird and smooth movement.
- **Characters matter most:**
  - Faces have correct proportions, with features placed right.
  - The body faces the same way as the face, and the whole figure looks like a proper body.
  - Looks fit the Bible era (research it; Dawn's Chrome is available for research).
  - Women's hair is always covered.
- **Jesus** may be drawn in gospel stories. **God is never drawn:** show Him as light, fire or a voice.
- Vary the scenery across scenes; never the same background throughout.
- Include popular characters and lesser-known ones, plus Great Events (Christmas, Easter, Noah, the Red Sea, Jericho, the fiery furnace, Pentecost, and so on).
- **Library:** one "Bible Characters" shelf (no Heroes / Hidden Heroes split) and one "Great Events" shelf. On phones, shelves are swipe cards (two rows once a shelf has more than 4).
- **Only released stories are on the shelves (Dawn, Nov 28 2026).** Never a greyed "Coming soon" card. The waiting list lives in `storylines/storylines.json`, not in `js/stories.js`.
  - Each release carries `added: '<that Monday>'` and shows a **"New this week"** tag (navy pill, white words, gold dot) for seven days from 9:00 AM CT.
  - The library only grows: every released story stays, with players' stars and progress kept.
  - A character with more chapters to come has `more: 1` ("More chapters coming", plain text, no greyed rows). Chapters still play in order.
- **Weekly volume (Dawn, Nov 28 2026): 2 new characters + 1 new event every Monday,** with chapters that fit each story (up to 4, never padded). Replaces "4 characters a week". Start small.
  - Finishing a character already on the shelf (for example Joseph's last 2 chapters on Dec 7) counts as one of the 2 character slots.
  - Characters can come back later with new chapters that continue their story.
- **Points per chapter (leaderboard cap 600):** 5 questions (100 each) plus at most 2 tap games (50 each). The leaderboard rejects a chapter score above 100 per right answer + 100, so a third tap game would lose the player's score.
- **Never "run out".** The Bible has many characters and events. Keep adding to the waiting list (popular and lesser-known) so there is always a next week.
- **Release day: Monday.** The story week runs Monday to Sunday (US Central), the same week as the Weekly Scheduler.
  New chapters go live on Monday in one push.

## 3b. Sermon questions and all-ages games (Dawn, Nov 28 2026)

- **No "Who preached …?", "… was preached on which programme?" or "which event" questions.** They were removed from the bank and `tools/quiz_messages.py` no longer makes them.
- Sermon questions test **what was taught**: the main teaching points of each week's Healing & Deliverance Hour and Open Heaven Encounter messages (and other sermons), in the minister's own wording. Source: the key points / lessons approved in that week's sermon review (claude/hd-wNN-production-status.md, claude/ohe-wNN-production-status.md) and the published sermon description. Never from a rough transcript alone. Pack `messages`.
- **Every game is fun first and teaches every time.** Adults (20s–30s, 30s–50s) should want to share it ("let's play this, I'm learning a lot"); teens should want to compete ("beat me"); never long or boring.
- **Every game is for all ages** (Dawn, Nov 28 2026; replaces the earlier "one game per age range" idea). No game is built for, or labelled with, an age range. Families and groups play the same game together, each on their own level.
- **Every game has three levels: Easy, Normal, Challenge** (Dawn, Dec 7 2026: "Remove every part that says kids version. That's why there's an easy mode"). No Kids level or Kids mode anywhere, in any game, the Quiz or the live room. Easy = best-known stories, simpler words, more time, bigger tap targets, earlier hints, so children play on Easy. Challenge = deeper content, less time, speed bonus. No level names an age.
- A game may naturally lean to one age (e.g. Noah's Pairs for children); it still stays open and playable for everyone.
- When a new game is designed, write its Easy, Normal and Challenge content at the same time; Easy must work for children.

- **Quiz layout (Dawn, Dec 7 2026):** press Quiz, choose the level, then Quick 10 (ten new questions every time; it replaced Daily 10 and "a fresh quiz") or the 60-second Blitz at that level. Team battle stays as a small extra button.
- **Layout on every screen (Dawn, Dec 7 2026):** no text overlapping text, nothing covering anything (the floating flame included), no text spilling out of its box or pill, game titles in the header never cut off, games fit one phone screen (320-430 px), grids and short rows centred. `checks/site/layout_qc.js` runs on every build.

## 4. Games and the leaderboard

- Game labels are **"Solo"** and **"Team"** only (Team = one shared phone or TV). Never "Group", "Party" or "Together".
- The **Live room** is its own button and section: everyone on their own phone, anywhere. Join by code, QR or link; teams are optional and the captain names the team; the host picks the game.
  Live-room games do not count on the weekly leaderboard.
- Every game, including each Bible Stories chapter, counts toward the main leaderboard, on a common 0–100 board-points scale per day.
  The Game of the Week counts double. Each game also keeps its own ranking in its real points.
- Game screens fill the screen. Solo and Team sit on one line with enough space, on phones too.
- **The shelf: 7 at a time (Dawn, Nov 28 2026).** /play shows the live room + 6 game tiles, never more ("too many options and people won't know what to choose").
  **Fixed:** Bible Stories, Mini Crossword (from Dec 7) and the live room. Keep the fixed list as short as possible.
  **Changing every Monday:** the Game of the Week + the games most played the week before (the leaderboard function picks them: `shelf()` in
  `netlify/functions/leaderboard.mjs`, same rule in `js/games2.js`). Everything else rests (still playable from a link) and can come back later.
  Quiz is in the rotation like the rest. Word of the Day (Dec 2) and Daily Verse (Dec 8) are gone for good. The number 7 can go up or down later.
- **New games:** design as many as we like; each comes out on a Monday as the Game of the Week (`DEBUT` in `js/gotw.js` and the leaderboard function),
  its tile appears only from that Monday (no "coming soon" cards), and a "New this week" tag shows for 7 days.
  Schedule: Mini Crossword Dec 7, Timeline Dec 14, Emoji Bible Dec 21, Escape Room Dec 28. More or Less Jan 4 2027, Who Said It? Jan 11 2027, Sort It Jan 18 2027 (Play & Grow Studio; the older games' turns start the first Monday with no new game). After the new games, each older game gets one turn
  (Connections Jan 25, then Quiz, Who Am I?, Verse Builder, Noah's Pairs, Bible Stories), then play stats decide.
- **Every game is for all ages** with the same three levels (see 3b). Content for every level is written before a game ships, and every clue,
  card, puzzle and lock comes with its KJV verse (the verse text is taken from the KJV files, never retyped).
  Builders: `tools/bank/gen/gen_emoji.py`, `gen_tline.py`, `gen_cross.py`, `gen_escape.py`, `gen_more.py`, `gen_said.py`, `gen_sort.py` (each checks its data against the 3 KJV texts and exits 1 on a problem).
  Checks: `site/games2_qc.js` (every level, computer + phone, release gate), `site/games2_team.js` (team play), `site/axe_games2.js` (accessibility).
- **The ministry in every game, wherever it fits (Dawn, Nov 28 2026; standing, for every game from now on).** MFM, the G.O. (Dr. D.K. Olukoya),
  Pastor (Mrs.) Shade Olukoya, the G.O.'s books and Pastor Olumide Oni's books belong in the games, not only in the Quiz (which rotates off the shelf):
  Mini Crossword: one ministry clue in every Normal and Challenge puzzle (`data/cross_ministry.txt`); Emoji Bible: book-title puzzles (kind B);
  Escape Room: about one room a month built on a book or MFM teaching (`"m":1`); More or Less: one pair in every Normal and Challenge round has a ministry number card (`data/more.txt`, `@<id>`); Who Said It?: one card in every Normal and Challenge round is a verse the ministry stands on, with its MFM link line in the answer pop-up (`data/said.txt`, `@<id>`); Sort It: the last card of every Normal and Challenge round is a verse the ministry stands on, sorted Old or New Testament, with its MFM link line in the pop-up (`data/sort.txt`, `@<id>`); Timeline: "The story of MFM" set; Quiz: all of it, plus sermon
  teaching points. Easy stays Bible-only unless the item is simple. **Every ministry item points at a bank item (`@<id>`) that was checked against
  the book or an official MFM source**, and the builders check (tools/bank/gen/ministry.py) that the answer, title or date really appears in it.
  When designing any new game, say how the ministry fits in it.
- **Escape Room:** a new room every Monday (`tools/bank/gen/data/escape.json`, one room per week, 4 locks, rooms come round again if none is added).
  The first escape of the week counts on the leaderboard. Add new rooms ahead of time.
- **Game stage layout (queued):** "left boundary" = where the site logo sits; "right boundary" = where the "Request prayer" button ends.
  The X (close) goes at the left boundary, points at the right boundary, and the card is widened between them.
  Desktop screens fit without scrolling; phones use as little space as possible. Applies to almost all games.

## 5. Site and publishing

- **Netlify credits:** push to `main` only when Dawn says so. The current hold lasts until the next credit reset.
  Exceptions: weekly Bible Stories and new games (section 7) that pass every check go live automatically, in one batch push a week.
- Pushes to the `art-preview` branch cost nothing (Netlify doesn't build that branch). Check the commit has no Netlify checks if unsure.
- Previews go to Dawn's private Claude artifact first; the live site changes only after her pass.
- One brand gold (#c9952c); no words on a gold fill; solid buttons (white on navy, navy on white or cream); orange is never a button colour.
- Never default to left alignment: centre and balance first.
- Never deploy the held Instagram files. `netlify.toml`, `package.json` and `netlify/` are git-ignored; force-add only real tracked functions.
- Never commit `node_modules` or `__pycache__`. The GitHub token lives in the project instructions; never write it into a file.

## 6. Wording, answers and checks (Dawn, Dec 4 2026)

- **Ask about the fact, never about a source.** No question may ask what a website, page, post, document or account says
  ("How does mfmamerica.org describe PMCH?", "according to MFM's statement of beliefs …", "What is the official Instagram account …").
  Ask the fact itself ("What is Power Must Change Hands?"). Sources stay in the `source` field and the explanation, not the question.
  No social-media handle or website trivia at all. `checks/site/wording_lint.py` enforces this and must print NO ISSUES.
- **Explanations teach.** Every explanation says why the answer is right (a verse, a fact, a line from the book), not just a reference.
- **The answer pop-up.** After every answer in every question game, the result, the right answer (when wrong), the explanation and the
  Next button come up in a pop-up over the game. Nobody scrolls to find them. Review screens (Timeline, Bible Catch) pin the result and Next
  to the bottom instead. Timers stop while it is open.
- **Question header.** "Question N of 10", the pack name and the timer stay on one line at every phone width (320 to 430 px);
  long pack names wrap inside their pill; the streak pill is centred.
- **Day badge.** Players see the day of the current week: "Day 1 of 7" (Monday) to "Day 7 of 7" (Sunday), back to Day 1 every Monday with the games.
- **Every build runs the games QC**, and nothing ships if any part fails:
  `python3 tools/bank/checks/site/bank_qc.py`, `python3 tools/bank/checks/site/wording_lint.py`, `python3 tools/bank/checks/site/calendar_check.py`,
  `node tools/bank/checks/site/answer_flow_qc.js` (every width 320 to 430 + desktop; run it again with `AT=<the next debut Monday>`),
  `node tools/bank/checks/site/games_qc.js` and `node tools/bank/checks/site/games2_qc.js`. Dawn should never be the one who finds a game bug.
- Music (Dec 31 2026): a new game needs its group in `MOOD` in js/music.js (steady = quiz songs, lively = lively songs, nothing = thinking songs) and in `WANT` in checks/site/music_qc.js; run that check at SIZE=m and SIZE=d.

## 7. New games every week (Dawn, Dec 4 2026)

- A new game comes out **every Monday** as the Game of the Week, for good. The **Play & Grow Studio** (a weekly cloud scheduled task that runs
  without Dawn's laptop) researches, designs, builds and checks the next game **three weeks ahead**, and the next week's Bible Stories.
- **New games go live on their own** (Dawn approved, Dec 4 2026): the Studio pushes them to `main` dated with their Monday (`from:` in
  `js/games2.js` / `G`, `DEBUT` in `js/gotw.js` and `netlify/functions/leaderboard.mjs`), so they switch on by themselves.
  Only a game that passes every check in section 6 may go out. A game that fails is held and reported, never shipped half-checked.
- The Studio's push carries only the new game, its data and its checks (plus the week's stories). It never carries other waiting site
  changes; those still wait for Dawn's word.
- Game ideas follow every rule above: all ages with Easy/Normal/Challenge (no Kids level), KJV-exact, the ministry in it where it fits, no hymns,
  nothing for Christmas, no brain-taxing word puzzles like Word of the Day, no scrolling during play on phones, site palette only.

## 8. Mistakes never to repeat (Dawn, Dec 8 2026, firm)

Dawn: "note all the errors I noticed ... and add new ones as they pop up, so when new games are built, mistakes are not repeated."
Every new game, and every change to an old one, is checked against this list before it ships. Add each new mistake here the day it is found.

**Screen and layout**
- Phones 320-430 px wide (375x667 included): the whole game fits one screen, bottom buttons too. Mini Crossword's "Check" was below the screen.
- Result and review screens fit too: a long answer list becomes swipe slides with arrows and dots.
- Grids sit centred inside their card and never cross its edge. Short rows and half-empty grid rows are centred.
- A pair of buttons sits side by side, not stacked.
- The game title in the header shows in full (never "MINI CROSSWORD · NOR…").
- Dec 10: test every screen at 375x667 and 320x568, results included. A 7x7 crossword ran 68px past 320x568, the title showed "MINI CROSSWO…" (scrollWidth rounds; measure the real text), and results with the XP strip + leaderboard prompt ran past 375x667.
- No text out of its box or pill ("Join with a code" on phones), no text over text, nothing covered (the floating flame over buttons and the footer).
- Desktop has arrows wherever phones swipe (event date cards).
- Explanations come up in a pop-up, never below the options.
- Start and title cards (Bible Stories included) fit the stage on a 320x568 phone; the start button is never hidden under the edge (found Dec 8).
- No text under 10px anywhere; every button or link is at least 24px tall to tap (back links, carousel dots). Decorative glows stay inside their panel, never over text (found Dec 8).

**Play feel**
- No jump or shake on a tap: update only what changed, never redraw the whole stage on each key.
- Puzzles open on clue 1 (1 Across).
- "Check" on an empty board tells the player to start; it never praises.
- Revealed answers never score: a fully revealed puzzle gives 0 points, no "Solved!", no confetti, no leaderboard prompt.
- A name already on the leaderboard is refused with a prompt to add to it.

**Content**
- Nothing about Christmas or the nativity, clues included (manger, swaddling clothes, the wise men's star, gold and myrrh, "unto you is born").
  That covers the annunciation (Gabriel to Mary), the shepherds and angels of Luke 2, Simeon and Anna with baby Jesus, and Herod and the children too. tools/bank/strip_nativity.py runs on every build and drops such items from js/games and js/quiz (crossword clues are only flagged; rewrite them, because grids use the words).
- Every level of a game, including its hardest, fits a 320x568 phone: long verses, many timeline cards and long MFM titles must take fewer pieces or cards (Dec 9 2026).
- Clues are exact and fair for their level (not "the state of Akure" for ONDO, not a vague "A sycomore ___").
- Never bring back Word of the Day (removed Dec 2) or Daily Verse (banned Dec 8): not as Game of the Week, on the shelf or as a carry-over.
- Easy / Normal / Challenge only. No Kids mode and no age labels.
- Every word must be readable on what is really behind it (photos and gradients too): 4.5:1 for normal text, 3:1 for large text, checked with `checks/site/readability_qc.js`. Watch site-wide `-webkit-text-fill-color` rules, which can turn a label navy on a navy card (Dec 8).
- Every game opens on two choices, Solo and Team (Dawn, Dec 9 2026). Solo then shows that game's own ways to play (level path, daily puzzle, Quiz Climb / Blitz); with only one way, Solo goes straight to it. A game with no team play shows its solo ways directly. Use `chooser()` / `soloPick()` in js/games.js.
- A correct answer gets a small confetti puff (`X.puff(el)`, Dec 9 2026): fixed-position, no layout change, no shake, none with reduced motion. Add it to every new game's correct-answer branch.
- Cards that turn over (Noah's Pairs) must flip in place with the 3D turn and flip back on a miss; never redraw the whole grid per tap (Dec 9 2026).

**Added Dec 23 2026 (Play & Grow Studio run)**
- No rings in any picture, Bible Stories included (MFM rule, Dawn Dec 16 2026). Esther chapter 2 drew the king's ring; it now shows a sealed decree. Where the Bible text has a ring, say it in words and draw the sealed letter.
- The answer pop-up must fit 320x568 with the longest answer line and a ministry line together ("Yes! Shadrach, Meshach and Abed-nego said it" ran 12 px over, a ministry card 20 px over). Test every new game's pop-up with its longest name, longest verse and a ministry card at 320x568, and give the pop-up compact sizes under 600 px tall.
- The level result card ran past the screen at 320x640 and 360x640 (41 to 94 px) because its packing only applied under 620 px tall; it now applies under 660 px. Test result screens at 320x640, 360x640 and 360x740 as well as 375x667 and 320x568.
- In a Bible Story, draw what the words say and keep it clear of the narration box: Esther 3 first showed Mordecai standing beside a small horse hidden behind the words while the text said he rode. Look at every scene's picture on phone and computer before shipping.

**Added Dec 30 2026 (Play & Grow Studio run)**
- In a Bible Story, everything the player must tap sits clear above the narration box (y 600 or less on the 720 stage) and clear of heads. Jabez's boundary stones, Elijah's bread and jar and the fallen mantle were first drawn behind the words.
- A picture that appears later in a scene starts hidden with no fade (`hide('id')`: transition off, opacity 0). Setting opacity 0 alone lets it flash at the start of the scene (angel, mantle, bricks, arrows).
- On phones the camera follows the speaker, so place the speaker close to the thing being talked about (the Tower of Babel was half off the screen while it was being built).
- Every story chapter has five questions and exactly two tap games (600 points). Jabez first had one and could only reach 500.
- A game heading that changes by set must fit one line at 320 px for every set. "Old Testament or New Testament?" did not; it is now "Old or New Testament?". Test each set's heading.
- Measure a pop-up only after its animation ends (about half a second), or a good pop-up is reported as off the screen.
- The Emoji Bible answer pop-up ran past short phones when the verse and "Did you know?" were long (up to 123 px at 320x640, 22 px at 375x667); the random check only met one by luck. Test a pop-up with every item in the game's data, not with one random card.
