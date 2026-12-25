"""Модель героя: усі форми описані тут, без чужих моделей. python3 model.py → ../../src/hero.bin
   Праворуч (+x) рука з річчю, обличчям до -y, висота ≈1,8."""
import sys, json, struct, os, re, numpy as np
from concurrent.futures import ProcessPoolExecutor
from sdf import *
HERE = os.path.dirname(os.path.abspath(__file__))
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
MX = V(-1, 1, 1)

# ---------- голова ----------
def head(p):
    m = np.abs(p[..., 0]); q = p.copy(); q[..., 0] = m
    d = smin(ell(p, (0, .012, 1.535), (.266, .270, .262)), ell(p, (0, -.040, 1.405), (.205, .208, .172)), .11)
    d = smin(d, ell(q, (.112, -.140, 1.398), (.088, .086, .070)), .07)
    d = smin(d, ell(p, (0, -.178, 1.288), (.075, .062, .050)), .07)
    d = smax(d, -ell(q, (.110, -.350, 1.482), (.074, .095, .088)), .06)
    d = smin(d, ell(p, (0, -.262, 1.418), (.024, .027, .021)), .03)
    ear = smax(ell(q, (.262, .02, 1.462), (.036, .058, .074)), -ell(q, (.300, -.012, 1.465), (.022, .036, .048)), .014)
    d = smin(d, ear, .02)
    return smin(d, cap(p, (0, .015, 1.33), (0, .02, 1.05), .074, .098), .045)
def front(x, z):   # y поверхні обличчя
    lo, hi = -.6, 0.
    for _ in range(40):
        m = (lo + hi) / 2
        if head(np.array([[x, m, z]]))[0] > 0: lo = m
        else: hi = m
    return hi
def on(pts, lift): return [(x, front(x, z) - lift, z) for x, z in pts]
def tube(p, pts, r):   # лінія по точках, товщини r[i]
    d = None
    for i in range(len(pts) - 1):
        x = cap(p, pts[i], pts[i + 1], r[i], r[i + 1]); d = x if d is None else np.minimum(d, x)
    return d
def arc(x0, x1, z, h, n=11): t = np.linspace(-1, 1, n); return [((x0 + x1) / 2 + (x1 - x0) / 2 * a, z + h * (1 - a * a)) for a in t]

SK = lambda p, g: ell(p, (0, .012, 1.535), (.266 + g, .270 + g, .262 + g))
def sc(az, el, o):   # точка над черепом: азимут від обличчя (+ — до руки з річчю), висота, відступ
    a, e = np.radians(az), np.radians(el); return V((.266 + o) * np.sin(a) * np.cos(e), .012 - (.270 + o) * np.cos(a) * np.cos(e), 1.535 + (.262 + o) * np.sin(e))
def sl(P, r0, r1, mid, n=11):   # пасмо по черепу
    return [sc(*q) for q in bez(P, n)], r0, r1, mid
def shell(p, g, line=1.40, wide=.236, k=.03):   # волосся по черепу з відкритим обличчям
    d = smax(SK(p, g), -ell(p, (0, -.36, line), (wide, .30, .245)), k); return smax(d, -(p[..., 2] - 1.35), .03)
def locks(p, L, k):
    d = None; n_ = p.reshape(-1, 3)
    for c, r0, r1, mid in L:
        c = np.array(c); n = len(c); t = np.linspace(0, 1, n); r = r0 * (1 - t) ** 2 + 2 * mid * t * (1 - t) + r1 * t * t; x = np.full(n_.shape[0], .3)
        ok = np.all((n_ > c.min(0) - .13) & (n_ < c.max(0) + .13), axis=1); q = n_[ok]
        x[ok] = np.minimum(.3, np.min([cap(q, c[i], c[i + 1], r[i], r[i + 1]) for i in range(n - 1)], axis=0)); d = x if d is None else smin(d, x, k)
    return d.reshape(p.shape[:-1])
HL = lambda az: 27 - 33 * ss(28, 82, abs(az)) - 14 * ss(80, 100, abs(az))   # лінія волосся над обличчям
def fringe(part=-20, sweep=16, low=0., n=13, seed=3):   # пасма віялом від проділу до лінії волосся, кінчики гострі
    r = np.random.RandomState(seed); L = []
    for i, az in enumerate(np.linspace(-98, 98, n)):
        g = 1 if az > part - 6 else -1; e = HL(az) - 5 - low * np.cos(np.radians(az)) - (6 if i % 2 else 0) + 3 * r.rand(); a1 = np.clip(az + g * sweep, -104, 104); m = .5 * (part + az) + g * sweep * .15
        L.append(sl([(part + (az - part) * .25, 84, .006), (m, 64, .030 + .010 * (i % 2)), (az + g * 3, .45 * e + 36, .040 + .012 * (i % 2)), (a1, e, .008)], .034, .004, .052, 13))
    return L
def nape(seed, n, el, a0=92, o=.012):   # потилиця: віялом від маківки
    r = np.random.RandomState(seed); return [sl([(180 + (az - 180) * .5, 80, .010), (az, 48, .052), (az, 6, .040), (az + 6 * (r.rand() - .5), el + 7 * r.rand(), o)], .034, .012, .056) for az in np.linspace(a0, 360 - a0, n)]
