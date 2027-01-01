# Play & Grow music: sources and licence

## On the site now (Dec 31 2026, Dawn: "replace all the music"; she heard all eight and approved using both in each group)

Eight instrumentals made for the games in Google Flow Music (flowmusic.app, Dawn's Google AI Pro account; Google claims no ownership of what is made). No hymns, no singing. Each group's two songs take turns (`LISTS` in `js/music.js`).

| Loop (audio/play/) | Used for | Flow song id |
|---|---|---|
| loop-thinking-a, loop-thinking-b | puzzles and word games | ca3b50a5-e582-4e0d-895c-12609ba69b47, 5217e118-3fcb-4789-9861-c385fb86e18d |
| loop-quiz-a, loop-quiz-b | quizzes, Pairs, Who Said It?, Sort It | 30dbce8a-d03e-4099-ae54-4e001af15cb1, d527b003-06e6-4830-802c-8e6dd2734900 |
| loop-lively-a, loop-lively-b | Emoji Bible, Bible Catch, More or Less, Blitz, team and live play | cc5fd503-2d2b-4219-b5cf-3271aa1a26c6, 1340b4ba-3b70-4076-94df-54244232d036 |
| loop-story-a, loop-story-b | Bible Stories | 922690a1-6da5-4121-94a0-0571c015f133, b0b2b2a0-0dd0-410a-a9c2-b697adf91cd9 |

Full songs: Cloudinary folder `game-music` and project files `play-grow-studio/music/songs/`. Loops: `python3 tools/music/make_loops.py --src DIR` (lengths in `loops.json`, copied into `LEN` in `js/music.js`). These songs are for the games only, not for videos.

## Before Dec 31 2026 (no longer on the site)

Dawn (Nov 28 2026): the made-up tracks were not good enough, so use real, free-to-use Christian recordings, rotated (hymns plus worship and gospel instrumentals).

All tracks come from Pixabay under the **Pixabay Content License**: free to use on a website, commercial or not, no credit required. It does not allow selling or redistributing the files on their own; playing them in the background of the site is fine. Files are re-encoded to 128 kbps and loudness-matched (ffmpeg loudnorm I=-20) for the web.

Was on the site. Dawn (Nov 29 2026): no hymns; beats under the games, soft worship under the Bible Stories.

Games (beats):

| File | Track | By | Pixabay page |
|---|---|---|---|
| ebenezer-afro.mp3 | EBENEZER | The-Mark-of-God | https://pixabay.com/music/gospel-ebenezer-327288/ |
| dance-from-your-throne.mp3 | Dance From Your Throne (wordless chants) | The-Mark-of-God | https://pixabay.com/music/afrobeat-dance-from-your-throne-230811/ |
| afrobeat-instrumental.mp3 | Afrobeat Instrumental | Sub_Clair | https://pixabay.com/music/afrobeat-afrobeat-instrumental-622493/ |
| gospel-celebration.mp3 | Gospel - Gospel Music | AtlasAudio | https://pixabay.com/music/gospel-gospel-gospel-music-589983/ |
| gospel-band-praise.mp3 | Gospel - Gospel Music | ikoliks_aj | https://pixabay.com/music/gospel-gospel-gospel-music-617389/ |
| gospel-church-groove.mp3 | Gospel Worship Christian Church Music | MondaMusic | https://pixabay.com/music/religious-theme-gospel-worship-christian-church-music-589128/ |
| worship-gospel-groove.mp3 | Worship Gospel Christian Church Music | STAROSTIN | https://pixabay.com/music/religious-theme-worship-gospel-christian-church-music-585716/ |
| from-who-to-me.mp3 | From Who To Me (gospel hip-hop beat) | (Pixabay) | https://pixabay.com/music/beats-from-who-to-me-gospel-hip-hop-beat-404533/ |
| hope-praise-dance.mp3 | Hope (gospel praise dance instrumental) | melodyayresgriffiths | https://pixabay.com/music/video-games-hope-gospel-faith-church-prayer-praise-dance-instrumental-141581/ |
| praise-revival-dance.mp3 | Praise (revival church instrumental dance) | melodyayresgriffiths | https://pixabay.com/music/upbeat-praise-hope-worship-faith-religion-revival-church-instrumental-dance-150792/ |
| firelight-praise.mp3 | Firelight (praise dance instrumental) | melodyayresgriffiths | https://pixabay.com/music/upbeat-firelight-dance-instrumental-electronic-melody-praise-139387/ |

Bible Stories (soft):

| File | Track | By | Pixabay page |
|---|---|---|---|
| soaking-prayer-piano.mp3 | Christian Instrumental Piano Worship (soaking prayer) | JesseQuinnMedia | https://pixabay.com/music/ambient-christian-instrumental-piano-worship-calm-emotional-soaking-prayer-249459/ |
| mornings-first-light.mp3 | Morning's First Light (worship) | JesusChristIsGod | https://pixabay.com/music/modern-classical-morningx27s-first-light-worship-music-to-jesus-christ-our-god-312717/ |
| gospel-prayer.mp3 | Gospel Worship Church Prayer Music | HitsLab | https://pixabay.com/music/gospel-gospel-worship-church-prayer-music-343269/ |

Silence trimmed from the start and end of every file, and the player crossfades over 5 seconds between tracks (Dawn, Nov 29). Checked Nov 29 with a speech model for sung or spoken words: none found. Dropped "Gospel Beat" 629100 (chopped vocal samples that sound like words).

Other candidates Dawn can choose from (preview music page): I Surrender All 146073, Be Still My Soul 247207, All Creatures of Our God and King 247210, Be Thou My Vision 255035, Crown Him with Many Crowns 252157, Jesus Paid It All 314836, Praise to the Lord 247399, Peaceful Joy 395073, Peaceful Prayer Piano 223373, Beautiful Worship Piano 240319, Guitar Worship to Jesus 301253, Worship (uplifting) 164266, Gospel Worship Keys 391977, Gospel Worship Band 400470 (numbers = the end of the Pixabay page address). Originals are kept in Dawn's `Documents\MFM-web-incoming\music` folder.

Hymns removed Nov 29 (Dawn). Rules: no hymns; instrumental only (no vocals, so no lyrics to check); no covers of copyrighted modern worship songs; Christmas music only in December, if ever.

## Dec 2 2026 (Dawn): no hymns at all, one track looped

Dawn heard hymn-like music in the games and asked for no hymns at all, and for one track looping smoothly instead of switching songs.
Removed from the site: every track with no drums (gospel-celebration, gospel-church-groove, worship-gospel-groove: church organ/piano styles that can sound like hymns, measured percussive share 1.5-4%), gospel-band-praise, gospel-prayer, mornings-first-light, and the tracks no longer in use (ebenezer-afro, dance-from-your-throne, firelight-praise, praise-revival-dance).

Now one seamless loop per kind of game (`tools/music/make_loops.py`, sources in `tools/music/src/`, lengths in `loops.json`):

| Kind | Loop file | From | Length |
|---|---|---|---|
| Word games and puzzles (focus) | loop-from-who-to-me.mp3 | From Who To Me (gospel hip-hop beat), 85 bpm | 68 s |
| Quizzes (steady) | loop-hope-praise-dance.mp3 | Hope (gospel praise dance instrumental), 112 bpm | 77 s |
| Party and team games (lively) | loop-afrobeat-instrumental.mp3 | Afrobeat Instrumental, 144 bpm | 74 s |
| Bible Stories | loop-soaking-prayer-piano.mp3 | Christian Instrumental Piano Worship (soaking, no melody of a hymn) | 150 s |

Each loop is cut on whole bars, with the bar after the cut blended into the start, and plays through Web Audio, so it repeats with no gap and stays in time.

## Dec 9 2026 (Dawn): a new track for each game and every 4 levels

Dawn: each game and every 4 levels should get a new track, and reopening a game must not play the same track again.
Five beat tracks came back from the Nov 29 set as seamless loops (all with drums, percussive share 11-54%; none of the
hymn-like organ/piano ones): loop-ebenezer-afro, loop-dance-from-your-throne (wordless chants), loop-firelight-praise,
loop-praise-revival-dance, loop-gospel-band-praise. With the three existing beat loops that makes 8 (`LIST` in js/music.js).
Their source files are the Nov 29 site files (git `f0c6f18c^:audio/play/<name>.mp3`); copy them into tools/music/src/ to
remake a loop with `python3 tools/music/make_loops.py <name>`.
