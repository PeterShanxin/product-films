"""Score and sound design for launch-glyphs, synthesised from scratch.

An original piece for this film's 20 s clock: E minor, a broken beat, 3-3-2
chord stabs and a lead line the logo answers in G major. The primitives and
the mixdown come from launch-15s-v2/audio/synth.py; the score is new. Every
cue comes from audio/score.json, the table the picture reads. Output:
launch-glyphs/public/audio/soundtrack.wav (48 kHz, 24-bit stereo, 20 s).
"""

from __future__ import annotations

import json
import os
import re
import subprocess
import wave
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt, sosfilt_zi

SR = 48_000
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with open(os.path.join(ROOT, "audio", "score.json"), encoding="utf-8") as score_file:
    SCORE = json.load(score_file)
CUE = SCORE["cues"]
DURATION = float(SCORE["seconds"])
N = int(DURATION * SR)
BEAT = 60 / SCORE["bpm"]
RNG = np.random.default_rng(11)


def note(name: str) -> float:
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
             "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


class Bus:
    def __init__(self) -> None:
        self.buf = np.zeros((2, N + SR * 4), np.float64)

    def add(self, t: float, sig: np.ndarray, gain: float = 1.0, pan: float | np.ndarray = 0.0) -> None:
        start = int(round(t * SR))
        if start >= N or len(sig) == 0:
            return
        end = min(start + len(sig), self.buf.shape[1])
        sig = sig[: end - start] * gain
        if isinstance(pan, np.ndarray):
            pan = pan[: end - start]
        angle = (np.asarray(pan) + 1) * np.pi / 4
        self.buf[0, start:end] += sig * np.cos(angle)
        self.buf[1, start:end] += sig * np.sin(angle)

    def add_stereo(self, t: float, left: np.ndarray, right: np.ndarray, gain: float = 1.0) -> None:
        start = int(round(t * SR))
        end = min(start + len(left), self.buf.shape[1])
        self.buf[0, start:end] += left[: end - start] * gain
        self.buf[1, start:end] += right[: end - start] * gain

# ---------------------------------------------------------------- primitives

def layer(*sigs: np.ndarray) -> np.ndarray:
    out = np.zeros(max(len(x) for x in sigs))
    for x in sigs:
        out[: len(x)] += x
    return out


def ts(duration: float) -> np.ndarray:
    return np.arange(int(duration * SR)) / SR


def noise(duration: float) -> np.ndarray:
    return RNG.standard_normal(int(duration * SR))


def filt(sig: np.ndarray, kind: str, freq, order: int = 2) -> np.ndarray:
    sos = butter(order, freq, btype=kind, fs=SR, output="sos")
    return sosfilt(sos, sig)


def sweep_filter(sig: np.ndarray, kind: str, freqs: np.ndarray, block: int = 256, width: float = 0.6) -> np.ndarray:
    """Time-varying filter: re-designed every block, state carried across."""
    out = np.zeros_like(sig)
    zi = None
    for i in range(0, len(sig), block):
        f = float(np.clip(freqs[min(i, len(freqs) - 1)], 30, SR * 0.45))
        band = [f * (1 - width / 2), min(f * (1 + width / 2), SR * 0.45)] if kind == "bandpass" else f
        sos = butter(2, band, btype=kind, fs=SR, output="sos")
        if zi is None or zi.shape != sosfilt_zi(sos).shape:
            zi = sosfilt_zi(sos) * 0
        out[i : i + block], zi = sosfilt(sos, sig[i : i + block], zi=zi)
    return out


def saw(freq: float | np.ndarray, duration: float, harmonics: int = 40) -> np.ndarray:
    t = ts(duration)
    phase = 2 * np.pi * np.cumsum(np.broadcast_to(freq, t.shape)) / SR
    base = float(np.max(freq))
    out = np.zeros_like(t)
    for k in range(1, harmonics + 1):
        if k * base > 16000:
            break
        out += np.sin(k * phase) / k
    return out * 0.6


