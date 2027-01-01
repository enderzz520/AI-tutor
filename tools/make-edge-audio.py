"""Makes the read-aloud recordings for the site with edge-tts: spelling words, dictation sentences, the lesson lines,
the lines of the read-aloud pieces, the sentences of the listening stories, and the words of the questions about a text
or about English (ask-<hash>).

edge-tts is the free online voice of Microsoft Edge: no key, no account, about 2 s a file.
It is run through `uvx edge-tts` (uvx comes with uv); nothing is installed into this project.
The voice is en-AU-NatashaNeural by default (an Australian woman); en-AU-WilliamNeural is the man.

  python3 tools/make-edge-audio.py --dry-run          what would be made; no network
  python3 tools/make-edge-audio.py --dry-run --all    every fixed text (all words, sentences and lines)
  python3 tools/make-edge-audio.py --sample 10        ten lines only, into audio-samples/ (never touches audio/)
  python3 tools/make-edge-audio.py                    all the ones in audio/list.json that are missing, into audio/
  python3 tools/make-edge-audio.py --all              all the fixed texts into audio/, and list them in list.json
  python3 tools/make-edge-audio.py --only cake a5     just these, even when other files are missing
  python3 tools/make-edge-audio.py --force cake a5    these again, even when the file is there
  python3 tools/make-edge-audio.py --kbps 32          pack every mp3 in audio/ again at 32 kbit/s mono, with ffmpeg

Needs Python 3 (standard library only), node, and `uvx edge-tts` on the machine. It never plays a sound.

One file is audio/<name>.mp3 (24 kHz, one channel, 48 kbit/s; edge-tts sends exactly that):
  a word               "Cake. We put six candles on the cake. Cake."   (about 0.9 s of quiet between the parts)
  a dictation sentence the sentence twice, with about 1.85 s of quiet between the two readings
  a lesson line        the line once
  a read-aloud line    one line of a piece, once (listen-read-<piece>-<line>)
  a listening sentence one sentence of a story, once (listen-story-<piece>-<sentence>)
  a question text      the words of one question about a text or about English, once (ask-<12 hex of the words>)
The names and the texts come from the same files as the page: words.js, words-2.js, dictation-2.js, the six
LESSON*_LINES objects, the lessons in lesson-maths*.js and lesson-english*.js / lesson-reading.js / lesson-writing.js,
tools/listen-lines.js (which also makes the names for read-aloud-data.js and listening*.js) and tools/ask-lines.js
(reading-data*.js, reading-short.js, reading-more.js, reading-again.js and the language kinds, named by ask-clips.js).
See docs/audio.md.
"""
import argparse
import json
import subprocess
import sys
import tempfile
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO, LIST = ROOT / 'audio', ROOT / 'audio' / 'list.json'
SAMPLES = ROOT / 'audio-samples'
VOICE, MALE = 'en-AU-NatashaNeural', 'en-AU-WilliamNeural'
DICTATION_PAUSE = 0.85  # added quiet between the two readings: with each take's own quiet the stop comes to about 1.85 s, as before
FRAME, FRAMES_A_SECOND = 144, 24000 / 576  # edge-tts sends 48 kbit/s, 24 kHz, mono: 144 bytes of 24 ms each

# One expression with no top-level names: names such as lines would clash with the page scripts that require() reads.
NODE = r'''(() => {
  const w = require("./words.js");
  const lines = { ...require("./lesson.js").LESSON_LINES, ...require("./lesson-bar.js").BAR_LINES, ...require("./lesson-share.js").SHARE_LINES,
    ...require("./lesson-place.js").PLACE_LINES, ...require("./lesson-times.js").TIMES_LINES, ...require("./lesson-pay.js").PAY_LINES };
  const maths = Object.values({ ...require("./lesson-maths.js"), ...require("./lesson-maths-2.js"), ...require("./lesson-maths-3.js"), ...require("./lesson-maths-4.js") })
    .flatMap(l => Object.entries(l.lines));
  const english = [
    ...require("./lesson-english.js").ENGLISH_LESSONS, ...require("./lesson-english-2.js").ENGLISH_LESSONS_2,
    ...require("./lesson-reading.js").READING_LESSONS, ...require("./lesson-writing.js").WRITING_LESSONS,
  ];
  process.stdout.write(JSON.stringify({
    WORDS: w.WORDS, SENTENCES: w.SENTENCES, LINES: lines,
    MATHS: Object.fromEntries(maths), ENGLISH: Object.fromEntries(english.flatMap(l => Object.entries(l.lines))),
    READ_AND_LISTEN: require("./tools/listen-lines.js").LISTEN_LINES,
    ASK: require("./tools/ask-lines.js").ASK_LINES,
  }));
})();'''


