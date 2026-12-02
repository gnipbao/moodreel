#!/usr/bin/env python3
"""
20.0s Industrial-Ambient / Staccato Glitch-IDM Original Score for TELEMETRY SPECIMEN (20s, 15 fps).
Exact 15-fps frame-locked transients, sub-bass drops, digital buffer-tear rips, rising Shepard tension,
exact 0.400s zero-point silence vacuum (17.000-17.400s), and serene open-fifth horizon resolution.
"""
import math
import os
import subprocess
import sys
import wave
import numpy as np

SR = 48000
DUR = 20.0
N = int(SR * DUR)
t = np.arange(N, dtype=np.float64) / SR

L = np.zeros(N, dtype=np.float64)
R = np.zeros(N, dtype=np.float64)

rng = np.random.default_rng(202612)

def add_stereo(start_s, sig_l, sig_r=None, gain=1.0):
    if sig_r is None:
        sig_r = sig_l
    i0 = int(round(start_s * SR))
    if i0 >= N:
        return
    ln = min(len(sig_l), N - i0)
    if ln <= 0:
        return
    L[i0:i0 + ln] += sig_l[:ln] * gain
    R[i0:i0 + ln] += sig_r[:ln] * gain

def add_mono(start_s, sig, gain=1.0, pan=0.0):
    # constant-power pan (-1..+1)
    ang = (pan + 1.0) * 0.25 * math.pi
    add_stereo(start_s, sig * math.cos(ang), sig * math.sin(ang), gain)

def make_sub_hit(dur=0.55, f0=115.0, f1=38.0, drive=1.8):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    freq = f1 + (f0 - f1) * np.exp(-tt / 0.045)
    ph = 2 * math.pi * np.cumsum(freq) / SR
    env = np.exp(-tt / (dur * 0.34)) * (1.0 - np.exp(-tt / 0.002))
    click = np.exp(-tt / 0.004) * np.sin(2 * math.pi * 1600 * tt) * 0.35
    return np.tanh((np.sin(ph) + 0.35 * np.sin(2 * ph)) * drive) * env + click * 0.5

def make_tick(dur=0.028, freq=3400.0, noise_amt=0.45):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    env = np.exp(-tt / 0.0045)
    tone = np.sin(2 * math.pi * freq * tt) * (1.0 - noise_amt)
    ns = rng.normal(0, 1, n) * noise_amt
    return (tone + ns) * env

def make_snare_snap(dur=0.14):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    ns = rng.normal(0, 1, n)
    # quick highpass via diff
    hp = np.diff(ns, prepend=0.0)
    env = np.exp(-tt / 0.026)
    body = np.sin(2 * math.pi * (210 * np.exp(-tt / 0.03) + 120) * tt) * np.exp(-tt / 0.022)
    return np.tanh((hp * 0.9 + body * 0.85) * 1.6) * env