def sine(freq: float | np.ndarray, duration: float) -> np.ndarray:
    t = ts(duration)
    return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(freq, t.shape)) / SR)


def env(duration: float, attack: float, release: float, hold: float = 0.0, curve: float = 3.0) -> np.ndarray:
    t = ts(duration)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    r = np.clip(1 - (t - attack - hold) / max(release, 1e-4), 0, 1) ** curve
    return a * np.where(t < attack + hold, 1, r)


def decay(duration: float, tau: float) -> np.ndarray:
    return np.exp(-ts(duration) / tau)


def reverb_ir(seconds: float, tone: float = 5000) -> tuple[np.ndarray, np.ndarray]:
    t = ts(seconds)
    shape = np.exp(-t / (seconds / 6.5))
    left = filt(RNG.standard_normal(len(t)), "lowpass", tone) * shape
    right = filt(RNG.standard_normal(len(t)), "lowpass", tone) * shape
    return left / np.sqrt(np.sum(left**2)), right / np.sqrt(np.sum(right**2))


# ------------------------------------------------------------------ voices

def kick(level: float = 1.0) -> np.ndarray:
    t = ts(0.5)
    pitch = 46 + 150 * np.exp(-t / 0.028)
    body = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t / 0.22)
    click = filt(noise(0.5), "highpass", 2500) * np.exp(-t / 0.003) * 0.35
    return np.tanh((body + click) * 1.6) * level


def boom(duration: float = 2.0, base: float = 38) -> np.ndarray:
    t = ts(duration)
    pitch = base + 60 * np.exp(-t / 0.08)
    body = np.sin(2 * np.pi * np.cumsum(pitch) / SR) * np.exp(-t / (duration / 3.2))
    grit = filt(noise(duration), "lowpass", 180) * np.exp(-t / 0.25) * 0.5
    return np.tanh((body + grit) * 1.4)


def clap() -> np.ndarray:
    t = ts(0.4)
    burst = np.zeros_like(t)
    for offset in (0.0, 0.011, 0.022):
        shifted = np.clip(t - offset, 0, None)
        burst += (t >= offset) * np.exp(-shifted / (0.006 if offset < 0.02 else 0.12))
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.3
    return filt(noise(0.4), "bandpass", [900, 6000]) * burst * 0.8 + tone


def hat(open_: bool = False) -> np.ndarray:
    d = 0.25 if open_ else 0.06
    return filt(noise(d), "highpass", 7500) * decay(d, 0.07 if open_ else 0.014)


def tick(freq: float = 3200, length: float = 0.02) -> np.ndarray:
    t = ts(length * 4)
    return (np.sin(2 * np.pi * freq * t) * 0.6 + filt(noise(length * 4), "highpass", 3000) * 0.4) * np.exp(-t / length * 2.5)


def mouse_click(up: bool = False) -> np.ndarray:
    t = ts(0.06)
    snap = filt(noise(0.06), "bandpass", [1800, 7000]) * np.exp(-t / 0.0022)
    body = np.sin(2 * np.pi * (1500 if up else 1100) * t) * np.exp(-t / 0.006) * 0.5
    return snap + body


def blip(freq: float, length: float = 0.07) -> np.ndarray:
    t = ts(length)
    tone = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2 * t)
    return tone * np.exp(-t / (length / 4)) * np.clip(t / 0.002, 0, 1)


def bell(freq: float, length: float = 2.5, index: float = 2.2) -> np.ndarray:
    t = ts(length)
    mod = np.sin(2 * np.pi * freq * 3.5 * t) * index * np.exp(-t / 0.35)
    tone = np.sin(2 * np.pi * freq * t + mod)
    return tone * np.exp(-t / (length / 4)) * np.clip(t / 0.003, 0, 1)