def load_texts():
    """Every fixed text: word -> [word, sentence], sentence id -> text, line id -> text."""
    data = json.loads(subprocess.check_output(['node', '-e', NODE], cwd=ROOT))
    texts, kinds = {}, {}
    for word, sentence in data['WORDS'].items():
        texts[word] = [word, sentence]
        kinds[word] = 'words'
    for s in data['SENTENCES']:
        texts[s['id']] = s['text']
        kinds[s['id']] = 'dictation'
    for name, text in data['LINES'].items():
        texts[name] = text
        kinds[name] = 'lesson lines'
    for name, text in data['MATHS'].items():
        texts[name] = text
        kinds[name] = 'maths lines'
    for name, text in data['ENGLISH'].items():
        texts[name] = text
        kinds[name] = 'english lines'
    for name, text in data['READ_AND_LISTEN'].items():
        texts[name] = text
        kinds[name] = 'read aloud lines' if name.startswith('listen-read-') else 'listening sentences'
    for name, text in data['ASK'].items():
        texts[name] = text
        kinds[name] = 'question texts'
    return texts, kinds


def listed():
    """The names in audio/list.json: what has a recording now."""
    if not LIST.exists():
        return None
    return json.loads(LIST.read_text()).get('files', {})


def word_said(text):
    word = text[0][:1].upper() + text[0][1:]
    return f'{word}. {text[1]} {word}.'


def mp3_ok(data):
    """A finished mp3: real frames (or an ID3 tag), not an error page and not empty."""
    if len(data) < 2000:
        return False
    return data[:3] == b'ID3' or (data[0] == 0xFF and data[1] in (0xF2, 0xF3, 0xFA, 0xFB))


def reencode(kbps, jobs):
    """Packs every mp3 in audio/ again at a lower bit rate (mono, 24 kHz), with ffmpeg. Same names, same text, less space."""
    paths = sorted(AUDIO.glob('*.mp3'))
    if not paths:
        sys.exit(f'no mp3 files in {AUDIO}')
    def one(path):
        before = path.stat().st_size
        tmp = path.with_name(path.stem + '.part.mp3')
        r = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(path), '-vn', '-ac', '1', '-ar', '24000',
                            '-codec:a', 'libmp3lame', '-b:a', f'{kbps}k', '-map_metadata', '-1', str(tmp)], capture_output=True, text=True)
        data = tmp.read_bytes() if tmp.exists() else b''
        tmp.unlink(missing_ok=True)
        if r.returncode or not mp3_ok(data):
            raise RuntimeError((r.stderr or f'exit {r.returncode}').strip().splitlines()[-1][:200] if r.returncode else 'not an mp3')
        tmp.replace(path)
        return before, len(data)
    failed, before, after = [], 0, 0
    with ThreadPoolExecutor(jobs) as pool:
        futures = [(p, pool.submit(one, p)) for p in paths]
        for i, (p, fut) in enumerate(futures, 1):
            try:
                b, a = fut.result()
                before, after = before + b, after + a
                if i % 100 == 0 or i == len(paths):
                    print(f'  {i}/{len(paths)} {p.name}  {a / 1024:.1f} KB  ({after / 1e6:.1f} MB so far)', flush=True)
            except (RuntimeError, OSError) as e:
                failed.append((p.name, str(e)))
                print(f'  {i}/{len(paths)} {p.name} FAILED: {e}', flush=True)
    print(f'{len(paths) - len(failed)} files at {kbps} kbit/s, {len(failed)} failed. {before / 1e6:.2f} MB -> {after / 1e6:.2f} MB.')
    if failed:
        print('Failed: ' + ', '.join(n for n, _ in failed))
        sys.exit(1)


def silence(data, seconds):
    """Frames that decode to quiet, in the same format as this file (24 kHz, 48 kbit/s, mono: 144-byte frames)."""
    if len(data) % FRAME or data[1] not in (0xF2, 0xF3, 0xFA, 0xFB):
        return None
    header = data[:4]
    return (header + b'\x00' * (FRAME - 4)) * round(seconds * FRAMES_A_SECOND)


