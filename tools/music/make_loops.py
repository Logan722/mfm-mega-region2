#!/usr/bin/env python3
"""Seamless one-track loops for Play & Grow (Dawn, Dec 2 2026: "no hymns at all"; "loop one track, repetitively,
so it feels like a smooth flow" instead of switching between songs).

For each chosen track: find the beats (librosa), cut a whole number of bars, and pre-mix the bar after the loop
end into the loop start (equal-power), so when the loop repeats, the music carries straight on in time.
Writes audio/play/loop-<name>.mp3 and prints each loop's exact length for js/music.js (LOOPS).
Ambient tracks (no beat) use a long 6-second blend instead.
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
import librosa, soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
SR = 44100
TRACKS = {  # name: (beat-based?, target loop seconds)
    'from-who-to-me': (True, 70),          # focus: calm gospel hip-hop beat (word games, puzzles)
    'hope-praise-dance': (True, 80),       # steady: quizzes
    'afrobeat-instrumental': (True, 75),   # lively: party and team games
    'soaking-prayer-piano': (False, 150),  # Bible Stories: soft ambient piano
    # Dec 9 2026 (Dawn): a different track for each game and every 4 levels, never the same one twice in a row.
    # Brought back from the Nov 29 set: only tracks with drums (percussive share 10-54%), none of the hymn-like ones.
    'ebenezer-afro': (True, 75),
    'dance-from-your-throne': (True, 75),
    'firelight-praise': (True, 75),
    'praise-revival-dance': (True, 75),
    'gospel-band-praise': (True, 75),
}

# Dec 31 2026 (Dawn): the site's music is now eight instrumentals made in Google Flow Music, two per kind of game.
# Name: written tempo. Their loops are cut by make_matched(), which also picks the spot where the music best matches itself.
# Sources are not in the repo (27 MB): see SOURCES.md for where they are; put them in tools/music/src/ or pass --src DIR.
NEW = {'thinking-a': 90, 'thinking-b': 90, 'quiz-a': 105, 'quiz-b': 106, 'lively-a': 120, 'lively-b': 120, 'story-a': 70, 'story-b': 72}


def eqp(n):
    t = np.linspace(0, 1, n, endpoint=False)
    return np.cos(t * np.pi / 2), np.sin(t * np.pi / 2)   # fade-out, fade-in


def make(name, beaty, target):
    y, _ = librosa.load(str(ROOT / 'tools/music/src' / (name + '.mp3')), sr=SR, mono=False)
    if y.ndim == 1:
        y = np.stack([y, y])
    mono = librosa.to_mono(y)
    dur = y.shape[1] / SR
    if beaty:
        tempo, beats = librosa.beat.beat_track(y=mono, sr=SR, units='samples', tightness=200)
        beats = np.asarray(beats)
        per = float(np.median(np.diff(beats)))           # samples per beat
        start_i = int(np.searchsorted(beats, 6 * SR))     # skip the intro
        bars = max(8, int(round(target * SR / per / 4)))  # whole bars of 4 beats
        bars -= bars % 4                                  # phrases of 4 bars
        while start_i + bars * 4 + 4 >= len(beats) and bars > 8:
            bars -= 4
        s = int(beats[start_i])
        length = int(round(per * 4 * bars))               # exact grid, so the seam lands on the beat
        ov = int(round(per * 4))                          # one bar of overlap
    else:
        s, length, ov = int(4 * SR), int(target * SR), int(6 * SR)
        tempo = 0
    if s + length + ov > y.shape[1]:
        raise SystemExit('%s: track too short for the loop' % name)
    a = y[:, s:s + length + ov].copy()
    out_, in_ = eqp(ov)
    loop = a[:, :length].copy()
    loop[:, :ov] = a[:, :ov] * in_ + a[:, length:length + ov] * out_
    # short safety fade on the very first and last samples is not needed: the seam is continuous by construction
    wav = ROOT / ('tools/music/tmp-' + name + '.wav')
    sf.write(str(wav), loop.T, SR, subtype='PCM_16')
    mp3 = ROOT / 'audio/play' / ('loop-' + name + '.mp3')
    tmp = mp3.with_suffix('.tmp.mp3')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-c:a', 'libmp3lame', '-b:a', '128k', str(tmp)], check=True)
    tmp.replace(mp3)
    wav.unlink()
    return {'seconds': round(length / SR, 6), 'samples': length, 'tempo': round(float(np.atleast_1d(tempo)[0]), 1), 'from': round(s / SR, 2), 'of': round(dur, 1)}


def make_matched(name, bpm, src, lo=64, hi=100):
    """Cut a loop of whole 4-bar phrases where the bars after the end sound most like the bars after the start
    (same chords and instruments), then nudge the length by milliseconds until the drum hits line up. One bar is blended."""
    path = Path(src) / (name + '.mp3')
    y, _ = librosa.load(str(path), sr=SR, mono=False)
    mono = librosa.to_mono(y)
    hop = 512
    env = librosa.onset.onset_strength(y=mono, sr=SR, hop_length=hop)
    _, beats = librosa.beat.beat_track(onset_envelope=env, sr=SR, hop_length=hop, start_bpm=bpm, tightness=400, units='time')
    k = np.concatenate([[0], np.cumsum(np.round(np.diff(beats) / (60 / bpm)))])   # count beat by beat, so a small tempo error can't add up
    per, t0 = np.polyfit(k, beats, 1)                     # exact beat length from all the beats
    F = np.vstack([librosa.util.normalize(librosa.feature.chroma_cqt(y=mono, sr=SR, hop_length=hop), axis=0),
                   0.5 * librosa.util.normalize(librosa.feature.mfcc(y=mono, sr=SR, n_mfcc=13, hop_length=hop)[1:], axis=0)])
    rms = librosa.feature.rms(y=mono, hop_length=hop)[0]
    F = F / (np.linalg.norm(F, axis=0) + 1e-9)
    fr = lambda t: int(round(t * SR / hop))
    w, best = fr(per * 8), None                           # compare two bars
    end = len(mono) / SR - 6                              # stay clear of the ending
    for b in range(int(np.ceil((6 - t0) / per)), int((end - t0) / per)):
        for bars in range(8, 64, 4):
            L = bars * 4 * per; s0 = t0 + b * per
            if not lo <= L <= hi or s0 + L + 8 * per > end:
                continue
            i, j = fr(s0), fr(s0 + L)
            sim = float(np.mean(np.sum(F[:, i:i + w] * F[:, j:j + w], axis=0)))
            lev = abs(20 * np.log10(rms[i:i + w].mean() / rms[j:j + w].mean()))
            sc = sim - 0.02 * lev
            if best is None or sc > best[0]:
                best = (sc, s0, L, bars, sim, lev)
    _, s0, L, bars, sim, lev = best
    h2 = 64
    fine = librosa.onset.onset_strength(y=mono, sr=SR, hop_length=h2, n_fft=1024)
    i, n, c = int(s0 * SR / h2), int(per * 8 * SR / h2), int(L * SR / h2)
    a = fine[i:i + n] - fine[i:i + n].mean()
    span = int(0.04 * SR / h2)
    cc = [float(np.corrcoef(a, fine[i + c + d:i + c + d + n])[0, 1]) for d in range(-span, span + 1)]
    d = int(np.argmax(cc)) - span
    s, length, ov = int(s0 * SR), (c + d) * h2, int(per * 4 * SR)
    a = y[:, s:s + length + ov]
    out_, in_ = eqp(ov)
    loop = a[:, :length].copy()
    loop[:, :ov] = a[:, :ov] * in_ + a[:, length:length + ov] * out_
    wav, mp3 = Path('/tmp') / ('loop-' + name + '.wav'), ROOT / 'audio/play' / ('loop-' + name + '.mp3')
    sf.write(str(wav), loop.T, SR, subtype='FLOAT')
    # one fixed gain to -20 LUFS, the level of every track on the site (no compression, so the music is not changed)
    log = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(wav), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    lufs = float(log.rsplit('I:', 1)[1].split()[0])
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(wav), '-af', 'volume=%.2fdB' % (-20 - lufs), '-c:a', 'libmp3lame', '-b:a', '128k', str(mp3)], check=True)
    wav.unlink()
    return {'seconds': round(length / SR, 6), 'samples': length, 'tempo': round(60 / per, 2), 'from': round(s0, 2), 'of': round(len(mono) / SR, 1), 'bars': bars,
            'match': round(sim, 3), 'hits': round(max(cc), 2), 'nudge_ms': round(d * h2 / SR * 1000, 1), 'level_gap_db': round(float(lev), 2), 'was_lufs': lufs}


if __name__ == '__main__':
    if '--src' in sys.argv or any(n in NEW for n in sys.argv[1:]):   # python3 tools/music/make_loops.py [--src DIR] quiz-a quiz-b
        args = sys.argv[1:]; src = ROOT / 'tools/music/src'
        if '--src' in args:
            i = args.index('--src'); src = args[i + 1]; del args[i:i + 2]
        for n in args or list(NEW):
            print(json.dumps({n: make_matched(n, NEW[n], src)}), flush=True)
        sys.exit()
    only = sys.argv[1:] or list(TRACKS)   # python3 tools/music/make_loops.py name1 name2: remake only those
    f = ROOT / 'tools/music/loops.json'
    res = json.loads(f.read_text()) if f.exists() else {}
    res.update({n: make(n, *TRACKS[n]) for n in only})
    f.write_text(json.dumps(res, indent=1))
    print(json.dumps(res, indent=1))