def pad(freqs: list[float], duration: float, cutoff: float = 1800, attack: float = 0.4,
        release: float = 0.6, voices: int = 5) -> tuple[np.ndarray, np.ndarray]:
    left = np.zeros(int(duration * SR))
    right = np.zeros_like(left)
    for i, f in enumerate(freqs):
        for v in range(voices):
            detune = 2 ** (((v - (voices - 1) / 2) * 7) / 1200)
            s = saw(f * detune, duration, harmonics=24)
            if (v + i) % 2:
                left += s
            else:
                right += s
    shape = env(duration, attack, release, hold=duration - attack - release, curve=1.5)
    scale = 1 / (len(freqs) * voices) ** 0.5
    return filt(left, "lowpass", cutoff) * shape * scale, filt(right, "lowpass", cutoff) * shape * scale


def whoosh(duration: float, lo: float, hi: float, pan_from: float = 0.0, pan_to: float = 0.0,
           reverse: bool = False) -> tuple[np.ndarray, np.ndarray]:
    t = np.linspace(0, 1, int(duration * SR))
    shape = np.sin(np.pi * t) ** (1.5 if not reverse else 0.8)
    if reverse:
        shape = t**3
    centre = lo * (hi / lo) ** (np.sin(np.pi * t) if not reverse else t)
    sig = sweep_filter(noise(duration), "bandpass", centre, width=0.9) * shape
    return sig, pan_from + (pan_to - pan_from) * t


def riser(duration: float, lo: float = 200, hi: float = 7000) -> np.ndarray:
    t = np.linspace(0, 1, int(duration * SR))
    air = sweep_filter(noise(duration), "bandpass", lo * (hi / lo) ** (t**1.6), width=0.7)
    tone = saw(note("D3") * 2 ** (t * 1.0), duration, harmonics=12)
    tone = filt(tone, "lowpass", 2500)
    return (air * 0.9 + tone * 0.25) * t**2.2


# -------------------------------------------------------------------- score
# E minor, a broken beat (kick on 1, the "and" of 2 and 3; snare on 2 and 4),
# chords stabbed in a 3-3-2 rhythm, and one lead line that the logo answers
# in G major. Nothing here is shared with launch-15s but the instruments.

music = Bus()
sfx = Bus()
kicks: list[float] = []

slam, relay, reel, channels = CUE["slam"], CUE["relay"], CUE["reel"], CUE["channels"]
question, press, confirm, land = CUE["question"], CUE["press"], CUE["confirm"], CUE["land"]
pull, statement, logo, name_t, tagline = CUE["pullback"], CUE["statement"], CUE["logo"], CUE["name"], CUE["tagline"]
SIX = BEAT / 4


def stab(t: float, notes: list[str], gain: float, cutoff: float = 4200, length: float = 0.5) -> None:
    l, r = pad([note(n) for n in notes], length, cutoff=cutoff, attack=0.004, release=length - 0.06, voices=7)
    music.add_stereo(t, l, r, gain)


def snare(level: float = 1.0) -> np.ndarray:
    t = ts(0.3)
    body = np.sin(2 * np.pi * np.cumsum(190 + 90 * np.exp(-t / 0.012)) / SR) * np.exp(-t / 0.055) * 0.8
    wires = filt(noise(0.3), "bandpass", [1400, 9000]) * np.exp(-t / 0.085)
    return np.tanh((body + wires) * 1.5) * level


def lead(freq: float, length: float, bright: float = 3600) -> np.ndarray:
    t = ts(length)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t) * np.clip((t - 0.12) / 0.2, 0, 1)
    sig = saw(freq * vib * 1.004, length, 30) + saw(freq * vib * 0.996, length, 30) + 0.5 * sine(freq * 2 * vib, length)
    return filt(sig, "lowpass", bright) * env(length, 0.006, length * 0.55, hold=length * 0.35, curve=2) * 0.5


