"""Generate the Desmos states for the dynamical systems notebook.

Run from the repo root:  python desmos/dynamical_systems_notebook/_build_json.py
(writes assets/desmos/json_files/dynamical_systems_notebook/*.json).

flow.json is built from assets/desmos/json_files/dynamical_systems.json:
its system, vector field, RK4 flow line and arrow helpers are kept; the
Euler's-method folders are dropped. Added on top: linear right-hand sides
f1 = ax + by, f2 = cx + dy, a point moving along the flow line with its
tangent vector, and the partial sums of the matrix exponential series.
The page script (ds.js) only writes plain variables and swaps f1, f2.
"""
import json, os, sys

SRC = os.path.join('assets', 'desmos', 'json_files', 'dynamical_systems.json')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join('assets', 'desmos', 'json_files', 'dynamical_systems_notebook')
os.makedirs(OUT, exist_ok=True)

RED, BLUE, ORANGE, GREEN, PURPLE, INK = '#c74440', '#2d70b3', '#fa7e19', '#388c46', '#6042a6', '#000000'
VEL = '#3f6a9e'   # velocity arrows: a muted blue, set apart from the field's blue
VEL_H, VEL_S = 213, 0.6   # its hue and saturation (its HSV value is 0.62)


def dump(state, name):
    with open(os.path.join(OUT, name), 'w', encoding='utf-8') as fh:
        json.dump(state, fh, indent=1)


def ex(latex, eid, folder, color=INK, **kw):
    e = {'type': 'expression', 'id': eid, 'folderId': folder, 'color': color, 'latex': latex}
    e.update(kw)
    return e


def arrow_from(P, V, eid, folder, color, width='5'):
    """Shaft from point P to P + V with a two-stroke head (uses R_ot, a_ngle, L_head)."""
    Q = '\\left(%s+%s\\right)' % (P, V)
    L = '\\operatorname{distance}\\left(%s,\\left(0,0\\right)\\right)' % V
    U = '\\frac{%s}{%s}' % (V, L)
    out = [ex('%s+t%s' % (P, V), eid + '_s', folder, color, lineWidth=width,
              parametricDomain={'min': '0', 'max': '1'})]
    for k, sgn in ((1, ''), (2, '-')):
        H = '%s-L_{head}%sR_{ot}\\left(%s,%sa_{ngle}\\right)' % (Q, L, U, sgn)
        out.append(ex('%s+t\\left(%s-%s\\right)' % (Q, H, Q), '%s_h%d' % (eid, k), folder, color, lineWidth=width,
                      parametricDomain={'min': '0', 'max': '1'}))
    return out


# ── flow.json: vector field, flow line, moving point, partial sums ─────────
src = json.load(open(SRC, encoding='utf-8'))
DROP = {'3', '5', '1022'}              # Euler's method, Current step, r_ef (uses Euler's N)
items = []
for e in src['expressions']['list']:
    if e.get('id') in DROP or e.get('folderId') in DROP:
        continue
    e = dict(e)
    if e.get('type') == 'folder':
        e['collapsed'] = True
    if e['id'] == '1002':
        e['latex'] = 'f_{1}\\left(x,y,t\\right)=ax+by'
    elif e['id'] == '1003':
        e['latex'] = 'f_{2}\\left(x,y,t\\right)=cx+dy'
    elif e['id'] == '1051':            # the field no longer follows Euler's step
        e['latex'] = 't_{field}=0'
    elif e['id'] == '1033':            # flow line
        e['lineWidth'] = '5'
    elif e['id'] == '1062':            # the grid runs past the view; color by the visible arrows only
        e['latex'] = ('M_{max}=\\max\\left(M_{ag}\\left\\{\\left|n_{x}-x_{c}\\right|\\le h_{X}:'
                      '\\left\\{\\left|n_{y}-y_{c}\\right|\\le h_{Y}:1,0\\right\\},0\\right\\}\\right)')
    items.append(e)
    if e['id'] == '1062':              # half-width and half-height of the view (set by the page)
        items.append(ex('h_{X}=5', 'hX', '6'))
        items.append(ex('h_{Y}=5', 'hY', '6'))
    if e['id'] == '1008':              # after y_0: matrix entries and the draggable IC
        for name, val in (('a', 0), ('b', -2), ('c', 0.5), ('d', 0)):
            items.append(ex('%s=%s' % (name, val), name, '2'))
        items.append(ex('\\left(x_{0},y_{0}\\right)', 'ic', '2', dragMode='XY', pointSize='15',
                        movablePointSize='15'))

# The field's arrows read as background; the flow line and the point sit on top.
for e in items:
    if e.get('folderId') == '6' and 'colorLatex' in e:
        e['lineOpacity'] = '0.55'
        e['lineWidth'] = '2'

