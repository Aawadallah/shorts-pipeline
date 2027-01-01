#!/usr/bin/env python3
"""
Synthesizes a subtle, warm studio ambient music bed + gentle chapter transition
chimes/whooshes matched to exact chapter timestamps. Pure Python stdlib.
"""
import json
import math
import pathlib
import random
import struct
import sys
import wave

SAMPLE_RATE = 44100


def note_freq(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def generate_bed(duration_s: float, chapters_s: list[float], out_path: pathlib.Path) -> None:
    n_samples = int(math.ceil(duration_s * SAMPLE_RATE))
    rng = random.Random(42)

    # Warm lush chord progression: Cmaj9 -> Am9 -> Fmaj9 -> G6add9
    chords = [
        [48, 55, 59, 62, 64],  # Cmaj9
        [45, 52, 55, 59, 60],  # Am9
        [41, 48, 52, 55, 57],  # Fmaj9
        [43, 50, 52, 57, 59],  # G6add9
    ]
    chord_len = 8.0  # seconds per chord (calm, cinematic pacing)
    xfade = 1.6

    # Soft chime tones for chapter transitions
    chime_events = []
    chime_notes = [72, 76, 79, 81, 79, 76, 74, 84]
    for idx, t0 in enumerate(chapters_s):
        if t0 <= 0.1:
            continue
        base_midi = chime_notes[idx % len(chime_notes)]
        chime_events.append((t0, note_freq(base_midi), 0.10, 1.3))
        chime_events.append((t0 + 0.08, note_freq(base_midi + 7), 0.055, 1.5))

    # Pre-build noise buffer for subtle airy whoosh transitions
    samples = bytearray(n_samples * 4)  # stereo int16 = 4 bytes/sample

    # Simple one-pole lowpass state for L/R noise filtering
    lp_l = 0.0
    lp_r = 0.0
    # Soft stereo shimmer delay taps
    chord_phases = [[0.0] * 5 for _ in range(len(chords))]

    for i in range(n_samples):
        t = i / SAMPLE_RATE

        # Master fade in/out
        env_master = 1.0
        if t < 1.8:
            env_master = t / 1.8
        elif t > duration_s - 3.0:
            env_master = max(0.0, (duration_s - t) / 3.0)

        # Warm evolving pad
        c_pos = (t / chord_len) % len(chords)
        c_idx = int(c_pos)
        next_idx = (c_idx + 1) % len(chords)
        local_t = t % chord_len

        mix_w = 0.0
        if local_t > chord_len - xfade:
            mix_w = (local_t - (chord_len - xfade)) / xfade
            mix_w = 0.5 - 0.5 * math.cos(mix_w * math.pi)

        pad_l = 0.0
        pad_r = 0.0

        # Current chord
        for k, midi in enumerate(chords[c_idx]):
            f = note_freq(midi)
            detune = (k - 2) * 0.16
            p1 = 2.0 * math.pi * (f + detune) * t
            p2 = 2.0 * math.pi * (f - detune) * t
            w = (1.0 - mix_w) * (0.28 if k == 0 else 0.13)
            # Soft warm harmonic blend (fundamental + subtle octave)
            val_l = math.sin(p1) + 0.14 * math.sin(2.0 * p1 + 0.3)
            val_r = math.sin(p2 + 0.4) + 0.14 * math.sin(2.0 * p2 - 0.2)
            pad_l += val_l * w
            pad_r += val_r * w

        # Crossfading next chord
        if mix_w > 0.0:
            for k, midi in enumerate(chords[next_idx]):
                f = note_freq(midi)
                detune = (k - 2) * 0.16
                p1 = 2.0 * math.pi * (f + detune) * t
                p2 = 2.0 * math.pi * (f - detune) * t
                w = mix_w * (0.28 if k == 0 else 0.13)
                val_l = math.sin(p1) + 0.14 * math.sin(2.0 * p1 + 0.3)
                val_r = math.sin(p2 + 0.4) + 0.14 * math.sin(2.0 * p2 - 0.2)
                pad_l += val_l * w
                pad_r += val_r * w

        # Gentle breathing filter modulation
        breath = 0.72 + 0.28 * math.sin(2.0 * math.pi * t / 9.5)
        pad_l *= breath * 0.115
        pad_r *= breath * 0.115

        # Subtle soft pulse kick/sub every 0.6s (100 BPM half-time = 1.2s pulse)
        beat_t = t % 1.2
        sub_env = math.exp(-beat_t * 9.0)
        sub_freq = 56.0 + 38.0 * math.exp(-beat_t * 32.0)
        sub = math.sin(2.0 * math.pi * sub_freq * beat_t) * sub_env * 0.048

        # Subtle airy tick every 0.6s on off-beats
        tick_t = (t + 0.6) % 1.2
        tick_env = math.exp(-tick_t * 48.0)
        raw_n = rng.uniform(-1.0, 1.0)
        lp_l = lp_l * 0.88 + raw_n * 0.12
        lp_r = lp_r * 0.88 - raw_n * 0.12
        tick = (raw_n - lp_l) * tick_env * 0.012

        # Chapter transition soft chimes & subtle warm whoosh
        fx_l = 0.0
        fx_r = 0.0
        for ev_t, ev_f, ev_amp, ev_dur in chime_events:
            dt = t - ev_t
            if 0.0 <= dt < ev_dur:
                e = math.sin(min(1.0, dt / 0.018) * math.pi * 0.5) * math.exp(-dt * 3.1)
                tone = (math.sin(2.0 * math.pi * ev_f * dt) + 0.22 * math.sin(4.0 * math.pi * ev_f * dt)) * e * ev_amp
                fx_l += tone * 0.92
                fx_r += tone * 1.08

        # Soft airy whoosh peaking right at chapter boundary
        for ct in chapters_s:
            if ct <= 0.1:
                continue
            dt = t - ct
            if -0.28 <= dt <= 0.22:
                u = (dt + 0.28) / 0.50
                env_w = math.sin(u * math.pi) ** 2
                whoosh = lp_l * env_w * 0.085
                fx_l += whoosh
                fx_r += lp_r * env_w * 0.085

        left = (pad_l + sub + tick + fx_l) * env_master
        right = (pad_r + sub - tick + fx_r) * env_master

        # Soft clip & convert to int16
        li = max(-32767, min(32767, int(math.tanh(left * 1.4) * 28000)))
        ri = max(-32767, min(32767, int(math.tanh(right * 1.4) * 28000)))
        struct.pack_into("<hh", samples, i * 4, li, ri)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(samples)

    print(f"[AudioBed] Wrote {out_path} ({duration_s:.2f}s, {len(chapters_s)} chapter markers)")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python3 pipeline/make_audio_bed.py data/ai-money-pipeline-guide.json")
        sys.exit(1)
    json_path = pathlib.Path(sys.argv[1]).resolve()
    data = json.loads(json_path.read_text())
    duration_s = float(data.get("durationInSeconds", 195.0))
    chapters_s = [float(ch["startSec"]) for ch in (data.get("chapters") or data.get("scenes") or [])]
    bgm_name = f"{data['slug']}-bgm.wav"
    out_wav = json_path.parent.parent / "public" / bgm_name
    generate_bed(duration_s, chapters_s, out_wav)
    data["bgmFile"] = bgm_name
    json_path.write_text(json.dumps(data, indent=2))
    print(f"[AudioBed] Updated {json_path} with bgmFile={bgm_name}")
