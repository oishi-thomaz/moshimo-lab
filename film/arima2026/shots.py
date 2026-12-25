"""中継のカット割り。t はレース時刻（発走=0秒）。FPS=30"""
import numpy as np, math
import race, course as C
from scipy.ndimage import gaussian_filter1d
FPS = 30; Rc = race.build(); T, S, D = Rc['t'], Rc['S'], Rc['D']; IX = lambda t: float(np.clip((t - T[0]) * FPS, 0, len(T) - 1.001))


def at(A, t): i = IX(t); k = int(i); f = i - k; return A[..., k] * (1 - f) + A[..., k + 1] * f


X_, Y_, Z_, H_ = [np.empty_like(S) for _ in range(4)]
for i in range(16): X_[i], Y_[i], Z_[i], H_[i] = C.pos(S[i], D[i])
H_ = np.unwrap(H_, axis=1)
_m = lambda w: np.array([gaussian_filter1d(np.average(A, axis=0, weights=w), 14) for A in (X_, Y_, Z_)])
def W(*ns): w = np.full(16, 1e-9); w[[n - 1 for n in ns]] = 1; return w
ALL, FRONT, FIN, TOP = _m(np.ones(16)), _m(W(8, 7, 3, 1, 13, 5)), _m(W(2, 1, 13, 11)), _m(W(2, 1, 13)); WIN = _m(W(2)); LEAD = None
MID, REAR, BT = _m(W(10, 2, 4, 16, 11)), _m(W(9, 12, 15, 14, 6)), _m(W(15))
L_ = lambda a, b, u: a + (b - a) * u
ease = lambda u: u * u * (3 - 2 * u)
def key(t, ks):
    """[(t, 値)...] をなめらかにつなぐ"""
    ts = [k[0] for k in ks]; v = np.array([k[1] for k in ks], float)
    if t <= ts[0]: return v[0]
    if t >= ts[-1]: return v[-1]
    i = np.searchsorted(ts, t) - 1; return L_(v[i], v[i + 1], ease((t - ts[i]) / (ts[i + 1] - ts[i])))
p_ = lambda A, t: at(A, t)
def track(sd, dd, z=0): x, y, zz, h = C.pos(np.array([sd]), np.array([dd])); return np.array([x[0], y[0], zz[0] + z])
up = lambda v, z: np.array(v) + [0, 0, z]
# 位置を混ぜた追い目標：[(t, 群れ)...]
def tgt(t, ks):
    ts = [k[0] for k in ks]
    if t <= ts[0]: return p_(ks[0][1], t)
    if t >= ts[-1]: return p_(ks[-1][1], t)
    i = np.searchsorted(ts, t) - 1; return L_(p_(ks[i][1], t), p_(ks[i + 1][1], t), ease((t - ts[i]) / (ts[i + 1] - ts[i])))
def aside(p, l, k):
    """見る先を左へずらして、主役を画面の右に置く"""
    d = p - l; n = np.array([-d[1], d[0], 0]); return p + n * k
hand = lambda t, a: a * np.array([math.sin(t * 1.7) + .5 * math.sin(t * 3.9 + 1), 0, math.sin(t * 2.3 + 2) + .4 * math.sin(t * 5.1)])

def res_cam(t, u):
    c = track(2800, 15, 3.0); p = p_(WIN, t); w = L_(19, 9.5, ease(u)); d = np.linalg.norm(p - c); return c, up(aside(p, c, w / d * .23), 1.35), 36 * d / w