def twice(sentence, clip):
    """The same reading twice with a clear stop in between; read once more as before when the frames do not fit."""
    gap = silence(clip, DICTATION_PAUSE)
    return clip + gap + clip if gap else None


def run_edge(text, voice, rate, pitch, timeout, media):
    cmd = ['uvx', 'edge-tts', '--voice', voice, '--rate', rate, '--pitch', pitch, '--text', text,
           '--write-media', str(media), '--no-progress']
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


def speak(text, voice, rate, pitch, retries, timeout, tmp):
    """One reading as mp3 bytes, with retries: edge-tts is a free service and now and then says no."""
    last = None
    for attempt in range(1, retries + 1):
        try:
            part = tmp / f'take-{attempt}.mp3'
            r = run_edge(text, voice, rate, pitch, timeout, part)
            data = part.read_bytes() if part.exists() else b''
            part.unlink(missing_ok=True)
            if r.returncode != 0:
                raise RuntimeError((r.stderr or r.stdout or f'exit {r.returncode}').strip().splitlines()[-1][:200])
            if not mp3_ok(data):
                raise RuntimeError(f'not an mp3 ({len(data)} bytes)')
            return data
        except (RuntimeError, subprocess.TimeoutExpired, OSError) as e:
            last = str(e) or type(e).__name__
        if attempt < retries:
            wait = 2 * 2 ** (attempt - 1)
            print(f'    try {attempt} failed ({last}); waiting {wait}s', flush=True)
            time.sleep(wait)
    raise RuntimeError(last or 'edge-tts failed')


def sample(items, n):
    """n items spread over the groups, so a short listen covers words, sentences and a lesson line."""
    groups = {}
    for name, kind in items:
        groups.setdefault(kind, []).append(name)
    order = sorted(groups, key=lambda k: (k == 'dictation', k == 'lesson lines', k))  # words, dictation, lessons
    picked = []
    while len(picked) < n and any(groups[g] for g in order):
        for g in order:
            if groups[g] and len(picked) < n:
                picked.append(groups[g].pop(0))
    return set(picked)


def write_list(voice):
    """audio/list.json: the voice, and every text that has a finished mp3 in audio/."""
    texts, _ = load_texts()
    files = {}
    for name, text in texts.items():
        path = AUDIO / f'{name}.mp3'
        if path.exists() and mp3_ok(path.read_bytes()):
            files[name] = text  # a recording that is gone is no longer listed
    LIST.write_text(json.dumps({'voice': voice, 'files': files}, ensure_ascii=False, indent=1) + '\n')
    return len(files)