items.append({'type': 'folder', 'id': 'now', 'title': 'Point at time tau', 'collapsed': True})
items.append(ex('T_{n}=0', 'tau', 'now'))
items.append(ex('c_{ap}=1', 'cap', 'now'))   # length of the velocity arrow (set by the page)
items.append(ex('P_{n}=Z\\left[\\operatorname{round}\\left(\\frac{T_{n}}{g}\\right)+1\\right]', 'Pn', 'now'))
items.append(ex('X_{n}=P_{n}.x', 'Xn', 'now'))
items.append(ex('Y_{n}=P_{n}.y', 'Yn', 'now'))
items.append(ex('F_{n}=F\\left(P_{n},0\\right)', 'Fn', 'now'))
# As in Figure 1: one fixed-length arrow along the velocity, its shade showing
# the speed (HSV value from 1 at rest down to 0.5 at the fastest visible field
# arrow).
items.append(ex('S_{p}=\\operatorname{distance}\\left(F_{n},\\left(0,0\\right)\\right)', 'Sp', 'now'))
items.append(ex('V_{n}=c_{ap}\\frac{F_{n}}{S_{p}}', 'Vn', 'now'))
items.append(ex('C_{v}=\\operatorname{hsv}\\left(%s,%s,1-0.5\\min\\left(1,\\frac{S_{p}}{M_{max}}\\right)\\right)' % (VEL_H, VEL_S),
                'Cv', 'now'))
for e in arrow_from('P_{n}', 'V_{n}', 'vel', 'now', VEL, width='5'):
    e['colorLatex'] = 'C_{v}'
    items.append(e)
items.append(ex('P_{n}', 'pn', 'now', ORANGE, pointSize='12', dragMode='NONE'))

items.append({'type': 'folder', 'id': 'ps', 'title': 'Partial sums of e^{At}x_0', 'collapsed': True, 'hidden': True})
items.append(ex('N_{s}=3', 'Ns', 'ps'))
items.append(ex('T_{s}=6', 'Ts', 'ps'))
items.append(ex('Q\\left(0\\right)=\\left(x_{0},y_{0}\\right)', 'Q0', 'ps'))
items.append(ex('Q\\left(k\\right)=\\left(aQ\\left(k-1\\right).x+bQ\\left(k-1\\right).y,cQ\\left(k-1\\right).x+dQ\\left(k-1\\right).y\\right)',
                'Qk', 'ps'))
items.append(ex('L_{Q}=\\left[Q\\left(k\\right)\\operatorname{for}k=\\left[0,...,N_{s}\\right]\\right]', 'LQ', 'ps'))
items.append(ex('X_{Q}=L_{Q}.x', 'XQ', 'ps'))
items.append(ex('Y_{Q}=L_{Q}.y', 'YQ', 'ps'))
items.append(ex('S_{N}\\left(s\\right)=\\left(\\sum_{k=0}^{N_{s}}\\frac{s^{k}}{k!}X_{Q}\\left[k+1\\right],\\sum_{k=0}^{N_{s}}\\frac{s^{k}}{k!}Y_{Q}\\left[k+1\\right]\\right)',
                'SN', 'ps'))
# Desmos gives a curve one opacity, so S_N is drawn as short pieces that fade
# with t: bright near x_0 where it tracks the flow, faint once it flies off.
FADE = 40


def fade(u):
    """Opacity at fraction u of the fade: sqrt(1 - u) stays bright, then drops off."""
    return 0.08 + 0.92 * (1 - u) ** 0.5


for k in range(FADE):
    items.append(ex('S_{N}\\left(\\frac{T_{s}}{%d}\\left(%d+t\\right)\\right)' % (FADE, k), 'snc_%d' % k, 'ps', ORANGE,
                    lineWidth='4', lineOpacity='%.3f' % fade(min(1, 2 * k / (FADE - 1))),
                    parametricDomain={'min': '0', 'max': '1'}))
items.append(ex('S_{N}\\left(T_{n}\\right)', 'snp', 'ps', ORANGE, pointStyle='OPEN', pointSize='13', dragMode='NONE'))

# Eigenlines, shown only in the stability figure (the page sets U_1, U_2).
items.append({'type': 'folder', 'id': 'eig', 'title': 'Eigenlines', 'collapsed': True, 'hidden': True})
items.append(ex('U_{1}=\\left(1,0\\right)', 'U1', 'eig'))
items.append(ex('U_{2}=\\left(0,1\\right)', 'U2', 'eig'))
for k in ('1', '2'):
    items.append(ex('tU_{%s}' % k, 'eig' + k, 'eig', PURPLE, lineStyle='DASHED', lineWidth='2.5',
                    parametricDomain={'min': '-30', 'max': '30'}))

