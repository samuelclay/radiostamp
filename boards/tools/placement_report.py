"""Prints each placement problem in a built circuit.json with the numbers needed to fix it."""
import json, sys, collections
cj = json.load(open(sys.argv[1]))
src = {c['source_component_id']: c['name'] for c in cj if c['type'] == 'source_component'}
comp = {c['pcb_component_id']: c for c in cj if c['type'] == 'pcb_component'}
name = {i: src.get(c['source_component_id'], '?') for i, c in comp.items()}
types = collections.Counter(e['type'] for e in cj)
court = {}
for e in cj:
    if e['type'].startswith('pcb_courtyard'):
        if e.get('pcb_component_id') not in name: continue
        n = name[e['pcb_component_id']]
        if 'width' in e:
            cx, cy = e['center']['x'], e['center']['y']
            w, h = e['width'], e['height']
            if round(e.get('ccw_rotation', 0)) % 180 == 90: w, h = h, w
            b = (cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2)
        else:
            pts = e.get('points') or e.get('outline') or []
            if not pts: continue
            b = (min(p['x'] for p in pts), min(p['y'] for p in pts), max(p['x'] for p in pts), max(p['y'] for p in pts))
        o = court.get(n)
        court[n] = b if not o else (min(o[0], b[0]), min(o[1], b[1]), max(o[2], b[2]), max(o[3], b[3]))
if '-v' in sys.argv:
    print({k: v for k, v in types.items() if k.startswith('pcb_')})
    for n, b in sorted(court.items()):
        c = [c for i, c in comp.items() if name[i] == n][0]
        print(f"{n:6} centre ({c['center']['x']:7.2f},{c['center']['y']:6.2f}) rot {c.get('rotation',0):5.0f}  court x {b[0]:7.2f}..{b[2]:7.2f}  y {b[1]:6.2f}..{b[3]:6.2f}")
ns = sorted(court)
for i, a in enumerate(ns):
    for b in ns[i + 1:]:
        A, B = court[a], court[b]
        ox = min(A[2], B[2]) - max(A[0], B[0]); oy = min(A[3], B[3]) - max(A[1], B[1])
        if ox > -0.03 and oy > -0.03:
            print(f"OVERLAP {a:5} {b:5} dx {ox:.2f} dy {oy:.2f}")
for e in cj:
    if 'error' in e['type'] and 'courtyard' not in e['type']:
        print(e['type'], '|', e.get('message', '')[:230])