def sub(freq: float, length: float) -> np.ndarray:
    shape = env(length, 0.004, length * 0.7, hold=length * 0.2, curve=2)
    return (sine(freq, length) + 0.35 * filt(saw(freq, length, 12), "lowpass", 420)) * shape


def impact(t: float, level: float = 1.0, base: float = 40, tail: float = 1.6) -> None:
    sfx.add(t, boom(tail, base), 0.7 * level)
    sfx.add(t, kick(1.0), 0.62 * level)
    sfx.add(t, filt(noise(tail * 0.7), "highpass", 3500) * decay(tail * 0.7, tail * 0.18), 0.14 * level)
    kicks.append(t)


def fill(start: float, end: float, lo: float = 0.08, hi: float = 0.3) -> None:
    t = start
    while t < end - 0.13:
        progress = (t - start) / (end - start)
        sfx.add(t, snare(), lo + (hi - lo) * progress, pan=RNG.uniform(-0.2, 0.2))
        t += SIX if progress < 0.6 else SIX / 2


# Hook: four slams climbing E minor, each with a falling brass-like growl.
SLAMS = [["E3", "B3", "E4", "G4"], ["G3", "D4", "G4", "B4"], ["A3", "E4", "A4", "C5"], ["B3", "F#4", "B4", "D#5"]]
for i, t in enumerate(slam):
    impact(t, 0.85 + 0.05 * i, base=40 + 3 * i, tail=0.9)
    sfx.add(t, snare(), 0.3)
    stab(t, SLAMS[i], 0.44 + 0.03 * i, cutoff=2800 + 700 * i, length=0.46)
    growl = filt(saw(np.geomspace(note(SLAMS[i][0]) / 2 * 1.5, note(SLAMS[i][0]) / 2, int(0.42 * SR)), 0.42, 30), "lowpass", 900) * env(0.42, 0.004, 0.36, curve=2)
    music.add(t, growl, 0.3)
    for s in (2, 3):
        sfx.add(t + s * SIX, hat(), 0.08 + 0.03 * i, pan=0.35 if s % 2 else -0.35)
sfx.add(question - 0.5, riser(0.5, 400, 7000), 0.26)

# The question: one hit, then the lead's motif arrives quietly as bells over a drone.
impact(question, 1.0, base=41, tail=2.4)
stab(question, ["E3", "B3", "E4", "G4", "B4"], 0.5, cutoff=4500, length=1.2)
l, r = pad([note("E2"), note("B2"), note("E3"), note("F#4"), note("G4")], land - question + 0.3, cutoff=950, attack=0.3, release=0.25)
music.add_stereo(question, l, r, 0.3)
MOTIF = ["B4", "E5", "G5", "E5", "G5", "B5", "A5", "G5"]
for i, n in enumerate(MOTIF):
    t = question + 0.5 + i * BEAT * 0.75
    if t < confirm - 0.3:
        sfx.add(t, bell(note(n), 1.4, 1.4), 0.07, pan=-0.3 + 0.08 * i)
for i in range(2, int((land - question) / SIX)):
    t = question + i * SIX
    if i % 2 == 0 and abs(t - press) > 0.15:
        sfx.add(t, tick(4200 if i % 4 else 3400, 0.012), 0.05 + 0.1 * i / 32, pan=0.3 if i % 4 else -0.3)
for t in (3.0, 4.0):
    sfx.add(t, kick(0.6), 0.36)
    kicks.append(t)
w, p = whoosh(0.7, 200, 3200, -0.5, 0.5)
sfx.add(2.75, w, 0.3, pan=p)

