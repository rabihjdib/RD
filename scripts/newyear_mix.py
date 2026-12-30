"""Score + SFX for GarasukiNewYear. Real recordings only, cut on a 120 BPM grid.
usage: python3 scripts/newyear_mix.py SFX_DIR public/newyear/mix.wav
SFX_DIR holds the licensed Epidemic Sound files (not in the repo), named by the first 8 characters of their id."""
import subprocess, sys
import numpy as np

SR, DUR = 48000, 20.0
src, out = sys.argv[1:3]
F = dict(taiko='ae760119', multi='9c737362', cassa='6536521c', wood='00db3935', bar='5e3df280', snap='e0ba1a01',
         cutlery='14296205', hone='b3885133', ring='57e3e479', slash='19214cf7', stab='6c82a8d7', boom='2f0a40ab',
         rise='fd98cb0b', slab='c477bfa4', fire='75ed55d1', bowl='d1664f7a', drone='902ccb4d', sword='7245caca')

def load(i):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{src}/{i}.mp3', '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'],
                       capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)

S = {k: load(v) for k, v in F.items()}
mix = np.zeros((int(SR * DUR), 2))
log = []

def filt(a, hp=0, lp=0):
    X = np.fft.rfft(a, axis=0); f = np.fft.rfftfreq(len(a), 1 / SR)
    g = np.ones_like(f)
    if hp: g *= 1 / np.sqrt(1 + (hp / np.maximum(f, 1e-3)) ** 6)
    if lp: g *= 1 / np.sqrt(1 + (f / lp) ** 6)
    return np.fft.irfft(X * g[:, None], len(a), axis=0)

def put(name, t, on, db, length=2.0, pre=0.01, pitch=0.0, pan=0.0, hp=0, lp=0, fin=0.004, fout=0.12, stop=None):
    """Lay `name` so that second `on` of the recording lands on film time `t`; peak of the slice = db dBFS."""
    r = 2 ** (pitch / 12)
    a = S[name][max(0, int((on - pre * r) * SR)):int((on + length * r) * SR)]
    if r != 1:
        x = np.arange(0, len(a) - 1, r)
        a = np.stack([np.interp(x, np.arange(len(a)), a[:, c]) for c in (0, 1)], 1)
    if hp or lp: a = filt(a, hp, lp)
    a = a / np.abs(a).max() * 10 ** (db / 20)
    s = int(round((t - min(pre, on / r)) * SR))
    if s < 0: a, s = a[-s:], 0
    e = min(len(a), len(mix) - s, int(stop * SR) - s if stop else 10 ** 9)
    a = a[:e].copy()
    n = min(int(fin * SR), e); a[:n] *= np.linspace(0, 1, n)[:, None]
    n = min(int(fout * SR), e); a[-n:] *= np.cos(np.linspace(0, np.pi / 2, n))[:, None] ** 2
    a *= [min(1, 1 - pan), min(1, 1 + pan)]
    mix[s:s + e] += a
    log.append((t, name, db))

WOOD = [0.04, 1.33, 2.77, 4.43]
BAR = [0.95, 2.21, 3.66, 4.56, 5.85, 6.99, 9.09]
SNAP = [1.28, 2.47, 3.72, 4.74, 5.88, 6.90]
wi = 0
def wood(t, db):
    global wi
    put('wood', t, WOOD[wi % 4], db, .28, pan=.35 * (-1) ** wi, hp=250); wi += 1
def tk(t, db=-7, p=0): put('multi', t, .14, db, .42, pitch=p, fout=.3)
def cs(t, db=-6, p=0): put('cassa', t, .27, db, .4, pitch=p, fout=.28)
def big(t, db=-3, p=0, n=.75): put('taiko', t, .01, db, n, pitch=p, fout=n * .7)

# ---- 1. the dull knife (0 to 2.5)
put('drone', 0, 9.06, -20, 6, pre=0, lp=900, fin=.3, fout=.5, stop=6)
cs(0, -9); put('bar', .5, BAR[0], -7, .8); cs(.5, -9)
put('bar', 1, BAR[1], -6, .8, pitch=1); cs(1, -8)
for t in (.25, .75, 1.25): wood(t, -20)
put('snap', 1.5, SNAP[1], -4, 1); put('bar', 1.5, BAR[5], -6, 1, pitch=-3); big(1.5, -5)
put('cutlery', 1.86, 3.06, -15, 1.2, fout=.5)
for t in (2, 2.125, 2.25, 2.375): cs(t, -14 + (t - 2) * 14, 3)

# ---- 2. the line up and "keep the bad knives in 2026" (2.5 to 6)
for i, t in enumerate((2.5, 3, 3.5)):
    tk(t, -5, -i); put('bar', t, BAR[2 + i], -9, .6, pan=(-.3, .3, 0)[i])
    wood(t + .25, -17); wood(t + .375, -21)
put('ring', 3.5, 6.35, -20, .8, pitch=-5)
for i, t in enumerate((4, 4.5, 5)):
    big(t, -5, -i * .5); tk(t, -7); put('bar', t + .3, BAR[(4, 6, 1)[i]], -11, .7, pitch=2 - i, pan=(-.4, .4, 0)[i])
    for k in (.125, .25, .375): wood(t + k, -19)
put('slash', 5.55, .64, -13, .45, hp=180); put('cutlery', 5.62, 3.26, -11, 1.1, fout=.35, stop=6.05)
for k, t in enumerate((5.5, 5.625, 5.75, 5.875)): cs(t, -11 + k * 1.5, 4 - k)

# ---- 3. meanwhile, at Garasuki: one stone, three strokes (6 to 8)
cs(6, -7); cs(7, -10)
for t, on, p in ((6, .86, 0), (6.5, 2.84, .5), (7, 3.83, 1)):
    put('hone', t, on, -7, .47, pre=.03, pitch=p, fout=.1)
