"""Records the story voices: one small mp3 for every line in stories-data.js.

    python art/record_voices.py FOLDER_WITH_LIB_AND_MODEL [story]

The voices are made by Kokoro-82M (Apache 2.0) through kokoro-onnx. FOLDER needs
kokoro-lib (pip install --target) and kokoro-model (kokoro-v1.0.onnx, voices-v1.0.bin).
"""
import json
import re
import sys
import types
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TOOLS = Path(sys.argv[1])
sys.path.insert(0, str(TOOLS / "kokoro-lib"))
# phonemizer loads these for features that are not used here
for name, parts in {"segments": ("Tokenizer", "Profile"), "joblib": ("Parallel", "delayed")}.items():
    fake = types.ModuleType(name)
    for part in parts:
        setattr(fake, part, None)
    sys.modules[name] = fake

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from kokoro_onnx import Kokoro

# How high the voice is (1 = as it comes) and how fast it talks.
SOUND = {"story": (1, 0.95), "dot": (1.16, 0.98), "moon": (0.86, 0.82), "sheep": (1.1, 0.9), "bao": (1.24, 0.98),
         "gull": (0.95, 1), "whale": (0.72, 0.85), "gran": (1, 0.9), "bruno": (0.88, 0.92), "fox": (1.12, 0.92),
         "hare": (1.26, 1.05), "owl": (0.95, 1)}
# Noises, written so that they are said and not spelled.
SAY = {"Hoooonk... shoo. Hoooonk... shoo.": "Honnnk, shooo. Honnnk, shooo.", "Hoooonk... shoo.": "Honnnk, shooo.",
       "Baaaad niiiight!": "Baaad night!", "Ah... ahh... AHHH...": "Ah, ahh, ahhh!", "CHOOOOOO!": "Achoo!",
       "I AM the dumpling! WAAAAAH!": "I am the dumpling! Waaah!", "AAAAAAAAH!": "Aaaah!", "BOOF!": "Boof!",
       "I am not even a little bit tir...": "I am not even a little bit tie", "And then the sky went...": "And then, the sky went"}


def words(text):
    text = SAY.get(text, text)
    text = re.sub(r"\b[A-Z]{2,}\b", lambda w: w[0].lower(), text)  # shouting is not spelling
    return text.replace("...", ",")


def trim(x, rate):
    loud = np.flatnonzero(np.abs(x) > 0.012)
    x = x[max(0, loud[0] - rate // 30): loud[-1] + rate // 8].copy()
    n = rate // 100
    x[:n] *= np.linspace(0, 1, n)
    x[-n * 3:] *= np.linspace(1, 0, n * 3)
    return x


def main():
    data = (ROOT / "stories-data.js").read_text(encoding="utf-8")
    cast = json.loads(data.split("const CAST = ")[1].split(";\nconst STORIES")[0])
    books = json.loads(data.split("const STORIES = ")[1].rstrip().rstrip(";"))
    talker = Kokoro(str(TOOLS / "kokoro-model/kokoro-v1.0.onnx"), str(TOOLS / "kokoro-model/voices-v1.0.bin"))
    out = ROOT / "audio/stories"
    out.mkdir(parents=True, exist_ok=True)
    for book in books:
        if len(sys.argv) > 2 and book["key"] != sys.argv[2]:
            continue
        for p, page in enumerate(book["pages"], 1):
            for n, (who, text, *_) in enumerate(page, 1):
                high, fast = SOUND[who]
                voice = cast[who]["voice"]
                x, rate = talker.create(words(text), voice=voice, speed=fast / high, lang="en-gb" if voice[0] == "b" else "en-us")
                x = np.asarray(x, dtype=np.float64).ravel()
                x = trim(resample_poly(x, 100, round(high * 100)), rate)
                level = np.sqrt(np.mean(x[np.abs(x) > 0.02] ** 2))
                x = np.tanh(x * 0.16 / level * 1.1) * 0.95  # all lines equally loud
                sf.write(out / f"{book['key']}{p}-{n}.mp3", x, rate, format="MP3")
                print(f"{book['key']}{p}-{n} {who:6} {len(x) / rate:5.2f}s  {words(text)}", flush=True)


main()