# Press, drag, let go; Enter; the scan climbs the scale into the drop.
release = press + 22 / 60
sfx.add(press, mouse_click(), 1.0, pan=-0.35)
sfx.add(press, kick(0.6), 0.4)
kicks.append(press)
drag_len = 20 / 60
glide = sine(np.linspace(520, 980, int(drag_len * SR)), drag_len) * env(drag_len, 0.05, 0.1, hold=drag_len - 0.15, curve=1)
sfx.add(press, glide, 0.05, pan=np.linspace(-0.35, 0.35, len(glide)))
sfx.add(release, mouse_click(up=True), 0.5, pan=0.35)
sfx.add(confirm, layer(mouse_click() * 0.9, sine(180, 0.05) * decay(0.05, 0.012) * 0.9), 0.6)
sfx.add(confirm, kick(0.9), 0.5)
kicks.append(confirm)
SCALE = ["E5", "G5", "A5", "B5", "D6", "E6", "G6", "A6", "B6", "D7", "E7"]
for i in range(11):
    sfx.add(confirm + 0.08 + (i + 0.5) / 11 * 0.8, blip(note(SCALE[i]), 0.06), 0.08, pan=-0.6 + 1.2 * (i + 0.5) / 11)
sfx.add(land - 0.5, riser(0.5, 400, 7000), 0.3)
fill(land - 0.5, land, 0.05, 0.22)

# Drop.
impact(land, 1.0, base=41)

# One chord a second: Em C G D, twice, with a turnaround before each big hit.
BARS = [
    (6.0, ["E3", "B3", "E4", "G4", "B4"], "E2", ["B4", "E5", "G5", "E5"]),
    (7.0, ["C3", "G3", "C4", "E4", "G4"], "C2", ["G5", "E5", "C5", "E5"]),
    (8.0, ["G3", "D4", "G4", "B4", "D5"], "G1", ["D5", "G5", "B5", "G5"]),
    (9.0, ["D3", "A3", "D4", "F#4", "A4"], "D2", ["A5", "F#5", "D5", "F#5"]),
    (10.0, ["E3", "B3", "E4", "G4", "B4"], "E2", ["B5", "G5", "E5", "G5"]),
    (10.5, ["B2", "F#3", "B3", "D#4", "F#4"], "B1", ["A5", "B5", "D#6", "F#6"]),
    (11.0, ["E3", "B3", "E4", "G4", "B4"], "E2", ["E6", "E6", "B5", "G5"]),
    (12.0, ["C3", "G3", "C4", "E4", "G4"], "C2", ["E6", "E6", "C6", "G5"]),
    (13.0, ["G3", "D4", "G4", "B4", "D5"], "G1", ["D6", "D6", "B5", "G5"]),
    (14.0, ["D3", "A3", "D4", "F#4", "A4"], "D2", ["F#6", "F#6", "D6", "A5"]),
    (15.0, ["B2", "F#3", "B3", "D#4", "F#4"], "B1", ["B5", "D#6", "F#6", "B6"]),
]
for index, (start, notes, root, tune) in enumerate(BARS):
    end = BARS[index + 1][0] if index + 1 < len(BARS) else logo
    after = start >= pull
    last = start >= reel[2]
    # 3-3-2 stabs with the sub under them.
    for step in (0, 3, 6):
        t = start + step * SIX
        if t >= end - 0.01 or (last and step):
            continue
        length = (2 if step == 6 else 3) * SIX * 0.92
        stab(t, notes, 0.3 if after else 0.26, cutoff=3600 if after else 2600, length=length)
        music.add(t, sub(note(root), length), 0.34)
    if last:
        l, r = pad([note(n) for n in notes], end - start - 0.1, cutoff=1800, attack=0.2, release=0.2)
        music.add_stereo(start, l, r, 0.24)
    # The lead: eighth notes before the pull-back, a held note then two after it.
    count = int(round((end - start) / (BEAT / 2)))
    for i in range(count):
        n = tune[i % 4]
        if after and i % 4 == 1 and not last:
            continue
        hold = BEAT if (after and i % 4 == 0 and not last) else BEAT / 2
        music.add(start + i * BEAT / 2, lead(note(n), hold * 0.95, 4200 if after else 3400), 0.15 if after else 0.12, pan=0.12)

