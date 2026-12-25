"""Друга частина гри: супутники, тіні й речі-нагороди. python3 saga.py [початок назви…] → ../../src/saga.bin
   Супутники й тіні — у власних координатах (підлога z=0, обличчям до -y); речі — у координатах героя (model.py)."""
import sys, os, numpy as np
from model import *
def lin(h): return V(*[(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)])
def mx(p): q = p.copy(); q[..., 0] = np.abs(q[..., 0]); return q
def un(l, k=0):
    d = None
    for x in l: d = x if d is None else smin(d, x, k) if k else np.minimum(d, x)
    return d
def blend(C, m, h): m = np.clip(m, 0, 1)[:, None]; return C * (1 - m) + lin(h) * m

# ---------- супутники ----------
def fur(p, a=.0022): return a * np.sin(p[..., 2] * 95 + 5 * np.sin(p[..., 0] * 34)) * np.sin(np.arctan2(p[..., 0], -p[..., 1]) * 17)
def fox_b(p):
    q = mx(p); d = smin(ell(p, (0, .07, .15), (.130, .150, .145)), cap(p, (0, .04, .19), (0, -.045, .37), .120, .078), .06)
    d = smin(d, ell(p, (0, -.105, .30), (.070, .050, .085)), .05)   # пухнасті груди
    d = smin(d, ell(q, (.112, .02, .10), (.058, .100, .092)), .025); d = smin(d, ell(q, (.112, -.085, .026), (.036, .066, .028)), .02)
    d = smin(d, cap(q, (.052, -.085, .27), (.054, -.125, .04), .036, .029), .022); d = smin(d, ell(q, (.054, -.145, .026), (.035, .046, .028)), .014)
    return smin(d, lock(p, [(.03, .19, .07), (.27, .30, .02), (.40, .06, .06), (.30, -.10, .22)], .036, .016, 15, mid=.150), .03) + fur(p)
def fox_h(p):
    q = mx(p); d = ell(p, (0, -.07, .485), (.148, .130, .122)); d = smin(d, ell(q, (.090, -.105, .445), (.066, .060, .052)), .04)
    d = smin(d, cap(p, (0, -.15, .455), (0, -.262, .438), .066, .026), .035)
    w = q.copy(); w[..., 1] = (w[..., 1] + .045) * 1.75 - .045; e = cap(w, (.082, -.045, .565), (.126, -.045, .715), .062, .010); e = smax(e, -cap(w, (.086, -.095, .585), (.126, -.085, .690), .040, .006), .010)
    d = smin(d, e, .018); d = smin(d, un([cap(q, (.125, -.085, .455), (.172, -.070, .425), .030, .004), cap(q, (.118, -.080, .425), (.150, -.070, .390), .026, .004)], .01), .02)
    return np.minimum(d + fur(p, .0014), ell(p, (0, -.284, .449), (.021, .017, .016)))
def fox_eye(p): return ell(mx(p), (.066, -.178, .497), (.025, .018, .030))
def pshine(x, y, z, r): return lambda p: un([np.linalg.norm((p - V(s * x + dx, y, z + dz)) / V(1, .5, 1), axis=-1) - k for s in (-1, 1) for dx, dz, k in ((-.008, .010, r), (.008, -.010, r * .5))])
def fox_cb(P):
    C = np.tile(lin('#E8792B'), (len(P), 1)); x, y, z = P.T; C = blend(C, ss(.075, .045, np.abs(x)) * ss(-.03, -.07, y) * ss(.12, .2, z), '#FFF3DF'); C = blend(C, ss(.10, .055, z) * ss(.14, .02, y) * (x < .19), '#3A211A')
    return blend(C, ss(.225, .262, x) * ss(.10, -.0, y), '#FFF3DF')
def fox_ch(P):
    C = np.tile(lin('#EE8230'), (len(P), 1)); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; C = blend(C, ss(.470, .445, z - .35 * (x - .03)) * ss(-.02, -.09, y), '#FFF3DF')
    C = blend(C, ss(.645, .69, z), '#3A211A'); C = blend(C, (np.linalg.norm((P - V(0, -.284, .449)) / V(.025, .022, .021), axis=1) < 1.05) * 1., '#17100E')
    return blend(C, ss(.0, .012, -(np.abs(y + .078) - .02)) * (z > .60) * (z < .675) * (np.abs(x - (.086 + .27 * (z - .585))) < .024), '#F7D9BE')
def bear_b(p):
    q = mx(p); d = smin(ell(p, (0, .05, .17), (.165, .160, .165)), ell(p, (0, -.01, .31), (.135, .115, .125)), .07)
    d = smin(d, ell(q, (.125, -.075, .085), (.062, .115, .070)), .02); d = smin(d, ell(q, (.135, -.185, .080), (.052, .030, .056)), .012)
    d = smin(d, cap(q, (.125, -.04, .33), (.105, -.165, .215), .048, .042), .022); return smin(d, ell(p, (0, .21, .12), (.045, .045, .045)), .02) + fur(p, .003)
