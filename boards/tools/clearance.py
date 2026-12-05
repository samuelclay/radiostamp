"""Independent copper clearance check on a circuit.json (does not use the router's own bookkeeping).

  python3 tools/clearance.py <circuit.json> [min_clearance_mm=0.1] [edge_clearance_mm=0.25]

Checks every pair of pads, trace segments and vias on the same layer that
belong to different nets, the distance of all copper to the board edge, and
vias sitting on pads of their own net. Prints the worst offenders.
"""
import json, sys, math, collections
cj = json.load(open(sys.argv[1]))
CLR = float(sys.argv[2]) if len(sys.argv) > 2 else 0.1
EDGE = float(sys.argv[3]) if len(sys.argv) > 3 else 0.25
EPS = 2e-3
LAYERS = ['top', 'inner1', 'inner2', 'bottom']

sport = {p['source_port_id']: p for p in cj if p['type'] == 'source_port'}
pport = {p['pcb_port_id']: p for p in cj if p['type'] == 'pcb_port'}
scomp = {c['source_component_id']: c['name'] for c in cj if c['type'] == 'source_component'}
key_of = {}
for e in cj:
    if e['type'] in ('source_trace', 'source_net'):
        key_of[e.get('source_trace_id') or e.get('source_net_id')] = e.get('subcircuit_connectivity_map_key')
def port_net(pcb_port_id):
    p = pport.get(pcb_port_id)
    if not p: return None
    s = sport[p['source_port_id']]
    return s.get('subcircuit_connectivity_map_key') or ('port:' + s['source_port_id'])
def port_name(pcb_port_id):
    p = pport.get(pcb_port_id)
    if not p: return '?'
    s = sport[p['source_port_id']]
    return f"{scomp.get(s.get('source_component_id'), '?')}.{s['name']}"

# shapes: (kind, layer, net, label, geometry)   geometry: rect (x0,y0,x1,y1) | capsule (ax,ay,bx,by,r) | circle = capsule with a==b
shapes = []
for e in cj:
    if e['type'] == 'pcb_smtpad':
        net = port_net(e.get('pcb_port_id')) or ('pad:' + e['pcb_smtpad_id'])
        label = 'pad ' + port_name(e.get('pcb_port_id'))
        if e.get('shape') == 'circle':
            shapes.append(('pad', e['layer'], net, label, ('cap', e['x'], e['y'], e['x'], e['y'], e['radius'])))
        else:
            w, h = e['width'], e['height']
            if round(e.get('ccw_rotation', 0)) % 180 == 90: w, h = h, w
            shapes.append(('pad', e['layer'], net, label, ('rect', e['x'] - w / 2, e['y'] - h / 2, e['x'] + w / 2, e['y'] + h / 2)))
    elif e['type'] == 'pcb_trace':
        net = key_of.get(e.get('source_trace_id')) or key_of.get(e.get('connection_name')) or e.get('subcircuit_connectivity_map_key') or ('trace:' + e['pcb_trace_id'])
        r = e['route']
        for p, q in zip(r, r[1:]):
            if p.get('route_type') == 'wire' and q.get('route_type') == 'wire' and p['layer'] == q['layer']:
                shapes.append(('trace', p['layer'], net, f"trace {e.get('connection_name') or e.get('source_trace_id')}", ('cap', p['x'], p['y'], q['x'], q['y'], p.get('width', 0.13) / 2)))
    elif e['type'] == 'pcb_via':
        net = e.get('subcircuit_connectivity_map_key') or key_of.get(e.get('connection_name')) or ('via:' + e['pcb_via_id'])
        for l in LAYERS:
            shapes.append(('via', l, net, 'via', ('cap', e['x'], e['y'], e['x'], e['y'], e['outer_diameter'] / 2)))

def seg_pt(ax, ay, bx, by, px, py):
    vx, vy = bx - ax, by - ay; L = vx * vx + vy * vy
    t = 0 if L == 0 else max(0, min(1, ((px - ax) * vx + (py - ay) * vy) / L))
    return math.hypot(px - ax - t * vx, py - ay - t * vy)
def seg_seg(a, b):
    ax, ay, bx, by = a; cx, cy, dx, dy = b
    def orient(px, py, qx, qy, rx, ry): return (qx - px) * (ry - py) - (qy - py) * (rx - px)
    if (ax, ay) != (bx, by) and (cx, cy) != (dx, dy):
        o1, o2 = orient(ax, ay, bx, by, cx, cy), orient(ax, ay, bx, by, dx, dy)
        o3, o4 = orient(cx, cy, dx, dy, ax, ay), orient(cx, cy, dx, dy, bx, by)
        if o1 * o2 < 0 and o3 * o4 < 0: return 0.0
    return min(seg_pt(ax, ay, bx, by, cx, cy), seg_pt(ax, ay, bx, by, dx, dy), seg_pt(cx, cy, dx, dy, ax, ay), seg_pt(cx, cy, dx, dy, bx, by))
def rect_edges(g):
    _, x0, y0, x1, y1 = g
    return [(x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0)]