def hair0(p): return smin(shell(p, .020), locks(p, fringe() + nape(5, 11, -46), .010), .015)
def hair1(p):   # довге, проділ посередині
    L = []; r = np.random.RandomState(2)
    for s in (-1, 1):
        for i in range(4):
            top = [sc(*q) for q in bez([((4 + 26 * i) * s, 84, .004), ((44 + 14 * i) * s, 62, .030 + .010 * (i % 2)), ((76 + 7 * i) * s, 26 - 5 * i, .030)], 8)]; e = top[-1]
            L.append((top + list(bez([e, e + V(.03 * s, .0, -.12), (s * (.262 + .012 * i), -.09 + .035 * i, 1.24), (s * (.215 - .012 * i), -.135 + .03 * i, 1.00 + .03 * i)], 9)[1:]), .028, .012, .056))
    for az in np.linspace(98, 262, 9):
        top = [sc(*q) for q in bez([(180 + (az - 180) * .5, 80, .01), (az, 50, .055), (az, 8, .045)], 8)]; e = top[-1]; k = V(np.sin(np.radians(az)), -np.cos(np.radians(az)), 0)
        L.append((top + list(bez([e, e + V(0, 0, -.14), V(0, .02, 1.22) + k * .285, V(0, .03, .95 + .05 * r.rand()) + k * .235], 9)[1:]), .034, .014, .070))
    return smin(shell(p, .022), locks(p, L + fringe(0, 12, 0, 11, 5), .010), .015)
def hair2(p):   # пучок
    L = []
    for i in range(20):
        az = -171 + 18 * i; f = abs(az) < 75; e0 = 27 + 3 * np.cos(np.radians(az * 2)) if f else -4 if abs(az) < 100 else -34
        L.append(sl([(az, e0, -.004), (az, (e0 + 90) * .42, .044), (az * .97, 72, .034), (az * .95, 84, .055)], .020, .032, .049))
    b = ell(p, (0, .035, 1.905), (.112, .108, .092)); a = np.arctan2(p[..., 1] - .035, p[..., 0]); b = b - .0065 * np.sin(5 * a + 28 * (p[..., 2] - 1.9)); tie = np.hypot(np.hypot(p[..., 0], p[..., 1] - .03) - .066, p[..., 2] - 1.826) - .017
    loose = [sl([(62 * s, 30, .0), (74 * s, 16, .035), (76 * s, -8, .035), (70 * s, -26, .012)], .012, .005, .021) for s in (-1, 1)]
    return smin(np.minimum(smin(shell(p, .014, 1.415, .232), locks(p, L + loose, .009), .012), tie), b, .012)
def hair3(p):   # коса через плече
    d = smin(shell(p, .020), locks(p, fringe(24, 20, 2, 12, 8) + nape(7, 9, -38, 100), .010), .015)
    path = bez([(.15, .22, 1.36), (.38, .22, 1.24), (.34, -.16, 1.18), (.215, -.245, .98), (.200, -.222, .80)], 60)
    for k in (0, 1, 2):
        ph = k * 2 * np.pi / 3; c = []
        for i in range(0, 60, 2): t = i / 59 * 17; q = path[i]; w = .032 * (1 - .32 * i / 59); c.append((q[0] + w * np.sin(t + ph), q[1] - .7 * w * np.sin(2 * t + 2 * ph), q[2]))
        d = smin(d, tube(p, c, [.040 - .011 * i / 30 for i in range(30)]), .004)
    return smin(d, cap(p, path[-1], path[-1] + V(0, .005, -.085), .032, .008), .01)
def hair4(p):   # кучері
    r = np.random.RandomState(6); d = shell(p, .03); n = 230
    for i in range(n):
        a = np.pi * (3 - 5 ** .5) * i; h = 1 - 2 * (i + .5) / n; c = V(np.cos(a) * (1 - h * h) ** .5, np.sin(a) * (1 - h * h) ** .5, h); q = V(0, .012, 1.545) + c * V(.292, .292, .282)
        if q[2] < 1.36 or (q[1] < -.05 and q[2] < 1.665 - 2.2 * max(0, abs(q[0]) - .1) ** 1.6): continue
        R_ = rot('z', 360 * r.rand()) @ rot('x', 360 * r.rand()); w = (p - q) @ R_; s = .036 + .010 * r.rand(); x = np.hypot(np.hypot(w[..., 0], w[..., 1]) - s * .72, w[..., 2] * .8) - s * .62; d = smin(d, x, .008)
    return d
def beard(p):
    L = []; r = np.random.RandomState(9)
    for i in range(13):
        a = np.radians(-88 + 176 * i / 12); s, c = np.sin(a), np.cos(a); L.append((bez([(.226 * s, -.02 - .195 * c, 1.415 - .035 * c), (.232 * s, -.05 - .225 * c, 1.31), (.12 * s, -.075 - .185 * c, 1.215 - .055 * c + .02 * r.rand())], 9), .026, .010, .044))
    d = smin(locks(p, L, .014), smax(smax(head(p) - .020, p[..., 2] - 1.352 - 2.2 * np.abs(p[..., 0]) ** 2, .02), -(p[..., 2] - 1.24), .02), .015)
    d = smax(d + .034 * ss(-.11, .02, p[..., 1]), p[..., 1] - .02, .02)
    d = smax(d, -tube(p, on(arc(-.066, .066, 1.350, -.020), .02), [.012] + [.021] * 9 + [.012]), .012)
    for s in (-1, 1): d = smin(d, lock(p, on([(s * .008, 1.388), (s * .06, 1.392), (s * .125, 1.345)], .012), .018, .008, 9), .008)
    return d

# ---------- тіло ----------
PZ = [1.150, 1.115, 1.07, 1.0, .90, .80, .735, .67, .58, .49, .43]; PX = [.092, .135, .183, .198, .194, .180, .172, .192, .216, .238, .252]
def prof(z): return np.interp(z, PZ[::-1], PX[::-1])
def grid(P, closeU=True):   # P[v][u][3] → сітка
    a, b, _ = P.shape; f = []
    for i in range(a - 1):
        for j in range(b if closeU else b - 1):
            q = (j + 1) % b; f += [(i * b + j, i * b + q, (i + 1) * b + q), (i * b + j, (i + 1) * b + q, (i + 1) * b + j)]
    return P.reshape(-1, 3), np.array(f)
