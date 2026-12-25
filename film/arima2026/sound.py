"""歓声・蹄・ゲート・ファンファーレ（全部自作の合成音）＋実況を1本にする。sound.py <声のフォルダ> <出力wav>"""
import sys, os, json, wave, subprocess, numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import shots as S, horse as HH
from data import H
SR = 48000; rng = np.random.default_rng(8); DUR = S.TOTAL / 30; N = int(DUR * SR); T = np.arange(N) / SR
def bp(x, a, b, o=2): return sosfilt(butter(o, [a, b], 'band', fs=SR, output='sos'), x)
def lp(x, a, o=2): return sosfilt(butter(o, a, 'low', fs=SR, output='sos'), x)
def hp(x, a, o=2): return sosfilt(butter(o, a, 'high', fs=SR, output='sos'), x)
def slow(rate, sm=1): n = int(DUR * rate) + 4; return np.interp(T, np.arange(n) / rate, rng.standard_normal(n))
def out(t, shot=None):
    """レース時刻 → 動画の秒"""
    for i, (n, a, b, v, _) in enumerate(S.SHOTS):
        if a <= t < b and v == 1 and n not in ('result',): return S.START[i] / 30 + (t - a)
gate_t = out(0.); goal_t = out(153.2); r1, r2, rs = [S.START[S.NAME[n]] / 30 for n in ('rep1', 'rep2', 'result')]
# 歓声：人の声の帯域の雑音をたくさん重ねて、ざわめきと絶叫を作る。右左で別々
def crowd():
    o = np.zeros((N, 2))
    for c in range(2):
        w = rng.standard_normal(N); mur = bp(w, 180, 620) * (1 + .35 * slow(3.0)) + .6 * bp(w, 600, 1500) * (1 + .4 * slow(5.0)); roar = np.zeros(N)
        for fc, q in ((430, 1.4), (760, 1.6), (1150, 1.5), (1750, 1.35), (2600, 1.3)): roar += bp(rng.standard_normal(N), fc / q, fc * q) * (1 + .45 * slow(rng.uniform(2, 7))) * (900 / fc) ** .45
        pk = lambda *ks: np.interp(T, [k[0] for k in ks], [k[1] for k in ks])
        lv = pk((0, .30), (5, .42), (8, .30), (gate_t - .2, .34), (gate_t + .5, 1.0), (gate_t + 4, .55), (36, .34), (47, .55), (55, .95), (68, 1.0), (77, .45), (92, .24), (118, .28), (120, .62), (126, .50), (138, .62), (146, .95), (153, 1.35), (160, 1.75), (goal_t - 3, 2.2), (goal_t, 2.7), (goal_t + 2.5, 2.4), (r1 - .2, 1.7), (r1 + .4, .75), (rs - .2, .60), (rs + .5, .95), (DUR - 2, .8), (DUR, .5))
        e = np.clip((lv - .3) / 1.4, 0, 1); o[:, c] = (mur * (1 - .6 * e) * 1.0 + roar * (.25 + 1.0 * e)) * lv
    # 口笛・拍手・個別の叫び
    for _ in range(420):
        t = rng.random() * DUR; g = float(np.interp(t, [0, gate_t, gate_t + 1, 40, 55, 70, 90, 130, 150, goal_t, goal_t + 6, DUR], [.3, .4, 1, .3, .9, .9, .15, .4, 1.1, 1.6, 1.2, .6])); d = rng.uniform(.25, .9); n = int(d * SR); tt = np.arange(n) / SR; f0 = rng.uniform(170, 420) * (1 + .25 * np.sin(np.pi * tt / d)); ph = 2 * np.pi * np.cumsum(f0) / SR; v = sum(np.sin(k * ph) / k ** .8 * np.exp(-((k * f0 - rng.choice([720, 1100, 560])) / 480) ** 2) for k in range(1, 9)); v = v * np.sin(np.pi * tt / d) ** .6; i = int(t * SR); m = min(n, N - i); pan = rng.random(); o[i:i + m] += (v[:m] * g * .16)[:, None] * [np.sqrt(1 - pan), np.sqrt(pan)]
    return o / np.sqrt((o ** 2).mean()) * .055
# 蹄：全頭の着地の瞬間に、低い土の音を置く。カメラが近いほど大きい
def hooves():
    bank = []
    for _ in range(24): n = int(.13 * SR); tt = np.arange(n) / SR; bank.append((np.sin(2 * np.pi * (rng.uniform(58, 92) * tt - 90 * tt ** 2)) * np.exp(-tt * 38) + .5 * lp(rng.standard_normal(n), rng.uniform(300, 900)) * np.exp(-tt * 55)) * rng.uniform(.6, 1))
    o = np.zeros((N + SR, 2)); R = S.Rc; tt = R['t']
    for i, (name, a, b, v, _) in enumerate(S.SHOTS):
        if name in ('open', 'crowd', 'gate'): continue
        fr = np.arange(0, S.N[i], 5); cam = np.array([S.cam(i, f)[0] for f in fr]); m = np.array([S.cam(i, f)[2] for f in fr])
        for k in range(16):
            for lg, td in HH.TD.items():
                q = R['ph'][k] - td; c = np.floor(q); j = np.where((np.diff(c) > 0) & (tt[1:] > max(a, .05)) & (tt[1:] < b))[0]
                for z in j:
                    f = (tt[z] - a) / v * 30; p = np.array([S.X_[k][z], S.Y_[k][z], S.Z_[k][z]]); u = f / 5; C = np.array([np.interp(u, np.arange(len(fr)), cam[:, x]) for x in range(3)]); ds = np.linalg.norm(p - C); g = 1 / (1 + (ds / 14) ** 1.35) + .012 * np.interp(u, np.arange(len(fr)), m) / 100
                    if g < .006: continue
                    s = bank[rng.integers(24)]; w0 = int((S.START[i] / 30 + f / 30) * SR); pan = np.clip(.5 + rng.normal(0, .15), 0, 1); o[w0:w0 + len(s)] += (s * g * R['V'][k][z] / 17)[:, None] * [np.sqrt(1 - pan), np.sqrt(pan)]
    return o[:N] * .30