put('bowl', 6, .49, -17, 2, fout=.05, stop=8)
put('ring', 7.2, 9.25, -21, .8, fout=.02, stop=8)
put('rise', 7.96, 2.19, -9, .1, pre=1.3, fin=.2, fout=.012, stop=8)
put('sword', 7.8, .14, -13, .3, hp=200, fout=.02, stop=8)

# ---- 4. silence, one cut, 2027 (8 to 12)
put('slash', 8.5, 1.38, -6, .5, hp=160, fout=.15); put('ring', 8.5, .55, -8, 2.4, fout=1)
put('slab', 9.02, .51, -12, .75, hp=70, fout=.2)
put('sword', 9.33, .14, -14, .4, hp=200)
put('stab', 9.5, .02, -4, .25); cs(9.5, -7); put('ring', 9.5, 11.78, -19, 1)
put('rise', 9.96, 2.19, -14, .1, pre=.4, fin=.1, fout=.02, stop=10)
big(10, -2, 0, 3); put('boom', 10, .02, -8, 2.7, fout=1); tk(10, -9); put('bar', 10, BAR[5], -10, 1.2)
put('bowl', 10, 7.99, -15, 5, fout=2)
put('fire', 10.5, 5.2, -13, 4.5, pre=0, hp=140, fin=.25, fout=1.6)
for t in (10.75, 11, 11.25): cs(t, -11)
tk(10.5, -11); tk(11, -8); tk(11.5, -7)
for k, t in enumerate((11.5, 11.625, 11.75, 11.875)): cs(t, -11 + k * 1.5, 3 - k)

# ---- 5. start your 2027 with a sharper way and a sharper knife (12 to 15.5)
for i, t in enumerate((12, 12.25, 12.5)):
    tk(t, -4 - (i == 1) * 2, -i); put('snap', t, SNAP[3 + i], -16, .3)
big(12.5, -5)
put('sword', 12.92, .14, -10, .6, hp=170); put('ring', 13, 3.29, -17, .7)
big(13, -7); cs(13.25, -12)
put('slash', 13.5, .04, -7, .5, hp=170); put('ring', 13.5, 14.49, -12, 1.2, fout=.5); tk(13.5, -6)
put('sword', 13.92, .14, -11, .5, pitch=2, hp=170)
big(14, -6)
for t, on, p in ((14.21, 9.25, -2), (14.41, 6.35, 0), (14.66, 3.29, 2)):
    put('stab', t, .02, -9, .25, pitch=p); put('ring', t, on, -14, .9, pitch=p, fout=.4)
tk(14.5, -8); tk(15, -7)
for t in np.arange(12.75, 15.0, .25): wood(t, -20 if (t * 4) % 2 else -17)
for k in range(4): cs(15 + k * .125, -12 + k * 2, 3 - k)

# ---- 6. the wish (15.5 to 20)
big(15.5, -4); tk(15.5, -7); put('bowl', 15.5, .49, -13, 4.5, fout=1.6)
for t in (15.8, 15.88, 15.96): put('snap', t, SNAP[int(t * 100) % 6], -19, .2)
put('sword', 16.36, .14, -13, .3, hp=170)
put('stab', 16.5, .02, -4, .25); big(16.5, -3, 0, 1.6); put('ring', 16.5, .55, -13, 2, fout=1); put('boom', 16.5, .02, -9, 2, fout=.8)
cs(17, -11)
for k in range(6): put('slash', 17.5 + k * .1, (.04, .64, 1.38)[k % 3], -18 + k, .12, pitch=3 + k * .5, hp=500, pan=.4 * (-1) ** k, fout=.05)
cs(17.5, -10); cs(18, -8)
put('ring', 18.5, 11.78, -15, 1.4, pitch=1, fout=1)
big(18.5, -5, 0, 1.4); put('fire', 18.4, 16.4, -20, 1.6, pre=0, hp=140, fin=.3, fout=1.2)

# ---- master: one linear gain into a look-ahead limiter, so the silence stays silent
def lufs(x):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'ebur128', '-f', 'null', '-'],
                       input=x.astype(np.float32).tobytes(), capture_output=True)
    return float(p.stderr.decode().split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
def limit(x, ceil=10 ** (-3 / 20), look=.004, rel=.09):
    n = int(look * SR); p = np.abs(x).max(1); g = np.minimum(1, ceil / np.maximum(p, 1e-9))
    from numpy.lib.stride_tricks import sliding_window_view as w
    g = w(np.concatenate([g, np.ones(n)]), n + 1).min(1)
    y = np.empty_like(g); c = 1.0; k = 1 - np.exp(-1 / (rel * SR))
    for i, v in enumerate(g):
        c = v if v < c else c + (v - c) * k
        y[i] = c
    y = np.convolve(np.concatenate([np.full(n, y[0]), y]), np.ones(n + 1) / (n + 1), 'valid')
    return x * y[:, None], 20 * np.log10(y.min())
mix = filt(mix, hp=36)
mix -= .42 * filt(mix, lp=95)  # thin the sub: phones cannot play it and it eats the headroom
mix[int(8.02 * SR):int(8.488 * SR)] = 0
f = int(.6 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
g = 10 ** ((-14 - lufs(mix)) / 20)
for _ in range(3):
    y, gr = limit(mix * g); L = lufs(y); g *= 10 ** ((-14 - L) / 20)
y, gr = limit(mix * g)
print(f'{len(log)} placements, {lufs(y):.1f} LUFS, deepest limiting {gr:.1f} dB, peak {20*np.log10(np.abs(y).max()):.1f} dBFS')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', out],
               input=y.astype(np.float32).tobytes(), check=True)
