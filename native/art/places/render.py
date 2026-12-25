"""П'ять місцевостей гри, день і ніч. Усе будується кодом у Blender (pip install bpy), чужих моделей немає.
   python3 render.py [номер|all] [day|night|both] [ширина] [проб] → src/places/<номер><d|n>.webp
   Камера збігається з камерою героя в src/hero3d.js: 5 м від нього, висота 1,3, кут 30°, кадр 4:3."""
import bpy, sys, os, math, random, numpy as np
from mathutils import Vector, noise
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('OUT') or os.path.join(HERE, '../../src/places')
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
def rgb(h): return tuple(((int(h[i:i + 2], 16) / 255) ** 2.2) for i in (1, 3, 5)) + (1,)

PAL = {   # небо вгорі, при обрії, імла, сонце/місяць, сила, навколишнє
 (0, 'd'): ('#4E9FD6', '#DDF0DE', '#C4E0D0', '#FFE3B0', 4.2, .75), (0, 'n'): ('#0B1B3A', '#28535C', '#1D4450', '#A9C6FF', 1.5, .50),
 (1, 'd'): ('#4A9ADB', '#F8E8CC', '#CFE4EA', '#FFE0AC', 4.2, .75), (1, 'n'): ('#0B1740', '#37588A', '#2A4875', '#B4CBFF', 1.6, .55),
 (2, 'd'): ('#3F86CE', '#EAF1F6', '#C2D8EA', '#FFE6BE', 4.4, .75), (2, 'n'): ('#0A1536', '#3B4F85', '#2C3E6C', '#B7C9FF', 1.8, .55),
 (3, 'd'): ('#5A6FC8', '#FFD0B0', '#E8C4C8', '#FFD29A', 4.0, .75), (3, 'n'): ('#0A0B2C', '#4A3A86', '#352C68', '#BFC0FF', 1.7, .6),
 (4, 'd'): ('#6BA5DA', '#FFE7B0', '#F6DFB4', '#FFDC98', 4.4, .8), (4, 'n'): ('#0E1236', '#5A4A6E', '#433A5C', '#C4C6FF', 1.6, .6),
}

FOG = [(7., 62., .93), (14., 150., .62), (14., 190., .42), (10., 90., .75), (12., 130., .50)]   # імла: звідки, доки, скільки
EXP = {'d': [.55, .35, .15, .15, .05], 'n': [1.0, 1.0, 1.0, .8, .6]}

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); random.seed(7); np.random.seed(7); noise.seed_set(7)
class N:   # коротший запис вузлів
    def __init__(s, tree): s.t = tree
    def __call__(s, kind, props=None, **ins):
        n = s.t.nodes.new('ShaderNode' + kind)
        for k, v in (props or {}).items(): setattr(n, k, v)
        for k, v in ins.items():
            k = int(k[1:]) if k[0] == '_' else k.replace('_', ' ')
            if isinstance(v, bpy.types.NodeSocket): s.t.links.new(v, n.inputs[k])
            else: n.inputs[k].default_value = v
        return n
def ramp(n, fac, stops):
    r = n('ValToRGB', None, Fac=fac); e = r.color_ramp.elements
    while len(e) < len(stops): e.new(.5)
    for x, (p, c) in zip(e, stops): x.position = p; x.color = rgb(c)
    return r.outputs['Color']
def material(name, build, rough=.85, fog=1., bump=0., bscale=14, emit=None, metal=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); pal = PAL[K]
    geo = n('NewGeometry'); c = build(n, geo.outputs['Position']) if callable(build) else None
    b = n('BsdfPrincipled', None, Roughness=rough, Metallic=metal); (t.links.new(c, b.inputs['Base Color']) if c else b.inputs['Base Color'].__setattr__('default_value', rgb(build)))
    if bump: x = n('TexNoise', None, Vector=geo.outputs['Position'], Scale=bscale, Detail=6.); t.links.new(n('Bump', None, Strength=bump, Distance=.05, Height=x.outputs[0]).outputs[0], b.inputs['Normal'])
    if emit: b.inputs['Emission Color'].default_value = rgb(emit[0]); b.inputs['Emission Strength'].default_value = emit[1]
    d = n('CameraData').outputs['View Distance']; k = n('MapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=d, From_Min=FOG[K[0]][0], From_Max=FOG[K[0]][1], To_Min=0., To_Max=FOG[K[0]][2] * fog).outputs[0]
    f = n('Emission', None, Color=rgb(pal[2]), Strength=1.); mx = n('MixShader', None, _0=k, _1=b.outputs[0], _2=f.outputs[0]); o = n('OutputMaterial'); t.links.new(mx.outputs[0], o.inputs[0]); return m
def noisy(stops, scale=2., detail=5., stretch=None):
    def f(n, pos):
        if stretch: pos = n('Mapping', None, Vector=pos, Scale=stretch).outputs[0]
        r = n('TexNoise', None, Vector=pos, Scale=scale, Detail=detail).outputs[0]; return ramp(n, r, stops)
    return f
def tinted(stops):   # випадковий відтінок на кожен екземпляр і темніше всередині
    def f(n, pos): return ramp(n, n('ObjectInfo').outputs['Random'], stops)
    return f
def obj(name, v, f, mat, smooth=True, loc=(0, 0, 0)):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(map(float, x)) for x in v], [], [tuple(map(int, x)) for x in f]); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if mat: me.materials.append(mat)
    o = bpy.data.objects.new(name, me); o.location = loc; bpy.context.collection.objects.link(o); return o
def inst(me, loc, s=1., rz=0., tilt=(0, 0)):
    o = bpy.data.objects.new('i', me); o.location = loc; o.scale = (s,) * 3 if not isinstance(s, tuple) else s; o.rotation_euler = (tilt[0], tilt[1], rz); bpy.context.collection.objects.link(o); return o
