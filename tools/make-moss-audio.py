"""Makes MOSS-TTS-2.0 recordings for the words, dictation sentences and lesson lines, offline, as mp3 files.

The same texts and the same file names as tools/make-audio.py (which made the old m4a files with a local voice).
The page already asks for audio/<name>, so nothing in the pages changes but the extension (docs/moss-tts.md).

  python3 tools/make-moss-audio.py --dry-run            what would be made, how many characters, what it would cost; no network
  python3 tools/make-moss-audio.py --dry-run --all      everything that is read aloud anywhere (not only what has a recording today)
  python3 tools/make-moss-audio.py --sample 10          10 lines only, into audio-samples/ (never touches audio/)
  python3 tools/make-moss-audio.py --sample 10 --out /tmp/moss-try
  python3 tools/make-moss-audio.py                      all the missing ones into audio/
  python3 tools/make-moss-audio.py --force cake a5      make these again, even when the file is there
  python3 tools/make-moss-audio.py --model flash        moss-tts-2.0-flash-preview instead of pro

Needs Python 3 (standard library only) and node. It never plays a sound.
The key is read from the environment variable MOSS_API_KEY only. It is never written to a file, never printed,
and never counted as a character. Keep it out of the repository and out of shell history:
  export MOSS_API_KEY="..."
The voice is a voice_id from https://platform.moss.cn/en/docs/reference/voices-public (or a voice of your own):
  --voice <voice_id>, or export MOSS_VOICE_ID. The API field is voice_id; see docs/moss-tts.md.
"""
import argparse
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO, LIST = ROOT / 'audio', ROOT / 'audio' / 'list.json'
API = os.environ.get('MOSS_API_URL', 'https://api.mosi.cn').rstrip('/')
MODELS = {'pro': 'moss-tts-2.0-pro-preview', 'flash': 'moss-tts-2.0-flash-preview'}
# CNY 0.20 for 10,000 input characters, for both 2.0 preview models (https://platform.moss.cn/en/pricing).
PRICE_PER_10K = 0.20
PAUSE_WORD, PAUSE_DICTATION = 0.8, 1.85  # the gaps tools/make-audio.py splices between pieces

# ---------- The texts: the same sources as tools/make-audio.py ----------
# One expression with no top-level names: a name such as lines would clash with the page scripts that require() reads.
NODE = r'''(() => {
  const w = require("./words.js");
  const recorded = { ...require("./lesson.js").LESSON_LINES, ...require("./lesson-bar.js").BAR_LINES, ...require("./lesson-share.js").SHARE_LINES,
    ...require("./lesson-place.js").PLACE_LINES, ...require("./lesson-times.js").TIMES_LINES, ...require("./lesson-pay.js").PAY_LINES };
  const res = { WORDS: w.WORDS, SENTENCES: w.SENTENCES, LINES: recorded };
  if (process.argv.includes("--all")) {
    const banks = [require("./lesson-maths.js"), require("./lesson-maths-2.js"), require("./lesson-maths-3.js")];
    const mathLines = Object.assign({}, ...banks.map(b => Object.assign({}, ...Object.values(b).map(l => l.lines))));
    const english = [...require("./lesson-english.js").ENGLISH_LESSONS, ...require("./lesson-english-2.js").ENGLISH_LESSONS_2,
      ...require("./lesson-reading.js").READING_LESSONS, ...require("./lesson-writing.js").WRITING_LESSONS];
    const englishLines = Object.assign({}, ...english.map(l => l.lines));
    const { LISTEN_LINES } = require("./tools/listen-lines.js");
    res.MORE = { ...mathLines, ...englishLines, ...LISTEN_LINES };
    res.MORE_GROUPS = [
      ["maths lesson lines", Object.keys(mathLines)],
      ["english lesson lines", Object.keys(englishLines)],
      ["read-aloud lines", Object.keys(LISTEN_LINES).filter(k => k.startsWith("listen-read-"))],
      ["listening sentences", Object.keys(LISTEN_LINES).filter(k => k.startsWith("listen-story-"))],
    ];
    res.COUNTS = { mathsLessons: banks.length, englishLessons: english.length };
  }
  process.stdout.write(JSON.stringify(res));
})();
'''


def load_texts(with_all):
    """The same words, sentences and lesson lines that tools/make-audio.py reads, plus the rest when asked."""
    cmd = ['node', '-e', NODE, '--'] + (['--all'] if with_all else [])
    data = json.loads(subprocess.check_output(cmd, cwd=ROOT))
    words = data['WORDS']  # word: [word, sentence]
    sentences = {s['id']: s['text'] for s in data['SENTENCES']}
    lines = data['LINES']
    texts, kinds = {}, {}
    for name, sentence in words.items():
        texts[name] = [name, sentence]
        kinds[name] = 'words'
    for name, text in sentences.items():
        texts[name] = text
        kinds[name] = 'dictation'
    for name, text in lines.items():
        texts[name] = text
        kinds[name] = 'lesson lines'
    if with_all:
        for name, text in data['MORE'].items():
            if name not in texts:
                texts[name] = text
        for label, names in data['MORE_GROUPS']:
            for name in names:
                if name in texts:
                    kinds[name] = label
    return texts, kinds, set(sentences)


