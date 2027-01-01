"""Amy in 3D: ein apricotfarbenes Toypudel-Mädchen mit echten Löckchen. Vorn = -Y, oben = +Z.
blender -b --factory-startup -P amy.py -- <pose> <ziel.png> [breite] [proben] [dichte 0..1]
Posen: guckt satt wartet freut schnueffelt schlaeft"""
import bpy, bmesh, math, sys, time
import numpy as np
from mathutils import Matrix as Mx, Vector, kdtree

arg = sys.argv[sys.argv.index('--') + 1:]; pose, ziel = arg[0], arg[1]
breite = int(arg[2]) if len(arg) > 2 else 480; proben = int(arg[3]) if len(arg) > 3 else 64; DICHTE = float(arg[4]) if len(arg) > 4 else .5
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
rng = np.random.default_rng(11); T, R = Mx.Translation, Mx.Rotation; K = 18
def S(*a): return Mx.Diagonal((*(a if len(a) == 3 else a * 3), 1))
def eins(v): return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)
def lin(h): return np.array([(c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (int(h[i:i+2], 16) / 255 for i in (1, 3, 5))])

# ---------------------------------------------------------------- Bauhelfer
def mat(name, farbe, rauh=.5, sss=0, coat=0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; i = m.node_tree.nodes['Principled BSDF'].inputs
    f = lin(farbe) if isinstance(farbe, str) else farbe
    i['Base Color'].default_value = (*f, 1); i['Roughness'].default_value = rauh; i['Subsurface Weight'].default_value = sss
    i['Subsurface Radius'].default_value = (.3, .12, .08); i['Subsurface Scale'].default_value = .15
    i['Coat Weight'].default_value = coat; i['Coat Roughness'].default_value = .05; i['Sheen Weight'].default_value = sheen; return m
def objekt(name, bm, m=None):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if m: me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o
def kugel(mx, m, u=48, v=32, name='Kugel'):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1); o = objekt(name, bm, m); o.matrix_world = mx; return o
def rohr(pkt, r, m, mx=Mx()):
    cu = bpy.data.curves.new('Rohr', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 1; cu.bevel_resolution = 6; cu.use_fill_caps = True
    s = cu.splines.new('NURBS'); s.points.add(len(pkt) - 1); s.use_endpoint_u = True; s.order_u = 4; n = len(pkt)
    for i, (q, p) in enumerate(zip(s.points, pkt)): q.co = (*p, 1); q.radius = r * (.35 + .65 * math.sin(math.pi * min(1, max(0, (i + .4) / (n - .2)))) ** .5)
    cu.materials.append(m); o = bpy.data.objects.new('Rohr', cu); sc.collection.objects.link(o); o.matrix_world = mx; return o
def gitter(f, nu, nv, m, dicke=0, mx=Mx(), zu=False):
    bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap'); Ve = [[bm.verts.new(f(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + (0 if zu else 1))]
    for i in range(nu):
        for j in range(nv):
            q = [(i, j), (i + 1, j), (i + 1, j + 1), (i, j + 1)]; fa = bm.faces.new([Ve[a % len(Ve)][b] for a, b in q])
            for l, (a, b) in zip(fa.loops, q): l[uvl].uv = (a / nu, b / nv)
    o = objekt('Gitter', bm, m); o.matrix_world = mx
    if dicke: d = o.modifiers.new('d', 'SOLIDIFY'); d.thickness = dicke; d.offset = 0
    u = o.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 2; return o

# ---------------------------------------------------------------- Farben (nach dem Foto)
APRI, HELL, OHR, TIEF = lin('#D5804C'), lin('#EFB083'), lin('#DC8A55'), lin('#A0521F')
haut = mat('Haut', '#B06A3C', .95)

# ---------------------------------------------------------------- Körperteile: (Name, Stil, Matrix, Ellipsoide)
teile = []
def teil(stil, mx, ell): teile.append((stil, mx, [(np.array(c, float), np.array(r if hasattr(r, '__len__') else (r,) * 3, float)) for c, r in ell]))
def kette(a, b, ra, rb, n=5): a, b = np.array(a, float), np.array(b, float); return [(a + (b - a) * t, ra + (rb - ra) * t) for t in np.linspace(0, 1, n)]

AUGE = np.array([[-.283, -.545, .030], [.283, -.545, .030]]); AR = .162
NASE = np.array([0, -1.075, -.135]); MUND = np.array([0, -1.03, -.30])

def kopf(mx, augen='auf', zunge=False, blick=(0, 0), ohr=(0, 0), schleife=True):
    teil('kopf', mx, [((0, .02, 0), (.70, .68, .64)), ((0, .04, .32), (.67, .63, .58)), ((-.30, -.26, -.22), (.32, .36, .33)), ((.30, -.26, -.22), (.32, .36, .33)),
                      ((0, -.72, -.22), (.275, .33, .205)), ((0, -.60, -.37), (.23, .26, .16))])
    for s, o in ((-1, ohr[0]), (1, ohr[1])):
        teil('ohr', mx @ T((s * .66, .00, .34)) @ R(-s * (.17 + o), 4, 'Y'), [((0, 0, -.10), (.17, .17, .22)), ((s * .05, 0, -.44), (.25, .17, .38)), ((s * .06, 0, -.68), (.27, .18, .28))])
    # Augen: dunkle Iris mit Pupille, feuchter Glanz, schmaler Lidrand
    a = bpy.data.materials.new('Auge'); a.use_nodes = True; nt = a.node_tree; b = nt.nodes['Principled BSDF']
    tc = nt.nodes.new('ShaderNodeTexCoord'); ma = nt.nodes.new('ShaderNodeMapping'); ma.inputs['Scale'].default_value = (1, 0, 1); ma.inputs['Location'].default_value = (-blick[0], 0, -blick[1])
    le = nt.nodes.new('ShaderNodeVectorMath'); le.operation = 'LENGTH'; ra = nt.nodes.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements
    e[0].position, e[0].color = .58, (.0015, .001, .001, 1); e[1].position, e[1].color = .68, (.022, .008, .003, 1)
    for p_, f_ in ((.78, (.070, .026, .009, 1)), (.87, (.020, .008, .003, 1)), (.94, (.004, .002, .002, 1))): x = e.new(p_); x.color = f_
    nt.links.new(tc.outputs['Object'], ma.inputs[0]); nt.links.new(ma.outputs[0], le.inputs[0]); nt.links.new(le.outputs['Value'], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .25; b.inputs['Specular IOR Level'].default_value = .08; b.inputs['Coat Weight'].default_value = .30; b.inputs['Coat Roughness'].default_value = .0; b.inputs['Coat IOR'].default_value = 1.6
    lid = mat('Lid', '#2A1510', .35, coat=.3)
    glanz = bpy.data.materials.new('Glanz'); glanz.use_nodes = True; gi = glanz.node_tree.nodes['Principled BSDF'].inputs; gi['Emission Color'].default_value = (1, .98, .95, 1); gi['Emission Strength'].default_value = 2.2
    for s, p in zip((-1, 1), AUGE):
        o = mx @ T(p) @ R(s * .20, 4, 'Z')
        if augen == 'auf':
            kugel(o @ S(AR, AR, AR * 1.06), a, 64, 48, 'Auge')
            rohr([(AR * .96 * math.cos(w), -AR * .34 - .02 * math.sin(w), AR * 1.00 * math.sin(w)) for w in np.linspace(-.25, math.pi + .25, 14)], (.012), lid, o)
            kugel(o @ T((-.046, -AR * .93, .062)) @ S(.038, .010, .043), glanz); kugel(o @ T((.050, -AR * .94, -.050)) @ S(.015, .006, .015), glanz)
        else:
            auf = 1 if augen == 'froh' else -1
            rohr([(.125 * math.cos(w), -AR - .035 * math.sin(w), auf * (.085 * math.sin(w) - .035)) for w in np.linspace(.05, math.pi - .05, 12)], .021, lid, o)
    nase = mat('Nase', '#1B1110', .32, coat=.55); n = mx @ T(NASE)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1)
    for v in bm.verts:                                   # oben breit, unten schmal, Nasenlöcher eingedrückt
        v.co.x *= 1 + .28 * v.co.z; q = (abs(v.co.x) - .52) ** 2 / .05 + (v.co.z + .12) ** 2 / .035
        if v.co.y < 0: v.co.y += .55 * math.exp(-q)
    kn = objekt('Nase', bm, nase); kn.matrix_world = n @ S(.125, .095, .095)
    linie = mat('Linie', '#3A1C14', .5)
    mu = mx @ T(MUND)
    for s in (-1, 1): rohr([(0, -.015, .055), (s * .005, -.02, .0), (s * .05, -.015, -.045), (s * .12, .02, -.035), (s * .175, .075, .015)], .0145, linie, mu)
    rohr([(0, -.03, .12), (0, -.03, .07), (0, -.015, .03)], .013, linie, mu)
    if zunge:
        zu = mat('Zunge', '#F07F8C', .30, sss=.35, coat=.3)
        gitter(lambda u, v: ((u - .5) * .155 * (1 - .25 * v ** 3) * (1 if v < .8 else math.sqrt(max(.05, 1 - ((v - .8) / .2) ** 2))), .012 - .055 * math.sin(v * 1.9) + .05 * abs(u - .5) ** 1.5, -.03 - .165 * v), 10, 14, zu, .035, mu)
    if schleife: schleifchen(mx @ T((.53, -.36, .86)) @ R(.50, 4, 'Y') @ R(-.30, 4, 'X'), .92)

def schleifchen(mx, g=1.0):
    m = mat('Satin', '#F0A3B6', .55, sheen=1)
    for s in (-1, 1):
        def f(u, v, s=s):
            w = u * 2 * math.pi; weit = .5 - .5 * math.cos(math.pi * min(1, v * 1.25)) ; h = .035 + .155 * math.sin(math.pi * min(1, .12 + v * .72)) ** 1.2
            x = .03 + .30 * v; falte = 1 + .20 * math.cos(7 * w) * (1 - v) ** 1.5 * min(1, v * 6)
            return (s * g * (x - .05 * v * v * abs(math.cos(w))), g * (.095 * weit * math.sin(w) + .020 * math.cos(11 * math.cos(w) + s) * (1 - v) ** .7 * min(1, v * 5)) - .02, g * h * math.cos(w) * falte + g * .03 * v)
        gitter(f, 40, 14, m, .012, mx, True)
        gitter(lambda u, v, s=s: (s * (.02 + .17 * v + (u - .5) * (.05 + .10 * v)), -.03 - .03 * math.sin(v * 3), -.03 - .27 * v + .04 * abs(u - .5) * v * 2), 6, 8, m, .012, mx)
    kugel(mx @ T((0, -.045, 0)) @ S(.050, .050, .066), mat('Knoten', '#E98FA7', .5, sheen=1))

TUCH = []
def halstuch(mx):
    TUCH.append(np.array(mx.inverted()))
    m = bpy.data.materials.new('Tuch'); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = .8; b.inputs['Sheen Weight'].default_value = .5
    uv = nt.nodes.new('ShaderNodeUVMap'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (34, 7, 1); mp.inputs['Rotation'].default_value = (0, 0, 0); vo = nt.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 1; vo.inputs['Randomness'].default_value = 0; vo.voronoi_dimensions = '2D'
    ra = nt.nodes.new('ShaderNodeValToRGB'); e = ra.color_ramp.elements; e[0].position, e[1].position = .20, .24; e[0].color = (*lin('#FFFDF7'), 1); e[1].color = (*lin('#7FBBA4'), 1)
    nt.links.new(uv.outputs[0], mp.inputs[0]); nt.links.new(mp.outputs[0], vo.inputs['Vector']); nt.links.new(vo.outputs['Distance'], ra.inputs[0]); nt.links.new(ra.outputs[0], b.inputs['Base Color'])
    no = nt.nodes.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 90; bu = nt.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .35; bu.inputs['Distance'].default_value = .01
    nt.links.new(no.outputs[0], bu.inputs['Height']); nt.links.new(bu.outputs[0], b.inputs['Normal'])
    def f(u, v):
        a = (u - .5) * 2 * math.pi; vorn = max(0, math.cos(a)) ** 5; falte = .022 * math.sin(a * 9) * (.3 + v) + .02 * math.sin(v * 9 + a * 3)
        r = .60 + .09 * math.sin(math.pi * min(1, v * 1.1)) + falte + .13 * vorn * v
        return (r * math.sin(a), -r * math.cos(a) * .95, .16 - .10 * math.cos(a) - v * (.20 + .48 * vorn))
    gitter(f, 96, 16, m, .022, mx, True)

def napf(mx, voll):
    prof = [(.0, .03), (.60, .03), (.70, .05), (.72, .10), (.60, .40), (.585, .46), (.555, .475), (.53, .45), (.50, .30), (.40, .20), (.0, .18)]
    gitter(lambda u, v: (lambda q: (q[0] * math.cos(u * 6.28319), q[0] * math.sin(u * 6.28319), q[1]))([np.interp(v * (len(prof) - 1), range(len(prof)), [p[k] for p in prof]) for k in (0, 1)]), 64, 30, mat('Napf', '#F4A9B9', .22, coat=.6), 0, mx, True)
    kn = mat('Knochen', '#FFF8F0', .35, coat=.3); k = mx @ R(0, 4, 'Z') @ T((0, -.685, .235)) @ R(-.30, 4, 'X')
    kugel(k @ S(.15, .03, .042), kn)
    for s in (-1, 1):
        for h in (-1, 1): kugel(k @ T((s * .135, 0, h * .038)) @ S(.052, .032, .050), kn)
    if voll:
        f = [mat(f'Futter{i}', c, .65) for i, c in enumerate(('#8A4B22', '#A8602C', '#C07A3C'))]
        for i in range(210):
            w, r = rng.uniform(0, 6.283), .47 * math.sqrt(rng.uniform()); h = .36 + .20 * (1 - (r / .47) ** 2) + rng.uniform(-.05, .03)
            kugel(mx @ T((r * math.cos(w), r * math.sin(w), h)) @ R(rng.uniform(0, 3), 4, 'X') @ R(rng.uniform(0, 3), 4, 'Y') @ S(.062, .062, .040), f[i % 3], 16, 10)

def pfote(mx, g=1.0): teil('pfote', mx, [((0, 0, 0), (.20 * g, .24 * g, .15 * g)), ((-.10 * g, -.17 * g, -.02), (.085 * g, .11 * g, .105 * g)), ((0, -.20 * g, -.015), (.085 * g, .11 * g, .11 * g)), ((.10 * g, -.17 * g, -.02), (.085 * g, .11 * g, .105 * g))])

# ---------------------------------------------------------------- Posen
boden = True
if pose in ('guckt', 'satt'):
    boden = False; kopf(T((0, 0, .96)) @ R(.10 if pose == 'guckt' else -.08, 4, 'Y') @ R(-.05, 4, 'X'), 'auf' if pose == 'guckt' else 'froh', pose == 'satt', (-.10, .10))
    for s in (-1, 1): pfote(T((s * .47, -.80, .28)) @ R(-s * .10, 4, 'Z'), 1.15); teil('bein', Mx(), kette((s * .47, -.62, .20), (s * .46, -.10, -.22), .165, .18, 4))
    kam, blickp = (0, -12, 1.45), (0, 0, 1.075)
elif pose in ('wartet', 'freut'):
    B = R(.24, 4, 'Z')
    teil('koerper', B, [((0, .04, 1.10), (.43, .38, .54)), ((0, .30, .62), (.54, .54, .54)), ((-.50, .10, .40), (.25, .44, .38)), ((.50, .10, .40), (.25, .44, .38)), ((0, .0, 1.45), (.36, .36, .30))])
    for s in (-1, 1):
        teil('bein', B, kette((s * .24, -.30, 1.04), (s * .235, -.56, .24), .185, .150, 7)); pfote(B @ T((s * .235, -.68, .15)), .92)
        pfote(B @ T((s * .64, -.36, .14)) @ R(s * .40, 4, 'Z'), .90)
    teil('rute', B @ T((.50, .78, .42)) @ R(.75, 4, 'Y'), [((0, 0, .05), (.09, .09, .20)), ((0, 0, .34), (.20, .20, .21))])
    if pose == 'wartet': kopf(T((0, -.14, 2.12)) @ R(.16, 4, 'Y') @ R(.05, 4, 'X') @ R(-.06, 4, 'Z'), 'auf', False, (0, .12))
    else: kopf(T((0, -.14, 2.10)) @ R(-.12, 4, 'Y') @ R(-.03, 4, 'X'), 'auf', True, (0, 0), (.10, .10))
    halstuch(B @ T((0, -.06, 1.50)) @ R(.14, 4, 'X') @ S(.98)); napf(T((-.62, -1.25, 0)) @ S(.60), pose == 'freut')
    kam, blickp = (0, -14, 3.0), (.05 if pose == 'freut' else 0, -.3, 1.48)
elif pose == 'schnueffelt':
    B = R(1.15, 4, 'Z')                                    # Dreiviertelansicht, Nase am Boden
    teil('koerper', B, [((0, .55, 1.02), (.46, .56, .46)), ((0, -.02, 1.02), (.45, .55, .47)), ((0, -.45, 1.05), (.38, .36, .38))])
    for s in (-1, 1):
        teil('bein', B, kette((s * .24, -.24, .86), (s * .25, -.28, .22), .20, .165, 6)); pfote(B @ T((s * .25, -.36, .15)), .92)
        teil('bein', B, kette((s * .27, .72, .88), (s * .27, .86, .22), .25, .165, 6)); pfote(B @ T((s * .27, .78, .15)), .92)
    teil('rute', B @ T((0, 1.02, 1.32)) @ R(-.35, 4, 'X'), [((0, 0, .08), (.08, .08, .24)), ((0, 0, .44), (.22, .22, .23))])
    kopf(B @ T((0, -1.16, 1.06)) @ R(-.80, 4, 'Z') @ R(.22, 4, 'X') @ R(.08, 4, 'Y') @ S(.90), 'auf', False, (0, -.05), (.0, .0)); halstuch(B @ T((0, -.58, 1.02)) @ R(-.95, 4, 'X') @ S(.84))
    kam, blickp = (.28, -14, 2.4), (.28, 0, 1.10)
else:  # schlaeft
    B = R(1.02, 4, 'Z')
    teil('koerper', B, [((0, .40, .50), (.62, .78, .50)), ((0, .95, .48), (.60, .58, .48)), ((0, -.20, .46), (.48, .50, .42)), ((-.46, .95, .34), (.26, .46, .33)), ((.46, .95, .34), (.26, .46, .33))])
    for s in (-1, 1): teil('bein', B, kette((s * .34, -.25, .24), (s * .40, -1.05, .17), .20, .155, 5)); pfote(B @ T((s * .40, -1.18, .14)), .95); pfote(B @ T((s * .66, .42, .13)) @ R(-s * .25, 4, 'Z'), .95)
    teil('rute', B @ T((.28, 1.48, .34)) @ R(-1.25, 4, 'X') @ R(.5, 4, 'Y'), [((0, 0, .05), (.09, .09, .2)), ((0, 0, .32), (.20, .20, .21))])
    kopf(B @ T((0, -.90, .74)) @ R(-.72, 4, 'Z') @ R(.06, 4, 'X') @ R(-.12, 4, 'Y') @ S(.92), 'zu', False, (0, 0), (.62, .50)); halstuch(B @ T((0, -.34, .62)) @ R(-1.1, 4, 'X') @ S(.84))
    kam, blickp = (.24, -14, 3.2), (.24, 0, .74)

# ---------------------------------------------------------------- Fell
STIL = {  # Dichte, Länge, Löckchen-Radius, Windungen, Büschelabstand, Büschelzug, Aufstellen, Schwere
    'koerper': (13000, .185, .0215, 2.7, .070, .84, 1.0, .22), 'bein': (13000, .155, .0200, 2.5, .066, .84, .95, .22), 'pfote': (14000, .070, .008, 1.0, .06, .45, .75, .2),
    'kopf': (15000, .205, .0185, 2.4, .060, .58, 1.0, .06), 'ohr': (17000, .330, .0150, 1.35, .062, .70, .50, .90), 'rute': (14000, .205, .0215, 2.6, .066, .80, 1.05, .1)}
inv = [[(np.array((mx @ T(c) @ S(*r)).inverted())) for c, r in ell] for _, mx, ell in teile]
alles = []
for ti, (stil, mx, ell) in enumerate(teile):
    di, L0, CR, WI, AB, ZU, HE, SW = STIL[stil]; pts, nor = [], []
    for i, (c, r) in enumerate(ell):
        a = 4 * math.pi * (((r[0]*r[1])**1.6 + (r[0]*r[2])**1.6 + (r[1]*r[2])**1.6) / 3) ** (1/1.6); n_ = int(a * di * DICHTE)
        u = eins(rng.normal(size=(n_ * 3, 3))); w = np.linalg.norm(u / r, axis=1); u = u[rng.random(len(u)) < w / w.max()][:n_]; p = c + u * r; ok = np.ones(len(p), bool)
        for j, (c2, r2) in enumerate(ell):
            if j != i: ok &= (((p - c2) / r2) ** 2).sum(1) > .97
        pts.append(p[ok]); nor.append(eins(u / r)[ok])
    p, n = np.concatenate(pts), np.concatenate(nor); m4 = np.array(mx); r3 = m4[:3, :3]; W = p @ r3.T + m4[:3, 3]; ok = np.ones(len(p), bool); W1 = np.c_[W, np.ones(len(W))]
    for tj, l in enumerate(inv):                           # was tief in einem anderen Teil steckt, braucht kein Haar
        if tj != ti:
            for q in l: ok &= ((W1 @ q.T)[:, :3] ** 2).sum(1) > .80
    p, n, W = p[ok], n[ok], W[ok]; N = eins(n @ np.linalg.inv(r3)); m = len(p)
    if not m: continue
    L = np.full(m, L0); F = np.tile(APRI, (m, 1)); kamm = np.zeros((m, 3)); locke = np.full(m, CR); oben = W[:, 2]
    if stil == 'kopf':
        puff = np.clip((p[:, 2] - .10) / .45, 0, 1); L *= 1 + .18 * puff
        mitte = np.array([0, -.95, -.05]); raus = eins(p - mitte) @ r3.T; kamm = raus * .55
        da = np.min([np.linalg.norm(p - e, axis=1) for e in AUGE], axis=0); ueber = np.clip((p[:, 2] - .14) / .06, 0, 1); L *= np.clip((da - .140) / .32, .20 + .20 * ueber, 1); locke *= np.clip((da - .15) / .30, .15, 1)
        sch = np.clip((-p[:, 1] - .60) / .18, 0, 1) * np.clip((.06 - p[:, 2]) / .10, 0, 1); L *= 1 - .50 * sch                       # Schnauze
        steg = np.exp(-(p[:, 0] / .15) ** 2) * np.clip((-p[:, 1] - .45) / .15, 0, 1) * np.clip((p[:, 2] + .12) / .08, 0, 1); L *= 1 - .55 * steg
        L *= np.clip((np.linalg.norm((p - NASE) * [1, .8, 1.1], axis=1) - .12) / .24, .10, 1); L *= np.clip((np.linalg.norm((p - MUND) * [.8, .7, 1.4], axis=1) - .05) / .22, .16, 1)
        F += (sch * .75)[:, None] * (HELL - APRI); F += (puff * .30)[:, None] * (HELL - APRI); HEB = HE * (1 - .35 * sch)
    elif stil == 'ohr':
        lang = np.clip(-p[:, 2] / .8, 0, 1); L *= .70 + .45 * lang; F[:] = OHR; F += (lang * .30)[:, None] * (HELL - OHR); kamm = np.tile(-r3[:, 2], (m, 1)) * (.25 + .90 * np.clip(-p[:, 2] / .45, 0, 1))[:, None]; locke *= .5 + .7 * lang; HEB = HE
    else:
        kamm[:, 2] = -.30; HEB = HE
        if stil == 'koerper': F += np.clip(-N[:, 1] * .45, 0, .45)[:, None] * (HELL - APRI)
        if stil == 'pfote': F += .55 * (HELL - APRI)
    # Büschel: jedes Haar gehört zu einer Locke, alle Haare einer Locke drehen sich gemeinsam
    zahl = max(6, int(m / (di * DICHTE * AB * AB * .85))); z = rng.choice(m, min(zahl, m), replace=False); kd = kdtree.KDTree(len(z))
    for k, i in enumerate(z): kd.insert(W[i], k)
    kd.balance(); ci = np.fromiter((kd.find(q)[1] for q in W), int, m); zi = z[ci]
    zl = rng.normal(size=(len(z), 3)); zphi = rng.uniform(0, 6.283, len(z)); zdreh = rng.choice([-1, 1], len(z)) * rng.uniform(.8, 1.25, len(z)); zL = rng.uniform(.82, 1.15, len(z)); zF = rng.uniform(.86, 1.10, len(z))
    HEB = np.broadcast_to(HEB, (m,))[:, None]; eigen = eins(N * HEB + kamm + rng.normal(size=(m, 3)) * .16); ach = eins((N * HEB + kamm)[z] + zl * {'ohr': .16, 'pfote': .16, 'kopf': .56}.get(stil, .46))
    d = eins(eigen * (1 - ZU * .9) + ach[ci] * ZU * .9); u = eins(np.cross(ach, zl + .01))[ci]; v = np.cross(ach[ci], u)
    for iv in TUCH:
        q_ = (np.c_[W, np.ones(m)] @ iv.T)[:, :3]; w_ = np.arctan2(q_[:, 0], -q_[:, 1]); vo_ = np.clip(np.cos(w_), 0, 1) ** 5; hi_ = .22 - .10 * np.cos(w_); lo_ = hi_ - (.28 + .50 * vo_)
        if stil in ('koerper', 'bein'): L = np.where((q_[:, 2] < hi_) & (q_[:, 2] > lo_), L * .22, L)
    L = L * zL[ci] * rng.uniform(.80, 1.06, m); frei = rng.random(m) < .035; zug = np.where(frei, ZU * .25, ZU)[:, None]; L = np.where(frei, L * 1.10, L)
    t = np.linspace(0, 1, K); P = np.empty((m, K, 3)); off = W - W[zi]; off -= N * (off * N).sum(1)[:, None]; phi = zphi[ci] + rng.normal(size=m) * .38; om = 6.283 * WI * zdreh[ci]
    cr = np.minimum(locke, L * .22)[:, None] * np.where(frei, .6, 1)[:, None]; fr = rng.normal(size=(m, 3)) * .0060; fph = rng.uniform(0, 6.28, m)
    for k, tt in enumerate(t):
        h = min(1, tt / .28); h = h * h * (3 - 2 * h); q = W - off * zug * (tt ** .8) * .92 + d * (L * tt)[:, None]
        q = q + cr * h * (np.cos(phi + om * tt)[:, None] * u + np.sin(phi + om * tt)[:, None] * v); q[:, 2] -= SW * L * .42 * tt * tt
        q += fr * (np.sin(fph + 15 * tt) * tt)[:, None]; P[:, k] = q
    if boden: P[:, :, 2] = np.where(P[:, :, 2] < .02, .02 + .03 * rng.random((m, 1)), P[:, :, 2])          # kein Haar unter dem Boden
    F = F * zF[ci][:, None] * rng.uniform(.92, 1.06, (m, 1)); alles.append((P, np.clip(F, .004, .97)))
    bm = bmesh.new()
    for c, r in ell: bmesh.ops.create_uvsphere(bm, u_segments=32, v_segments=20, radius=1, matrix=T(c) @ S(*(r * .985)))
    o = objekt('Haut', bm, haut); o.matrix_world = mx
P = np.concatenate([a for a, _ in alles]); F = np.concatenate([b for _, b in alles]); N = len(P); print('HAARE', N)
hc = bpy.data.hair_curves.new('Fell'); hc.add_curves([K] * N); fo = bpy.data.objects.new('Fell', hc); sc.collection.objects.link(fo)
hc.attributes['position'].data.foreach_set('vector', P.astype(np.float32).ravel()); dick = 1 / math.sqrt(max(DICHTE, .2))
hc.attributes.new('radius', 'FLOAT', 'POINT').data.foreach_set('value', np.tile((.0040 * (1 - np.linspace(0, 1, K) ** 2.2) + .0011) * min(dick, 1.5), N).astype(np.float32))
hc.attributes.new('farbe', 'FLOAT_COLOR', 'CURVE').data.foreach_set('color', np.c_[F, np.ones(N)].astype(np.float32).ravel())
m = bpy.data.materials.new('Fell'); m.use_nodes = True; nt = m.node_tree; nt.nodes.remove(nt.nodes['Principled BSDF']); h = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'farbe'; hi = nt.nodes.new('ShaderNodeHairInfo'); ra = nt.nodes.new('ShaderNodeMapRange'); ra.inputs['To Min'].default_value = .62; ra.inputs['To Max'].default_value = 1.12
vm = nt.nodes.new('ShaderNodeVectorMath'); vm.operation = 'SCALE'; L_ = nt.links.new; L_(hi.outputs['Intercept'], ra.inputs['Value']); L_(at.outputs['Color'], vm.inputs[0]); L_(ra.outputs[0], vm.inputs['Scale']); L_(vm.outputs[0], h.inputs['Color'])
h.inputs['Roughness'].default_value = .36; h.inputs['Radial Roughness'].default_value = .62; L_(h.outputs[0], nt.nodes['Material Output'].inputs['Surface']); hc.materials.append(m)

# ---------------------------------------------------------------- Licht, Kamera, Bild
def licht(ort, ziel_, staerke, groesse, farbe=(1, 1, 1), spiegelt=False):
    l = bpy.data.lights.new('L', 'AREA'); l.energy = staerke; l.color = farbe; l.shape = 'DISK'; l.size = groesse; o = bpy.data.objects.new('L', l); sc.collection.objects.link(o)
    o.location = ort; o.rotation_euler = (Vector(ziel_) - Vector(ort)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = False; o.visible_glossy = spiegelt
zp = blickp
licht((-4.5, -7, 6.5), zp, 640, 5.0, (1, .965, .92), True); licht((6, -5.5, 3.2), zp, 250, 5, (1, .97, .95)); licht((3.0, 6, 5.5), zp, 620, 2.6, (1, .93, .84)); licht((-5, 5, 3.5), zp, 260, 3, (1, .90, .92))
w = bpy.data.worlds.new('Welt'); sc.world = w; w.use_nodes = True; bg = w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); bg.inputs[0].default_value = (.93, .96, .95, 1); bg.inputs[1].default_value = .62
sc.render.engine = 'CYCLES'; c = sc.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
c.device = 'GPU'; c.samples = proben; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
c.max_bounces = 16; c.diffuse_bounces = 4; c.glossy_bounces = 8; c.transmission_bounces = 12; c.sample_clamp_indirect = 8; c.caustics_reflective = c.caustics_refractive = False
sc.render.film_transparent = True; sc.view_settings.view_transform = 'Khronos PBR Neutral'; sc.view_settings.exposure = .38
FORM = {'guckt': (1.30, 2.95), 'satt': (1.30, 2.95), 'wartet': (.74, 3.0), 'freut': (.74, 3.16), 'schnueffelt': (1.38, 4.3), 'schlaeft': (1.76, 4.6)}   # Seitenverhältnis, Breite in Einheiten
ver, sicht = FORM[pose]
cam = bpy.data.objects.new('Kamera', bpy.data.cameras.new('Kamera')); sc.collection.objects.link(cam); sc.camera = cam; cam.location = kam; cam.rotation_euler = (Vector(blickp) - Vector(kam)).to_track_quat('-Z', 'Y').to_euler()
ab = (Vector(blickp) - Vector(kam)).length; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.lens = 36 * ab / sicht; cam.data.clip_end = 200
sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = breite, round(breite / ver), 100
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = ziel
t0 = time.time(); bpy.ops.render.render(write_still=True)
if boden:                                              # zweites Bild: nur der Schatten am Boden
    for o in sc.objects:
        if o.type != 'LIGHT': o.visible_camera = False
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=14); o = objekt('Boden', bm, mat('Boden', '#DCE9E2', .9)); o.is_shadow_catcher = True
    c.samples = max(32, proben // 3); sc.render.filepath = ziel.replace('.png', '-schatten.png'); bpy.ops.render.render(write_still=True)
print('ZEIT', pose, round(time.time() - t0, 1))
