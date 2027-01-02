# blender -b --factory-startup --python tools/film/parts.py -- song.mp3 bpm first : does the tempo hold, where do bars start, where do parts change.
import os, sys, tempfile, numpy as np, aud, bpy
file, bpm, first = sys.argv[sys.argv.index('--') + 1:][:3]
bpm, first = float(bpm), float(first)
s = aud.Sound(file); rate = int(s.specs[0]); d = s.data().astype(np.float32)
mid, side = d.mean(1), (d[:, 0] - d[:, -1]) / 2
N, H = 4096, 512
win = np.hanning(N)
def spec(x):
    n = (len(x) - N) // H
    return np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, N)[::H][:n] * win, axis=1)).astype(np.float32)
M, S = spec(mid), spec(side); fr = np.fft.rfftfreq(N, 1 / rate); ft = (np.arange(len(M)) * H + N / 2) / rate
L = np.log1p(M); on = np.maximum(0, np.diff(L, axis=0, prepend=L[:1]))
lowon, allon = on[:, fr < 150].mean(1), on.mean(1)
# The best tempo near the given one, and the beat's phase in every window of twenty seconds.
def phase(o, b, a, z):
    k = (ft >= a) & (ft < z); c = (o[k] * np.exp(2j * np.pi * ft[k] * b / 60)).sum(); return abs(c), (np.angle(c) / (2 * np.pi) % 1) * 60 / b
best = max((phase(allon, b, 0, 999)[0], b) for b in np.arange(bpm - 1.5, bpm + 1.5, .01)); bpm = best[1]; p = phase(allon, bpm, 0, 999)[1]
print('BPM %.2f first %.3f' % (bpm, p)); print('PHASE', ' '.join('%d:%.3f' % (a, phase(allon, bpm, a, a + 20)[1]) for a in range(0, int(len(d) / rate) - 15, 15)))
beat = 60 / bpm; n = int((len(d) / rate - p) / beat)
# Chroma of each beat: chords change at the start of a bar.
note = np.zeros((len(fr), 12)); ok = (fr > 65) & (fr < 1500); idx = np.round(12 * np.log2(np.maximum(fr, 1) / 440)).astype(int) % 12; note[np.where(ok)[0], idx[ok]] = 1
C = []
for k in range(n):
    w = (ft >= p + k * beat) & (ft < p + (k + 1) * beat); c = L[w].mean(0) @ note if w.any() else np.zeros(12); C.append((c - c.mean()) / (np.linalg.norm(c - c.mean()) + 1e-6))
C = np.array(C); ch = np.r_[0, 1 - (C[1:] * C[:-1]).sum(1)]
print('CHORD CHANGE BY BEAT', [round(float(ch[j::4].mean()), 3) for j in range(4)])
hit = lambda b, t: b[(ft > t - .05) & (ft < t + .08)].max() if ((ft > t - .05) & (ft < t + .08)).any() else 0
sn = on[:, (fr > 1500) & (fr < 6000)].mean(1)
print('LOW HIT', [round(float(np.mean([hit(lowon, p + k * beat) for k in range(j, n, 4)])), 3) for j in range(4)], 'SNARE', [round(float(np.mean([hit(sn, p + k * beat) for k in range(j, n, 4)])), 3) for j in range(4)])
d0 = int(np.argmax([ch[j::4].mean() for j in range(4)])); bar = 4 * beat; b0 = p + d0 * beat
while b0 - bar > -.05: b0 -= bar
print('BAR0 %.3f BAR %.4f' % (b0, bar))
bands = [(40, 120), (120, 300), (300, 1000), (1000, 3500), (3500, 9000), (9000, 15000)]
m = int((len(d) / rate - b0) / bar); F = []
for k in range(m):
    w = (ft >= b0 + k * bar) & (ft < b0 + (k + 1) * bar); row = [20 * np.log10(M[w][:, (fr >= a) & (fr < z)].mean() + 1e-6) for a, z in bands]
    v = M[w][:, (fr > 300) & (fr < 3500)]; u = S[w][:, (fr > 300) & (fr < 3500)]
    F.append(row + [20 * np.log10(u.mean() / v.mean()), float(lowon[w].mean() * 100)])
F = np.array(F); Z = (F - F.mean(0)) / (F.std(0) + 1e-6)
BC = np.array([np.concatenate([C[min(n - 1, d0 + 4 * k + j)] for j in range(4)]) for k in range(m)])
print('bar time  bands.. width low-hits  new')
for k in range(m):
    a, z = Z[max(0, k - 4):k], Z[k:k + 4]; new = float(np.linalg.norm(a.mean(0) - z.mean(0))) if k else 0
    sim = BC @ BC[k] / 4; near = [j for j in np.argsort(-sim) if abs(j - k) > 3][:3]
    print('%2d %6.2f ' % (k, b0 + k * bar), ' '.join('%5.1f' % x for x in F[k]), ' %.1f' % new, '*' * int(new), near)
# A picture of the whole: spectrum above, likeness of bars below.
W = 1500; im = np.zeros((520, W, 4), np.float32); im[..., 3] = 1
g = np.geomspace(60, 12000, 300); gi = np.searchsorted(fr, g); xi = np.linspace(0, len(M) - 1, W).astype(int); P = L[xi][:, gi].T; P = (P - P.min()) / np.ptp(P); im[220:520, :, 0] = P ** 1.5; im[220:520, :, 1] = P ** 2.5; im[220:520, :, 2] = P
for k in range(0, m, 4): im[200:520, min(W - 1, int((b0 + k * bar) / (len(d) / rate) * W))] = (0, 1, 1, 1) if k % 8 == 0 else (0, .4, .4, 1)
img = bpy.data.images.new('p', W, 520); img.pixels.foreach_set(im.ravel()); img.filepath_raw = os.path.join(os.environ.get('FILM_OUT') or tempfile.gettempdir(), 'parts.png'); img.file_format = 'PNG'; img.save()