def main():
    ap = argparse.ArgumentParser(description='Read-aloud mp3s for the AI-tutor static site, made with edge-tts (free).')
    ap.add_argument('--dry-run', action='store_true', help='list what would be made; no network')
    ap.add_argument('--all', action='store_true', help='every fixed text: all words, sentences and lines')
    ap.add_argument('--only', nargs='+', metavar='NAME', help='only these (file names without .mp3)')
    ap.add_argument('--force', action='store_true', help='make files again that are already there')
    ap.add_argument('--sample', type=int, metavar='N', help='make only N lines, into audio-samples/')
    ap.add_argument('--voice', default=VOICE, help=f'voice (default {VOICE}; the man is {MALE})')
    ap.add_argument('--rate', default='+0%', help='speed, as edge-tts takes it (default +0%%)')
    ap.add_argument('--pitch', default='+0Hz', help='pitch, as edge-tts takes it (default +0Hz)')
    ap.add_argument('--kbps', type=int, metavar='KBPS', help='pack the mp3s in audio/ again at this bit rate (mono, 24 kHz), with ffmpeg; needs no network')
    ap.add_argument('--out', help='folder to write to (default: audio/; audio-samples/ with --sample)')
    ap.add_argument('--jobs', type=int, default=4, help='files in parallel (default 4)')
    ap.add_argument('--retries', type=int, default=4, help='tries for one file (default 4)')
    ap.add_argument('--timeout', type=int, default=90, help='seconds for one file (default 90)')
    args = ap.parse_args()

    if args.kbps and not (args.all or args.only or args.force or args.sample is not None):
        reencode(args.kbps, args.jobs)
        return

    texts, kinds = load_texts()
    if args.only:
        unknown = [n for n in args.only if n not in texts]
        if unknown:
            sys.exit(f'Not a word, sentence or lesson line: {", ".join(unknown)}')
        names = list(dict.fromkeys(args.only))
    elif args.all:
        names = list(texts)
    else:
        have = listed()
        if have is None:
            sys.exit(f'{LIST} is missing: run with --all first')
        unknown = [n for n in have if n not in texts]
        if unknown:
            sys.exit(f'list.json names texts that are no longer there: {", ".join(unknown)}')
        names = [n for n in texts if n in have]

    out = Path(args.out) if args.out else (SAMPLES if args.sample is not None else AUDIO)
    if args.sample is not None:
        picked = sample([(n, kinds[n]) for n in names], args.sample)
        names = [n for n in names if n in picked]

    items = [(n, kinds[n], word_said(texts[n]) if isinstance(texts[n], list) else texts[n], texts[n]) for n in names]
    where = out.relative_to(ROOT) if out.is_relative_to(ROOT) else out
    print(f'{len(items)} files, voice {args.voice}, writing to {where}{", dry run" if args.dry_run else ""}')

    by_group = {}
    for name, kind, said, _ in items:
        row = by_group.setdefault(kind, dict(files=0, chars=0, twice=0))
        row['files'] += 1
        row['chars'] += len(said)
        row['twice'] += kind == 'dictation'
    for kind, row in by_group.items():
        print(f'  {kind:<20} {row["files"]:>4} files  {row["chars"]:>6} characters' + (f'  ({row["twice"]} said twice)' if row['twice'] else ''))

    todo, skipped = [], 0
    for name, kind, said, text in items:
        path = out / f'{name}.mp3'
        if not args.force and path.exists() and mp3_ok(path.read_bytes()):
            skipped += 1
            continue
        todo.append((name, kind, said, text, path))
    print(f'\n{len(todo)} to make, {skipped} already there and skipped.')

    if args.dry_run:
        for name, kind, said, text, path in todo:
            print(f'  make  {where.name}/{name}.mp3  {len(said):>4} chars  {kind}')
        print(f'\n{len(todo)} files would be made. Nothing was sent.')
        return

    if not todo:
        if out == AUDIO and not args.sample:
            print(f'{write_list(args.voice)} files listed in list.json')
        print('Nothing to do.')
        return

    out.mkdir(parents=True, exist_ok=True)
    made, failed, t0 = 0, [], time.time()

    def make(item):
        name, kind, said, text, path = item
        tmp = Path(tempfile.mkdtemp(prefix='edge-audio-'))
        try:
            if kind == 'dictation':
                clip = speak(said, args.voice, args.rate, args.pitch, args.retries, args.timeout, tmp)
                audio = twice(said, clip) or speak(f'{said} {said}', args.voice, args.rate, args.pitch, args.retries, args.timeout, tmp)
            else:
                audio = speak(said, args.voice, args.rate, args.pitch, args.retries, args.timeout, tmp)
        finally:
            for f in tmp.glob('*'):
                f.unlink(missing_ok=True)
            tmp.rmdir()
        part = path.with_suffix('.mp3.part')
        part.write_bytes(audio)
        part.replace(path)
        return path.stat().st_size

    with ThreadPoolExecutor(args.jobs) as pool:
        futures = [(item, pool.submit(make, item)) for item in todo]
        for i, (item, fut) in enumerate(futures, 1):
            name, kind = item[0], item[1]
            try:
                size = fut.result()
                made += 1
                print(f'  {i}/{len(todo)} {name}.mp3  {size / 1024:.1f} KB  {kind}', flush=True)
            except RuntimeError as e:
                failed.append((name, str(e)))
                print(f'  {i}/{len(todo)} {name} FAILED: {e}', flush=True)

    if out == AUDIO and not args.sample:
        n = write_list(args.voice)
        print(f'\n{n} files listed in audio/list.json')
    total = sum(f.stat().st_size for f in out.glob('*.mp3'))
    print(f'{made} files made, {len(failed)} failed, in {time.time() - t0:.0f}s. {where.name}/ is now {total / 1e6:.2f} MB in {len(list(out.glob("*.mp3")))} mp3 files.')
    if args.kbps and out == AUDIO and not args.sample:
        reencode(args.kbps, args.jobs)
    if failed:
        print('Failed (run again to retry only these): ' + ', '.join(n for n, _ in failed))
        sys.exit(1)


if __name__ == '__main__':
    main()