_ico = None
def ico(sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; v = np.array([x.co[:] for x in o.data.vertices]); f = [tuple(p.vertices) for p in o.data.polygons]; bpy.data.objects.remove(o); return v, f
class Join:
    def __init__(s): s.v, s.f = [], []
    def add(s, v, f): o = len(s.v); s.v += [tuple(x) for x in v]; s.f += [tuple(i + o for i in q) for q in f]
def rock(seed, sub=3, k=.35):
    v, f = ico(sub); r = []
    for p in v: q = Vector(p) + Vector((seed * 7.1, seed * 3.3, 0)); c = noise.cell(q * 1.4); r.append(np.array(p) * (1 + k * noise.noise(q * .9) + .12 * noise.noise(q * 2.6) + .05 * c))
    return r, f
def tubez(pts, rad, n=10):
    v, f = [], []; P = [Vector(p) for p in pts]
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); a = t.orthogonal().normalized(); b = t.cross(a)
        for k in range(n): w = 2 * math.pi * k / n; v.append(p + (a * math.cos(w) + b * math.sin(w)) * rad[i])
    for i in range(len(P) - 1):
        for k in range(n): q = (k + 1) % n; f.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
    f.append(tuple(range(n))[::-1]); f.append(tuple((len(P) - 1) * n + k for k in range(n))); return v, f
def pine(seed, mats):   # пухкі гілки ярусами
    r = random.Random(seed); J, T = Join(), Join(); v0, f0 = ico(2); H = 3.6
    T.add(*tubez([(0, 0, -.1), (.02, 0, 1.5), (0, 0, H)], [.17, .12, .03]))
    L = 8
    for l in range(L):
        t = l / (L - 1); z = .75 + (H - .75) * t ** .92; R = 1.12 * (1 - t) ** .85 + .13; m = max(5, int(15 - 8 * t))
        for k in range(m):
            a = 2 * math.pi * (k + .5 * (l % 2)) / m + r.uniform(-.12, .12); ln = R * r.uniform(.86, 1.12); w = .20 * (1 - t) + .085; dr = -.42 + .30 * t; ca, sa = math.cos(a), math.sin(a); V_ = []
            for p in v0:
                x = (p[0] + .85) * .54 * ln; q = max(0, (p[0] + 1) / 2); wd = w * (1.15 - .72 * q ** 1.7); y = p[1] * wd; zz = p[2] * wd * .62 + dr * x * x / ln * 1.15 + .03 * math.sin(9 * x + k); V_.append((ca * x - sa * y, sa * x + ca * y, z + zz))
            J.add(V_, f0)
    J.add([(p[0] * .09, p[1] * .09, H + .05 + p[2] * .24) for p in v0], f0)
    a = obj('pine', J.v, J.f, mats[0]); b = obj('trunk', T.v, T.f, mats[1]); me, tr = a.data, b.data; bpy.data.objects.remove(a); bpy.data.objects.remove(b); return me, tr
def bushtree(seed, mats):   # золоте листяне дерево
    r = random.Random(seed); J, T = Join(), Join(); v0, f0 = ico(2); T.add(*tubez([(0, 0, -.1), (.08, 0, .8), (-.02, 0, 1.7)], [.17, .11, .07]))
    for k in range(5): a = k * 1.26; T.add(*tubez([(0, 0, 1.2), (.35 * math.cos(a), .35 * math.sin(a), 1.8)], [.06, .03]))
    for k in range(70):
        d = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized() * r.uniform(.55, 1); c = Vector((d.x * .95, d.y * .95, 2.25 + d.z * .72)); s = r.uniform(.20, .34); J.add([(c.x + p[0] * s, c.y + p[1] * s, c.z + p[2] * s * .85) for p in v0], f0)
    a = obj('tree', J.v, J.f, mats[0]); b = obj('trunk', T.v, T.f, mats[1]); me, tr = a.data, b.data; bpy.data.objects.remove(a); bpy.data.objects.remove(b); return me, tr
def tuft(seed, mat, h=.17, n=9, wide=.010):
    r = random.Random(seed); J = Join()
    for k in range(n):
        a = r.uniform(0, 6.28); b = r.uniform(.25, .8); L = h * r.uniform(.6, 1.1); x0, y0 = r.uniform(-.04, .04), r.uniform(-.04, .04); ca, sa = math.cos(a), math.sin(a); v = []
        for i in range(5): t = i / 4; o = b * L * t * t; w = wide * (1 - t) ** .7 + .0006; v += [(x0 + ca * o - sa * w, y0 + sa * o + ca * w, L * t), (x0 + ca * o + sa * w, y0 + sa * o - ca * w, L * t)]
        J.add(v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(4)])
    o = obj('t', J.v, J.f, mat); me = o.data; bpy.data.objects.remove(o); return me

def path_x(y): return -.05 + .10 * (y + 5) * .3 + .55 * math.sin((y - .5) * .33) * ss(0, 6, y)
def land(hf, mat, x=(-26, 26), y=(-6, 70), nx=190, ny=210):
    X = np.linspace(-1, 1, nx); X = np.sign(X) * np.abs(X) ** 1.7 * x[1]; Y = y[0] + (y[1] - y[0]) * np.linspace(0, 1, ny) ** 2.1; v = [(a, b, hf(a, b)) for b in Y for a in X]
    return obj('land', v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], mat)