def gate():
    o = np.zeros(N); i = int(gate_t * SR); n = int(.7 * SR); t = np.arange(n) / SR; x = bp(rng.standard_normal(n), 700, 5200) * np.exp(-t * 26) + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((412, 16), (987, 22), (1630, 30), (2710, 40))) * .3 + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 20) * 1.2; o[i:i + n] += x * .30; return np.stack([o, o], 1)
# ファンファーレ（オリジナル）
def fanfare():
    o = np.zeros(N); B = .30
    def br(f, d, g=1):
        n = int((d + .12) * SR); t = np.arange(n) / SR; e = np.clip(t / .028, 0, 1) * np.where(t < d, 1 - .22 * np.clip(t / .25, 0, 1), .78 * np.exp(-(t - d) * 30)); vib = 1 + .0035 * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - .2) / .3, 0, 1); ph = 2 * np.pi * np.cumsum(f * vib) / SR; b = .55 + .45 * np.clip(t / .05, 0, 1); return sum(np.sin(k * ph) / k * np.exp(-k * f / (2400 * b)) for k in range(1, 15)) * e * g
    m = lambda n: 440 * 2 ** ((n - 69) / 12); seq = [(0, .5, (67, 71, 74)), (.5, .25, (67, 71, 74)), (.75, .25, (67, 71, 74)), (1, 1, (72, 76, 79)), (2, .5, (71, 74, 79)), (2.5, .5, (72, 76, 81)), (3, 1.5, (74, 79, 83)), (5, .5, (74, 77, 81)), (5.5, .25, (74, 77, 81)), (5.75, .25, (76, 79, 82)), (6, 1, (77, 81, 84)), (7, .5, (76, 79, 84)), (7.5, .5, (77, 81, 86)), (8, 3.2, (79, 83, 88)), (12, .33, (79, 84, 88)), (12.33, .33, (79, 84, 88)), (12.67, .33, (79, 84, 88)), (13, 4, (79, 84, 91))]
    for b, d, ns in seq:
        for j, n in enumerate(ns + (ns[0] - 12, ns[0] - 24)): x = br(m(n), d * B * .92, 1 if j < 3 else .7); i = int((.15 + b * B) * SR) + int(rng.uniform(0, .008) * SR); o[i:i + len(x)] += x[:N - i]
    ir = rng.standard_normal(int(1.6 * SR)) * np.exp(-np.arange(int(1.6 * SR)) / SR * 3.6); w = fftconvolve(o, lp(ir, 3800))[:N]; w /= np.abs(w).max() + 1e-9; o /= np.abs(o).max() + 1e-9; x = .75 * o + .55 * w; d = int(.011 * SR); return np.stack([x, np.roll(x, d)], 1) * .20
def load(p): b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout; return np.frombuffer(b, np.float32).copy()
def voice(D):
    o = np.zeros(N + SR * 5); L = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice.json')))['lines']; end = 0; rep = []
    for id_, a, b, tone, _ in L:
        p = f'{D}/{id_}.wav'; x = load(p); e = np.abs(x); k = np.where(e > .02)[0]; x = x[max(0, k[0] - 900):k[-1] + 2600]; d = len(x) / SR; lim = b - a + .25; r = 1.0
        if d > lim: r = min(1.28, d / lim)
        elif tone in ('max',) and d < lim * .8: r = 1.0
        if r > 1.01: q = p + '.f.wav'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-af', f'silenceremove=start_periods=1:start_threshold=-40dB,atempo={r:.3f}', '-ar', str(SR), q]); x = load(q); e = np.abs(x); k = np.where(e > .02)[0]; x = x[:k[-1] + 2600]
        t = max(a, end + .10); x = x / (np.sqrt((x[np.abs(x) > .02] ** 2).mean()) + 1e-9) * {'calm': .105, 'mid': .112, 'up': .122, 'max': .135, 'after': .115}[tone]; i = int(t * SR); o[i:i + len(x)] += x; end = t + len(x) / SR; rep.append((id_, round(t, 1), round(end, 1), '枠', a, b, f'{r:.2f}倍'))
    for r in rep: print(*r)
    o = o[:N]; o = hp(o, 95); o = o + .35 * bp(o, 2200, 5200); env = np.sqrt(lp(o ** 2, 12).clip(1e-9)); g = np.minimum(1, (.10 / env) ** .38); return o * g * 1.25
def main():
    D, outp = sys.argv[1:3]; v = voice(D); sp = np.sqrt(lp(v ** 2, 3).clip(0)); duck = 1 - .42 * np.clip(sp / .06, 0, 1); duck = lp(duck, 4); bed = crowd() * 1.0 + hooves() + gate(); ff = fanfare(); x = bed * duck[:, None] + ff * (1 - .35 * (1 - duck) / .42)[:, None] + v[:, None]; x[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None] ** .7; x = np.tanh(x * 1.05) ; x *= .92 / np.abs(x).max(); w = wave.open(outp, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes()); w.close(); print('音', len(x) / SR)
if __name__ == '__main__': main()