def bear_h(p):
    q = mx(p); d = ell(p, (0, -.045, .495), (.170, .145, .142)); d = smin(d, ell(q, (.095, -.09, .455), (.070, .065, .058)), .04); d = smin(d, ell(p, (0, -.180, .455), (.066, .058, .050)), .025)
    e = smax(ell(q, (.128, -.02, .620), (.056, .036, .056)), -ell(q, (.130, -.062, .622), (.036, .030, .036)), .010); return np.minimum(smin(d, e, .014) + fur(p, .0016), ell(p, (0, -.236, .478), (.026, .016, .018)))
def bear_eye(p): return ell(mx(p), (.070, -.172, .515), (.021, .016, .025))
def bear_cb(P): C = np.tile(lin('#8A5530'), (len(P), 1)); x, y, z = P.T; C = blend(C, ss(.10, .06, np.hypot(x, (z - .22) * .8)) * ss(-.05, -.1, y), '#E3BD8A'); return blend(C, (y < -.196) * ss(.05, .038, np.hypot(np.abs(x) - .135, z - .078)), '#E3BD8A')
def bear_ch(P):
    C = np.tile(lin('#94603A'), (len(P), 1)); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; C = blend(C, ss(.078, .060, np.hypot(x, (z - .452) * 1.25)) * (y < -.12), '#F0D3A6'); C = blend(C, ss(.040, .028, np.hypot(x - .13, z - .622)) * (y < -.028), '#E3BD8A')
    return blend(C, (np.linalg.norm((P - V(0, -.236, .478)) / V(.029, .020, .021), axis=1) < 1.05) * 1., '#17100E')
def owl_b(p):
    q = mx(p); a = np.arctan2(p[..., 0], -p[..., 1]); f = .0045 * np.abs(np.sin(p[..., 2] * 62 + np.pi * .5 * np.sign(np.sin(a * 11)))) ; d = smin(ell(p, (0, .01, .235), (.158, .145, .200)), cap(p, (0, .10, .12), (0, .20, .045), .06, .030), .05) - f
    w = ell(q @ rot('y', 0), (.150, .015, .235), (.045, .112, .165)); w = smin(w, cap(q, (.155, .06, .16), (.135, .16, .055), .040, .014), .03) - .006 * np.abs(np.sin(p[..., 2] * 40 + p[..., 1] * 30)); d = smin(d, w, .008)
    return un([d] + [cap(q, (.060, -.075, .040), (.060 + dx, -.150, .014), .022, .015) for dx in (-.030, 0, .030)], .006)
def owl_h(p):
    q = mx(p); d = ell(p, (0, 0, .455), (.168, .145, .132)); d = smin(d, ell(q, (.070, -.095, .465), (.080, .050, .082)), .012); d = smin(d, cap(q, (.075, -.060, .560), (.165, -.035, .665), .040, .006), .025)
    return np.minimum(d + fur(p, .0018), cap(p, (0, -.140, .440), (0, -.178, .400), .024, .005))
def owl_eye(p): return ell(mx(p), (.070, -.140, .472), (.044, .016, .046))
def owl_cb(P):
    C = np.tile(lin('#6B5342'), (len(P), 1)); x, y, z = P.T; s = .5 + .5 * np.sin(z * 62 + np.pi * .5 * np.sign(np.sin(np.arctan2(x, -y) * 11))); C = blend(C, ss(.125, .100, np.abs(x)) * (y < -.02) * (z > .055), '#EBD6B0'); C = blend(C, ss(.125, .100, np.abs(x)) * (y < -.02) * (z > .07) * ss(.62, .9, s), '#A67C52')
    C = blend(C, (np.abs(x) > .13) * (.5 + .5 * np.sin(z * 40 + y * 30) > .8) * 1., '#A58564'); return blend(C, ss(.050, .035, z) * (y < -.05), '#E8A23A')
def owl_ch(P):
    C = np.tile(lin('#76594A'), (len(P), 1)); x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; r = np.hypot(x - .070, (z - .467) * .95); C = blend(C, ss(.086, .078, r) * (y < -.085), '#F4E4C4'); C = blend(C, (np.abs(r - .082) < .007) * (y < -.05) * 1., '#4A3428')
    return blend(C, (y < -.136) * (x < .028) * (z < .455) * 1., '#E89A2E')

# речі супутника облягають саме його форму: оболонка навколо тіла й голови
NECK = [lambda p: smin(cap(p, (0, .04, .19), (0, -.045, .37), .120, .080), ell(p, (0, -.105, .30), (.070, .050, .085)), .05), lambda p: ell(p, (0, -.01, .31), (.135, .115, .135)), lambda p: ell(p, (0, .01, .235), (.158, .145, .200))]
PETF = [(fox_b, NECK[0], .350, .02), (bear_b, NECK[1], .368, .02), (owl_b, NECK[2], .342, .02)]; HATC = [(-.045, .592, .088), (-.03, .622, .098), (.005, .574, .100)]
def front(i, z):   # де спереду поверхня на цій висоті
    y = np.linspace(-.40, 0, 400); p = np.stack([y * 0, y, y * 0 + z], -1)[None]; d = PETF[i][1](p)[0]; return y[np.argmax(d < 0)]