# Drums: broken beat from the drop, straighter and bigger after the pull-back.
t = land
while t < reel[2] - 0.01:
    bar = t
    after = bar >= pull
    for offset in (0.0, 0.75, 1.0) if not after else (0.0, 0.75, 1.0, 1.75):
        k = bar + offset
        if k < reel[2] - 0.01 and abs(k - pull) > 0.01 and abs(k - land) > 0.01:
            sfx.add(k, kick(), 0.62)
            kicks.append(k)
    for offset in (0.5, 1.5):
        sfx.add(bar + offset, snare(), 0.42 if after else 0.36, pan=0.04)
        sfx.add(bar + offset, clap(), 0.16)
    if bar >= relay[0] - 1.01:
        for s in range(16):
            swing = 0.0
            level = (0.1 if s % 4 == 2 else 0.065) * (1.2 if after else 1.0)
            sfx.add(bar + s * SIX + swing, hat(open_=(s % 8 == 6)), level, pan=0.35 if s % 2 else 0.2)
    t += 2.0

# Relay: each cut rushes past and lands on the next note of the scale.
for i, cut in enumerate(relay):
    w, p = whoosh(0.2, 300, 7000, -0.5 if i % 2 else 0.5, 0.5 if i % 2 else -0.5)
    sfx.add(cut - 0.09, w, 0.18, pan=p)
    sfx.add(cut, filt(noise(0.25), "lowpass", 220) * decay(0.25, 0.05), 0.5)
    on_snare = abs((cut - land) % 1.0 - 0.5) < 0.01
    sfx.add(cut, kick(), 0.4 if on_snare else 0.72)
    if not on_snare:
        sfx.add(cut, snare(), 0.34)
    sfx.add(cut, tick(5200, 0.008), 0.3)
    kicks.append(cut)
    sfx.add(cut, bell(note(SCALE[i + 2]), 0.6, 1.2), 0.07, pan=0.1)
sfx.add(relay[4], riser(pull - relay[4] - 0.06, 250, 8000), 0.32)
fill(relay[7] + 0.06, pull, 0.14, 0.3)

# Pull-back, then one hit per feature.
impact(pull, 1.15, base=41, tail=2.6)
sfx.add(pull, snare(), 0.45)
sfx.add(pull, tick(5200, 0.008), 0.35)
for i, t in enumerate([statement, *reel]):
    impact(t, 0.85, base=44 + 2 * i, tail=1.0)
    sfx.add(t, bell(note(["E6", "G6", "A6", "B6"][i]), 1.2, 1.6), 0.11, pan=-0.3 + 0.2 * i)
    sfx.add(t, tick(2600 + i * 500, 0.015), 0.2)
    w, p = whoosh(0.22, 600, 5000, -0.3, 0.3)
    sfx.add(t - 0.12, w, 0.14, pan=p)

# Implosion into the icon.
sfx.add(reel[2], riser(logo - reel[2] - 0.06, 250, 9000), 0.34)
fill(reel[2] + 0.5, logo, 0.07, 0.32)
w, _ = whoosh(logo - reel[2] - 0.05, 300, 9000, reverse=True)
sfx.add(reel[2], w, 0.25)

# Logo: G major, and the motif comes back as its answer.
impact(logo, 1.2, base=49, tail=2.2)
l, r = pad([note("G2"), note("D3"), note("G3"), note("B3"), note("D4"), note("A4")], DURATION - logo, cutoff=3400, attack=0.01, release=2.6)
music.add_stereo(logo, l, r, 0.46)
impact(name_t, 0.85, base=49, tail=0.8)
impact(tagline, 0.6, base=49, tail=0.9)
ANSWER = [(logo, "D5"), (name_t, "G5"), (name_t + 0.25, "B5"), (tagline - 0.25, "A5"), (tagline, "D6")]
for t, n in ANSWER:
    sfx.add(t, bell(note(n), 1.8, 1.4), 0.12, pan=0.1)
    music.add(t, lead(note(n), 0.24, 3000), 0.07)
