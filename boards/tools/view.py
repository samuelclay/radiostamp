"""Draw a region of a built circuit.json as a PNG (needs ImageMagick).

  python3 tools/view.py dist/stick/circuit.json out.png [x0 x1 y0 y1] [px_per_mm]

Top copper red, layer 3 green, layer 4 yellow, layer 5 purple, back blue, vias
white rings, part names in grey. Layer 2 (the ground plane) is not drawn.
"""
import json, sys, subprocess, tempfile, os
cj = json.load(open(sys.argv[1])); out = sys.argv[2]
a = [float(v) for v in sys.argv[3:]]
board = [e for e in cj if e['type'] == 'pcb_board'][0]
W, H = board['width'], board['height']
x0, x1, y0, y1 = (a[:4] if len(a) >= 4 else (-W / 2 - .5, W / 2 + .5, -H / 2 - .5, H / 2 + .5))
s = a[4] if len(a) > 4 else min(60, 3400 / (x1 - x0))
X = lambda x: (x - x0) * s
Y = lambda y: (y1 - y) * s
col = {'top': '#e0453a', 'inner1': '#806000', 'inner2': '#35c46a', 'inner3': '#d9b23a', 'inner4': '#b05ad0', 'bottom': '#4a7ee0'}
src = {c['source_component_id']: c['name'] for c in cj if c['type'] == 'source_component'}
comp = {c['pcb_component_id']: c for c in cj if c['type'] == 'pcb_component'}
o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{X(x1):.0f}" height="{Y(y0):.0f}"><rect width="100%" height="100%" fill="#101014"/>']
o.append(f'<rect x="{X(-W/2):.1f}" y="{Y(H/2):.1f}" width="{W*s:.1f}" height="{H*s:.1f}" fill="#1c2420" stroke="#888" stroke-width="1"/>')
for e in cj:
    if e['type'] == 'pcb_keepout' and 'center' in e:
        w, h = e['width'], e['height']
        o.append(f'<rect x="{X(e["center"]["x"]-w/2):.1f}" y="{Y(e["center"]["y"]+h/2):.1f}" width="{w*s:.1f}" height="{h*s:.1f}" fill="none" stroke="#a04070" stroke-dasharray="4 3"/>')
for layer in ('bottom', 'inner4', 'inner3', 'inner2', 'top'):
    for e in cj:
        if e['type'] == 'pcb_smtpad' and e.get('layer') == layer:
            if e.get('shape') == 'circle':
                o.append(f'<circle cx="{X(e["x"]):.1f}" cy="{Y(e["y"]):.1f}" r="{e["radius"]*s:.1f}" fill="{col[layer]}" fill-opacity="0.55"/>')
            else:
                w, h = e.get('width', .3), e.get('height', .3)
                if round(e.get('ccw_rotation', 0)) % 180 == 90: w, h = h, w
                o.append(f'<rect x="{X(e["x"]-w/2):.1f}" y="{Y(e["y"]+h/2):.1f}" width="{w*s:.1f}" height="{h*s:.1f}" fill="{col[layer]}" fill-opacity="0.55"/>')
        if e['type'] == 'pcb_trace':
            r = e['route']
            for p, q in zip(r, r[1:]):
                if p.get('route_type') == 'wire' and q.get('route_type') == 'wire' and p.get('layer') == q.get('layer') == layer:
                    wd = max(1.5, p.get("width", .13) * s); ax, ay, bx, by = X(p["x"]), Y(p["y"]), X(q["x"]), Y(q["y"])
                    L = ((bx - ax) ** 2 + (by - ay) ** 2) ** .5 or 1; nx, ny = -(by - ay) / L * wd / 2, (bx - ax) / L * wd / 2
                    o.append(f'<polygon points="{ax+nx:.1f},{ay+ny:.1f} {bx+nx:.1f},{by+ny:.1f} {bx-nx:.1f},{by-ny:.1f} {ax-nx:.1f},{ay-ny:.1f}" fill="{col[layer]}"/>')
                    o.append(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="{wd/2:.1f}" fill="{col[layer]}"/><circle cx="{ax:.1f}" cy="{ay:.1f}" r="{wd/2:.1f}" fill="{col[layer]}"/>')
for e in cj:
    if e['type'] == 'pcb_via':
        o.append(f'<circle cx="{X(e["x"]):.1f}" cy="{Y(e["y"]):.1f}" r="{e["outer_diameter"]/2*s:.1f}" fill="#d8d8d8"/><circle cx="{X(e["x"]):.1f}" cy="{Y(e["y"]):.1f}" r="{e["hole_diameter"]/2*s:.1f}" fill="#101014"/>')
    if e['type'].endswith('_error') and (e.get('center') or e.get('pcb_center')):
        c = e.get('center') or e.get('pcb_center')
        o.append(f'<circle cx="{X(c["x"]):.1f}" cy="{Y(c["y"]):.1f}" r="{0.25*s:.1f}" fill="none" stroke="#ffe000" stroke-width="2"/>')
for c in comp.values():
    n = src.get(c['source_component_id'], ''); cx, cy = c['center']['x'], c['center']['y']
    if x0 <= cx <= x1 and y0 <= cy <= y1:
        o.append(f'<text x="{X(cx):.1f}" y="{Y(cy):.1f}" fill="#ddd" font-size="{max(9,0.32*s):.0f}" font-family="Helvetica" text-anchor="middle">{n}</text>')
o.append('</svg>')
f = tempfile.NamedTemporaryFile('w', suffix='.svg', delete=False); f.write('\n'.join(o)); f.close()
subprocess.run(['magick', f.name, out], check=True); os.unlink(f.name)