def scarf(i):
    b, h, zn, k = PETF[i]
    def f(p):
        s = h(p); z = p[..., 2] - zn + .10 * p[..., 1]; rib = .0025 * np.sin(np.arctan2(p[..., 0], -p[..., 1]) * 34); d = smax(s - .030 - rib, np.abs(z) - .034, .024); q = p[..., 0] - .058 - .10 * (zn - p[..., 2])
        t = smax(smax(b(p) - .026 - .0025 * np.sin(p[..., 0] * 260), np.abs(q) - .030, .012), np.abs(p[..., 2] - zn + .075) - .078, .010); t = smax(t, p[..., 1] + .03, .01); return smin(d, t, .012)
    return f
def scarfc(i):
    zn = PETF[i][2]
    def c(P): x, y, z = P.T; C = np.tile(lin('#C23B35'), (len(P), 1)); t = z < zn - .035; a = np.arctan2(x, -y); C = blend(C, (~t) * (np.sin(a * 7) > .55) * 1., '#FBEBD0'); return blend(C, t * (np.sin((z - zn) * 105) > .45) * 1., '#FBEBD0')
    return c
def band(i): b, h, zn, k = PETF[i]; return lambda p: smax(h(p) - .014, np.abs(p[..., 2] - zn + .10 * p[..., 1]) - .013, .008)
def bellp(i):
    zn = PETF[i][2] - .042; y = front(i, zn) - .026
    return lambda p: smax(un([np.linalg.norm(p - V(0, y, zn), axis=-1) - .031, smax(np.linalg.norm(p[..., :2] - V(0, y), axis=-1) - .035, np.abs(p[..., 2] - zn) - .0045, .003), np.linalg.norm(p - V(0, y, zn + .034), axis=-1) - .010]), -box(p, (0, y - .02, zn - .022), (.0035, .03, .014), .002), .003)
def beanie(i):
    y, z, r = HATC[i]; T_ = rot('x', 10)
    def f(p):
        q = (p - V(0, y, z)) @ T_; a = np.arctan2(q[..., 0], q[..., 1]); d = smax(ell(q, (0, 0, 0), (r, r, r * .86)) - .0022 * np.sin(a * 26), -q[..., 2], .012); c = smax(np.abs(np.linalg.norm(q[..., :2], axis=-1) - r * .98) - .014 - .0025 * np.sin(a * 30), np.abs(q[..., 2] - .010) - .020, .010)
        n = q - V(0, 0, r * .86 + .024); return un([smin(d, c, .006), np.linalg.norm(n, axis=-1) - .032 - .004 * np.sin(n[..., 0] * 260) * np.sin(n[..., 1] * 260) * np.sin(n[..., 2] * 260)])
    return f
def beaniec(i):
    y, z, r = HATC[i]; T_ = rot('x', 10)
    def c(P): q = (P - V(0, y, z)) @ T_; h = q[:, 2]; C = np.tile(lin('#2F6F8F'), (len(P), 1)); C = blend(C, (h < .031) * 1., '#FBEBD0'); C = blend(C, (h > .031) * (np.abs(h - .055) < .008) * 1., '#FBEBD0'); return blend(C, (h > r * .86 - .006) * 1., '#FBEBD0')
    return c

# ---------- тіні ----------
def wob(p, a=.012): return a * np.sin(p[..., 0] * 9 + 1) * np.sin(p[..., 1] * 8) * np.sin(p[..., 2] * 10 + 2)
def sh0(p):   # Відкладень: важкий, сонний, ковпак сповз
    q = mx(p); d = smin(ell(p, (0, .02, .40), (.50, .42, .44)), ell(p, (0, 0, .86), (.355, .31, .32)), .20); d = smin(d, lock(p, [(0, .02, 1.02), (-.02, .06, 1.62), (.40, .04, 1.62), (.44, -.04, 1.16)], .27, .055, 14, mid=.13), .08); d = np.minimum(d, np.linalg.norm(p - V(.44, -.04, 1.10), axis=-1) - .085)
    return smin(d, lock(q, [(.36, -.02, .82), (.56, -.10, .62), (.44, -.34, .44), (.16, -.42, .46)], .10, .075, 10), .04) + wob(p)
def e0(p): q = mx(p); return smax(ell(q, (.125, -.285, .915), (.068, .040, .060)), p[..., 2] - .912 + .22 * (q[..., 0] - .125), .006)
def m0(p): return ell(p, (.02, -.300, .775), (.050, .030, .036))
def bell(p, a, b, r):   # розтруб
    a, b = V(*a), V(*b); n = (b - a) / np.linalg.norm(b - a); o = cap(p, a, b, r * .30, r); i = cap(p, a + (b - a) * .35, b + n * r * .75, r * .16, r * 1.02); return smax(smax(o, (p - b) @ n - r * .15, .02), -i, .02)
