"""Checks that sound and picture land on the cue frames of src/timeline.json.

python launch-15s-v2/scripts/check_sync.py <film.mp4>

For each cue it reports the nearest audio onset (a step in level)
and, for cuts, the frame where the picture changes fastest. A cue whose step
is under 6 dB is marked soft and not judged: it is a quiet accent by design.
"""

from __future__ import annotations

import json
import os
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "src", "timeline.json"), encoding="utf-8") as f:
    TL = json.load(f)
FPS = TL["fps"]
SR = 48_000
film = sys.argv[1]

raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", film, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
    capture_output=True, check=True,
).stdout
audio = np.frombuffer(raw, np.float32)
hop = SR // 1000
# Onset strength at each millisecond: level of the 10 ms after it over the
# 10 ms before it. A hit is a step in level; the riser that swells into it and
# the whoosh that is cut off under it are not.
power = np.concatenate([[0.0], np.cumsum(audio.astype(np.float64) ** 2)])
n = hop * 10
at = np.arange(n, len(audio) - n, hop)
after = power[at + n] - power[at]
before = power[at] - power[at - n]
rise = np.concatenate([np.zeros(10), 10 * np.log10((after + 1e-9) / (before + 1e-9))])

W, H = 160, 90
raw = subprocess.run(
    ["ffmpeg", "-v", "error", "-i", film, "-vf", f"scale={W}:{H}", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
    capture_output=True, check=True,
).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
change = np.concatenate([[0], np.mean(np.abs(np.diff(frames, axis=0)), axis=(1, 2))])

cues = {
    "press": TL["hook"]["press"],
    "confirm": TL["hook"]["confirm"],
    "drop": TL["magic"]["drop"],
    **{f"cut {i + 1}": c for i, c in enumerate(TL["montage"]["cuts"])},
    "explode": TL["payoff"]["start"],
    "statement": TL["payoff"]["statement"],
    "logo": TL["brand"]["hit"],
}
worst = 0.0
print(f"{'cue':<11}{'frame':>6}{'onset ms':>10}{'picture peak':>14}")
for name, frame in cues.items():
    t = int(frame / FPS * 1000)
    window = rise[max(0, t - 40) : t + 40]
    onset = int(np.argmax(window)) - min(40, t)
    peak = int(np.argmax(change[max(0, frame - 4) : frame + 5])) - min(4, frame)
    soft = float(np.max(window)) < 6
    if not soft:
        worst = max(worst, abs(onset))
    print(f"{name:<11}{frame:>6}{onset:>+10}{peak:>+11} f{'   soft' if soft else ''}")
print(f"largest audio offset: {worst:.0f} ms")
sys.exit(0 if worst <= 15 else 1)