def recorded_names(texts):
    """The set that has a recording today: the files in audio/list.json."""
    if not LIST.exists():
        sys.exit(f'{LIST} is missing: run with --all, or pass file names')
    files = json.loads(LIST.read_text()).get('files', {})
    unknown = [n for n in files if n not in texts]
    if unknown:
        sys.exit(f'list.json names texts that are no longer there: {", ".join(unknown)} (re-run tools/make-audio.py first)')
    return set(files)


def input_for(name, text, sentences):
    """What is sent to MOSS for one file. [pause Ns] is the 2.0 pause syntax, so one file is still one request:
    a word \"Cake. We put six candles on the cake. Cake.\", a dictation sentence twice, a lesson line once."""
    if isinstance(text, list):
        word, sentence = text[0], text[1]
        cap = word[:1].upper() + word[1:]
        return f'{cap}. [pause {PAUSE_WORD}s] {sentence} [pause {PAUSE_WORD}s] {cap}.'
    if name in sentences:  # dictation: read twice, as make-audio.py does
        return f'{text} [pause {PAUSE_DICTATION}s] {text}'
    return str(text)


def chars(text):
    return len(text)


def words_in(text):
    return len(text.split())


def sample(items, n):
    """n items spread over the groups, so a short listen covers words, sentences and a lesson line."""
    picked, groups = [], {}
    for name in items:
        groups.setdefault(name[1], []).append(name[0])
    order = list(groups)
    while len(picked) < n and any(groups[g] for g in order):
        for g in order:
            if groups[g] and len(picked) < n:
                picked.append((groups[g].pop(0), g))
    chosen = {name for name, _ in picked}
    return [x for x in items if x[0] in chosen]


def request_speech(text, model, voice_id, key, language, retries, timeout):
    body = json.dumps({'model': model, 'input': text, 'voice_id': voice_id, 'language': language, 'response_format': 'mp3'}).encode()
    headers = {'Authorization': f'Bearer {key}', 'Content-Type': 'application/json', 'Accept': 'audio/mpeg'}
    last = None
    for attempt in range(1, retries + 1):
        try:
            req = urllib.request.Request(API + '/v1/audio/speech', data=body, headers=headers, method='POST')
            with urllib.request.urlopen(req, timeout=timeout) as r:
                audio = r.read()
                kind = r.headers.get('content-type', '')
            if not audio:
                raise RuntimeError('the server sent an empty body')
            if audio[:1] == b'{':
                raise RuntimeError('the server sent JSON instead of audio: ' + audio[:300].decode('utf-8', 'replace'))
            return audio, kind
        except urllib.error.HTTPError as e:
            detail = e.read()[:400].decode('utf-8', 'replace').strip()
            last = f'HTTP {e.code}: {detail}'
            if e.code in (400, 401, 403, 404):
                break  # the request or the key is wrong: trying again will not help
            if e.code == 429 or 500 <= e.code < 600:
                pass  # too many requests or their side: wait and try again
            else:
                break
        except (urllib.error.URLError, TimeoutError, OSError, RuntimeError) as e:
            last = str(e)
        if attempt < retries:
            wait = 2 * 2 ** (attempt - 1)
            print(f'  try {attempt} failed ({last}); waiting {wait}s', flush=True)
            time.sleep(wait)
    raise RuntimeError(last or 'the request failed')


