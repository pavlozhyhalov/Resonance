"""Невеликий набір для ліплення формами-відстанями (SDF) → сітка."""
import numpy as np
from skimage.measure import marching_cubes

def V(*a): return np.array(a, float)
def smin(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def ell(p, c, r):
    q = (p - V(*c)) / V(*r); n = np.linalg.norm(q, axis=-1); m = np.linalg.norm(q / V(*r), axis=-1)
    return n * (n - 1) / np.maximum(m, 1e-9)
def cap(p, a, b, ra, rb=None):   # конус-капсула
    rb = ra if rb is None else rb; a, b = V(*a), V(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(p - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)
def box(p, c, h, r=0, R=None):
    q = p - V(*c)
    if R is not None: q = q @ R
    q = np.abs(q) - (V(*h) - r); return np.linalg.norm(np.maximum(q, 0), axis=-1) + np.minimum(q.max(-1), 0) - r
def cyl(p, c, r, h, e=0):   # уздовж z
    q = p - V(*c); d = np.stack([np.hypot(q[..., 0], q[..., 1]) - r + e, np.abs(q[..., 2]) - h + e], -1)
    return np.minimum(d.max(-1), 0) + np.linalg.norm(np.maximum(d, 0), axis=-1) - e
def rot(ax, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a)
    return np.array({'x': [[1, 0, 0], [0, c, -s], [0, s, c]], 'y': [[c, 0, s], [0, 1, 0], [-s, 0, c]], 'z': [[c, -s, 0], [s, c, 0], [0, 0, 1]]}[ax], float)
def bez(pts, n):
    pts = np.array(pts, float); t = np.linspace(0, 1, n)[:, None]
    while len(pts) > 1 and True:
        P = [pts[i][None] * 1. for i in range(len(pts))]
        while len(P) > 1: P = [P[i] * (1 - t) + P[i + 1] * t for i in range(len(P) - 1)]
        return P[0]
def lock(p, pts, r0, r1, n=9, flat=1., mid=None):   # пасмо: товщина r0 → (mid) → r1
    c = bez(pts, n); d = None
    r = lambda t: (r0 + (r1 - r0) * t) if mid is None else (r0 * (1 - t) ** 2 + 2 * mid * t * (1 - t) + r1 * t * t)
    for i in range(n - 1):
        x = cap(p, c[i], c[i + 1], r(i / (n - 1)), r((i + 1) / (n - 1))); d = x if d is None else np.minimum(d, x)
    return d
def mesh(f, lo, hi, s):
    ax = [np.arange(l, h + s, s) for l, h in zip(lo, hi)]; g = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
    v = f(g); vt, fc, _, _ = marching_cubes(v, 0, spacing=(s, s, s), gradient_direction='ascent'); return vt + V(*lo), fc