def ground_mat(g, p, width=.42):   # трава зі стежкою
    def f(n, pos):
        s = n('SeparateXYZ', None, Vector=pos); y = s.outputs[1]; m = lambda op, a, b=0.: n('Math', {'operation': op}, _0=a, _1=b).outputs[0]
        cx = m('ADD', m('ADD', -.05, m('MULTIPLY', m('ADD', y, 5.), .03)), m('MULTIPLY', m('SINE', m('MULTIPLY', m('SUBTRACT', y, .5), .33)), m('MULTIPLY', n('MapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=y, From_Min=0., From_Max=6.).outputs[0], .55)))
        w = n('TexNoise', None, Vector=pos, Scale=3.2, Detail=4.).outputs[0]; d = m('ADD', m('ABSOLUTE', m('SUBTRACT', s.outputs[0], cx)), m('MULTIPLY', m('SUBTRACT', w, .5), .5)); k = n('MapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=d, From_Min=width + .14, From_Max=width - .10).outputs[0]
        a = ramp(n, n('TexNoise', None, Vector=pos, Scale=1.3, Detail=6.).outputs[0], g); b = ramp(n, n('TexNoise', None, Vector=pos, Scale=9., Detail=6.).outputs[0], p); return n('MixRGB', None, Fac=k, Color1=a, Color2=b).outputs[0]
    return f
def grass(hf, mats, n=5200, skip=None, ymax=17, width=.46, far=1.):
    T = [tuft(i, mats[i % len(mats)]) for i in range(6)]
    for i in range(n):
        y = -3.7 + (ymax + 3.7) * random.random() ** 1.9; hw = (y + 5) * .40 + .5; x = random.uniform(-hw, hw)
        if abs(x - path_x(y)) < width + random.uniform(-.1, .12) or (skip and skip(x, y)): continue
        if y < .7 and abs(x + .1) < .9 and random.random() < .55: continue
        inst(random.choice(T), (x, y, hf(x, y) - .01), random.uniform(.55, 1.05) * (1 + .03 * max(y, 0)), random.uniform(0, 6.28))
def scatter_rocks(hf, mat, places, seed=1):
    for i, (x, y, s) in enumerate(places): v, f = rock(seed + i); o = obj('rock', v, f, mat); o.location = (x, y, hf(x, y) + s * .15); o.scale = (s * 1.15, s, s * .72); o.rotation_euler[2] = i * 1.7
def clouds(L, col, e):
    v0, f0 = ico(3); m = bpy.data.materials.new('cloud'); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); n = N(t); lw = n('LayerWeight', None, Blend=.32).outputs['Facing']; nz = n('SeparateXYZ', None, Vector=n('NewGeometry').outputs['Normal']).outputs[2]
    c = n('MixRGB', None, Fac=n('MapRange', None, Value=nz, From_Min=-.6, From_Max=.8).outputs[0], Color1=rgb(col[1]), Color2=rgb(col[0])).outputs[0]; em = n('Emission', None, Color=c, Strength=e); tr = n('BsdfTransparent')
    k = n('MapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=lw, From_Min=.08, From_Max=.78, To_Min=.62, To_Max=0.).outputs[0]; mx = n('MixShader', None, _0=k, _1=tr.outputs[0], _2=em.outputs[0]); o = n('OutputMaterial'); t.links.new(mx.outputs[0], o.inputs[0])
    for (x, y, z, s) in L:
        r = random.Random(int(x * 10) + 99)
        for k in range(9): a = (k - 4) / 4; q = s * (1 - .62 * abs(a)) * r.uniform(.75, 1.1); ob = obj('c', v0, f0, m); ob.location = (x + a * s * 1.75, y + r.uniform(-.4, .4) * s, z + q * .38); ob.scale = (q, q * .7, q * .62); ob.visible_shadow = False
def glowdots(L, col, e, r=.018):
    v0, f0 = ico(1); m = bpy.data.materials.new('dot'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = rgb(col); b.inputs['Emission Strength'].default_value = e
    for p in L: o = obj('d', v0, f0, m); o.location = p; o.scale = (r * random.uniform(.6, 1.3),) * 3
def emitter(v, f, col, e): m = bpy.data.materials.new('e'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (0, 0, 0, 1); b.inputs['Emission Color'].default_value = rgb(col); b.inputs['Emission Strength'].default_value = e; return obj('e', v, f, m)
def lamp(loc, col, w, r=.3): l = bpy.data.lights.new('p', 'POINT'); l.energy = w; l.color = rgb(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = loc; bpy.context.collection.objects.link(o)

def sky(moon=(3.1, 1.02)):   # світило праворуч угорі
    top, hor, fogc, sun, pw, amb = PAL[K]; night = K[1] == 'n'; w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; t = w.node_tree; t.nodes.clear(); n = N(t); g = n('TexCoord').outputs['Generated']; z = n('SeparateXYZ', None, Vector=g).outputs[2]
    r = n('ValToRGB', None, Fac=n('MapRange', None, Value=z, From_Min=-.03, From_Max=.34).outputs[0]); e = r.color_ramp.elements; e[0].color = rgb(hor); e[1].color = rgb(top); e.new(.35).color = tuple((a * .55 + b * .45) for a, b in zip(rgb(hor), rgb(top))); c = r.outputs['Color']
    D = Vector((.185, 1, .185)).normalized(); dot = n('VectorMath', {'operation': 'DOT_PRODUCT'}, _0=g, _1=tuple(D)).outputs['Value']
    glow = n('Math', {'operation': 'POWER'}, _0=n('MapRange', None, Value=dot, From_Min=.90, From_Max=1.).outputs[0], _1=9.).outputs[0]; c = n('MixRGB', {'blend_type': 'ADD'}, Fac=n('Math', {'operation': 'MULTIPLY'}, _0=glow, _1=.32 if night else .5).outputs[0], Color1=c, Color2=rgb('#C9D8FF' if night else '#FFF0C0')).outputs[0]
    disc = n('MapRange', None, Value=dot, From_Min=.99972, From_Max=.99978).outputs[0]
    if night: D2 = (D + Vector((-.0135, 0, .0085))).normalized(); cut = n('MapRange', None, Value=n('VectorMath', {'operation': 'DOT_PRODUCT'}, _0=g, _1=tuple(D2)).outputs['Value'], From_Min=.99972, From_Max=.99978).outputs[0]; disc = n('Math', {'operation': 'MULTIPLY'}, _0=disc, _1=n('Math', {'operation': 'SUBTRACT'}, _0=1., _1=cut).outputs[0]).outputs[0]
    c = n('MixRGB', None, Fac=disc, Color1=c, Color2=tuple(1.6 * x for x in rgb('#FFF4D2' if night else '#FFF7DC'))[:3] + (1,)).outputs[0]
    bg = n('Background', None, Color=c, Strength=1.); amb_ = n('Background', None, Color=tuple((a + b) / 2 for a, b in zip(rgb(top), rgb(hor))), Strength=amb * (2.2 if night else 1.25)); mx = n('MixShader', None, _0=n('LightPath').outputs['Is Camera Ray'], _1=amb_.outputs[0], _2=bg.outputs[0]); o = n('OutputWorld'); t.links.new(mx.outputs[0], o.inputs[0])
    l = bpy.data.lights.new('s', 'SUN'); l.energy = pw; l.color = rgb(sun)[:3]; l.angle = .03; o = bpy.data.objects.new('s', l); o.rotation_euler = Vector((1.5, 2.6, -2.7)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
    if night:   # зорі
        L = [];
        for i in range(330 if K[0] == 3 else 150): a = random.uniform(-.42, .42); h = random.uniform(.03, .36); L.append(Vector((a, 1, h)) * 240 + Vector((0, 0, 1.3)))
        L = [p for p in L if (p.normalized() - D).length > .045]; glowdots(L, '#FFF6DC', 5, .15)

def pines(hf, mats, places, seeds=4):
    P = [pine(i, mats) for i in range(seeds)]
    for i, (x, y, s) in enumerate(places): a, b = P[i % seeds]; z = hf(x, y); rz = random.uniform(0, 6.28); q = (s, s, s * random.uniform(.95, 1.15)); inst(a, (x, y, z), q, rz); inst(b, (x, y, z), q, rz)
def ring_places(n, y0, y1, gap, s0=.9, s1=1.35):   # дерева обабіч, прохід посередині
    L = []
    for i in range(n * 6):
        y = random.uniform(y0, y1); hw = (y + 5) * .42 + 1; x = random.uniform(-hw, hw)
        if abs(x - path_x(y)) < gap(y) or any((x - a) ** 2 + (y - b) ** 2 < .9 for a, b, _ in L): continue
        L.append((x, y, random.uniform(s0, s1)));
        if len(L) >= n: break
    return L
def ridge(y, h, w, seed, mat, base=-1., snow=None, sharp=1.):
    nx, ny = 200, 70; v = []
    for j in range(ny):
        for i in range(nx):
            x = (i / (nx - 1) - .5) * 2 * w; t = j / (ny - 1); q = Vector((x * .055 * sharp + seed * 9, y * .05 + t * 1.6, seed)); e = noise.ridged_multi_fractal(q, .95, 2.1, 6, 1., 2.) * .5 + .25 * noise.noise(q * .6); v.append((x, y + (t - .3) * h * 2.2, base + h * max(0, e) * math.sin(math.pi * min(1, t * 1.15)) ** .8))
    return obj('ridge', v, [(j * nx + i, j * nx + i + 1, (j + 1) * nx + i + 1, (j + 1) * nx + i) for j in range(ny - 1) for i in range(nx - 1)], mat)
def snowy(rockc, snowc, lvl, soft=3.):
    def f(n, pos):
        s = n('SeparateXYZ', None, Vector=pos).outputs[2]; nz = n('SeparateXYZ', None, Vector=n('NewGeometry').outputs['Normal']).outputs[2]; w = n('TexNoise', None, Vector=pos, Scale=.55, Detail=7.).outputs[0]; m = lambda op, a, b=0.: n('Math', {'operation': op}, _0=a, _1=b).outputs[0]
        k = n('MapRange', {'interpolation_type': 'SMOOTHSTEP'}, Value=m('ADD', m('ADD', s, m('MULTIPLY', m('SUBTRACT', w, .5), 7.)), m('MULTIPLY', nz, 3.)), From_Min=lvl, From_Max=lvl + soft).outputs[0]
        return n('MixRGB', None, Fac=k, Color1=ramp(n, w, rockc), Color2=rgb(snowc)).outputs[0]
    return f

PINE = [(0, '#1E5B3C'), (.35, '#2F7A4A'), (.7, '#3E8C52'), (1, '#5BA05A')]; BARK = noisy([(.3, '#4A2F1E'), (.7, '#7A5233')], 6., 5., (1, 1, .25)); GR = [(.3, '#3E7A36'), (.5, '#5E9A42'), (.72, '#86B552')]; DIRT = [(.3, '#8A6A45'), (.7, '#C9A877')]; STONE = noisy([(.3, '#6F7774'), (.55, '#979E98'), (.75, '#B9BDB2')], 2.6)
def flowers(hf, n, cols, skip=None):
    v0, f0 = ico(1)
    for c in cols:
        m = material('fl' + c, c, .6); J = Join()
        for k in range(5): a = k * 1.257; J.add([(p[0] * .017 + .021 * math.cos(a), p[1] * .017 + .021 * math.sin(a), p[2] * .007) for p in v0], f0)
        o = obj('fl', J.v, J.f, m); me = o.data; bpy.data.objects.remove(o)
        for i in range(n):
            y = -3 + 9 * random.random() ** 1.5; x = random.uniform(-1, 1) * ((y + 5) * .4 + .3)
            if abs(x - path_x(y)) < .62 or (skip and skip(x, y)) or (y < .8 and abs(x) < .9): continue
            inst(me, (x, y, hf(x, y) + random.uniform(.07, .13)), random.uniform(.7, 1.2), random.uniform(0, 6), (-.45, random.uniform(-.3, .3)))
def place0():
    hf = lambda x, y: .05 * noise.noise(Vector((x * .5, y * .5, 0))) * ss(.6, 2, abs(x) + max(y, 0)) + .05 * ss(2, 9, abs(x - path_x(y))) * abs(x) * .6 + .02 * max(0, y - 4)
    land(hf, material('g', ground_mat(GR, DIRT), .95, 1, .5, 18)); m = [material('pine', tinted(PINE), .85, 1, .35, 9), material('bark', BARK, .95, 1, .6)]
    pines(hf, m, [(-2.5, 1.9, 1.02), (3.3, 2.6, 1.1), (-3.5, 4.3, 1.25), (4.6, 5.4, 1.25), (-2.2, 6.2, .9), (2.5, 7.2, .95)] + ring_places(95, 8, 42, lambda y: .9 + .02 * y, 1.0, 1.6))
    grass(hf, [material('gr%d' % i, tinted([(0, '#4E8A3A'), (.5, '#6FA646'), (1, '#9AC25C')]), .8) for i in range(2)]); flowers(hf, 46, ['#FFF3D6', '#F4C24B', '#C9A2EA'])
    scatter_rocks(hf, material('r', STONE, .9, 1, .5, 7), [(-1.55, 1.3, .20), (-1.30, 1.55, .12), (1.9, 1.7, .22), (2.2, 1.35, .11), (-.95, -2.7, .06), (1.05, 4.2, .16)])
    if K[1] == 'n': glowdots([(random.uniform(-1, 1) * (y + 5) * .36, y, random.uniform(.2, 1.7)) for y in [random.uniform(.8, 9) for _ in range(60)]], '#FFE27A', 16, .013)
    else: clouds([(-6.5, 60, 15, 2.6), (3.2, 70, 21, 2.2)], ('#FFFFFF', '#D8E8F0'), 1.)
def water():
    def f(n, pos): return ramp(n, n('MapRange', None, Value=n('SeparateXYZ', None, Vector=pos).outputs[1], From_Min=2., From_Max=30.).outputs[0], [(0, '#2B8C93'), (1, '#2D6FA5')] if K[1] == 'd' else [(0, '#123F58'), (1, '#1B3E72')])
    m = material('water', f, .07, .55); t = m.node_tree; n = N(t); pos = n('NewGeometry').outputs['Position']; mp = n('Mapping', None, Vector=pos, Scale=(1., 2.6, 1.)).outputs[0]; h = n('TexNoise', None, Vector=mp, Scale=2.3, Detail=3.).outputs[0]; b = [x for x in t.nodes if x.type == 'BSDF_PRINCIPLED'][0]; t.links.new(n('Bump', None, Strength=.16, Distance=.05, Height=h).outputs[0], b.inputs['Normal'])
    obj('w', [(-80, 0, 0), (80, 0, 0), (80, 120, 0), (-80, 120, 0)], [(0, 1, 2, 3)], m, False, (0, 0, -.14))
def place1():
    sh = lambda x: 2.6 + .5 * math.sin(x * .8 + .6) + .16 * x
    hf = lambda x, y: (.04 * noise.noise(Vector((x * .6, y * .6, 2))) - .55 * ss(-.9, 1.6, y - sh(x)))
    land(hf, material('g', ground_mat(GR, [(.3, '#A98B5E'), (.7, '#E2CB98')]), .95, 1, .5, 18), y=(-6, 9)); water(); m = [material('pine', tinted(PINE), .85, 1, .35, 9), material('bark', BARK, .95, 1, .6)]
    pines(hf, m, [(-2.45, 1.6, 1.05), (-3.6, 3.0, 1.25)]); fh = lambda x, y: -.2 + 1.1 * ss(27, 40, y + 1.5 * math.sin(x * .3)) + .10 * max(0, y - 30)
    land(fh, material('g2', '#5E8F4E', .95), y=(26, 60), ny=60); pines(fh, m, [(random.uniform(-19, 19), random.uniform(30, 46), random.uniform(.9, 1.5)) for _ in range(120)])
    ridge(85, 17, 70, 3, material('mt', noisy([(.3, '#5F7F92'), (.7, '#8FAAB4')], .3), .95, .85), 0); ridge(120, 30, 95, 5, material('mt2', snowy([(.3, '#7088A8'), (.7, '#93A9C2')], '#F4F8FC', 15), .95, .95), 0)
    sk = lambda x, y: y > sh(x) - .25; grass(hf, [material('gr%d' % i, tinted([(0, '#4E8A3A'), (.5, '#6FA646'), (1, '#9AC25C')]), .8) for i in range(2)], 4200, sk, 5); flowers(hf, 36, ['#FFF3D6', '#8FB8F0'], sk)
    rm = material('r', STONE, .85, 1, .5, 7); scatter_rocks(hf, rm, [(-1.35, 2.2, .24), (-1.0, 2.55, .13), (.35, 3.1, .14), (.62, 2.95, .09), (2.5, 2.6, .24)])
    reed = tuft(3, material('reed', tinted([(0, '#5B8A3C'), (1, '#8FA84A')]), .8), 1.0, 9, .013); ct = material('cat', '#6B4423', .9)
    for i in range(26):
        x = random.uniform(1.5, 2.9); y = sh(x) + random.uniform(-.25, .5); inst(reed, (x, y, -.2), random.uniform(.7, 1.1), random.uniform(0, 6))
        if i % 3 == 0: h = random.uniform(.75, 1.05); o = obj('c', *tubez([(x, y, -.2), (x + .02, y, h - .12), (x + .02, y, h - .11), (x + .025, y, h), (x + .025, y, h + .02), (x + .03, y, h + .1)], [.006, .006, .022, .022, .005, .003]), ct)
    wd = material('plank', noisy([(.3, '#6E4C30'), (.7, '#A67C50')], 5., 5., (.3, 3, 1)), .85, 1, .5)   # місток
    def bx(x, y, z, a, b, c): return obj('b', [(x + i * a, y + j * b, z + k * c) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], wd, False)
    for i in range(17): o = bx(-.62 + random.uniform(-.02, .02) - i * .045, 2.7 + i * .235, .045, .36, .102, .022); o.modifiers.new('b', 'BEVEL').width = .012
    for i in range(0, 17, 5):
        for s in (-1, 1): obj('p', *tubez([(-.62 - i * .045 + s * .36, 2.7 + i * .235, -.6), (-.62 - i * .045 + s * .36, 2.7 + i * .235, .30)], [.040, .036]), wd)
    if K[1] == 'n': glowdots([(random.uniform(-1, 1) * (y + 5) * .36, y, random.uniform(.1, 1.2)) for y in [random.uniform(1, 9) for _ in range(34)]], '#FFE27A', 16, .013)
    else: clouds([(-7.5, 70, 21, 2.6), (1., 80, 27, 2.)], ('#FFFFFF', '#DCE6F0'), 1.)
def place2():
    hf = lambda x, y: .06 * noise.noise(Vector((x * .5, y * .5, 4))) * ss(.6, 2, abs(x) + max(y, 0)) + .03 * max(0, y - 2) + .09 * ss(1.6, 7, abs(x - path_x(y))) * abs(x)
    G2 = [(.3, '#5F7F4A'), (.52, '#86985A'), (.72, '#A9A878')]; land(hf, material('g', ground_mat(G2, [(.3, '#8C8478'), (.7, '#C2B9A6')]), .95, 1, .7, 14)); rm = material('r', snowy([(.3, '#6B7076'), (.7, '#9A9FA2')], '#F3F7FB', 3.2, 1.), .9, 1, .6, 6)
    m = [material('pine', tinted([(0, '#24574A'), (.5, '#356E58'), (1, '#4C8166')]), .85, 1, .35, 9), material('bark', BARK, .95, 1, .6)]; pines(hf, m, [(-2.7, 2.6, .95), (3.6, 4.4, 1.15), (-3.6, 5.4, 1.2), (4.7, 7.5, 1.2), (-2.4, 9, .9), (2.6, 11, .9)] + ring_places(26, 13, 30, lambda y: 1.4, .8, 1.3))
    ridge(48, 8, 46, 11, material('m1', snowy([(.3, '#4A5B78'), (.7, '#77879F')], '#F2F7FC', 3.6, 1.5), .95, .75, .5, 1.2), -1, sharp=1.35); ridge(90, 27, 85, 4, material('m2', snowy([(.3, '#566C94'), (.7, '#8296B8')], '#F8FBFF', 9.5, 3.), .95, .85, .5, .7), 0, sharp=.95)
    grass(hf, [material('gr%d' % i, tinted([(0, '#6C8A48'), (.5, '#8FA055'), (1, '#B9B26C')]), .8) for i in range(2)], 3600); flowers(hf, 40, ['#FFFFFF', '#7FA4F0']); scatter_rocks(hf, rm, [(-1.55, 1.6, .36), (-1.15, 1.95, .18), (-2.0, 1.1, .16), (2.0, 2.0, .42), (2.55, 1.5, .2), (.95, 5, .28), (-1.5, 7, .5), (2.6, 8, .7), (1.0, -2.5, .06)], 21)
    for i, (h, r) in enumerate([(0, .13), (.15, .105), (.27, .085), (.37, .065), (.45, .045)]): v, f = rock(50 + i, 3, .2); o = obj('cairn', v, f, rm); o.location = (1.42, 1.9, hf(1.42, 1.9) + .07 + h); o.scale = (r * 1.35, r * 1.15, r * .72); o.rotation_euler[2] = i * 1.1
def place3():
    edge = lambda x: 8.5 + 1.2 * math.sin(x * .7) + .8 * noise.noise(Vector((x, 0, 0)))
    hf = lambda x, y: .05 * noise.noise(Vector((x * .7, y * .7, 8))) * ss(.6, 2, abs(x) + max(y, 0)) - 14 * ss(0, 2.4, y - edge(x)); C = [(.3, '#6A6590'), (.55, '#8C86AE'), (.75, '#B4ACC8')]
    land(hf, material('g', ground_mat(C, [(.3, '#A79CB4'), (.7, '#D9CDD6')], .5), .9, 1, .7, 9), y=(-6, 13)); rm = material('r', noisy([(.3, '#5D5884'), (.7, '#9089B2')], 2.5), .85, 1, .6, 6); gl = '#8FE8FF'
    for i, (x, y, h) in enumerate([(-1.75, 2.5, 1.55), (-2.6, 4.6, 2.2), (-1.35, 6.2, 1.9), (1.55, 6.3, 2.0), (2.75, 4.4, 2.3), (2.05, 2.6, 1.3)]):   # камені з рунами
        J = Join(); v, f = rock(70 + i, 4, .10); J.add([(p[0] * .30, p[1] * .19, max(-.2, p[2] * h * .55 + h * .45)) for p in [np.sign(q) * np.abs(q) ** .62 for q in v]], f); o = obj('menhir', J.v, J.f, rm); o.location = (x, y, hf(x, y) - .05); o.rotation_euler = (0, (-1) ** i * .05, -.12 * x)
        for k in range(3): z = h * (.42 + .20 * k); w = .07; L = [[(-w, z - .06), (0, z + .06), (w, z - .06)], [(0, z - .07), (0, z + .07)], [(-w, z), (0, z - .06), (w, z), (0, z + .06), (-w, z)]][(i + k) % 3]; q = emitter(*tubez([(a, -.232, b) for a, b in L], [.010] * len(L), 6), gl, 9 if K[1] == 'n' else 4); q.location = o.location; q.rotation_euler = o.rotation_euler
        lamp((x * .93, y - .7, .8), gl, 9 if K[1] == 'n' else 3)
    ridge(70, 9, 60, 8, material('m1', noisy([(.3, '#6B629C'), (.7, '#8E84B8')], .3), .95, 1), -6, sharp=1.2); r = random.Random(3); clouds([(r.uniform(-22, 22), r.uniform(26, 62), r.uniform(-5.5, -2.5), r.uniform(2.4, 4.2)) for _ in range(26)], ('#FFF1E4', '#E3A9B4') if K[1] == 'd' else ('#9C93E0', '#4B3F92'), 1. if K[1] == 'd' else .55)
    J = [tuft(i, material('cr%d' % i, tinted([(0, '#7C74B0'), (1, '#B49AD0')]), .8), .13) for i in range(2)]
    for i in range(1000):
        y = -3.6 + 11 * random.random() ** 1.7; x = random.uniform(-1, 1) * ((y + 5) * .4 + .4)
        if abs(x - path_x(y)) > .75 and not (y < .8 and abs(x) < .9) and y < edge(x) - .6: inst(random.choice(J), (x, y, hf(x, y)), random.uniform(.6, 1.1), random.uniform(0, 6))
    cm = material('cryst', '#9FE6FF', .12, 1, 0, 1, ('#5CC8FF', 1.6 if K[1] == 'n' else .5))
    for bx_, by_ in ((-1.35, 1.75), (1.75, 1.6), (-1.0, -2.6)):
        for k in range(5): a = k * 1.3; h = random.uniform(.12, .34) * (.4 if by_ < 0 else 1); rr = h * .17; tx, ty = math.cos(a) * .35, math.sin(a) * .35; c = (bx_ + math.cos(a) * h * .3, by_ + math.sin(a) * h * .3, -.03); obj('k', *tubez([c, (c[0] + tx * h * .7, c[1] + ty * h * .7, h * .75), (c[0] + tx * h, c[1] + ty * h, h)], [rr, rr, .002], 6), cm, False)
    glowdots([(random.uniform(-1, 1) * (y + 5) * .36, y, random.uniform(.2, 2.6)) for y in [random.uniform(1, 9) for _ in range(46)]], '#BFF0FF', 12 if K[1] == 'n' else 6, .011)
def place4():
    hf = lambda x, y: .04 * noise.noise(Vector((x * .6, y * .6, 5))) * ss(.9, 2, abs(x) + max(y, 0)) + .04 * ss(2.6, 8, abs(x)) * abs(x)
    marble = noisy([(.3, '#CFC6B4'), (.55, '#EFE7D6'), (.75, '#FBF6EA')], 1.8, 8.); mm = material('mar', marble, .5, 1, .25, 5); gd = material('gold', '#E8B54A', .3, .6, 0, 1, None, 1.)
    land(hf, material('g', ground_mat([(.3, '#5C8A3E'), (.5, '#7FA548'), (.72, '#A9BE5C')], [(.3, '#C9BDA4'), (.7, '#EFE6D2')], .62), .9, 1, .5, 14)); C = path_x(9) * .0 + .28; Y = 9.5
    def bx(x, y, z, a, b, c, mat=mm, bv=.03): o = obj('b', [(x + i * a, y + j * b, z + k * c) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], mat, False); o.modifiers.new('b', 'BEVEL').width = bv; return o
    for i in range(6): bx(C, Y + 2.0, .08 + i * .16, 3.7 - i * .26, 3.1 - i * .30, .08)
    zb = .96
    def column(x, y, h, r=.20):
        n = 40; v, f = [], []; Z = [0, .06, .07, .13, .16] + list(np.linspace(.2, h - .22, 9)) + [h - .18, h - .10, h]; Rr = [1.45, 1.45, 1.2, 1.25, 1.0] + [1 - .14 * t for t in np.linspace(0, 1, 9)] + [1.05, 1.35, 1.4]
        for i, (z, q) in enumerate(zip(Z, Rr)):
            for k in range(n): a = 2 * math.pi * k / n; fl = 1 - (.055 * abs(math.sin(a * 10)) if 4 <= i <= 13 else 0); v.append((x + r * q * fl * math.cos(a), y + r * q * fl * math.sin(a), zb + z))
        for i in range(len(Z) - 1):
            for k in range(n): q = (k + 1) % n; f.append((i * n + k, i * n + q, (i + 1) * n + q, (i + 1) * n + k))
        obj('col', v, f, mm); bx(x, y, zb + h - .02, r * 1.5, r * 1.5, .035, gd, .01)
    for i in range(6): column(C - 2.05 + i * .82, Y + .55, 2.35)
    for s in (-1, 1):
        for j in range(1, 4): column(C + s * 2.05, Y + .55 + j * .95, 2.35)
    bx(C, Y + 2.0, zb + 2.50, 2.42, 1.85, .16); bx(C, Y + .14, zb + 2.50, 2.44, .012, .05, gd, .005); bx(C, Y + 3.6, zb + 1.1, 2.0, .06, 1.2)
    a, b, c = 2.55, 1.95, .95; z = zb + 2.66; obj('ped', [(C - a, Y + 2 - b, z), (C + a, Y + 2 - b, z), (C, Y + 2 - b, z + c), (C - a, Y + 2 + b, z), (C + a, Y + 2 + b, z), (C, Y + 2 + b, z + c)], [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], mm, False)
    v0, f0 = ico(3); e = emitter([(p[0] * .20, p[1] * .05, p[2] * .20) for p in v0], f0, '#FFD779', 7); e.location = (C, Y + 2 - b - .02, z + .36); o = emitter([(p[0] * .62, p[1] * .3, p[2] * 1.0) for p in v0], f0, '#FFE6A0', 9 if K[1] == 'n' else 6); o.location = (C, Y + 3.0, zb + 1.02); lamp((C, Y + 1.4, zb + 1.2), '#FFCF70', 420 if K[1] == 'n' else 260, .5); lamp((C, Y - 1.2, 1.4), '#FFCF70', 90 if K[1] == 'n' else 30, .5)
    for s in (-1, 1):   # чаші з вогнем уздовж стежки
        for y in (2.6, 5.6): x = path_x(y) + s * (1.35 + .1 * y); bx(x, y, .28, .11, .11, .30); obj('bowl', *tubez([(x, y, .58), (x, y, .64), (x, y, .74)], [.09, .19, .22], 20), gd); fl = emitter([(p[0] * .085 * (1 - .55 * max(0, p[2])), p[1] * .085 * (1 - .55 * max(0, p[2])), p[2] * .16) for p in v0], f0, '#FFB648', 16); fl.location = (x, y, .86); lamp((x, y - .1, 1.0), '#FFAE4A', 16 if K[1] == 'n' else 7, .1)
    lm = [material('leaf', tinted([(0, '#E09A2E'), (.5, '#F0B840'), (1, '#F6D06A')]), .8, 1, .3, 8), material('bark', BARK, .95, 1, .6)]; T = [bushtree(i, lm) for i in range(3)]
    for i, (x, y, s) in enumerate([(-3.3, 4.0, 1.05), (4.1, 4.6, 1.1), (-4.9, 7.5, 1.35), (5.7, 8.5, 1.35), (-6.2, 13, 1.7), (7.4, 14, 1.7), (-8.5, 19, 2), (9.6, 20, 2), (-4.6, 19, 1.8), (5.6, 21, 1.8)]): a, b = T[i % 3]; q = random.uniform(0, 6); inst(a, (x, y, hf(x, y)), s, q); inst(b, (x, y, hf(x, y)), s, q)
    ridge(75, 24, 80, 6, material('m1', snowy([(.3, '#8C93A8'), (.7, '#B0B4C0')], '#FFFaf0', 12), .95, 1.), 0)
    grass(hf, [material('gr%d' % i, tinted([(0, '#5F9440'), (.5, '#86AE4C'), (1, '#BCC964')]), .8) for i in range(2)], 4600, None, 9, .68); flowers(hf, 60, ['#FFFFFF', '#F7C84E', '#F3A0B0'])
    glowdots([(random.uniform(-1, 1) * (y + 5) * .36, y, random.uniform(.3, 2.8)) for y in [random.uniform(1, 9) for _ in range(44)]], '#FFE6A0', 12 if K[1] == 'n' else 6, .011)
    clouds([(-9, 80, 24, 3), (12, 90, 22, 3)], ('#FFF6E4', '#EBCFAE') if K[1] == 'd' else ('#9A8FC0', '#4E4674'), 1. if K[1] == 'd' else .5)

def run(i, t, w, smp):
    global K; K = (i, t); reset(); s = bpy.context.scene; sky(); [place0, place1, place2, place3, place4][i]()
    c = bpy.data.cameras.new('c'); c.sensor_fit = 'VERTICAL'; c.angle_y = math.radians(30); c.clip_end = 600; o = bpy.data.objects.new('c', c); p = Vector((0, -5, 1.3)); o.location = p; o.rotation_euler = (Vector((0, 0, 1.04)) - p).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o); s.camera = o
    c.dof.use_dof = True; c.dof.focus_distance = 5.; c.dof.aperture_fstop = (1.2 if i == 2 else .6) if t == 'd' else (2.4 if i == 3 else 1.3)
    s.render.engine = 'CYCLES'; y = s.cycles; y.samples = smp; y.use_denoising = True; y.max_bounces = 5; y.transparent_max_bounces = 24; y.use_adaptive_sampling = True; y.adaptive_threshold = .03; y.sample_clamp_indirect = 4
    s.render.resolution_x = w; s.render.resolution_y = w * 3 // 4; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = EXP[t][i]
    os.makedirs(OUT, exist_ok=True); f = os.path.join(OUT, '%d%s' % (i, t)); s.render.image_settings.file_format = 'PNG'; s.render.filepath = f + '.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image; Image.open(f + '.png').convert('RGB').save(f + '.webp', quality=84, method=6); os.remove(f + '.png'); print('готово', i, t, os.path.getsize(f + '.webp') // 1024, 'КБ', flush=True)
if __name__ == '__main__':
    a = sys.argv[1:] + ['all', 'both', '1080', '96'][len(sys.argv) - 1:]
    for i in (range(5) if a[0] == 'all' else [int(a[0])]):
        for t in ({'day': 'd', 'night': 'n', 'both': 'dn'}[a[1]]): run(i, t, int(a[2]), int(a[3]))