def make_glitch_tear(dur=0.133):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    # Violent Alva Noto / Ryoji Ikeda digital buffer-slice FM burst
    mod = np.sin(2 * math.pi * 880 * tt) * 6.0
    car = np.sin(2 * math.pi * 145 * tt + mod)
    # Sample-and-hold stutter chunks
    chunk = 140
    stut = np.repeat(rng.uniform(-1, 1, n // chunk + 1), chunk)[:n]
    gate = ((np.floor(tt * 75) % 2) == 0).astype(np.float64) * 0.65 + 0.35
    env = np.minimum(1.0, tt / 0.003) * np.minimum(1.0, (dur - tt) / 0.006)
    sl = np.tanh((car * 0.65 + stut * 0.75) * 2.1) * gate * env
    sr = np.tanh((np.roll(car, 23) * 0.65 - stut * 0.70) * 2.1) * gate * env
    return sl, sr

def make_fm_bell(freq, dur=0.85, idx=2.2):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    m_env = np.exp(-tt / (dur * 0.22))
    a_env = (1.0 - np.exp(-tt / 0.004)) * np.exp(-tt / (dur * 0.42))
    sig = np.sin(2 * math.pi * freq * tt + idx * m_env * np.sin(2 * math.pi * freq * 2.004 * tt))
    return sig * a_env

def make_spectral_zap(dur=0.18):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    f = 4200 * np.exp(-tt / 0.032) + 280
    ph = 2 * math.pi * np.cumsum(f) / SR
    env = np.exp(-tt / 0.048) * (1.0 - np.exp(-tt / 0.0015))
    ns = np.diff(rng.normal(0, 1, n), prepend=0.0) * 0.32 * np.exp(-tt / 0.02)
    return np.tanh((np.sin(ph) * 0.85 + ns) * 1.5) * env

def make_pad_chord(freqs, dur, attack=0.35, release=0.45, detune=0.0025):
    n = int(SR * dur)
    tt = np.arange(n) / SR
    env = np.minimum(1.0, tt / max(attack, 1e-4)) * np.minimum(1.0, np.maximum(0.0, (dur - tt) / max(release, 1e-4)))
    env = env * env * (3.0 - 2.0 * env)
    sl = np.zeros(n)
    sr = np.zeros(n)
    for k, f in enumerate(freqs):
        ph1 = 2 * math.pi * f * (1.0 - detune) * tt + k * 0.7
        ph2 = 2 * math.pi * f * (1.0 + detune) * tt + k * 1.3
        # Soft warm harmonics
        w1 = np.sin(ph1) + 0.24 * np.sin(2 * ph1) + 0.08 * np.sin(3 * ph1)
        w2 = np.sin(ph2) + 0.24 * np.sin(2 * ph2) + 0.08 * np.sin(3 * ph2)
        sl += w1 / len(freqs)
        sr += w2 / len(freqs)
    # Slow breathing LFO
    lfo = 0.86 + 0.14 * np.sin(2 * math.pi * 0.45 * tt)
    return sl * env * lfo, sr * env * lfo

# =============================================================================
# 1. CONTINUOUS DARKROOM SUB-DRONE (0.00 - 17.00s, hard-gated at 17.000s!)
# =============================================================================
drone_n = int(17.0 * SR)
dt = np.arange(drone_n) / SR
# E1 (41.20 Hz) + B1 (61.74 Hz) subtle rumble escalating in intensity toward Act IV
prog = np.clip(dt / 17.0, 0, 1)
pulse = 0.76 + 0.24 * np.sin(2 * math.pi * 2.5 * dt)
d_env = np.minimum(1.0, dt / 0.18) * (0.48 + 0.52 * prog) * pulse
sub_base = np.sin(2 * math.pi * 41.20 * dt) * 0.72 + np.sin(2 * math.pi * 61.74 * dt) * 0.24 + np.sin(2 * math.pi * 82.41 * dt) * 0.16
# Subtle dark filtered room noise
room = np.cumsum(rng.normal(0, 1, drone_n))
room = room - np.convolve(room, np.ones(400) / 400, mode='same')
room = room / (np.std(room) + 1e-9) * 0.06
add_stereo(0.0, (sub_base + room) * d_env, (sub_base - room * 0.8) * d_env, gain=0.34)

# =============================================================================
# 2. MECHANICAL TELEMETRY CLOCK GRID (0.00 - 16.95s, shifting 8ths -> 16ths)
# =============================================================================
for k in range(0, 84):  # 0.0 to 16.8s in 0.20s steps (8th notes @ 150 BPM)
    ts = k * 0.20
    if ts >= 16.95:
        break
    accent = (k % 4 == 0)
    pan = ((k % 5) - 2) * 0.22
    add_mono(ts, make_tick(0.025, 4200 if accent else 2900, 0.55), gain=0.22 if accent else 0.12, pan=pan)
    if accent and ts >= 1.40:
        add_mono(ts, make_sub_hit(0.28, 95, 41.2, 1.5), gain=0.32, pan=0.0)

# Accelerating 16th-note subdivisions in Act III (8.4-12.3s) and Act IV surge (14.0-16.93s)
for ts in np.arange(8.50, 12.25, 0.20):
    add_mono(ts, make_tick(0.018, 5200, 0.4), gain=0.14, pan=0.35 if int(ts * 10) % 2 else -0.35)
for ts in np.arange(14.067, 16.96, 0.066667):  # exact 15 fps rapid-fire telemetry ratchet!
    u = (ts - 14.067) / 2.9
    add_mono(ts, make_tick(0.015, 3200 + 2600 * u, 0.5), gain=0.10 + 0.18 * u, pan=math.sin(ts * 19) * 0.5)

# =============================================================================
# 3. ACT I FOLEY & IMPACTS (0.00 - 4.20s)
# =============================================================================
add_mono(0.000, make_sub_hit(0.65, 110, 41.2, 1.7), gain=0.52)
add_mono(0.467, make_fm_bell(659.25, 0.45, 2.8), gain=0.24, pan=0.25)  # raw die reveal
for ts, p in [(0.800, -0.3), (0.933, 0.3), (1.067, -0.15)]:
    add_mono(ts, make_snare_snap(0.11), gain=0.34, pan=p)  # crimson X cascade
add_mono(0.800, make_sub_hit(0.42, 120, 41.2, 1.9), gain=0.50)

# 1.267-1.400s: 2-frame violent digital bufferTear glitch!
gl, gr = make_glitch_tear(0.133)
add_stereo(1.267, gl, gr, gain=0.68)

# 1.400s: SEM Pollen entrance + 2.067s instant 32-deg snap!
add_mono(1.400, make_sub_hit(0.55, 105, 38.0, 1.8), gain=0.56)
add_mono(1.400, make_fm_bell(493.88, 0.70, 1.8), gain=0.22, pan=-0.2)
add_mono(2.067, make_snare_snap(0.16), gain=0.52, pan=0.0)
add_mono(2.067, make_sub_hit(0.40, 125, 41.2, 2.0), gain=0.46)

# 2.800s: Nautilus / Diatom geometry + 3.467s crimson lock + 4.133s flash slap
add_mono(2.800, make_sub_hit(0.48, 110, 41.2, 1.8), gain=0.50)
add_mono(2.800, make_fm_bell(587.33, 0.65, 2.5), gain=0.24, pan=0.28)
for k, ts in enumerate([3.467, 3.600, 3.733, 3.867, 4.000]):
    add_mono(ts, make_fm_bell(880 + k * 110, 0.14, 3.0), gain=0.18 + k * 0.03, pan=(k % 2 - 0.5) * 0.6)
add_mono(4.133, make_spectral_zap(0.14), gain=0.48)

# =============================================================================
# 4. ACT II LIVING OPTICS & GLASS CHAMBER (4.20 - 8.40s)
# =============================================================================
pl, pr = make_pad_chord([82.41, 123.47, 185.00, 196.00, 293.66], 4.20, attack=0.35, release=0.30)
add_stereo(4.200, pl, pr, gain=0.28)
add_mono(4.200, make_sub_hit(0.70, 95, 38.0, 1.6), gain=0.55)
add_mono(5.200, make_fm_bell(329.63, 0.90, 2.4), gain=0.26, pan=-0.25)  # amber GLSL morph!
add_mono(5.200, make_sub_hit(0.50, 110, 41.2, 1.8), gain=0.46)

add_mono(6.200, make_sub_hit(0.55, 130, 38.0, 2.1), gain=0.60)  # Iris frosted chamber!
add_mono(6.200, make_snare_snap(0.15), gain=0.42)
add_mono(6.933, make_spectral_zap(0.20), gain=0.62)  # 1-frame electric emerald flash!
# Triple ruby reticle lens slams (7.333, 7.667, 7.933s)
for ts, g_hit in [(7.333, 0.54), (7.667, 0.58), (7.933, 0.66)]:
    add_mono(ts, make_sub_hit(0.36, 138, 38.0, 2.2), gain=g_hit)
    add_mono(ts, make_snare_snap(0.12), gain=0.38)

# =============================================================================
# 5. ACT III MONUMENTAL 3D INTERFEROMETRY (8.40 - 12.40s)
# =============================================================================
pl3, pr3 = make_pad_chord([82.41, 164.81, 246.94, 329.63, 392.00], 3.90, attack=0.20, release=0.25)
add_stereo(8.400, pl3, pr3, gain=0.24)
add_mono(8.400, make_sub_hit(0.75, 120, 36.7, 2.2), gain=0.68)  # Marble bust 3D emerald CRT!

# Syncopated metallic oscilloscope FM arpeggio (E minor 9) across Act III
arp_notes = [329.63, 392.00, 493.88, 587.33, 739.99, 493.88, 659.25, 392.00]
for i in range(19):
    ts = 8.400 + i * 0.200
    if ts >= 12.20:
        break
    f_note = arp_notes[i % len(arp_notes)]
    add_mono(ts, make_fm_bell(f_note, 0.26, 2.6), gain=0.20, pan=math.sin(i * 1.1) * 0.55)

add_mono(9.600, make_spectral_zap(0.18), gain=0.52)  # frequency surge accent!
add_mono(10.600, make_snare_snap(0.16), gain=0.50)   # Sculpture #2 Delaunay mesh
add_mono(10.600, make_sub_hit(0.45, 120, 41.2, 2.0), gain=0.54)

# 11.400s: High-voltage RUBY-CRIMSON interferogram drop!
add_mono(11.400, make_sub_hit(0.80, 148, 36.7, 2.8), gain=0.74)
add_mono(11.400, make_snare_snap(0.20), gain=0.55)
# 12.267-12.400s: 2-frame violent digital bufferTear glitch!
gl2, gr2 = make_glitch_tear(0.133)
add_stereo(12.267, gl2, gr2, gain=0.72)

# =============================================================================
# 6. ACT IV COSMIC SCALE & HYPER-SYNC SINGULARITY (12.40 - 17.00s)
# =============================================================================
pl4, pr4 = make_pad_chord([82.41, 123.47, 246.94, 369.99, 493.88], 4.58, attack=0.25, release=0.05)
add_stereo(12.400, pl4, pr4, gain=0.28)
add_mono(12.400, make_sub_hit(0.70, 125, 36.7, 2.3), gain=0.68)  # NASA Solar CME!
add_mono(13.133, make_spectral_zap(0.18), gain=0.62)  # Emerald flip!

# Triple ruby lens slams (13.533, 13.667, 13.800s)
for ts in [13.533, 13.667, 13.800]:
    add_mono(ts, make_sub_hit(0.22, 145, 41.2, 2.4), gain=0.58)
    add_mono(ts, make_snare_snap(0.09), gain=0.44)

# 14.000s: Deep-space Nebula + 14.733s Emerald CRT nebula snap
add_mono(14.000, make_sub_hit(0.65, 118, 38.0, 2.2), gain=0.66)
add_mono(14.000, make_fm_bell(987.77, 0.80, 2.2), gain=0.24, pan=-0.3)
add_mono(14.733, make_snare_snap(0.16), gain=0.56)
add_mono(14.733, make_sub_hit(0.45, 132, 41.2, 2.4), gain=0.60)

# 15.400-17.000s: HYPER-SYNC 2-FRAME STROBE BARRAGE + RISING PITCH SWEEP!
strobe_times = [15.400, 15.533, 15.667, 15.800, 15.933, 16.067, 16.200, 16.333, 16.467, 16.600, 16.733, 16.867]
for idx, ts in enumerate(strobe_times):
    u = idx / (len(strobe_times) - 1)
    if idx == 3:  # 15.800s: violent Iris glitch tear!
        g3l, g3r = make_glitch_tear(0.133)
        add_stereo(ts, g3l, g3r, gain=0.78)
    else:
        add_mono(ts, make_sub_hit(0.14, 135 + 45 * u, 41.2, 2.5), gain=0.52 + 0.18 * u)
        add_mono(ts, make_snare_snap(0.085), gain=0.40 + 0.22 * u, pan=(idx % 2 - 0.5) * 0.45)

# Rising tension Shepard-like harmonic sweep 15.20 -> 16.995s
riser_dur = 1.795
rn = int(riser_dur * SR)
rt = np.arange(rn) / SR
ru = rt / riser_dur
f_rise1 = 164.81 * (2.0 ** (2.5 * ru))
f_rise2 = 329.63 * (2.0 ** (2.5 * ru))
ph_r1 = 2 * math.pi * np.cumsum(f_rise1) / SR
ph_r2 = 2 * math.pi * np.cumsum(f_rise2) / SR
r_env = (ru ** 1.7) * np.minimum(1.0, (riser_dur - rt) / 0.008)
r_noise = np.diff(rng.normal(0, 1, rn), prepend=0.0) * 0.28 * (ru ** 2.0)
riser_sig = (np.sin(ph_r1) * 0.55 + np.sin(ph_r2) * 0.35 + r_noise) * r_env
add_stereo(15.200, riser_sig, np.roll(riser_sig, 17), gain=0.42)

# =============================================================================
# 7. HARD ZERO-POINT DIGITAL SILENCE VACUUM (17.000 - 17.400s EXACT!)
# =============================================================================
i_sil0 = int(17.000 * SR)
i_sil1 = int(17.400 * SR)
# Ultra-fast 4ms de-click fade into exact 0.0 silence
fade_n = int(0.004 * SR)
L[i_sil0 - fade_n:i_sil0] *= np.linspace(1.0, 0.0, fade_n)
R[i_sil0 - fade_n:i_sil0] *= np.linspace(1.0, 0.0, fade_n)
L[i_sil0:i_sil1] = 0.0
R[i_sil0:i_sil1] = 0.0

# =============================================================================
# 8. ACT V MONUMENTAL SERENE HORIZON FINALE (17.400 - 20.000s)
# =============================================================================
fin_dur = 2.600
# Deep warm sub-bass bloom (E1 + E2)
fn = int(fin_dur * SR)
ft = np.arange(fn) / SR
f_sub_env = (1.0 - np.exp(-ft / 0.045)) * np.exp(-ft / 1.45) * np.minimum(1.0, (fin_dur - ft) / 0.18)
f_sub = (np.sin(2 * math.pi * 41.20 * ft) * 0.72 + np.sin(2 * math.pi * 82.41 * ft) * 0.34) * f_sub_env
add_stereo(17.400, f_sub, f_sub, gain=0.58)

# Luminous serene E-add9 glass pad (E3, B3, F#4, B4, E5)
fl, fr = make_pad_chord([164.81, 246.94, 369.99, 493.88, 659.25], fin_dur, attack=0.14, release=0.55, detune=0.0032)
add_stereo(17.400, fl, fr, gain=0.42)

# Chime 1 at 17.400s (Title emergence) + Chime 2 at 18.600s (Warm horizon shimmer)
add_mono(17.400, make_fm_bell(987.77, 1.75, 1.3), gain=0.28, pan=-0.18)
add_mono(17.400, make_fm_bell(1479.98, 1.55, 0.9), gain=0.18, pan=0.22)
add_mono(18.600, make_fm_bell(1318.51, 1.35, 1.0), gain=0.22, pan=0.16)
add_mono(18.600, make_fm_bell(1975.53, 1.25, 0.7), gain=0.14, pan=-0.20)

# Gentle clean tail fade at 19.94-20.00s
tail_n = int(0.06 * SR)
L[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)
R[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)

# Soft master bus limiting before ffmpeg EBU R128 loudnorm (-14 LUFS, -1.5 dBTP)
stereo = np.stack([L, R], axis=-1)
peak = np.max(np.abs(stereo)) + 1e-9
stereo = np.tanh(stereo / (peak * 0.85)) * 0.92
# Re-enforce exact 0.0 silence vacuum after limiter
stereo[i_sil0:i_sil1, :] = 0.0

out_wav = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), "out", "score_20s.wav")
os.makedirs(os.path.dirname(os.path.abspath(out_wav)), exist_ok=True)
raw_wav = out_wav.replace(".wav", "_raw.wav")