B1 = [(-62, 38, .42, .20), (62, 38, .42, .20), (-28, 74, .44, .17), (30, 72, .46, .19), (-88, -4, .36, .15), (88, -2, .38, .16), (0, 104, .40, .15)]
def sh1(p):   # Гомін: сурми на всі боки
    c = V(0, 0, .68); d = ell(p, c, (.42, .37, .42))
    for az, el, l, r in B1: a, e = np.radians(az), np.radians(el); n = V(np.sin(a) * np.cos(e), -.18, np.sin(e)); n /= np.linalg.norm(n); d = smin(d, bell(p, c + n * .30, c + n * (.32 + l), r), .05)
    d = smin(d, cap(p, (0, .02, .45), (0, .05, .02), .30, .42), .12); return smax(d, -ell(p, (0, -.37, .555), (.115, .13, .090)), .03) + wob(p)
def e1(p): return ell(mx(p), (.145, -.335, .775), (.062, .038, .074))
def m1(p): return ell(p, (0, -.262, .555), (.120, .06, .092))
def sh2(p):   # Поспіх: голова-комета на бігу
    d = ell(p, (-.10, 0, 1.02), (.350, .310, .330)); d = smin(d, cap(p, (-.02, .02, .82), (.10, .04, .50), .215, .150), .10)
    for y0, z0, x1, z1, x2, z2, r in ((0, 1.22, .22, 1.62, .66, 1.66, .20), (.04, 1.12, .40, 1.36, .80, 1.30, .19), (.04, .98, .42, 1.06, .78, .96, .17), (0, 1.26, .02, 1.66, .30, 1.92, .17), (0, 1.24, -.18, 1.52, -.04, 1.74, .13), (.03, .80, .34, .78, .62, .62, .13), (.16, 1.14, .34, 1.40, .60, 1.50, .16), (.18, .98, .40, 1.14, .66, 1.12, .15)): d = smin(d, lock(p, [(.02, y0, z0), (x1, y0 + .02, z1), (x2, y0 + .03, z2)], r, .006, 12), .05)
    d = smin(d, lock(p, [(.06, -.06, .50), (-.20, -.10, .46), (-.34, -.10, .12)], .115, .070, 10), .05); d = smin(d, lock(p, [(.10, .08, .50), (.34, .10, .40), (.60, .10, .34)], .110, .055, 10), .05)
    d = smin(d, lock(p, [(-.08, -.16, .74), (-.36, -.26, .66), (-.50, -.26, .88)], .060, .050, 9), .03); return smin(d, lock(p, [(.06, .2, .74), (.30, .26, .62), (.46, .24, .74)], .060, .045, 9), .03) + wob(p, .006)
def e2(p):
    d = None
    for s in (-1, 1): q = (p - V(-.115 + s * .125, -.292 + .012, 1.060)) @ rot('y', -s * 22); x = smax(ell(q, (0, 0, 0), (.074, .042, .060)), q[..., 2] - .020, .006); d = x if d is None else np.minimum(d, x)
    return d
def m2(p): return tube(p, [(-.115 + x, -.300 + .9 * x * x, .905 + .014 * (-1) ** i) for i, x in enumerate(np.linspace(-.10, .10, 7))], [.013] * 7)
def sh3(p):   # Сплутень: клубок
    c = V(0, 0, .70); r = np.random.RandomState(11); q = p - c; R = np.linalg.norm(q, axis=-1); d = R - .37
    for i in range(24):
        n = r.normal(size=3); n /= np.linalg.norm(n); o = .30 * r.uniform(-.7, .7); k = .405 + .035 * r.rand(); h = q @ n; w = np.sqrt(np.maximum(R * R - h * h, 1e-9)); a = np.sqrt(max(k * k - o * o, .01)); d = smin(d, np.hypot(w - a, h - o) - .040, .006)
    for P in ([(-.3, 0, .5), (-.62, -.1, .3), (-.5, -.2, .04), (-.72, -.22, .05)], [(.3, 0, .55), (.6, -.05, .7), (.62, -.12, 1.05), (.42, -.12, 1.16)], [(.2, 0, .4), (.4, -.1, .1), (.66, -.2, .08)], [(0, 0, 1.0), (-.1, 0, 1.35), (-.32, -.03, 1.38), (-.30, -.05, 1.16)]): d = smin(d, lock(p, P, .046, .030, 12), .01)
    d = smin(d, cap(p, (0, .05, .35), (0, .08, .02), .20, .34), .06); return smax(d, -ell(p, (0, -.44, .755), (.235, .16, .105)), .02)
def e3(p): return un([ell(p, (-.095, -.335, .765), (.066, .040, .066)), ell(p, (.100, -.335, .750), (.048, .034, .048))])
def sh4(p):   # Сумнів: каптур, завитий знаком питання
    a = np.arctan2(p[..., 0], -p[..., 1]); d = cap(p, (0, .04, .02), (0, .03, .95), .46, .19) + .016 * np.sin(a * 9) * ss(.95, .2, p[..., 2]); h = ell(p, (0, 0, 1.12), (.275, .27, .30)); d = smin(d, h, .07)
    d = smin(d, lock(p, [(0, .06, 1.32), (.02, .16, 1.62), (.02, .02, 1.98), (.34, 0, 1.92)], .17, .070, 12, mid=.09), .06); d = smin(d, lock(p, [(.34, 0, 1.92), (.60, -.02, 1.84), (.52, -.03, 1.52), (.32, -.03, 1.58)], .070, .022, 10), .02)
    d = smin(d, lock(mx(p), [(.17, 0, .86), (.42, -.08, .74), (.36, -.32, .60), (.13, -.36, .70)], .075, .105, 10), .04); return smax(d, -ell(p, (0, -.25, 1.10), (.190, .17, .215)), .025)