stab(tagline, ["G3", "B3", "D4", "A4"], 0.2, cutoff=3000, length=1.0)
for i, t in enumerate(channels):
    sfx.add(t, layer(tick(3000 + i * 500, 0.015), blip(note(["B5", "D6", "G6"][i]), 0.1) * 0.8), 0.6, pan=-0.3 + 0.3 * i)
    sfx.add(t, kick(0.8), 0.55)
    kicks.append(t)
# ------------------------------------------------------------------ mixdown

def sidechain(length: int) -> np.ndarray:
    gain = np.ones(length)
    for k in kicks:
        i = int(k * SR)
        d = int(0.28 * SR)
        seg = 1 - 0.55 * np.exp(-np.arange(d) / (0.09 * SR))
        end = min(i + d, length)
        gain[i:end] = np.minimum(gain[i:end], seg[: end - i])
    return gain


mix_buf = music.buf * sidechain(music.buf.shape[1])[None, :] + sfx.buf

ir_l, ir_r = reverb_ir(2.4)
wet_l = fftconvolve(mix_buf[0], ir_l)[: mix_buf.shape[1]]
wet_r = fftconvolve(mix_buf[1], ir_r)[: mix_buf.shape[1]]
out = mix_buf + 0.22 * np.stack([wet_l, wet_r])
out = out[:, :N]

def write_wav(file: str, sig: np.ndarray) -> None:
    pcm = (np.clip(sig.T, -1, 1) * (2**23 - 1)).astype(np.int32)
    raw = np.zeros((pcm.shape[0], 2, 3), np.uint8)
    for c in range(2):
        for byte in range(3):
            raw[:, c, byte] = (pcm[:, c] >> (8 * byte)) & 0xFF
    with wave.open(file, "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(3)
        wav.setframerate(SR)
        wav.writeframes(raw.tobytes())


def integrated_lufs(file: str) -> float:
    report = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", file, "-af", "ebur128", "-f", "null", "-"],
        capture_output=True, text=True, check=True,
    ).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", report)[-1])


def limit(sig: np.ndarray, ceiling: float, lookahead: float = 0.005, release: float = 0.08) -> np.ndarray:
    """Look-ahead peak limiter: gain dips ahead of each peak, recovers smoothly."""
    need = np.minimum(1.0, ceiling / np.maximum(np.max(np.abs(sig), axis=0), 1e-9))
    ahead = int(lookahead * SR)
    padded = np.concatenate([need, np.ones(ahead)])
    target = np.lib.stride_tricks.sliding_window_view(padded, ahead)[: len(need)].min(axis=1)
    gain = np.empty_like(target)
    g = 1.0
    coeff = np.exp(-1 / (release * SR))
    for i, t in enumerate(target):
        g = t if t < g else t + (g - t) * coeff
        gain[i] = g
    return sig * gain[None, :]


out = filt(out, "highpass", 28)
fade = int(0.6 * SR)
out[:, -fade:] *= np.linspace(1, 0, fade) ** 2
out *= 0.89 / np.max(np.abs(out))

os.makedirs(os.path.join(ROOT, "public", "audio"), exist_ok=True)
path = os.path.join(ROOT, "public", "audio", "soundtrack.wav")
write_wav(path, out)

# Web platforms play back around -14 LUFS; aim there with true peak under -1 dBFS.
TARGET_LUFS = -14.0
out = limit(out * 10 ** ((TARGET_LUFS - integrated_lufs(path)) / 20), 0.8)
write_wav(path, out)
print(f"wrote {path}: {N / SR:.2f}s, peak {np.max(np.abs(out)):.3f}, {integrated_lufs(path):.1f} LUFS")