def main():
    ap = argparse.ArgumentParser(description='Offline MOSS-TTS-2.0 audio for the AI-tutor static site.')
    ap.add_argument('names', nargs='*', help='file names to make (default: what is there, or all missing)')
    ap.add_argument('--dry-run', action='store_true', help='list the files, characters and cost; no network')
    ap.add_argument('--all', action='store_true', help='all texts that are read aloud, not only the ones recorded today')
    ap.add_argument('--sample', type=int, metavar='N', help='make only N lines, into audio-samples/')
    ap.add_argument('--force', action='store_true', help='make files again that are already there')
    ap.add_argument('--model', choices=sorted(MODELS), default='pro', help='pro (best) or flash (fast); same price')
    ap.add_argument('--voice', default=os.environ.get('MOSS_VOICE_ID'), help='voice_id (default: $MOSS_VOICE_ID)')
    ap.add_argument('--language', default='English', help='pronunciation language (pro recommends it); default English')
    ap.add_argument('--out', help='folder to write to (default audio/, audio-samples/ with --sample, audio-moss/ with --all)')
    ap.add_argument('--retries', type=int, default=3, help='tries for one file (default 3)')
    ap.add_argument('--delay', type=float, default=0.9, help='seconds between requests, to stay under 70 a minute (default 0.9)')
    ap.add_argument('--timeout', type=int, default=120, help='seconds for one request (default 120)')
    args = ap.parse_args()

    texts, kinds, sentences = load_texts(args.all)
    if args.names:
        unknown = set(args.names) - set(texts)
        if unknown:
            sys.exit(f'Not in words.js or a lesson: {", ".join(sorted(unknown))}')
        names = list(dict.fromkeys(args.names))
    elif args.all:
        names = list(texts)
    else:
        keep = recorded_names(texts)
        names = [n for n in texts if n in keep]

    items = [(n, kinds[n], input_for(n, texts[n], sentences)) for n in names]
    out = Path(args.out) if args.out else ROOT / ('audio-samples' if args.sample is not None else 'audio-moss' if args.all else 'audio')
    if args.sample is not None:
        items = sample(items, args.sample)

    model = MODELS[args.model]
    print(f'{len(items)} files, model {model}, writing to {out.relative_to(ROOT) if out.is_relative_to(ROOT) else out}'
          f'{", dry run" if args.dry_run else ""}')

    # Per group, so the numbers can be checked against docs/moss-tts.md
    by_group = {}
    for name, g, text in items:
        row = by_group.setdefault(g, dict(files=0, chars=0, words=0, zh=0, done=0))
        row['files'] += 1
        row['chars'] += chars(text)
        row['words'] += words_in(text)
        row['zh'] += sum(1 for c in text if '\u4e00' <= c <= '\u9fff')
    for g, row in by_group.items():
        print(f'  {g:<16} {row["files"]:>5} files  {row["chars"]:>8} chars  {row["words"]:>7} words'
              + (f'  {row["zh"]} 汉字' if row['zh'] else ''))

    todo, skipped = [], 0
    for name, g, text in items:
        path = out / f'{name}.mp3'
        if path.exists() and path.stat().st_size > 0 and not args.force:
            skipped += 1
            continue
        todo.append((name, g, text, path))

    total_chars = sum(chars(t) for _, _, t in items)
    print(f'\n{len(todo)} to make, {skipped} already there and skipped. {total_chars} characters to send in all'
          f' ({total_chars / 1e4:.2f} 万字), about ¥{total_chars / 1e4 * PRICE_PER_10K:.3f} at ¥{PRICE_PER_10K}/万字'
          f' (pro and flash are the same price).')

    if args.dry_run:
        print('\nWould write:')
        for name, g, text in items:
            mark = 'skip' if (out / f'{name}.mp3').exists() and not args.force else 'make'
            print(f'  {mark}  {out.name}/{name}.mp3  {chars(text):>5} 字  {g}')
        print(f'\n{len(items)} files, {total_chars} characters, about ¥{total_chars / 1e4 * PRICE_PER_10K:.3f}. Nothing was sent.')
        return

    if not todo:
        print('Nothing to do.')
        return

    key = os.environ.get('MOSS_API_KEY', '').strip()
    if not key:
        sys.exit('MOSS_API_KEY is not set. export MOSS_API_KEY="..." (never put the key in a file or the repository).')
    if not args.voice:
        sys.exit('No voice. Pass --voice <voice_id>, or export MOSS_VOICE_ID. '
                 'A voice_id comes from https://platform.moss.cn/en/docs/reference/voices-public')
    out.mkdir(parents=True, exist_ok=True)

    sent, made = 0, 0
    for i, (name, g, text, path) in enumerate(todo, 1):
        n = chars(text)
        try:
            audio, kind = request_speech(text, model, args.voice, key, args.language, args.retries, args.timeout)
        except RuntimeError as e:
            sys.exit(f'{i}/{len(todo)} {name} failed: {e}\nStopped. What was made stays, and the next run goes on from here.')
        tmp = path.with_suffix('.mp3.part')
        tmp.write_bytes(audio)
        tmp.replace(path)
        sent += n
        made += 1
        print(f'  {i}/{len(todo)} {name}.mp3  {n} 字  {len(audio) / 1024:.1f} KB  {kind}', flush=True)
        if i < len(todo) and args.delay > 0:
            time.sleep(args.delay)

    print(f'\n{made} files made, {sent} characters sent, about ¥{sent / 1e4 * PRICE_PER_10K:.3f} at ¥{PRICE_PER_10K}/万字'
          f' ({sent / 1e4:.2f} 万字).')


if __name__ == '__main__':
    main()