def mask4(p): d = ell(p, (0, -.115, 1.095), (.165, .085, .195)); return smax(d, -un([ell(p, (-.065, -.20, 1.125), (.040, .07, .052)), ell(p, (.068, -.20, 1.120), (.030, .07, .024)), tube(p, [(-.05, -.205, 1.005), (0, -.21, .988), (.035, -.21, 1.004), (.065, -.2, .996)], [.007, .012, .011, .006])]), .006)
def e4(p): return un([np.linalg.norm(p - V(-.065, -.150, 1.120), axis=-1) - .030, np.linalg.norm(p - V(.068, -.152, 1.118), axis=-1) - .021])

# ---------- речі ----------
GX, GY = G[0], G[1]
def ring(k, rx=.330, ry=.338, z=1.665):   # точка вінця на голові
    a = 2 * np.pi * k; c = V(rx * np.sin(a), -ry * np.cos(a), 0) @ rot('x', -9).T + V(0, .005, z); return c, a
def leafs(p):
    d = np.full(p.shape[:-1], 9.); r = np.random.RandomState(3)
    for i in range(30):
        c, a = ring(i / 30 + .01 * r.rand()); up = r.uniform(-28, 50); q = (p - c) @ (rot('z', np.degrees(a)) @ rot('y', 62 * (1 if i % 2 else -1) + r.uniform(-12, 12)) @ rot('x', up - 20)); q = q - V(0, 0, .040); x = ell(q, (0, .30 * 0, 0), (.026, .009, .056)); x = smax(x, -(np.abs(q[..., 0]) + 0 * x - .0012) * 0 - .5, .001); d = np.minimum(d, x)
    q = (p - V(0, .005, 1.665)) @ rot('x', -9); return np.minimum(d, np.hypot((np.linalg.norm(q[..., :2] / V(.330, .338), axis=-1) - 1) * .33, q[..., 2]) - .013)
def flower(p, k0):
    d = np.full(p.shape[:-1], 9.)
    for i, k in enumerate((-.055, .045, .15, -.17, .36, -.34)):
        c, a = ring(k, .350, .360, 1.672); q = (p - c) @ rot('z', np.degrees(a))
        if k0: x = ell(q, (0, -.018, 0), (.016, .012, .016))
        else: x = un([ell(q, (.026 * np.cos(t), -.006, .026 * np.sin(t)), (.021, .009, .021)) for t in np.arange(5) * 2 * np.pi / 5 + .3 + i])
        d = np.minimum(d, x)
    return d
HM = rot('x', -10)
def hatq(p): return (p - V(0, .02, 1.735)) @ HM
def hat(p):
    q = hatq(p); r = np.hypot(q[..., 0], q[..., 1]); a = np.arctan2(q[..., 0], -q[..., 1]); z = q[..., 2] - .035 * np.sin(a * 3 + .6) * ss(.25, .48, r) + .05 * ss(.28, .5, r); b = smax(np.abs(z) - .011, r - .445, .012)
    d = smin(b, lock(q, [(0, 0, -.02), (0, .01, .30), (.03, .05, .46), (.20, .13, .52)], .315, .022, 18, mid=.10), .035); d = d + .006 * np.sin(q[..., 2] * 42 + 2 * np.sin(a * 2)) * ss(.10, .22, q[..., 2]); return smax(d, -smax(ell(q, (0, 0, -.13), (.300, .305, .30)), q[..., 2] - .12, .02), .01)
def hatband(p): q = hatq(p); r = np.hypot(q[..., 0], q[..., 1]); return smax(np.abs(r - .300 + .28 * (q[..., 2] - .06)) - .014, np.abs(q[..., 2] - .062) - .030, .008)
def hatstar(p):
    q = hatq(p) - V(0, -.312, .068); a = np.arctan2(q[..., 0], q[..., 2]); r = np.hypot(q[..., 0], q[..., 2]); return smax(r - .045 - .022 * np.cos(a * 5), np.abs(q[..., 1]) - .012, .006)
def antl(p):
    q = mx(p); return un([lock(q, [(.13, .02, 1.78), (.20, .06, 1.98), (.40, .06, 2.02), (.38, .00, 2.26)], .026, .009, 12), lock(q, [(.205, .045, 1.94), (.17, -.02, 2.02), (.17, -.05, 2.12)], .017, .006, 6), lock(q, [(.30, .055, 2.01), (.29, .01, 2.10), (.27, -.02, 2.19)], .016, .006, 6), lock(q, [(.375, .04, 2.09), (.44, .03, 2.13), (.49, .01, 2.20)], .014, .005, 6)], .012) + .0015 * np.sin(p[..., 2] * 120)