SHOTS = [  # 名前, 開始, 終了, 速さ, カメラ(t,u)->(位置, 見る先, 焦点距離)
 ('open',  -19.8, -14.8, 1, lambda t, u: ((L_(-10, 40, ease(u)), -56, 38), (L_(-70, -20, ease(u)), 120, 2), L_(22, 26, u))),
 ('crowd', -14.8, -11.3, 1, lambda t, u: ((L_(40, 25, u), 24, 5.5), (L_(20, 5, u), -52, 9.5), 42)),
 ('gate',  -8.6, -3.4, 1, lambda t, u: (track(11.5, L_(0, 13, u), 1.95), track(-1.2, L_(4, 17, ease(u)), 1.65), 44)),
 ('start', -3.4, 6.8, 1, lambda t, u: (track(25, 27, 2.6), up(L_(track(0, 10.5), p_(ALL, max(t, 0)), key(t, [(0, 0), (1.5, 1)])), 1.1), key(t, [(-3.4, 44), (.6, 44), (2.4, 34), (4.2, 62), (6.8, 125)]))),
 ('chute', 6.8, 18.6, 1, lambda t, u: ((478, 78, 15), up(tgt(t, [(7, ALL), (18, ALL)]), 1.0), key(t, [(6.8, 200), (13, 175), (18.6, 118)]))),
 ('c4a',   18.6, 32.6, 1, lambda t, u: ((205, -57, 31), up(tgt(t, [(19, ALL), (30, ALL)]), 1.0), key(t, [(18.6, 300), (26, 205), (32.6, 135)]))),
 ('home1', 32.6, 46.4, 1, lambda t, u: ((92, -46, 9), up(tgt(t, [(33, FRONT), (38, FRONT), (43, MID), (46, REAR)]), 1.15), key(t, [(32.6, 185), (37.5, 98), (42, 66), (46.4, 60)]))),
 ('goal1', 46.4, 57.6, 1, lambda t, u: ((-128, -31, 9), up(tgt(t, [(47, FRONT), (57, FRONT)]), 1.0), key(t, [(46.4, 265), (53, 135), (57.6, 62)]))),
 ('c12',   57.6, 72.6, 1, lambda t, u: ((-40, -57, 32), up(tgt(t, [(58, ALL), (72, ALL)]), .8), key(t, [(57.6, 92), (64, 150), (72.6, 230)]))),
 ('back1', 72.6, 84.2, 1, lambda t, u: ((40, -57, 33), up(tgt(t, [(73, ALL), (77, FRONT), (84, FRONT)]), 1.0), key(t, [(72.6, 235), (78, 330), (84.2, 330)]))),
 ('back2', 84.2, 101.4, 1, lambda t, u: (track(float(at(S, t).max()) + key(t, [(84.2, 3), (88, 1), (96, -27), (101.4, -33)]), -7.6, 2.5), track(float(at(S, t).max()) + key(t, [(84.2, -5), (88, -6), (96, -29), (101.4, -34)]), 3.2, 1.35), key(t, [(84.2, 36), (90, 40), (101.4, 34)]))),
 ('move',  101.4, 113.4, 1, lambda t, u: ((150, -57, 32), up(tgt(t, [(101, BT), (106, BT), (113, FRONT)]), 1.0), key(t, [(101.4, 330), (113.4, 270)]))),
 ('c3',    113.4, 123.6, 1, lambda t, u: ((262, -57, 31), up(tgt(t, [(113, FRONT), (123, ALL)]), 1.0), key(t, [(113.4, 255), (123.6, 185)]))),
 ('c4b',   123.6, 135.8, 1, lambda t, u: ((168, -30.5, 8.5), up(tgt(t, [(124, FRONT), (131, FRONT), (135.8, FIN)]), .9), key(t, [(123.6, 300), (131, 210), (135.8, 142)]))),
 ('home2', 135.8, 155.0, 1, lambda t, u: ((38, -57, 25), up(tgt(t, [(136, FRONT), (143, FIN), (149, TOP), (155, TOP)]), 1.1), key(t, [(135.8, 185), (142, 150), (148, 138), (152, 150), (155, 128)]))),
 ('after', 155.0, 160.4, 1, lambda t, u: ((-88, -42, 5), up(p_(WIN, t), 1.45), key(t, [(155, 78), (158, 80), (160.4, 118)]))),
 ('rep1',  148.6, 153.5, .6, lambda t, u: ((-118, -11.5, 5.2), up(p_(TOP, t), 1.1), key(t, [(148.6, 430), (153.5, 330)]))),
 ('rep2',  151.75, 154.35, .30, lambda t, u: ((-1.2, -27, 3.0), (key(t, [(151.75, 8), (153.2, -.6), (154.35, -1.2)]), -7.8, 1.35), 40)),
 ('result', 162.5, 174.5, 1, lambda t, u: res_cam(t, u)),
]
N = [int(round((b - a) / v * FPS)) for _, a, b, v, _ in SHOTS]; START = np.r_[0, np.cumsum(N)][:-1]; TOTAL = sum(N); NAME = {s[0]: i for i, s in enumerate(SHOTS)}


def rt(i, f): _, a, b, v, _ = SHOTS[i]; return a + f * v / FPS


def cam(i, f): t = rt(i, f); l, g, m = SHOTS[i][4](t, f / max(1, N[i] - 1)); l, g = np.array(l, float), np.array(g, float); d = np.linalg.norm(g - l); return l, g + hand(t, d * .0009), float(m)


if __name__ == '__main__':
    for s, n, a in zip(SHOTS, N, START): print(s[0], n, a, round(a / FPS, 1))
    print('合計', TOTAL, TOTAL / FPS)