def skirt(th, z): return 1 + ss(.70, .43, z) * (.030 * np.sin(9 * th + .5) + .014 * np.sin(17 * th))
def ring(zs, off, n=132):
    th = np.linspace(0, 2 * np.pi, n, endpoint=False); P = []
    for z, o in zip(zs, off):
        r = prof(z) * skirt(th, z) + o; P.append(np.stack([r * np.cos(th), r * .80 * np.sin(th) + .005, np.full(n, z)], -1))
    return grid(np.array(P))
def tunic():
    z = np.concatenate([np.linspace(1.150, .43, 58), np.linspace(.43, .50, 5)]); o = np.concatenate([np.zeros(58), np.linspace(-.012, -.02, 5)]); return ring(z, o)
def band(z0, z1, t): return ring([z0, z0 + .003, (z0 + z1) / 2, z1 - .003, z1, z1, z0, z0], [0, t * .8, t, t * .8, 0, -.01, -.01, 0])
def sleeve(s):
    def f(p):
        E, H = ((.292, -.02, .875), (.352, -.172, .862)) if s > 0 else ((-.252, .010, .855), (-.262, -.085, .705))
        d = smin(cap(p, (s * (.165 if s > 0 else .155), .005, 1.065), E, .080 if s > 0 else .074, .064), cap(p, E, H, .064, .062), .03)
        t = p @ V(s * .3, .1, -1); return d + .0045 * np.sin(t * 75) * np.exp(-((np.linalg.norm(p - V(*E), axis=-1)) / .10) ** 2)
    return f
def cuff(s):
    H, D = (V(.352, -.172, .862), V(.36, -.92, -.08)) if s > 0 else (V(-.262, -.085, .705), V(-.02, -.55, -.83))
    D = D / np.linalg.norm(D); return lambda p: smax(cap(p, H - D * .055, H + D * .012, .071, .069), np.maximum((p - H) @ D - .012, -(p - H) @ D - .045), .01)
G = V(.372, -.252, .858)   # центр долоні з річчю
def handL(p):
    d = smin(ell(p, G + V(.0, .038, 0), (.040, .036, .054)), cap(p, (.355, -.178, .862), G + V(0, .03, 0), .036, .036), .02)
    for i in range(4):
        z = .040 - .027 * i; d = smin(d, tube(p, [G + V(.036, .022, z), G + V(.041, -.022, z), G + V(.006, -.043, z), G + V(-.030, -.026, z)], [.0165, .0170, .0165, .0145]), .005)
    return smin(d, tube(p, [G + V(-.030, .035, .036), G + V(-.038, -.004, .050), G + V(-.012, -.036, .058)], [.019, .017, .015]), .008)
def handR(p):
    C = V(-.266, -.128, .640); d = smin(ell(p, C, (.034, .047, .050)), cap(p, (-.262, -.095, .69), C, .036, .036), .02)
    for i in range(4):
        y = -.034 + .024 * i; d = smin(d, tube(p, [C + V(-.004, y, -.028), C + V(-.004, y * 1.05 - .004, -.066), C + V(.018, y * 1.05 - .006, -.088)], [.0165, .0155, .0135]), .005)
    return smin(d, tube(p, [C + V(.018, -.038, .016), C + V(.030, -.058, -.018), C + V(.026, -.060, -.045)], [.018, .016, .014]), .008)