def antb(p): q = (p - V(0, .005, 1.665)) @ rot('x', -9); r = (np.linalg.norm(q[..., :2] / V(.322, .330), axis=-1) - 1) * .32; a = np.arctan2(q[..., 0], q[..., 1]); return np.minimum(np.hypot(r - .008 * np.cos(a * 30), q[..., 2] - .009 * np.sin(a * 30)), np.hypot(r + .008 * np.cos(a * 30), q[..., 2] + .009 * np.sin(a * 30))) - .011
PK = V(0, .405, .84)
def pack(p): q = p - PK; d = box(q, (0, 0, -.02), (.170, .105, .185), .055); d = smin(d, box(mx(q), (.175, .01, -.08), (.042, .070, .085), .032), .012); return np.minimum(d, box(q, (0, .108, -.085), (.095, .030, .070), .024)) + .002 * np.sin(q[..., 0] * 60)
def packl(p): q = p - PK; fl = smax(box(q, (0, .012, .075), (.178, .118, .100), .055), -(q[..., 2] - .035), .012); st = np.minimum(box(mx(q), (.085, .128, -.03), (.014, .008, .085), .004), box(mx(q), (.115, .0, .205), (.013, .112, .090), .01)); return np.minimum(fl, st)
def packr(p): q = p - PK - V(0, 0, .245); r = np.hypot(q[..., 1], q[..., 2]); a = np.arctan2(q[..., 2], q[..., 1]); return smax(r - .078 + .006 * np.abs(np.sin((a + r * 60) * .5)) ** 8, np.abs(q[..., 0]) - .205, .018)
def packg(p): q = mx(p - PK); return un([box(q, (.085, .140, -.045), (.020, .006, .016), .004), smax(np.hypot(p[..., 0] - .218, p[..., 2] - .80) - 9, p[..., 0] * 0 + 9, .01)])
def wing(p):
    q = mx(p); d = np.full(p.shape[:-1], 9.); o = V(.05, .30, 1.00)
    for i, a in enumerate(np.linspace(-32, 66, 8)):
        L = [.34, .44, .54, .64, .74, .84, .86, .72][i]; r = np.radians(a); n = V(np.cos(r), .30, np.sin(r)); n /= np.linalg.norm(n); u = V(-np.sin(r), 0, np.cos(r)); w = np.cross(n, u); w /= np.linalg.norm(w); u = np.cross(w, n); c = o + n * (.10 + L * .5); s = q - c; t = s @ n; b = s @ u - .10 * (t / L) ** 2; x = ell(np.stack([t, b, s @ w + .012 * (i % 2)], -1), (0, 0, 0), (L * .52, .072, .011)); d = np.minimum(d, x)
    return d
def lute(p): c = V(GX, GY - .01, .50); q = p - c; d = smin(ell(q, (0, .01, -.03), (.150, .085, .165)), cap(q, (0, .01, .08), (0, .005, .20), .085, .032), .05); return smax(d, -(q[..., 1] + .035), .008)
def lutet(p): c = V(GX, GY - .045, .50); q = p - c; w = q.copy(); w[..., 1] = 0; d = smin(ell(w, (0, 0, -.03), (.147, 1, .162)), cap(w, (0, 0, .08), (0, 0, .20), .082, .030), .05); d = smax(d, np.abs(q[..., 1]) - .006, .003); return smax(d, -np.hypot(q[..., 0], q[..., 2] - .02) + .036, .003)
def luten(p): n = box(p, (GX, GY - .035, .92), (.021, .014, .26), .008); h = box((p - V(GX, GY + .005, 1.225)) @ rot('x', -38), (0, 0, 0), (.032, .012, .070), .008); return un([n, h, box(p, (GX, GY - .056, .385), (.055, .008, .010), .004)] + [cap(p, (GX + s * .030, GY + .005 + dy, 1.225 + z), (GX + s * .058, GY + .005 + dy, 1.225 + z), .007, .010) for s in (-1, 1) for z, dy in ((-.035, -.028), (0, 0), (.035, .028))])
def lutes(p): return un([cap(p, (GX + s * .009, GY - .060, .39), (GX + s * .007, GY - .052, 1.17), .0022) for s in (-1.5, -.5, .5, 1.5)])
CT = V(GX, GY, 1.60)
def cryst(p):
    d = None
    for x, y, z, tx, ty, h, r in ((0, 0, 0, 0, 0, .165, .042), (.035, 0, -.03, 26, 0, .095, .026), (-.036, .008, -.03, -28, 4, .085, .025), (.004, -.036, -.035, 0, -26, .08, .022), (0, .036, -.03, 6, 26, .08, .022)):
        q = (p - CT - V(x, y, z)) @ (rot('y', tx) @ rot('x', -ty)); a = np.arctan2(q[..., 1], q[..., 0]); k = np.cos((a + np.pi / 6) % (np.pi / 3) - np.pi / 6); w = np.hypot(q[..., 0], q[..., 1]) * k; e = np.maximum(w - r, (w - r) * .85 + (np.abs(q[..., 2] - .02) - h * .55) * .5); d = e if d is None else np.minimum(d, e)
    return d
