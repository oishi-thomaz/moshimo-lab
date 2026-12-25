"""競走馬の体と襲歩（ギャロップ）。形は CC BY の馬モデル（ayanahmadbutt "Animated Rigged Horse With Saddle"）、
骨組み・重み・走りの動きは自作。X=前、Y=左、Z=上（地面=0）、単位 m。numpy だけで動く"""
import numpy as np, os
from scipy.interpolate import CubicSpline, PchipInterpolator
HERE = os.path.dirname(os.path.abspath(__file__))
G = .53
R = np.radians


def per(keys, pchip=False):
    """周期1の曲線。keys=[(phase,value)...]"""
    k = sorted(keys); x = np.array([a for a, _ in k]); y = np.array([b for _, b in k])
    if pchip:
        X = np.concatenate([x - 1, x, x + 1]); Y = np.tile(y, 3); f = PchipInterpolator(X, Y)
        return lambda p: f(np.mod(p, 1))
    f = CubicSpline(np.append(x, x[0] + 1), np.append(y, y[0]), bc_type='periodic')
    return lambda p: f(x[0] + np.mod(p - x[0], 1))


# 休めの関節の位置 (X,Z)
def J(x, z): return np.array([-x, z + G])
RJ = dict(TR=J(2.17, .99), P=J(1.98, 1.0), L=J(1.70, 1.0), T=J(1.28, .92), N0=J(.86, .98), N1=J(.66, 1.12), N2=J(.50, 1.29), N3=J(.34, 1.47), NOSE=J(-.05, 1.20),
          S=J(.98, .98), E=J(.84, .57), K=J(.85, .03), F=J(.845, -.335), O=J(.775, -.50), H=J(2.02, .88), ST=J(1.93, .52), HK=J(2.075, .175), HF=J(2.10, -.33), HO=J(2.02, -.50))
BONES = ['pel', 'loin', 'tho', 'n1', 'n2', 'n3', 'head'] + [f'{a}{b}{s}' for s in 'LR' for a, bs in (('f', 'suce'), ('h', 'tsmp')) for b in bs]
#  f: s=肩 u=前腕 c=管 e=繋ぎ・蹄 / h: t=大腿 s=下腿 m=中足 p=繋ぎ・蹄
BI = {b: i for i, b in enumerate(BONES)}
ang = lambda a, b: np.arctan2(b[0] - a[0], -(b[1] - a[1]))       # 前が＋
REST = dict(u=ang(RJ['E'], RJ['K']), c=ang(RJ['K'], RJ['F']), e=ang(RJ['F'], RJ['O']), t=ang(RJ['H'], RJ['ST']), s=ang(RJ['ST'], RJ['HK']), m=ang(RJ['HK'], RJ['HF']), p=ang(RJ['HF'], RJ['HO']))


def smooth(W, F, n, fix=None):
    N = len(W); import scipy.sparse as sp
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); A = sp.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (N, N)).tocsr(); A = ((A + A.T) > 0).astype(float); D = sp.diags(1 / np.maximum(np.asarray(A.sum(1)).ravel(), 1)); M = D @ A
    for _ in range(n): W = .5 * W + .5 * (M @ W)
    return W


def loop(V, F):
    """Loop 細分化。返り値：係数行列, 新しい面"""
    import scipy.sparse as sp
    n = len(V); e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); op = np.concatenate([F[:, 2], F[:, 0], F[:, 1]]); u, inv, cnt = np.unique(e, axis=0, return_inverse=True, return_counts=True); inv = inv.ravel(); m = len(u); inner = cnt == 2
    r = np.arange(m); w = np.where(inner, 3 / 8, .5); E = sp.coo_matrix((np.r_[w, w], (np.r_[r, r], np.r_[u[:, 0], u[:, 1]])), (m, n)).tocsr(); k = inner[inv]; E = E + sp.coo_matrix((np.full(k.sum(), 1 / 8), (inv[k], op[k])), (m, n)).tocsr()
    A = sp.coo_matrix((np.ones(m), (u[:, 0], u[:, 1])), (n, n)).tocsr(); A = A + A.T; d = np.maximum(np.asarray(A.sum(1)).ravel(), 1); b = np.where(d == 3, 3 / 16, 3 / (8 * d)); S = sp.diags(1 - d * b) + sp.diags(b) @ A
    bd = u[~inner]; bv = np.unique(bd)
    if len(bv): Ab = sp.coo_matrix((np.ones(len(bd)), (bd[:, 0], bd[:, 1])), (n, n)).tocsr(); Ab = Ab + Ab.T; db = np.maximum(np.asarray(Ab.sum(1)).ravel(), 1); Sb = sp.diags(np.full(n, .75)) + sp.diags(.25 / db) @ Ab; mk = np.zeros(n); mk[bv] = 1; S = sp.diags(1 - mk) @ S + sp.diags(mk) @ Sb
    f = len(F); a, b_, c = [n + inv[i * f:(i + 1) * f] for i in range(3)]; G = np.concatenate([np.c_[F[:, 0], a, c], np.c_[F[:, 1], b_, a], np.c_[F[:, 2], c, b_], np.c_[a, b_, c]]); return sp.vstack([S, E]).tocsr(), G


