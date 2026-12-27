"""Turn src/data/tour.json into public/tour/<id>.mp3 with the Kokoro voice model.

    python3 -m venv /tmp/tts && /tmp/tts/bin/pip install kokoro-onnx lameenc
    # Model files: github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
    /tmp/tts/bin/python scripts/make-tour-audio.py kokoro-v1.0.onnx voices-v1.0.bin [voice]
"""
import json
import sys
from pathlib import Path

import lameenc
import numpy as np
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
# Spelled for the voice only; captions keep the real spelling.
SAY = {"Shubhendu": "Shoobhendoo", "Shubu": "Shooboo", "Sony LIV": "Sony Liv", "ODKART": "O D Cart"}

model, voices = sys.argv[1:3]
voice = sys.argv[3] if len(sys.argv) > 3 else "bm_george"
kokoro = Kokoro(model, voices)

for stop in json.loads((ROOT / "src/data/tour.json").read_text()):
    text = stop["text"]
    for written, spoken in SAY.items():
        text = text.replace(written, spoken)
    samples, rate = kokoro.create(text, voice=voice, speed=0.92, lang="en-gb" if voice[0] == "b" else "en-us")
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16).tobytes()
    (ROOT / "public/tour" / f"{stop['id']}.mp3").write_bytes(encoder.encode(pcm) + encoder.flush())
    print(f"{stop['id']}: {len(samples) / rate:.1f}s", flush=True)