pcm = np.clip(stereo * 32767.0, -32768, 32767).astype(np.int16)
with wave.open(raw_wav, "wb") as wf:
    wf.setnchannels(2)
    wf.setsampwidth(2)
    wf.setframerate(SR)
    wf.writeframes(pcm.tobytes())

# Broadcast loudnorm to -14 LUFS / -1.5 dBTP, then re-zero exact 17.000-17.400s silence sample-accurately!
subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", raw_wav,
    "-af", "loudnorm=I=-14:TP=-1.5:LRA=7",
    "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav
], check=True)

# Re-lock exact zero-point silence window (17.000 - 17.400s) cleanly after loudnorm
with wave.open(out_wav, "rb") as rf:
    params = rf.getparams()
    data = np.frombuffer(rf.readframes(rf.getnframes()), dtype=np.int16).reshape(-1, 2).copy()
fade_m = int(0.004 * SR)
data[i_sil0 - fade_m:i_sil0] = (data[i_sil0 - fade_m:i_sil0] * np.linspace(1.0, 0.0, fade_m)[:, None]).astype(np.int16)
data[i_sil0:i_sil1] = 0
with wave.open(out_wav, "wb") as wf:
    wf.setparams(params)
    wf.writeframes(data.tobytes())

print("Synthesized & mastered 20.0s score:", out_wav, f"({len(data)/SR:.3f}s)")
