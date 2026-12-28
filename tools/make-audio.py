"""Makes the audio files for the spelling words and dictation sentences in words.js, and for what the teacher says in the lessons (LESSONS below).

  python tools/make-audio.py             only what is missing, or whose text has changed
  python tools/make-audio.py --all       everything again
  python tools/make-audio.py cake a5     new takes for these files only

Needs a Mac with an Apple chip, node, ffmpeg and Python 3.12 with:
  pip install mlx-audio==0.6.13 faster-whisper==1.2.1 "misaki[en]==0.9.4" praat-parselmouth pyloudnorm scipy soundfile "torch<2.10"
  python -m spacy download en_core_web_sm
Models are downloaded on first use (about 4 GB). Takes are kept in a temporary folder, so a stopped run can go on.
It never plays any sound.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
import mlx.core as mx, numpy as np, parselmouth, pyloudnorm, soundfile as sf
from faster_whisper import WhisperModel
from misaki import en
from mlx_audio.tts.utils import load_model
from scipy.signal import resample_poly

# ---------- The voice ----------
# Nobody's real voice: Qwen3-TTS-12Hz-1.7B-VoiceDesign made tools/voice-teacher.wav from this description, reading REF_TEXT.
# "A warm, patient Australian woman in her thirties, a primary school teacher reading aloud to young children. Natural Australian accent,
#  gentle smile in the voice, clear pronunciation, lively natural ups and downs in pitch, unhurried pace."
# The same seed does not give the same voice again, so the file is kept. The Base model reads everything in that voice.
VOICE = 'teacher'
MODEL = 'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16'
REF_TEXT = 'Hello everyone! Come and sit down with me. Today we are going to read a lovely story, and then we will write some words together. Are you ready?'

ROOT = Path(__file__).resolve().parent.parent
AUDIO, LIST = ROOT / 'audio', ROOT / 'audio' / 'list.json'
WORK = Path(tempfile.gettempdir()) / 'ai-tutor-audio' / VOICE
SR, TAKES, MOST = 24000, 3, 12
# Dictation pace in syllables a second, pauses left out: "The old clock is very loud." in the sample the parents heard.
# Every sentence is slowed down to it, never sped up. Below SLOWEST the voice sounds thin. More than FASTEST is too fast to write along.
PACE, SLOWEST = 3.54, .72
FASTEST = PACE * 1.15


# The start of the name of a line, and where the lines are. A file whose line is not in one of these is deleted.
LESSONS = dict(lesson=('lesson.js', 'LESSON_LINES'), bar=('lesson-bar.js', 'BAR_LINES'), share=('lesson-share.js', 'SHARE_LINES'),
               place=('lesson-place.js', 'PLACE_LINES'), times=('lesson-times.js', 'TIMES_LINES'), pay=('lesson-pay.js', 'PAY_LINES'),
               # listen=('tools/listen-lines.js', 'LISTEN_LINES'), # reading aloud and the stories. Only after the parents said yes: docs/to-record.md
               )

SMALLER = 'place-', 'times-', 'pay-', 'listen-' # 48 kbit/s, so that all recordings together stay below 16 MB

# ---------- Listening ----------
g2p = en.G2P(trf=False, british=True, fallback=None)
whisper = {}

def sounds(text):
    """How the text sounds, so that right and write count as the same."""
    text = re.sub(r'[“”".,:!?]', ' ', text.replace('’', "'")).lower()
    text = ' '.join(text.split())
    said = g2p(text)[0]
    return re.sub(r'[ˈˌ\s]', '', text if '❓' in said else said)

def hear(a):
    """What two Whisper models hear: [(text, sureness), ...]"""
    if not whisper:
        for size in ('small', 'base'): whisper[size] = WhisperModel(size, device='mps', compute_type='float16')
    quiet = np.zeros(8000, np.float32)
    a = np.concatenate([quiet, resample_poly(a, 16000, SR).astype(np.float32), quiet])
    out = []
    for model in whisper.values():
        parts = list(model.transcribe(a, language='en', beam_size=5, temperature=0, condition_on_previous_text=False)[0])
        out.append((' '.join(p.text.strip() for p in parts), min([p.avg_logprob for p in parts], default=-9)))
    return out

def levels(a):
    f = SR // 100
    return np.sqrt(np.mean(a[:len(a) // f * f].reshape(-1, f) ** 2, 1))

def pauses(a):
    """Silent stretches inside the clip, in hundredths of a second: [(length, middle), ...]"""
    e = levels(a)
    on = np.flatnonzero(e >= e.max() * .03)
    return [(int(q - p - 1), int(p + q) // 2) for p, q in zip(on, on[1:]) if q - p > 1]

SYLLABLE = '[ɪʊ]ə|[AIOQWYɑɒɐəɛɜɪiuʊʌɔæaᵊᵻ]|(?<=t)n(?=z|$)' # vowels, and the end of buttons

def rate(a, text):
    """Syllables a second while speaking. Silences of 0.15 s or more are pauses; shorter ones belong to sounds like t and k."""
    e = levels(a)
    on = np.flatnonzero(e >= e.max() * .03)
    speaking = on[-1] - on[0] + 1 - sum(p for p, _ in pauses(a) if p >= 15)
    return len(re.findall(SYLLABLE, sounds(text))) / speaking * 100

def trim(a):
    e = levels(a)
    on, f = np.flatnonzero(e > e.max() * .01), SR // 100
    a = a[max(0, on[0] - 6) * f:(on[-1] + 13) * f].copy()
    a[:f] *= np.linspace(0, 1, f); a[-4 * f:] *= np.linspace(1, 0, 4 * f)
    return a

def pitch(a):
    p = parselmouth.Sound(a.astype(float), SR).to_pitch(.01, 100, 500).selected_array['frequency']
    return float(np.median(p[p > 0])) if (p > 0).any() else 0

def examine(a, text):
    heard = hear(a)
    return dict(ok=sum(sounds(t) == sounds(text) for t, _ in heard), sure=float(sum(s for _, s in heard)), heard=[t for t, _ in heard],
                seconds=len(a) / SR, pace=len(a) / SR / len(sounds(text)), pitch=pitch(a), gap=max([p for p, _ in pauses(a)], default=0))


# ---------- Speaking ----------
speaker = None

def speak(text, seed):
    global speaker
    if not speaker: speaker = load_model(MODEL)
    mx.random.seed(seed)
    parts = list(speaker.generate(text=text, ref_audio=str(ROOT / 'tools' / f'voice-{VOICE}.wav'), ref_text=REF_TEXT, lang_code='english'))
    return np.concatenate([np.asarray(p.audio, np.float32).reshape(-1) for p in parts])

def take(name, text, n):
    """One reading, cut into its pieces and checked. A word is read as "Cake. We put six candles on the cake. Cake."."""
    file = WORK / f'{name}-{n}.json'
    if file.exists(): return json.loads(file.read_text())
    word = isinstance(text, list)
    a = speak(f'{text[0].capitalize()}. {text[1]} {text[0].capitalize()}.' if word else text, 1000 + n)
    e = levels(a)
    out = dict(cut=bool(max(e[:2].max(), e[-2:].max()) > e.max() * .05), pieces=[])
    pieces = [(text, a)]
    if word:
        first = max([p for p in pauses(a) if p[1] < len(e) * .45], default=(0, 0))
        last = max([p for p in pauses(a) if p[1] > len(e) * .55], default=(0, 0))
        f = SR // 100
        out['cut'] |= min(first[0], last[0]) < 16 # the words run into each other
        pieces = [] if min(first[0], last[0]) < 4 else [(text[0], a[:first[1] * f]), (text[1], a[first[1] * f:last[1] * f]), (text[0], a[last[1] * f:])]
    for i, (t, piece) in enumerate(pieces):
        piece = trim(piece)
        sf.write(WORK / f'{name}-{n}-{i}.wav', piece, SR)
        out['pieces'].append(dict(file=f'{name}-{n}-{i}.wav', **examine(piece, t)))
    file.write_text(json.dumps(out, ensure_ascii=False))
    return out


# ---------- Choosing ----------
def slowing(file, text):
    """How fast this take is, and how much to slow it down for dictation."""
    fast = rate(sf.read(WORK / file, dtype='float32')[0], text)
    return fast, min(1, max(SLOWEST, PACE / fast))

def choose(takes, single, middle, dictation=None):
    """The best piece and what is wrong with it. single: a word on its own, otherwise a sentence. dictation: the text, if it is one."""
    options = []
    for t in takes:
        if not t['pieces']: continue
        whole = t['pieces'][len(t['pieces']) // 2]
        for i, p in enumerate(t['pieces']):
            if (len(t['pieces']) == 3 and i != 1) != single: continue
            off = abs(12 * np.log2(whole['pitch'] / middle['pitch'])) if whole['pitch'] else 99
            wrong = []
            if p['ok'] < 2: wrong.append('heard as ' + ' / '.join(p['heard']))
            if t['cut']: wrong.append('may be cut off')
            if off > 3: wrong.append(f'pitch {off:.1f} semitones away')
            if single and not .3 <= p['seconds'] <= 1.4: wrong.append(f'length {p["seconds"]:.2f} s')
            extra = 0
            if dictation:
                fast, tempo = slowing(p['file'], dictation)
                extra = 2 * (1 - tempo) + 30 * max(0, fast * tempo / PACE - 1) # the less slowing down, the better it sounds
                if fast * tempo > FASTEST: wrong.append(f'{fast * tempo:.2f} syllables a second')
                if fast < PACE * .7: wrong.append(f'only {fast:.2f} syllables a second')
            elif not single and not .7 <= p['pace'] / middle['pace'] <= 1.4: wrong.append(f'speed {middle["pace"] / p["pace"]:.2f} times the usual')
            if not single and p['gap'] > 60: wrong.append(f'pause of {p["gap"] / 100:.1f} s')
            options.append((len(wrong), -p['ok'], off / 3 - p['sure'] + extra, p['file'], wrong))
    return min(options) if options else (9, 0, 0, None, ['no usable take'])

def breathless(a):
    """Cuts a long breath before the first sound down to 0.15 s."""
    e, f = levels(a), SR // 100
    start = int(np.argmax(e >= e.max() * .03))
    if start <= 30: return a
    a = a[(start - 15) * f:].copy()
    a[:5 * f] *= np.linspace(0, 1, 5 * f)
    return a

def even(a):
    """Same loudness for every piece. Short words are repeated for measuring, which needs 0.4 s."""
    long = np.concatenate([a] * int(np.ceil(SR / len(a))))
    return a * 10 ** ((-19 - pyloudnorm.Meter(SR).integrated_loudness(long)) / 20)

def once(name):
    """What the teacher says in the lesson is read once. Dictation is read twice."""
    return name.startswith(tuple(f'{key}-' for key in LESSONS))

def build(name, text, files):
    """word, 0.8 s, sentence, 0.8 s, word   or   slow sentence, 2 s, the same again   or   slow sentence once"""
    parts = []
    for f in files:
        a = sf.read(WORK / f, dtype='float32')[0]
        if isinstance(text, str) and (tempo := slowing(f, text)[1]) < 1:
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', WORK / f, '-af', f'atempo={tempo:.4f}', WORK / 'slow.wav'], check=True)
            a = sf.read(WORK / 'slow.wav', dtype='float32')[0]
        parts.append(even(breathless(a)))
    order, gap = (parts + parts[:1], .65) if isinstance(text, list) else (parts * (1 if once(name) else 2), 1.85) # each piece has about 0.15 s of quiet of its own
    out = [np.zeros(int(SR * .1))]
    for i, p in enumerate(order): out += [np.zeros(int(SR * gap))] * bool(i) + [p]
    sf.write(WORK / 'whole.wav', np.concatenate(out), SR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', WORK / 'whole.wav', '-af', 'alimiter=limit=0.84:level=false', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags', '+bitexact',
                    '-ac', '1', '-c:a', 'aac', '-b:a', '48k' if name.startswith(SMALLER) else '64k', '-movflags', '+faststart', AUDIO / f'{name}.m4a'], check=True)

def finished(name, text):
    """The finished file. Of a sentence only the first reading: Whisper writes a repeated sentence only once."""
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', AUDIO / f'{name}.m4a', WORK / 'done.wav'], check=True)
    a = sf.read(WORK / 'done.wav', dtype='float32')[0]
    return a[:len(a) // 2] if isinstance(text, str) and not once(name) else a

def recheck(name, text):
    """Listen once more to the finished file."""
    heard, want = hear(finished(name, text)), sounds(f'{text[0]} {text[1]} {text[0]}' if isinstance(text, list) else text)
    return [] if any(sounds(t) == want for t, _ in heard) else ['finished file heard as ' + ' / '.join(t for t, _ in heard)]


def main():
    args = sys.argv[1:]
    lines = ', '.join(f'...require("./{file}").{name}' for file, name in LESSONS.values())
    WORDS, SENTENCES, LINES = json.loads(subprocess.check_output(['node', '-p', f'const w = require("./words.js"); JSON.stringify([w.WORDS, w.SENTENCES, {{ {lines} }}])'], cwd=ROOT))
    texts = {**{w: [w, s] for w, s in WORDS.items()}, **{s['id']: s['text'] for s in SENTENCES}, **LINES}
    if unknown := set(args) - {'--all', *texts}: sys.exit(f'Not in words.js or a lesson: {", ".join(unknown)}')
    old = json.loads(LIST.read_text()) if LIST.exists() else {}
    if old.get('voice') != VOICE: old = {}
    if '--all' in args: shutil.rmtree(WORK, ignore_errors=True); old = {}
    WORK.mkdir(parents=True, exist_ok=True); AUDIO.mkdir(exist_ok=True)
    done = old.get('files', {})
    todo = [n for n in texts if n in args] or [n for n in texts if done.get(n) != texts[n] or not (AUDIO / f'{n}.m4a').exists()]

    # Takes of an older text, or of a file that has to be made again, do not count.
    start = {}
    for n in todo:
        note = WORK / f'{n}.text'
        known = json.loads(note.read_text()) if note.exists() else dict(text=texts[n], start=0)
        if known['text'] != texts[n] or n in args:
            known = dict(text=texts[n], start=1 + max([int(f.stem.rsplit('-', 1)[1]) for f in WORK.glob(f'{n}-*.json')], default=-1))
        note.write_text(json.dumps(known)); start[n] = known['start']

    takes = {}
    for i, n in enumerate(todo):
        takes[n] = [take(n, texts[n], start[n] + t) for t in range(TAKES)]
        print(f'{i + 1}/{len(todo)} {n}', flush=True)
    middle = old.get('middle') or {k: float(np.median([t['pieces'][len(t['pieces']) // 2][k] for ts in takes.values() for t in ts if t['pieces']])) for k in ('pitch', 'pace')}

    unsure, more = {}, []
    for n in todo:
        pick = lambda: [choose(takes[n], single, middle) for single in (True, False)] if isinstance(texts[n], list) else [choose(takes[n], False, middle, texts[n])]
        best = pick()
        if any(b[4] for b in best): more.append(n)
        while any(b[4] for b in best) and len(takes[n]) < MOST:
            takes[n].append(take(n, texts[n], start[n] + len(takes[n])))
            best = pick()
        build(n, texts[n], [b[3] for b in best])
        if wrong := [w for b in best for w in b[4]] + recheck(n, texts[n]): unsure[n] = wrong
        done[n] = texts[n]
        LIST.write_text(json.dumps(dict(voice=VOICE, middle=middle, files={k: done[k] for k in texts if k in done}), ensure_ascii=False, indent=1) + '\n')
    for f in AUDIO.glob('*.m4a'):
        if f.stem not in texts: f.unlink()

    size = sum(f.stat().st_size for f in AUDIO.glob('*.m4a'))
    print(f'{len(todo)} made, {len(todo) - len(more)} from the first {TAKES} takes, {len(more)} needed more: {" ".join(more)}\n{size / 1e6:.2f} MB in all')
    speeds = {n: rate(finished(n, t), t) for n, t in done.items() if isinstance(t, str)}
    order = sorted(speeds, key=speeds.get)
    show = lambda names: ', '.join(f'{n} {speeds[n]:.2f}' for n in names)
    print(f'Sentences in syllables a second, {PACE} wanted, {FASTEST:.2f} at most. Slowest: {show(order[:3])}. Fastest: {show(order[-3:])}.')
    print(f'Too fast: {show([n for n in order if speeds[n] > FASTEST]) or "none"}')
    print(f'Please listen to {len(unsure)}:')
    for n, wrong in unsure.items(): print(f'  {n}.m4a: {"; ".join(wrong)}')


if __name__ == '__main__': main()