def dist(g, h):
    if g[0] == 'cap' and h[0] == 'cap':
        return seg_seg(g[1:5], h[1:5]) - g[5] - h[5]
    if g[0] == 'rect' and h[0] == 'rect':
        dx = max(g[1] - h[3], h[1] - g[3], 0); dy = max(g[2] - h[4], h[2] - g[4], 0)
        return math.hypot(dx, dy)
    if g[0] == 'cap': g, h = h, g
    # rect g, capsule h
    _, x0, y0, x1, y1 = g
    for px, py in ((h[1], h[2]), (h[3], h[4])):
        if x0 <= px <= x1 and y0 <= py <= y1: return -h[5]
    return min(seg_seg(e, h[1:5]) for e in rect_edges(g)) - h[5]
def bbox(g):
    if g[0] == 'rect': return g[1], g[2], g[3], g[4]
    return min(g[1], g[3]) - g[5], min(g[2], g[4]) - g[5], max(g[1], g[3]) + g[5], max(g[2], g[4]) + g[5]

CELL = 1.0
grid = collections.defaultdict(list)
for i, s in enumerate(shapes):
    x0, y0, x1, y1 = bbox(s[4])
    for gx in range(int(math.floor((x0 - CLR) / CELL)), int(math.floor((x1 + CLR) / CELL)) + 1):
        for gy in range(int(math.floor((y0 - CLR) / CELL)), int(math.floor((y1 + CLR) / CELL)) + 1):
            grid[(s[1], gx, gy)].append(i)
seen = set(); bad = []; via_in_pad = []
for cell in grid.values():
    for a in range(len(cell)):
        for b in range(a + 1, len(cell)):
            i, j = cell[a], cell[b]
            if (i, j) in seen: continue
            seen.add((i, j))
            s, t = shapes[i], shapes[j]
            d = dist(s[4], t[4])
            if s[2] == t[2]:
                if {s[0], t[0]} == {'via', 'pad'} and d < -EPS:
                    v, pd = (s, t) if s[0] == 'via' else (t, s)
                    via_in_pad.append((round(v[4][1], 2), round(v[4][2], 2), pd[3]))
                continue
            if d < CLR - EPS:
                g = s[4] if s[4][0] == 'cap' else t[4]
                bad.append((d, s[1], s[3], t[3], round(g[1], 2), round(g[2], 2)))

# vias too close to each other, whatever their nets (JLCPCB: 0.2 mm hole to hole)
HOLE_GAP = 0.2
vias = [e for e in cj if e['type'] == 'pcb_via']
via_pairs = []
stacked = []
for i, a in enumerate(vias):
    for b in vias[i + 1:]:
        d = math.hypot(a['x'] - b['x'], a['y'] - b['y'])
        if 1e-6 < d and d - (a['hole_diameter'] + b['hole_diameter']) / 2 < HOLE_GAP - EPS:
            via_pairs.append((d, round(a['x'], 2), round(a['y'], 2)))
        elif d <= 1e-6:
            stacked.append((round(a['x'], 2), round(a['y'], 2)))  # the same hole listed twice

# board edge
board = [e for e in cj if e['type'] == 'pcb_board'][0]
outline = board.get('outline') or []
edge_bad = []
if outline:
    segs = [(p['x'], p['y'], q['x'], q['y']) for p, q in zip(outline, outline[1:] + outline[:1])]
    for s in shapes:
        if s[0] == 'pad': continue
        g = s[4]
        d = min(seg_seg(e, g[1:5]) for e in segs) - g[5]
        if d < EDGE - EPS: edge_bad.append((d, s[1], s[3], round(g[1], 2), round(g[2], 2)))

bad.sort(); edge_bad.sort()
via_in_pad = sorted(set(via_in_pad))
print(f"{len(shapes)} copper shapes checked")
print(f"clearance below {CLR} mm between different nets: {len(bad)}")
for d, layer, a, b, x, y in bad[:25]: print(f"   {d:6.3f} mm  {layer:7s} {a}  <->  {b}  near ({x}, {y})")
c = collections.Counter(f"{a.split()[0]}-{b.split()[0]}" for _, _, a, b, _, _ in bad)
if bad: print("   by kind:", dict(c))
print(f"copper closer than {EDGE} mm to the board edge: {len(edge_bad)}")
for d, layer, a, x, y in edge_bad[:10]: print(f"   {d:6.3f} mm  {layer:7s} {a} near ({x}, {y})")
print(f"via holes closer than {HOLE_GAP} mm to each other: {len(via_pairs)}   (same hole listed twice: {len(stacked)})")
for d, x, y in sorted(via_pairs)[:10]: print(f"   centres {d:5.3f} mm apart near ({x}, {y})")
print(f"vias on a pad of their own net: {len(via_in_pad)}")
c = collections.Counter(p for _, _, p in via_in_pad)
for p, n in c.most_common(12): print(f"   {n} on {p}")
sys.exit(1 if bad or edge_bad or via_pairs else 0)