def crystg(p): return un([lock(p, [(GX, GY, 1.46), (GX + .085 * np.cos(a), GY + .085 * np.sin(a), 1.50), (GX + .085 * np.cos(a), GY + .085 * np.sin(a), 1.60), (GX + .050 * np.cos(a), GY + .050 * np.sin(a), 1.665)], .014, .006, 10) for a in np.arange(4) * np.pi / 2 + .78] + [cyl(p, (GX, GY, 1.465), .031, .020, .008), cyl(p, (GX, GY, .60), .028, .012, .006)], .004)
def cstaff(p): return tube(p, [(GX, GY, z) for z in np.linspace(.01, 1.47, 6)], [.018, .019, .020, .021, .022, .023]) + .0012 * np.sin(p[..., 2] * 70 + 2 * np.arctan2(p[..., 1] - GY, p[..., 0] - GX))
def blade(p):
    z = p[..., 2]; w = .036 - .010 * ss(.98, 1.55, z) - .030 * ss(1.54, 1.70, z); x, y = np.abs(p[..., 0] - GX), np.abs(p[..., 1] - GY); d = (x / np.maximum(w, .002) + y / .0095 - 1) * .009; return smax(smax(d, .96 - z, .002), z - 1.70, .002)
def hilt(p): g = tube(p, [(GX + x, GY, .955 + 1.6 * x * x) for x in np.linspace(-.115, .115, 9)], [.017, .014, .013, .015, .022, .015, .013, .014, .017]); return np.minimum(g, np.linalg.norm(p - V(GX, GY, .725), axis=-1) - .028)
def grip(p): return cap(p, (GX, GY, .74), (GX, GY, .95), .017) + .0018 * np.sin(p[..., 2] * 160)
def sgem(p): return ell(p, (GX, GY - .020, .957), (.017, .012, .017))

T = lambda h, a=0: (lambda P: np.tile(lin(h), (len(P), 1)))
b1 = ((-.24, -.36, -.03), (.24, .34, .58)); h1 = ((-.23, -.33, .30), (.23, .15, .76)); SB = ((-.82, -.60, -.05), (.82, .60, 2.12))
H = lambda z0, z1: ((-.44, -.46, z0), (.44, .46, z1))
# назва: (форма, кут, кут, крок, трикутників, фарба)
S2 = {
 'pet0.body': (fox_b, (-.24, -.36, -.03), (.42, .36, .50), .0055, 6500, fox_cb), 'pet0.head': (fox_h, *h1, .0045, 7000, fox_ch), 'pet0.eye': (fox_eye, (-.12, -.22, .44), (.12, -.13, .55), .003, 700, None), 'pet0.shine': (pshine(.066, -.196, .497, .0070), (-.12, -.22, .46), (.12, -.17, .53), .0015, 240, None),
 'pet1.body': (bear_b, *b1, .0055, 6500, bear_cb), 'pet1.head': (bear_h, *h1, .0045, 7000, bear_ch), 'pet1.eye': (bear_eye, (-.12, -.21, .47), (.12, -.13, .56), .003, 700, None), 'pet1.shine': (pshine(.070, -.188, .515, .0062), (-.12, -.21, .48), (.12, -.16, .55), .0015, 240, None),
 'pet2.body': (owl_b, *b1, .005, 7500, owl_cb), 'pet2.head': (owl_h, *h1, .0045, 7000, owl_ch), 'pet2.eye': (owl_eye, (-.13, -.18, .41), (.13, -.10, .53), .003, 1200, None), 'pet2.shine': (pshine(.070, -.156, .478, .0095), (-.12, -.18, .44), (.12, -.13, .52), .0018, 240, None),
 'sh0.body': (sh0, *SB, .016, 9000, None), 'sh0.eye': (e0, (-.22, -.36, .83), (.22, -.22, .95), .005, 600, None), 'sh0.mouth': (m0, (-.05, -.36, .72), (.10, -.24, .83), .005, 200, None),
 'sh1.body': (sh1, *SB, .014, 13000, None), 'sh1.eye': (e1, (-.24, -.40, .68), (.24, -.27, .87), .005, 700, None), 'sh1.mouth': (m1, (-.15, -.34, .44), (.15, -.18, .67), .007, 400, None),
 'sh2.body': (sh2, *SB, .013, 11000, None), 'sh2.eye': (e2, (-.33, -.35, .97), (.10, -.21, 1.14), .0045, 600, None), 'sh2.mouth': (m2, (-.24, -.33, .87), (.01, -.26, .94), .004, 300, None),
 'sh3.body': (sh3, *SB, .011, 20000, None), 'sh3.eye': (e3, (-.18, -.39, .68), (.17, -.28, .85), .005, 600, None),
 'sh4.body': (sh4, *SB, .013, 13000, None), 'sh4.mask': (mask4, (-.19, -.22, .88), (.19, 0, 1.31), .0055, 3000, None), 'sh4.eye': (e4, (-.12, -.2, 1.07), (.11, -.10, 1.17), .004, 400, None),
 'g0.leaf': (leafs, *H(1.52, 1.84), .0052, 6500, T('#4E9A3C')), 'g0.petal': (lambda p: flower(p, 0), *H(1.54, 1.80), .0045, 2600, T('#FFF4EA')), 'g0.heart': (lambda p: flower(p, 1), *H(1.54, 1.80), .004, 500, T('#F5B53A')),
 'g1.pouch': (pack, (-.26, .24, .56), (.26, .58, 1.12), .008, 3000, None), 'g1.strap': (packl, (-.22, .24, .60), (.22, .58, 1.20), .0065, 2600, None), 'g1.roll': (packr, (-.23, .30, .97), (.23, .52, 1.20), .006, 2200, None), 'g1.gold': (packg, (-.13, .52, .76), (.13, .57, .84), .004, 200, None),
 'g2.hat': (hat, (-.54, -.54, 1.55), (.54, .56, 2.36), .0085, 7500, None), 'g2.gold': (hatband, (-.36, -.36, 1.70), (.36, .40, 1.92), .007, 1500, None), 'g2.star': (hatstar, (-.09, -.40, 1.70), (.09, -.24, 1.90), .0045, 500, None),
 'g3.wood': (lute, (.18, -.36, .28), (.56, -.10, .74), .006, 2600, None), 'g3.page': (lutet, (.18, -.34, .28), (.56, -.24, .74), .0045, 1500, None), 'g3.strap': (luten, (.28, -.38, .34), (.46, -.12, 1.34), .0052, 1500, None), 'g3.gold': (lutes, (.33, -.33, .37), (.40, -.27, 1.19), .003, 1100, None),
 'g4.wood': (cstaff, (.32, -.30, -.02), (.42, -.20, 1.50), .006, 1200, None), 'g4.cryst': (cryst, (.22, -.40, 1.48), (.52, -.10, 1.80), .0045, 1600, None), 'g4.gold': (crystg, (.25, -.37, .57), (.49, -.13, 1.69), .005, 2200, None),
 'g5.wood': (antl, (-.52, -.12, 1.72), (.52, .12, 2.30), .0052, 3600, None), 'g5.strap': (antb, *H(1.54, 1.80), .0052, 2600, None),
 'g7.steel': (blade, (.32, -.27, .94), (.42, -.23, 1.72), .0032, 1400, None), 'g7.gold': (hilt, (.23, -.29, .68), (.50, -.21, 1.0), .0042, 900, None), 'g7.strap': (grip, (.34, -.28, .72), (.40, -.22, .97), .0035, 500, None), 'g7.gem': (sgem, (.34, -.30, .93), (.40, -.24, .99), .003, 200, None),
 'g9.wing': (wing, (-1.05, .20, .55), (1.05, .62, 1.95), .0068, 9000, None),
}
for i_ in range(3):
    S2.update({'pet%d.scarf' % i_: (scarf(i_), (-.24, -.30, .20), (.24, .24, .46), .0045, 2600, scarfc(i_)), 'pet%d.band' % i_: (band(i_), (-.22, -.26, .30), (.22, .22, .46), .004, 900, T('#B8322F')), 'pet%d.gold' % i_: (bellp(i_), (-.05, -.34, .24), (.05, -.05, .42), .0028, 900, None), 'pet%d.beanie' % i_: (beanie(i_), (-.14, -.18, .52), (.14, .16, .80), .0042, 2600, beaniec(i_))})