def only_draw(items, keep):
    """Hide every expression except the drawn ones (helper points and
    function definitions would otherwise be plotted too)."""
    for e in items:
        if e.get('type') == 'expression':
            draw = e['id'] in keep or e['id'].split('_')[0] in keep
            if draw:
                e.pop('hidden', None)
            else:
                e['hidden'] = True


only_draw(items, {'1072', '1073', '1074', '1033', 'ic', 'vel', 'pn', 'snc', 'snp', 'eig1', 'eig2'})

graph = dict(src['graph'])
graph.update(showGrid=False, xAxisNumbers=False, yAxisNumbers=False)
dump({'version': 11, 'randomSeed': 'dynsys', 'graph': graph, 'expressions': {'list': items}}, 'flow.json')


# ── parametric.json: a curve, its trace so far, and its velocity ────────────
V = {'xmin': -3.2, 'xmax': 3.2, 'ymin': -2.2, 'ymax': 2.2}
P = []
P.append({'type': 'folder', 'id': 'curve', 'title': 'Curve', 'collapsed': True})
P.append(ex('X_{c}\\left(s\\right)=2\\cos s', 'Xc', 'curve'))
P.append(ex('Y_{c}\\left(s\\right)=\\sin s', 'Yc', 'curve'))
P.append(ex('X_{d}\\left(s\\right)=-2\\sin s', 'Xd', 'curve'))
P.append(ex('Y_{d}\\left(s\\right)=\\cos s', 'Yd', 'curve'))
P.append(ex('T_{m}=2\\pi', 'Tm', 'curve'))
P.append(ex('T_{n}=1', 'tau', 'curve'))
P.append(ex('\\left(X_{c}\\left(t\\right),Y_{c}\\left(t\\right)\\right)', 'full', 'curve', INK, lineStyle='DASHED',
            lineWidth='2', lineOpacity='0.35', parametricDomain={'min': '0', 'max': 'T_{m}'}))
P.append(ex('\\left(X_{c}\\left(t\\right),Y_{c}\\left(t\\right)\\right)', 'trace', 'curve', GREEN, lineWidth='5',
            parametricDomain={'min': '0', 'max': 'T_{n}'}))
P.append({'type': 'folder', 'id': 'pt', 'title': 'Point and velocity', 'collapsed': True})
P.append(ex('R_{ot}\\left(u,a\\right)=\\left(u.x\\cos\\left(a\\right)-u.y\\sin\\left(a\\right),u.x\\sin\\left(a\\right)+u.y\\cos\\left(a\\right)\\right)', 'rot', 'pt'))
P.append(ex('a_{ngle}=\\frac{\\pi}{7}', 'ang', 'pt'))
P.append(ex('L_{head}=0.3', 'lh', 'pt'))
P.append(ex('P_{n}=\\left(X_{c}\\left(T_{n}\\right),Y_{c}\\left(T_{n}\\right)\\right)', 'Pn', 'pt'))
P.append(ex('V_{n}=\\left(X_{d}\\left(T_{n}\\right),Y_{d}\\left(T_{n}\\right)\\right)', 'Vn', 'pt'))
# One fixed-length arrow in the velocity's direction; its shade shows the
# speed. Same hue and saturation as VEL; the HSV value runs from 1 (at rest)
# down to 0.5 at speed 4, the fastest example. (Opacity would double up
# where the head's strokes overlap.)
P.append(ex('S_{p}=\\operatorname{distance}\\left(V_{n},\\left(0,0\\right)\\right)', 'Sp', 'pt'))
P.append(ex('W_{n}=0.7\\frac{V_{n}}{S_{p}}', 'Wn', 'pt'))
P.append(ex('C_{v}=\\operatorname{hsv}\\left(%s,%s,1-0.5\\min\\left(1,\\frac{S_{p}}{4}\\right)\\right)' % (VEL_H, VEL_S),
            'Cv', 'pt'))
for e in arrow_from('P_{n}', 'W_{n}', 'vel', 'pt', VEL, width='5'):
    e['colorLatex'] = 'C_{v}'
    P.append(e)
P.append(ex('\\left(X_{c}\\left(0\\right),Y_{c}\\left(0\\right)\\right)', 'p0', 'pt', INK, pointSize='11', dragMode='NONE',
            showLabel=True, label='`t = 0`', labelOrientation='right', labelSize='1.2'))
P.append(ex('P_{n}', 'pn', 'pt', ORANGE, pointSize='12', dragMode='NONE'))
only_draw(P, {'full', 'trace', 'vel', 'p0', 'pn'})
dump({'version': 11, 'randomSeed': '0',
      'graph': {'viewport': V, 'showGrid': False, 'xAxisNumbers': False, 'yAxisNumbers': False,
                '__v12ViewportLatexStash': {k: str(v) for k, v in V.items()}},
      'expressions': {'list': P}}, 'parametric.json')


print('ok')