def legs(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return cap(q, (.088, .005, .56), (.098, .005, .26), .086, .078) + .003 * np.sin(p[..., 2] * 90)
def boots(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = smin(cap(q, (.099, .008, .30), (.102, .008, .09), .083, .078), ell(q, (.112, -.062, .062), (.082, .140, .078)), .05)
    d = smin(d, ell(q, (.106, .03, .055), (.074, .078, .07)), .03); d = d + .0035 * np.sin(q[..., 2] * 80 + q[..., 1] * 12) * ss(.24, .16, q[..., 2]) * ss(.07, .12, q[..., 2])
    return smax(smax(d, -(p[..., 2] - .022), .008), p[..., 2] - .33, .012)
def soles(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = np.minimum(ell(q * V(1, 1, 0) + V(0, 0, .0), (.112, -.062, 0), (.090, .148, .09)), ell(q * V(1, 1, 0), (.106, .035, 0), (.082, .084, .09))); return smax(d, np.abs(p[..., 2] - .016) - .016, .008)
def bcuff(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return cyl(q, (.099, .008, .315), .097, .034, .014)
def buckle(p):
    c = (0, -.158, .735); return smax(box(p, c, (.046, .016, .040), .010), -box(p, c, (.027, .04, .021), .006), .006)
def prong(p): return box(p, (0, -.162, .735), (.006, .012, .028), .004)
def pouch(p): return box(p, (.128, -.142, .665), (.050, .030, .055), .022, rot('z', 38))
def flap(p): d = box(p, (.130, -.148, .690), (.055, .034, .034), .018, rot('z', 38)); return smax(d, .670 - p[..., 2] - .012 * np.cos((p[..., 0] - .13) * 40), .008)
def pstud(p): return np.linalg.norm(p - V(.150, -.180, .677), axis=-1) - .011
def straps(p):   # шнурівка на грудях
    d = None; Z = [1.075, 1.035, .995, .955]
    for i, z in enumerate(Z[:-1]):
        y = lambda z: -prof(z) * .80 - .002
        for s in (-1, 1): x = cap(p, (s * .022, y(z), z), (-s * .022, y(Z[i + 1]), Z[i + 1]), .0055); d = x if d is None else np.minimum(d, x)
    return d
def vtrim(p):
    y = lambda x, z: -np.sqrt(max(0, 1 - (x / prof(z)) ** 2)) * prof(z) * .80 + .003
    d = None
    for s in (-1, 1):
        t = tube(p, [(s * (.066 - .036 * i / 7), y(s * (.066 - .036 * i / 7), 1.125 - .19 * i / 7), 1.125 - .19 * i / 7) for i in range(8)], [.0125] * 8); d = t if d is None else np.minimum(d, t)
    return np.minimum(d, cap(p, (-.030, y(.03, .935), .935), (.030, y(.03, .935), .935), .0125))
def medal(p):
    d = smax(cylY(p, (0, -.178, .885), .043, .010, .006), -cylY(p, (0, -.19, .885), .030, .008, .003), .004); return d
def cylY(p, c, r, h, e): q = p - V(*c); return cyl(np.stack([q[..., 0], q[..., 2], q[..., 1]], -1), (0, 0, 0), r, h, e)
def medalgem(p): return ell(p, (0, -.186, .885), (.022, .012, .026))
def chain(p):
    d = None
    for s in (-1, 1):
        for t in np.linspace(0, 1, 15):
            z = 1.10 - .175 * t; x = s * (.115 * (1 - t) + .008); y = -np.sqrt(max(0, 1 - (x / prof(z)) ** 2)) * prof(z) * .80 - .004; q = np.linalg.norm(p - V(x, y, z), axis=-1) - .0072; d = q if d is None else np.minimum(d, q)
    return d

# ---------- плащ ----------
def cl(th, v):   # th — кут від спини, градуси; v 0…1 згори вниз
    a = np.radians(th); rx = .120 + .167 * ss(0, .085, v) + .06 * ss(.05, .5, v) + .125 * v; ry = .108 + .097 * ss(0, .085, v) + .075 * ss(.05, .5, v) + .125 * v
    f = .024 * v ** .9 * np.sin(8 * a + .7) + .012 * v * np.sin(15 * a + 1.5); z = 1.150 - .035 * ss(0, .16, v) - .995 * v + .012 * v * np.sin(8 * a + 2)
    return np.stack([(rx + f) * np.sin(a), (ry + f) * np.cos(a) + .015 + .05 * v * np.cos(a), z], -1)
E0 = lambda v: -(168 - 42 * ss(.03, .45, v) + 6 * v)    # край праворуч героя
E1 = lambda v: 168 - 78 * ss(.02, .30, v) + 4 * v       # край біля руки з річчю
def cloak():
    nu, nv = 150, 70; vv = np.linspace(0, 1, nv); u = np.linspace(0, 1, nu)
    P = np.array([cl(E0(v) + (E1(v) - E0(v)) * u, v) for v in vv]); du, dv = np.gradient(P, axis=1), np.gradient(P, axis=0); N = np.cross(du, dv); N /= np.linalg.norm(N, axis=-1, keepdims=True) + 1e-9
    if (N[nv // 2, nu // 2] @ V(0, 1, 0)) < 0: N = -N
    A, B = P + N * .008, P - N * .008; L = np.concatenate([A, B[:, ::-1]], 1); v, f = grid(L)
    n = 2 * nu   # низ і верх
    for row in (0, nv - 1):
        for j in range(nu - 1):
            a, b, c, d = row * n + j, row * n + j + 1, row * n + n - 1 - j - 1, row * n + n - 1 - j; q = [(a, c, b), (a, d, c)]; f = np.concatenate([f, q if row else [x[::-1] for x in q]])
    return v, f
def edge_pts(): 
    v = np.linspace(.03, 1, 40); A = [cl(E0(x), x) for x in v]; H = [cl(t, 1.) for t in np.linspace(E0(1.), E1(1.), 90)[1:-1]]; B = [cl(E1(x), x) for x in v[::-1]]; return A + H + B
def ctrim():   # облямівка — трубка вздовж краю
    P = np.array(edge_pts()); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); R = []
    for i, (p, t) in enumerate(zip(P, T)):
        o = V(p[0], p[1], 0); o -= t * (o @ t); o /= np.linalg.norm(o); b = np.cross(t, o); k = np.linspace(0, 2 * np.pi, 8, endpoint=False); R.append(p + np.outer(np.cos(k), o) * .0125 + np.outer(np.sin(k), b) * .019)
    return grid(np.array(R))
def hood(p):
    a = np.arctan2(p[..., 0], -p[..., 1] + .01); fr = .5 + .5 * np.cos(a); q = p.copy(); q[..., 2] = q[..., 2] - (1.165 - .055 * fr ** 2)
    r = np.hypot(q[..., 0] / 1.08, q[..., 1] - .012); d = np.hypot((r - .150) * .82, q[..., 2]) - (.050 + .012 * (1 - fr)); d = d + .005 * np.sin(6 * a) * (1 - fr)
    b = smax(ell(p, (0, .195, 1.105), (.155, .105, .165)), -ell(p, (0, .165, 1.225), (.115, .080, .105)), .03); b = b + .006 * np.sin(p[..., 2] * 48 + 9 * np.abs(p[..., 0]))
    return smax(smin(d, b, .05), -cap(p, (0, .015, 1.4), (0, .02, 1.0), .096, .10), .015)
def clasp(p): return smax(cylY(p, (0, -.198, 1.108), .034, .012, .008), -cylY(p, (0, -.212, 1.108), .021, .006, .003), .003)
def claspgem(p): return ell(p, (0, -.206, 1.108), (.018, .012, .018))
def pauld(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = None
    for i in range(3):
        c = V(.225 + .036 * i, .012, 1.092 - .050 * i); r = .128 - .008 * i; s = np.linalg.norm((q - c) / V(1, 1.1, .92), axis=-1); x = np.abs(s - r) - .008; x = smax(x, -((q - c) @ V(.42, 0, .91)) + .012, .006); d = x if d is None else np.minimum(d, x)
    return d
def prim(p):   # золоті краї наплічників
    q = p.copy(); q[..., 0] = np.abs(q[..., 0]); d = None
    for i in range(3):
        c = V(.225 + .036 * i, .012, 1.092 - .050 * i); r = .131 - .008 * i; n = V(.42, 0, .91); h = (q - c) @ n - .014; s = np.linalg.norm((q - c) / V(1, 1.1, .92), axis=-1); x = np.hypot(s - r, h) - .0085; d = x if d is None else np.minimum(d, x)
    return d

# ---------- речі ----------
def staff(p):
    x, y = G[0], G[1]; d = tube(p, [(x + .008 * np.sin(z * 7), y + .006 * np.cos(z * 5), z) for z in np.linspace(.01, 1.52, 24)], list(np.linspace(.017, .023, 24))); return d + .0015 * np.sin(p[..., 2] * 60 + 3 * np.arctan2(p[..., 1] - y, p[..., 0] - x))
def curl(p):   # завиток-гачок угорі
    x, y = G[0], G[1]; t = np.linspace(0, 1, 30); a = -np.pi * .5 + 0 * t; c = [(x + .075 - .075 * np.cos(np.pi * 1.25 * k), y, 1.51 + .105 * np.sin(np.pi * 1.25 * k) * (1 - .1 * k)) for k in t]; return tube(p, c, list(.024 - .012 * t))
def sphere_top(p): return np.linalg.norm(p - V(G[0] + .004, G[1], 1.55), axis=-1) - .040
def swraps(p): return smax(np.hypot(p[..., 0] - G[0], p[..., 1] - G[1]) - .0275 - .003 * np.sin(p[..., 2] * 190 + np.arctan2(p[..., 1] - G[1], p[..., 0] - G[0])), np.abs(p[..., 2] - .965) - .035, .004)
LC = V(G[0] + .152, G[1], 1.395)
def lantern(p):
    d = np.minimum(cyl(p, LC + V(0, 0, .062), .048, .008, .004), cyl(p, LC - V(0, 0, .062), .050, .009, .004)); q = p - LC
    d = smin(d, smax(cap(p, LC + V(0, 0, .066), LC + V(0, 0, .102), .045, .012), -(q[..., 2] - .066), .004), .004)
    for a in range(6): c, s = np.cos(a * np.pi / 3), np.sin(a * np.pi / 3); d = np.minimum(d, cap(p, LC + V(.043 * c, .043 * s, -.06), LC + V(.043 * c, .043 * s, .06), .0048))
    q2 = np.hypot(q[..., 0], q[..., 2] - .122); return np.minimum(d, np.hypot(q2 - .017, q[..., 1]) - .0042)
def lglow(p): return smax(np.hypot(p[..., 0] - LC[0], p[..., 1] - LC[1]) - .036, np.abs(p[..., 2] - LC[2]) - .056, .006)
def hhandle(p): return tube(p, [(G[0], G[1], z) for z in (.42, .8, 1.22)], [.0225, .020, .022])
def hhead(p):
    c = V(G[0], G[1], 1.20); d = box(p, c, (.150, .070, .070), .018); d = smax(d, -(np.abs(np.abs(p[..., 0] - c[0]) - .098) - .006 + 1e9 * 0) * 1 - 1e9 * (box(p, c, (.2, .066, .066), .01) < 0), .001) if False else d
    return smin(d, box(p, c + V(.128, 0, 0), (.028, .080, .080), .016), .004) if True else d
def hhead2(p): c = V(G[0], G[1], 1.20); return np.minimum(hhead(p), box(p, c - V(.128, 0, 0), (.028, .080, .080), .016))
def hband(p): c = V(G[0], G[1], 1.20); return np.minimum(box(p, c, (.034, .077, .077), .012), np.minimum(cyl(p, (G[0], G[1], .425), .029, .020, .008), cyl(p, (G[0], G[1], 1.105), .029, .020, .008)))
BC, BR = V(.335, -.315, .965), rot('x', -52)
def bloc(p): return (p - BC) @ BR
def bcover(p):
    q = bloc(p); a = np.abs(q[..., 0]); q2 = q.copy(); q2[..., 2] = q[..., 2] + .012 - .12 * a; return box(q2, (0, 0, 0), (.150, .108, .009), .007)
def bpages(p):
    q = bloc(p); a = np.abs(q[..., 0]); top = .012 + .030 * np.sin(np.clip(a / .138, 0, 1) * np.pi * .82) ** .8 + .05 * a; bot = -.006 + .12 * a
    return smax(np.maximum(q[..., 2] - top, bot - q[..., 2]) * .85, np.maximum(a - .138, np.abs(q[..., 1]) - .098), .004)
def bmark(p): q = bloc(p); return box(q, (.014, -.118, -.012 + .0), (.009, .035, .003), .002)

# ---------- вінці ----------
def circ(p):
    q = (p - V(0, .005, 1.640)) @ rot('x', -9); r = np.linalg.norm(q[..., :2] / V(.314, .322), axis=-1); d = np.hypot((r - 1) * .298, q[..., 2] * .55) - .0095; return d
def circgem(p): return ell(p, (0, -.326, 1.648), (.022, .015, .032))
def crown():
    n = 168; th = np.linspace(0, 2 * np.pi, n, endpoint=False); k = 8; w = np.abs(((th / (2 * np.pi) * k + .0) % 1) - .5) * 2; tip = .058 + .098 * np.clip(w, 0, 1) ** 1.5; R = []
    for a, o in [(0, .012), (.012, .014), (.022, .012), (.026, .006), (1, .012), (1, 0), (0, 0), (0, .012)]:
        z = np.where(np.full(n, a) < .5, a, tip); r = 1 + .16 * z / .15; R.append(np.stack([(.262 + o) * r * np.sin(th), (.262 + o) * r * np.cos(th) + .015, 1.700 + z], -1))
    v, f = grid(np.array(R)); return v @ rot('x', -4) - V(0, 0, 1.7) @ rot('x', -4) + V(0, 0, 1.7), f
def balls(p):
    d = None; R = rot('x', -4)
    for i in range(8):
        a = 2 * np.pi * (i) / 8; z = .160; r = (.268) * (1 + .16 * z / .15); c = (V(r * np.sin(a), r * np.cos(a) + .015, z)) @ R + V(0, 0, 1.7); x = np.linalg.norm(p - c, axis=-1) - .018; d = x if d is None else np.minimum(d, x)
    return d
def cgems(p):
    d = None; R = rot('x', -4)
    for i in range(8):
        a = 2 * np.pi * (i + .5) / 8; a2 = 2 * np.pi * i / 8
        for ang, z, s in ((a2, .062, .018),): r = .278 * (1 + .16 * z / .15); c = V(r * np.sin(ang), r * np.cos(ang) + .015, z) @ R + V(0, 0, 1.7); x = np.linalg.norm(p - c, axis=-1) - s; d = x if d is None else np.minimum(d, x)
    return d

EY = front(.107, 1.476)
def eyes(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return ell(q, (.108, EY + .022, 1.476), (.054, .036, .064))
def eyey(x, z): u, w = (abs(x) - .108) / .054, (z - 1.476) / .064; return EY + .022 - .036 * max(0, 1 - u * u - w * w) ** .5
def shine(p):
    d = None
    for s in (-1, 1):
        for dx, z, r in ((-.017, 1.500, .0125), (.016, 1.453, .006)): x = np.linalg.norm((p - V(s * .108 + dx, eyey(.108 + s * dx, z), z)) / V(1, .35, 1), axis=-1) - r; d = x if d is None else np.minimum(d, x)
    return d
def lash(p):
    d = None
    for s in (-1, 1):
        P = []
        for a in np.linspace(-62, 78, 12): x, z = .108 + .055 * np.sin(np.radians(a)), 1.476 + .065 * np.cos(np.radians(a)); P.append((s * x, min(eyey(x, z), EY + .016) - .002, z))
        P.append((s * .173, EY + .020, 1.503)); t = tube(p, P, [.004, .0065, .0085, .0095, .010, .010, .010, .010, .0095, .009, .008, .0065, .003]); d = t if d is None else np.minimum(d, t)
    return d
def brows(p): 
    d = None
    for s in (-1, 1):
        t = tube(p, on([(s * (.110 + .058 * a), 1.590 + .016 * (1 - a * a) - .006 * a) for a in np.linspace(-1, 1, 9)], .003), [.008, .0115, .0125, .0125, .012, .011, .0095, .0075, .005]); d = t if d is None else np.minimum(d, t)
    return d
def mouth(p): return tube(p, on(arc(-.056, .056, 1.350, -.024), .0005), [.0045] + [.0072] * 9 + [.0045])

def stones(p):   # вогнище: центр у нулі
    d = None; r = np.random.RandomState(4)
    for i in range(11):
        a = 2 * np.pi * i / 11 + .1 * r.rand(); c = V(.225 * np.cos(a), .225 * np.sin(a), .035); w = (p - c) @ rot('z', np.degrees(a) + 20 * r.rand()) @ rot('y', 25 * r.rand() - 12); h = V(.040 + .014 * r.rand(), .056 + .012 * r.rand(), .044 + .014 * r.rand())
        x = box(w, (0, 0, 0), h, .026) + .004 * np.sin(w[..., 0] * 60 + i) * np.sin(w[..., 1] * 50); d = x if d is None else np.minimum(d, x)
    return d
def logs(p):
    d = None
    for i in range(5):
        a = 2 * np.pi * i / 5 + .3; A = (.17 * np.cos(a), .17 * np.sin(a), .035); B = (-.035 * np.cos(a), -.035 * np.sin(a), .20); x = cap(p, A, B, .030, .024) + .003 * np.sin(p[..., 2] * 90 + i); d = x if d is None else np.minimum(d, x)
    return d
def coals(p):
    d = ell(p, (0, 0, .02), (.15, .15, .045)); return d + .010 * np.sin(p[..., 0] * 75) * np.sin(p[..., 1] * 70)
# ім'я: (форма, нижній кут, верхній кут, крок, трикутників)
S = {
 'skin.head': (head, (-.36, -.36, 1.0), (.36, .34, 1.84), .0075, 7000), 'skin.handL': (handL, (.28, -.32, .76), (.45, -.14, .95), .0045, 1500), 'skin.handR': (handR, (-.34, -.22, .52), (-.19, -.04, .74), .0045, 1500),
 'eye': (eyes, (-.18, -.36, 1.40), (.18, -.15, 1.55), .004, 2400), 'shine': (shine, (-.16, -.36, 1.43), (.16, -.2, 1.53), .0022, 600), 'lash': (lash, (-.2, -.36, 1.44), (.2, -.16, 1.57), .003, 1200), 'brow': (brows, (-.19, -.36, 1.55), (.19, -.18, 1.63), .0035, 700), 'mouth': (mouth, (-.09, -.36, 1.31), (.09, -.2, 1.38), .003, 400),
 'hair0': (hair0, (-.42, -.42, 1.28), (.42, .42, 1.92), .008, 9000), 'hair1': (hair1, (-.46, -.42, .90), (.46, .46, 1.92), .009, 11000), 'hair2': (hair2, (-.40, -.40, 1.30), (.40, .42, 2.04), .0075, 9500), 'hair3': (hair3, (-.42, -.42, .66), (.44, .42, 1.92), .0085, 11000), 'hair4': (hair4, (-.42, -.42, 1.28), (.42, .42, 1.95), .008, 14000), 'beard': (beard, (-.32, -.36, 1.10), (.32, .08, 1.46), .007, 4000),
 'sleeve.L': (sleeve(1), (.06, -.26, .77), (.40, .1, 1.17), .009, 1700), 'sleeve.R': (sleeve(-1), (-.39, -.18, .61), (-.06, .11, 1.17), .009, 1700), 'trim.cuffL': (cuff(1), (.24, -.28, .76), (.46, -.06, .97), .006, 800), 'trim.cuffR': (cuff(-1), (-.37, -.2, .60), (-.15, .02, .82), .006, 800),
 'pants': (legs, (-.21, -.11, .18), (.21, .12, .62), .012, 1200), 'boot': (boots, (-.23, -.24, -.02), (.23, .14, .36), .009, 3400), 'sole': (soles, (-.23, -.24, -.02), (.23, .15, .05), .008, 1000), 'strap.boot': (bcuff, (-.22, -.12, .26), (.22, .13, .37), .008, 1300),
 'gold.buckle': (buckle, (-.07, -.2, .68), (.07, -.12, .79), .004, 700), 'gold.prong': (prong, (-.02, -.19, .69), (.02, -.14, .78), .003, 120), 'strap.lace': (straps, (-.05, -.20, .93), (.05, -.08, 1.10), .003, 700), 'trim.neck': (vtrim, (-.1, -.2, .90), (.1, -.03, 1.16), .0045, 1000),
 'pouch': (pouch, (.04, -.22, .58), (.23, -.06, .74), .006, 700), 'strap.flap': (flap, (.04, -.22, .63), (.23, -.06, .74), .005, 600), 'gold.stud': (pstud, (.13, -.2, .655), (.17, -.16, .70), .004, 120),
 'cloak.hood': (hood, (-.27, -.24, .90), (.27, .34, 1.30), .009, 4200), 'gold.clasp': (clasp, (-.05, -.23, 1.06), (.05, -.17, 1.16), .004, 600), 'gem.clasp': (claspgem, (-.03, -.23, 1.08), (.03, -.18, 1.14), .003, 200),
 'steel.pauld': (pauld, (-.45, -.17, .92), (.45, .19, 1.25), .006, 6000), 'gold.pauld': (prim, (-.46, -.18, .92), (.46, .20, 1.25), .005, 4200),
 'gold.medal': (medal, (-.06, -.21, .83), (.06, -.15, .94), .0035, 500), 'gem.medal': (medalgem, (-.03, -.21, .85), (.03, -.16, .92), .003, 200), 'gold.chain': (chain, (-.14, -.2, .90), (.14, -.05, 1.12), .0032, 1500),
 'wood.staff': (staff, (.33, -.30, -.02), (.42, -.20, 1.56), .006, 1700), 'wood.knob': (sphere_top, (.32, -.30, 1.49), (.43, -.20, 1.61), .006, 300), 'wood.curl': (curl, (.32, -.29, 1.44), (.56, -.21, 1.66), .005, 900), 'strap.staff': (swraps, (.33, -.29, .92), (.42, -.21, 1.01), .004, 500),
 'gold.lantern': (lantern, LC - V(.07, .07, .08), LC + V(.07, .07, .16), .0032, 1800), 'glow.lantern': (lglow, LC - V(.05, .05, .07), LC + V(.05, .05, .07), .005, 200),
 'wood.hammer': (hhandle, (.34, -.29, .38), (.41, -.22, 1.26), .006, 500), 'steel.hammer': (hhead2, (.20, -.35, 1.10), (.55, -.15, 1.30), .006, 1300), 'gold.hammer': (hband, (.32, -.34, .39), (.42, -.16, 1.29), .0055, 1000),
 'cover.book': (bcover, (.14, -.45, .80), (.53, -.18, 1.12), .006, 700), 'page.book': (bpages, (.16, -.45, .80), (.51, -.18, 1.14), .006, 900), 'gold.mark': (bmark, (.30, -.45, .80), (.40, -.2, 1.14), .003, 150),
 'fire.stones': (stones, (-.32, -.32, -.03), (.32, .32, .12), .008, 2600), 'fire.logs': (logs, (-.24, -.24, -.02), (.24, .24, .26), .007, 1500), 'fire.coals': (coals, (-.18, -.18, -.04), (.18, .18, .08), .009, 700),
 'gold.circlet': (circ, (-.35, -.36, 1.56), (.35, .36, 1.72), .006, 1500), 'gem.circlet': (circgem, (-.035, -.36, 1.60), (.035, -.29, 1.70), .003, 250), 'gold.balls': (balls, (-.35, -.35, 1.80), (.35, .37, 1.92), .005, 1000), 'gem.crown': (cgems, (-.33, -.33, 1.72), (.33, .36, 1.82), .005, 800),
}
D = {'tunic.body': tunic, 'strap.belt': lambda: band(.705, .765, .012), 'trim.hem': lambda: band(.432, .468, .009), 'cloak.main': cloak, 'trim.cloak': ctrim, 'gold.crown': crown}

def build(n):
    if n in D: v, f = D[n](); return n, v, f, 15000 if n == 'cloak.main' else 0
    f, lo, hi, s, t = S[n]
    try: v, fc = mesh(f, lo, hi, s)
    except Exception as e: raise RuntimeError(n) from e
    return n, v, fc, t

def finish(parts, group=None):   # group — окреме затінення для кожної групи частин
    import bpy
    from mathutils.bvhtree import BVHTree
    from mathutils import Vector
    out = {}
    for n, v, f, t in parts:
        me = bpy.data.meshes.new(n); me.from_pydata(v.tolist(), [], [tuple(map(int, x)) for x in f]); me.validate(); ob = bpy.data.objects.new(n, me); bpy.context.collection.objects.link(ob)
        if t and len(f) > t: m = ob.modifiers.new('d', 'DECIMATE'); m.ratio = t / len(f)
        bpy.context.view_layer.update(); e = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
        P = np.array([x.co[:] for x in e.vertices]); F = np.array([x.vertices[:] for x in e.loop_triangles]); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
        if np.einsum('ij,ij->', a, np.cross(b, c)) < 0: F = F[:, ::-1]; a, c = c, a
        FN = np.cross(b - a, c - a); N = np.zeros_like(P)
        for k in range(3): np.add.at(N, F[:, k], FN)
        N /= np.linalg.norm(N, axis=1, keepdims=True) + 1e-12; out[n] = [P, N, F]
    # затінення в складках: промені від кожної вершини
    base = [n for n in out if not any(n.startswith(x) for x in ('fire', 'hair', 'beard', 'steel', 'glow', 'cover', 'page', 'wood')) and n not in ('gold.pauld', 'gold.lantern', 'gold.hammer', 'gold.mark', 'gold.circlet', 'gem.circlet', 'gold.balls', 'gem.crown', 'gold.crown', 'strap.staff', 'shine')]
    def tree(ns):
        P, F, o = [], [], 0
        for n in ns: P += out[n][0].tolist(); F += (out[n][2] + o).tolist(); o += len(out[n][0])
        return BVHTree.FromPolygons(P, F)
    trees = {}; T = None if group else tree(base); r = np.random.RandomState(1); dirs = r.normal(size=(40, 3)); dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    for n in out:
        P, N, F = out[n]; own = trees.setdefault(group(n), None) or trees.__setitem__(group(n), tree([m for m in out if group(m) == group(n) and not re.search('eye|shine|cryst|wing', m)] or [n])) or trees[group(n)] if group else T if n in base else tree([m for m in out if m[:4] == 'fire']) if n[:4] == 'fire' else tree(base + [n]); ao = np.ones(len(P))
        if n not in ('eye', 'shine', 'mouth', 'glow.lantern') and not (group and re.search('eye|shine|cryst|wing', n)):
            for i in range(len(P)):
                nn = Vector(N[i]); o = Vector(P[i]) + nn * .006; hit = tot = 0
                for d in dirs:
                    w = d @ N[i]
                    if w < .08: continue
                    tot += w; h = own.ray_cast(o, Vector(d), .30)
                    if h[0] is not None: hit += w * (1 - .55 * h[3] / .30)
                ao[i] = 1 - (.5 if n == 'skin.head' else .88) * hit / max(tot, 1e-6)
        out[n].append(ao)
    return out

def main():
    names = [n for n in list(S) + list(D) if not sys.argv[1:] or any(n.startswith(a) for a in sys.argv[1:])]
    with ProcessPoolExecutor(4) as x: parts = list(x.map(build, sorted(names, key=lambda n: not n.startswith('hair'))))
    save(names, finish(parts), os.path.join(HERE, '../../src/hero.bin'), {}, V(-.6, -.6, -.1), V(.6, .6, 2.1))
def save(names, out, p, paint, lo, hi):
    head_ = [];  blob = b''; tot = 0
    for n in names:
        P, N, F, ao = out[n]; tint = np.ones((len(P), 3))
        if n == 'skin.head':
            for s in (-1, 1): d = np.linalg.norm((P - V(s * .155, -.205, 1.392)) / V(1, 1, .72), axis=1); k = np.exp(-(d / .058) ** 2)[:, None] * .55; tint = tint * (1 - k) + tint * k * V(1., .52, .46)
            k = np.exp(-(np.linalg.norm(P - V(0, -.30, 1.415), axis=1) / .035) ** 2)[:, None] * .25; tint = tint * (1 - k) + k * V(1, .6, .52)
        if n in paint: tint = paint[n](P)
        rich = n == 'skin.head' or n in paint; C = np.clip((tint * ao[:, None] if rich else ao[:, None]) * 255, 0, 255).astype('u1'); q = np.round((P - lo) / (hi - lo) * 65535).astype('<u2'); blob += b'\0' * (len(blob) % 2); at = len(blob)
        blob += q.tobytes() + F.astype('<u2').tobytes() + C.tobytes()
        assert len(P) < 65536; head_.append([n, at, len(P), len(F), 3 if rich else 1]); tot += len(F)
    j = json.dumps({'lo': lo.tolist(), 'hi': hi.tolist(), 'parts': head_}).encode(); j += b' ' * (-len(j) % 4)
    open(p, 'wb').write(struct.pack('<I', len(j)) + j + blob); print('трикутників', tot, 'файл', os.path.getsize(p) // 1024, 'КБ')
if __name__ == '__main__': main()
