"""中山競馬場 芝内回り（右回り・1周1667m・直線310m・ゴール前の急坂）と、2500m のスタート地点。
x=ゴール板が0、正面直線は x=+310→0→-100 へ走る。正面スタンドは y のマイナス側。s=発走からの距離（m, 内ラチ沿い）"""
import numpy as np
from scipy.interpolate import PchipInterpolator
LAP, Rr = 1667., 134.83
AR = np.pi * Rr; XS, XE = -100., 310.                     # 1コーナー入口・4コーナー出口
#  u=ゴールからの周回距離: 0..100 直線の残り / 1-2コーナー / 向正面 410 / 3-4コーナー / 直線310
U1, U2, U3, U4 = 100., 100. + AR, 510. + AR, 510. + 2 * AR
_z = [(0, 0), (100, .5), (330, 1.9), (520, 1.7), (760, -.6), (1000, -2.4), (1250, -2.6), (1487, -2.4), (1597, -.25), (1667, 0)]
_zx = np.array([a for a, _ in _z]); _zy = np.array([b for _, b in _z]); _zf = PchipInterpolator(np.r_[_zx[:-1] - LAP, _zx[:-1], _zx + LAP], np.r_[_zy[:-1], _zy[:-1], _zy])
SJ = 200.                                                  # 発走地点の引き込み（外回り3コーナー側）の長さ
TOT = 2500.


def rail(u):
    """周回距離 u の内ラチの位置と進行方向"""
    u = np.mod(np.asarray(u, float), LAP); x = np.empty_like(u); y = np.empty_like(u); h = np.empty_like(u)
    a = u < U1; x[a], y[a], h[a] = -u[a], 0, np.pi
    a = (u >= U1) & (u < U2); t = (u[a] - U1) / Rr; x[a], y[a], h[a] = XS - Rr * np.sin(t), Rr - Rr * np.cos(t), np.pi - t
    a = (u >= U2) & (u < U3); x[a], y[a], h[a] = XS + (u[a] - U2), 2 * Rr, 0
    a = (u >= U3) & (u < U4); t = (u[a] - U3) / Rr; x[a], y[a], h[a] = XE + Rr * np.sin(t), Rr + Rr * np.cos(t), -t
    a = u >= U4; x[a], y[a], h[a] = XE - (u[a] - U4), 0, np.pi
    return x, y, h


def uv(x, y):
    """点 → (周回距離 u, 内ラチから外へ d)"""
    x, y = np.asarray(x, float), np.asarray(y, float); u = np.empty_like(x); d = np.empty_like(x); m = (x >= XS) & (x <= XE); lo = y < Rr
    a = m & lo; u[a] = np.mod(-x[a], LAP); d[a] = -y[a]
    a = m & ~lo; u[a] = U2 + x[a] - XS; d[a] = y[a] - 2 * Rr
    a = x < XS; t = np.arctan2(-(x[a] - XS), -(y[a] - Rr)); u[a] = U1 + t * Rr; d[a] = np.hypot(x[a] - XS, y[a] - Rr) - Rr
    a = x > XE; t = np.arctan2(x[a] - XE, y[a] - Rr); u[a] = U3 + t * Rr; d[a] = np.hypot(x[a] - XE, y[a] - Rr) - Rr
    return u, d


def gz(x, y):
    """地面の高さ"""
    u, d = uv(x, y); f = np.where(d < -26, np.clip(1 + (d + 26) / 70, 0, 1), np.clip(1 - (d - 45) / 160, 0, 1)); return _zf(u) * f


def pos(s, d):
    """発走からの距離 s と内ラチからの距離 d → (x, y, z, 向き)"""
    s, d = np.broadcast_arrays(np.asarray(s, float), np.asarray(d, float)); u = s - TOT; x, y, h = rail(u); c = s < SJ
    if c.any(): x0, y0, h0 = rail(np.full(c.sum(), SJ - TOT)); x[c], y[c], h[c] = x0 - (SJ - s[c]) * np.cos(h0), y0 - (SJ - s[c]) * np.sin(h0), h0
    X, Y = x - d * np.sin(h) * 1, y + d * np.cos(h)           # 左＝外側
    return X, Y, gz(X, Y), h