def build2(n):
    f, lo, hi, s, t, c = S2[n]
    try: v, fc = mesh(f, lo, hi, s)
    except Exception as e: raise RuntimeError(n) from e
    return n, v, fc, t
def merge(names, out, path):   # перебудова кількох частин: решту беремо з готового файлу
    if not sys.argv[1:] or not os.path.exists(path): return names, out, {}
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; j = json.loads(b[4:4 + n]); lo, hi = V(*j['lo']), V(*j['hi']); keep = {}
    for k, o, v, f, c in j['parts']:
        if k in names or k not in S2: continue
        o += 4 + n; P = np.frombuffer(b, '<u2', v * 3, o).reshape(-1, 3) / 65535 * (hi - lo) + lo; F = np.frombuffer(b, '<u2', f * 3, o + v * 6).reshape(-1, 3); C = np.frombuffer(b, 'u1', v * c, o + v * 6 + f * 6).reshape(v, c) / 255
        out[k] = [P, None, F, C[:, 0] if c == 1 else np.ones(v)]; keep[k] = (lambda C: lambda P: C)(C) if c == 3 else None
    return [k for k in S2 if k in out], out, keep
def main2(dst=None, lo=V(-1.1, -.65, -.1), hi=V(1.1, .65, 2.4)):
    names = [n for n in S2 if not sys.argv[1:] or any(n.startswith(a) for a in sys.argv[1:])]; path = os.environ.get('OUT') or dst or os.path.join(HERE, '../../src/saga.bin')
    with ProcessPoolExecutor(4) as x: parts = list(x.map(build2, sorted(names, key=lambda n: S2[n][3])))
    fresh = names; names, out, keep = merge(names, finish(parts, lambda n: n if n.split('.')[1] in ('scarf', 'band', 'gold', 'beanie') and n[0] == 'p' else n.split('.')[0]), path)
    save(names, out, path, {**{n: S2[n][5] for n in fresh if S2[n][5]}, **{k: v for k, v in keep.items() if v}}, lo, hi)
if __name__ == '__main__': main2()