class Base:
    def __init__(s):
        d = np.load(os.path.join(HERE, 'horse_raw.npz'), allow_pickle=True); V = d['Object_11_V'].copy(); F = d['Object_11_F']; I = d['Object_11_I']; W = d['Object_11_W']; B = [str(b) for b in d['bones']]
        m = np.abs(V[:, 1]) < .004; V[m, 1] = 0                                          # 左右の合わせ目をくっつける
        key = np.round(V, 3); _, ix, inv = np.unique(key, axis=0, return_index=True, return_inverse=True); inv = inv.ravel(); F = inv[F]; F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; V, I, W = V[ix], I[ix], W[ix]
        D = np.zeros((len(V), len(B)))
        for k in range(4): np.add.at(D, (np.arange(len(V)), I[:, k]), W[:, k])
        tail = D[:, [i for i, b in enumerate(B) if b.split('_')[0] in ('spine', 'spine.001', 'spine.002', 'spine.003', 'spine.004', 'spine.005')]].sum(1)
        keep = (tail < .5) | (V[:, 0] < 2.12); fk = keep[F].all(1); idx = -np.ones(len(V), int); u = np.unique(F[fk]); idx[u] = np.arange(len(u)); F = idx[F[fk]]; V = V[u]; D = D[u]
        V = np.c_[-V[:, 0], -V[:, 1], V[:, 2] + G]; s.V = V; s.F = F; X, Y, Z = V.T; x = -X
        w = np.zeros((len(V), len(BONES))); g = lambda n: D[:, [i for i, b in enumerate(B) if b.startswith(n)]].sum(1)
        for S in 'LR':
            side = Y > 0 if S == 'L' else Y < 0
            for b, n in (('fs', 'shoulder.'), ('fu', 'upper_arm.'), ('fc', 'forearm.'), ('hs', 'shin.'), ('hm', 'foot.'), ('hp', 'r_toe.'), ('ht', 'thigh.')): w[side, BI[b + S]] = g(n)[side]
            w[side, BI['fe' + S]] = (g('hand.') + g('f_toe.'))[side]
        # 太ももの広い面も脚と一緒に動かす
        for S in 'LR':
            side = Y > 0 if S == 'L' else Y < 0
            q = np.clip((x - 1.80) / .14, 0, 1) * np.clip((1.42 - Z) / .28, 0, 1) * np.clip(np.abs(Y) / .10, 0, 1) * .85 * side; rest = 1 - w.sum(1); w[:, BI['ht' + S]] += np.clip(rest, 0, 1) * q
            q = np.clip((1.02 - x) / .1, 0, 1) * np.clip((1.45 - Z) / .3, 0, 1) * np.clip((Z - .95) / .1, 0, 1) * np.clip((np.abs(Y) - .10) / .08, 0, 1) * np.clip((x - .60) / .12, 0, 1) * .55 * side; rest = 1 - w.sum(1); w[:, BI['fs' + S]] += np.clip(rest, 0, 1) * q
        rest = np.clip(1 - w.sum(1), 0, 1)
        # 胴・首・頭は並びに沿って割り振る
        ch = [('pel', RJ['P']), ('loin', (RJ['L'] + RJ['T']) / 2 + [-.08, 0]), ('tho', J(1.02, .9)), ('n1', J(.74, 1.06)), ('n2', J(.57, 1.22)), ('n3', J(.41, 1.40)), ('head', J(.20, 1.42))]
        P2 = np.c_[X, Z]; c = np.array([q for _, q in ch]); 
        # 胴は X、首は軸への射影で位置を決める
        body = x > .86; t = np.zeros(len(V)); bx = np.array([-q[0] for _, q in ch[:3]]); t[body] = np.interp(-x[body], -bx, [0, 1, 2])
        seg = [RJ['N0'] + [-.10, -.10], RJ['N1'], RJ['N2'], RJ['N3']]; best = np.full(len(V), 1e9); tt = np.zeros(len(V))
        for i in range(3):
            a, b = seg[i], seg[i + 1]; q = np.clip(((P2 - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1); dd = np.linalg.norm(P2 - (a + q[:, None] * (b - a)), axis=1); m = dd < best; best[m] = dd[m]; tt[m] = (2.2 + i * 1.15 + q * 1.15)[m]
        chest = (Z < 1.28) & (x > .55); tt[chest] = np.minimum(tt[chest], 2.0 + np.clip((Z[chest] - 1.12) / .16, 0, 1) * .6)
        head = ((X - RJ['N3'][0]) * .72 + (Z - RJ['N3'][1]) * -.69 > -.07) & (x < .47) & (Z > 1.62); tt[head] = 6; t[~body] = tt[~body]; t = np.clip(t, 0, 6)
        i0 = np.minimum(t.astype(int), 5); f = t - i0; f = f * f * (3 - 2 * f); w[np.arange(len(V)), i0] += rest * (1 - f); w[np.arange(len(V)), i0 + 1] += rest * f
        lock = head & (x < .36); w0 = w.copy(); w = smooth(w, F, 7); w[lock] = w0[lock]; w /= w.sum(1, keepdims=True); s.w = w; s.head = head
        M_, G_ = loop(V, F); s.V = V = M_ @ V; s.F = G_; s.w = M_ @ w; s.w /= s.w.sum(1, keepdims=True); s.VX = np.c_[V[:, 0], V[:, 2], np.ones(len(V))]
        for n, k in (('eyeL', 'Object_13'), ('eyeR', 'Object_15')): pass

    def near(s, P):
        from scipy.spatial import cKDTree
        d, i = cKDTree(s.V).query(P, k=4); k = 1 / (d + 1e-3); k /= k.sum(1, keepdims=True); w = (s.w[i] * k[..., None]).sum(1); w[:, 7:] *= .15; return w / w.sum(1, keepdims=True)

    def skinw(s, M, P, w):
        A = np.einsum('vb,bij->vij', w, M); q = np.einsum('vij,vj->vi', A, np.c_[P[:, 0], P[:, 2], np.ones(len(P))]); return np.c_[q[:, 0], P[:, 1], q[:, 1]]

    def skin(s, M):
        """M: (骨, 2, 3) 平面の変換"""
        A = (s.w @ M.reshape(len(M), 6)).reshape(-1, 2, 3); q = np.einsum('vij,vj->vi', A, s.VX); return np.c_[q[:, 0], s.V[:, 1], q[:, 1]]


def rot(a): c, n = np.cos(a), np.sin(a); return np.array([[c, -n], [n, c]])


def xf(a, jr, jp):
    r = rot(a); return np.c_[r, jp - r @ jr]


DUTY = .20
# 右手前（右回り）：左後 → 右後 → 左前 → 右前 → 宙に浮く
TD = dict(hL=.00, hR=.11, fL=.36, fR=.52)
KU = per([(0, 30), (.10, 0), (.20, -33), (.29, -38), (.40, -14), (.52, 24), (.64, 50), (.76, 56), (.89, 45)])
KC = per([(0, 28), (.10, -2), (.20, -42), (.29, -88), (.39, -118), (.50, -100), (.61, -48), (.72, 6), (.84, 44)])
KE = per([(0, 52), (.10, 64), (.20, -14), (.29, -110), (.39, -165), (.50, -150), (.61, -92), (.72, -22), (.86, 44)])
KS = per([(0, 13), (.10, 2), (.20, -10), (.30, -10), (.45, 0), (.62, 12), (.80, 17)])
HT = per([(0, 44), (.10, 20), (.20, -6), (.28, -9), (.40, 10), (.55, 42), (.70, 60), (.86, 56)])
HS = per([(0, 6), (.10, -18), (.20, -47), (.28, -66), (.40, -72), (.55, -56), (.70, -30), (.86, 4)])
HM = per([(0, 36), (.10, 4), (.20, -46), (.28, -84), (.40, -74), (.55, -34), (.70, 14), (.86, 44)])
HP = per([(0, 58), (.10, 66), (.20, -34), (.28, -118), (.40, -132), (.55, -82), (.70, -16), (.86, 48)])


def ik(a, b, l1, l2, sgn):
    d = b - a; D = np.linalg.norm(d); D2 = min(D, (l1 + l2) * .9995); b = a + d * (D2 / max(D, 1e-9)); c = np.clip((l1 * l1 + D2 * D2 - l2 * l2) / (2 * l1 * D2), -1, 1); th = np.arctan2(d[0], -d[1]) + sgn * np.arccos(c)
    k = a + l1 * np.array([np.sin(th), -np.cos(th)]); return th, np.arctan2(b[0] - k[0], -(b[1] - k[1])), k, b


def pose(p, st):
    """p=歩様の位相(0-1)、st=走りの癖。返り値：骨の変換、鞍・頭・口などの取り付け位置"""
    amp = st.get('amp', 1.); L = st.get('stride', 7.); gal = st.get('gal', 1.)
    s2 = lambda a, ph: a * np.sin(2 * np.pi * (p - ph))
    z = -.075 + s2(.045, .60) * gal + st.get('low', 0); pit = R(s2(2.6, .28) * gal + st.get('pitch', 0)); 
    M = np.zeros((len(BONES), 2, 3)); C = np.array([RJ['T'][0], RJ['T'][1] + z]); pt = lambda j: C + rot(pit) @ (RJ[j] - RJ['T'])
    M[BI['tho']] = xf(pit, RJ['T'], C)
    flex = R(s2(8.0, .72) * gal * amp)                                              # 腰の丸め・伸ばし
    M[BI['loin']] = xf(pit + flex * .4, RJ['T'], C); Lp = C + rot(pit + flex * .4) @ (RJ['L'] - RJ['T']); pr = pit + flex; M[BI['pel']] = xf(pr, RJ['L'], Lp); pp = lambda j: Lp + rot(pr) @ (RJ[j] - RJ['L'])
    nod = s2(4.2, .30) * gal * st.get('nod', 1.); n0 = R(st.get('neck', -23) + nod) + pit * .3; a1, a2, a3 = n0 * .45, n0 * .8, n0 * 1.0; hd = R(st.get('head', 4) + nod * .25) + n0 * .45
    N0 = pt('N0'); M[BI['n1']] = xf(pit * .5 + a1, RJ['N0'], N0); N1 = N0 + rot(pit * .5 + a1) @ (RJ['N1'] - RJ['N0']); M[BI['n2']] = xf(a2, RJ['N1'], N1); N2 = N1 + rot(a2) @ (RJ['N2'] - RJ['N1']); M[BI['n3']] = xf(a3, RJ['N2'], N2); N3 = N2 + rot(a3) @ (RJ['N3'] - RJ['N2']); M[BI['head']] = xf(hd, RJ['N3'], N3)
    lu, lc = np.linalg.norm(RJ['K'] - RJ['E']), np.linalg.norm(RJ['F'] - RJ['K']); le = np.linalg.norm(RJ['O'] - RJ['F']); half = L * DUTY / 2 * st.get('reach', .86); hoofs = {}
    for S in 'LR':
        q = np.mod(p - TD['f' + S], 1); a = lambda f, k: REST[k] + R(f(q)) * 1.0 - 0
        sh = pit + R(KS(q)) * amp * gal; Sj = pt('S') + [R(KS(q)) * .10, 0]; E = Sj + rot(sh) @ (RJ['E'] - RJ['S'])
        u, c, e = R(KU(q)) * (.75 + .25 * amp) , R(KC(q)), R(KE(q))
        # 接地中は地面の速さで後ろへ流れるように合わせる
        r = q / DUTY; wt = np.clip(min((r + .10) / .12, (1.12 - r) / .14), 0, 1) if q < DUTY * 1.12 else (np.clip((q - (1 - .025)) / .025, 0, 1) if q > .975 else 0)
        rr = r if q < .6 else (q - 1) / DUTY; tx = pt('S')[0] + .06 + half * (1 - 2 * rr); tz = np.interp(rr, [-.15, 0, .22, .55, .8, 1.0, 1.15], [.32, .235, .15, .12, .17, .30, .42]); th, tc, K, Fk = ik(E, np.array([tx, tz]), lu, lc, .0 if 0 else 1 * .0 + 1)
        dth = (th - u + np.pi) % (2 * np.pi) - np.pi; u = u + wt * dth; c = c + wt * ((tc - c + np.pi) % (2 * np.pi) - np.pi)
        dv = lambda t: np.array([np.sin(t), -np.cos(t)]); K = E + lu * dv(u); Fp = K + lc * dv(c)
        if q < DUTY * .86:                                                             # 蹄を地面に置く
            ez = np.arccos(np.clip((Fp[1] - .03) / le, .2, 1)); e = e + (ez - e) * np.clip((DUTY * .86 - q) / .03, 0, 1)
        O = Fp + le * dv(e); hoofs['f' + S] = O
        for b, t, j, pos in (('fu', u - REST['u'], 'E', E), ('fc', c - REST['c'], 'K', K), ('fe', e - REST['e'], 'F', Fp)): M[BI[b + S]] = xf(t, RJ[j], pos)
        M[BI['fs' + S]] = xf(sh, RJ['S'], Sj)
    lt, ls, lm, lp = [np.linalg.norm(RJ[b] - RJ[a]) for a, b in (('H', 'ST'), ('ST', 'HK'), ('HK', 'HF'), ('HF', 'HO'))]
    for S in 'LR':
        q = np.mod(p - TD['h' + S], 1); H = pp('H'); t, k, m, e = R(HT(q)) * (.8 + .2 * amp), R(HS(q)), R(HM(q)), R(HP(q)); dv = lambda t: np.array([np.sin(t), -np.cos(t)])
        r = q / DUTY; wt = np.clip(min((r + .10) / .12, (1.12 - r) / .14), 0, 1) if q < DUTY * 1.12 else (np.clip((q - .975) / .025, 0, 1) if q > .975 else 0); rr = r if q < .6 else (q - 1) / DUTY
        tx = H[0] + .16 + half * (1 - 2 * rr); tz = np.interp(rr, [-.15, 0, .22, .55, .8, 1.0, 1.15], [.32, .235, .16, .125, .17, .30, .42]); ST = H + lt * dv(t); m1 = m; tgt = np.array([tx, tz])
        # 中足の向きを保ったまま、飛節の位置に下腿を合わせる → 残りは大腿と下腿で解く
        for _ in range(2):
            hk = tgt - lm * dv(m1); d = hk - H; D = np.linalg.norm(d); mx = (lt + ls) * .97
            if D > mx: m1 = m1 + np.clip((D - mx) / lm, -.5, .5) * np.sign(d[0] if abs(d[0]) > .05 else 1) * (1 if d[0] > 0 else 1)
        hk = tgt - lm * dv(m1); th, tk, _, _ = ik(H, hk, lt, ls, 1); w = lambda a, b: a + wt * ((b - a + np.pi) % (2 * np.pi) - np.pi); t, k = w(t, th), w(k, tk); ST = H + lt * dv(t); HK = ST + ls * dv(k)
        mm = np.arctan2(tgt[0] - HK[0], -(tgt[1] - HK[1])); m = w(m, mm); Fp = HK + lm * dv(m)
        if q < DUTY * .86: ez = np.arccos(np.clip((Fp[1] - .03) / lp, .2, 1)); e = e + (ez - e) * np.clip((DUTY * .86 - q) / .03, 0, 1)
        hoofs['h' + S] = Fp + lp * dv(e)
        for b, a, r0, j, pos in (('ht', t, 't', 'H', H), ('hs', k, 's', 'ST', ST), ('hm', m, 'm', 'HK', HK), ('hp', e, 'p', 'HF', Fp)): M[BI[b + S]] = xf((a - REST[r0]) , RJ[j], pos)
    at = dict(saddle=M[BI['tho']], head=M[BI['head']], tail=pp('TR'), pel=pr, neck=M[BI['n1']], M=M, n2=M[BI['n2']], n3=M[BI['n3']], hoofs=hoofs, C=C, pit=pit)
    return M, at


def app(M, P):
    """胴などの平面変換を 3D の点に当てる"""
    P = np.asarray(P, float); q = (M[:, :2] @ P[..., [0, 2]].T).T + M[:, 2]; return np.stack([q[..., 0], P[..., 1], q[..., 1]], -1)
