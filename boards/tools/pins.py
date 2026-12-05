"""Lists the pads of the named parts with their nets: python3 tools/pins.py <circuit.json> U2 C203 ...
With one part and a radius (U2 6), also lists every pad of other parts within that distance."""
import json, sys
cj = json.load(open(sys.argv[1])); want = sys.argv[2:]
sp = {p['source_port_id']: p for p in cj if p['type'] == 'source_port'}
sc = {c['source_component_id']: c['name'] for c in cj if c['type'] == 'source_component'}
sn = {n['source_net_id']: n['name'] for n in cj if n['type'] == 'source_net'}
pp = {p['pcb_port_id']: p for p in cj if p['type'] == 'pcb_port'}
parent = {}
def find(a):
    while parent.setdefault(a, a) != a:
        parent[a] = parent[parent[a]]; a = parent[a]
    return a
for t in cj:
    if t['type'] == 'source_trace':
        ids = list(t.get('connected_source_port_ids', [])) + list(t.get('connected_source_net_ids', []))
        for i in ids[1:]: parent[find(i)] = find(ids[0])
groups = {}
for i in list(parent): groups.setdefault(find(i), []).append(i)
def net(port):
    g = groups.get(find(port), [port])
    names = [sn[i] for i in g if i in sn]
    if names: return names[0]
    others = [f"{sc.get(sp[i].get('source_component_id'))}.{sp[i]['name']}" for i in g if i in sp and i != port]
    return '-> ' + ' '.join(others) if others else '(nc)'
rows = []
for e in cj:
    if e['type'] == 'pcb_smtpad' and e.get('pcb_port_id') in pp:
        s = sp[pp[e['pcb_port_id']]['source_port_id']]
        w, h = e.get('width', 0), e.get('height', 0)
        if round(e.get('ccw_rotation', 0)) % 180 == 90: w, h = h, w
        rows.append((sc.get(s.get('source_component_id')), s['name'], e['x'], e['y'], w, h, e['layer'], net(s['source_port_id'])))
radius = None
if len(want) == 2 and want[1].replace('.', '').isdigit(): radius = float(want[1]); want = want[:1]
mine = [r for r in rows if r[0] in want]
if radius:
    cx = sum(r[2] for r in mine) / len(mine); cy = sum(r[3] for r in mine) / len(mine)
    mine += [r for r in rows if r[0] not in want and abs(r[2] - cx) < radius and abs(r[3] - cy) < radius]
for r in mine: print(f"{r[0]}.{r[1]:12s} ({r[2]:7.2f},{r[3]:6.2f}) {r[4]:.2f}x{r[5]:.2f} {r[6]:6s} {r[7][:60]}")
