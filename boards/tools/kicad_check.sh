#!/bin/sh
# Independent check of a routed board in KiCad.
#   tools/kicad_check.sh <circuit.json> [name]
# Exports the board to dist/kicad/<name>.kicad_pcb, gives it the rules in
# tools/kicad_rules.json (this design's own limits, at or inside JLCPCB's
# published ones) and runs KiCad's design rule check. Silkscreen and
# footprint-library remarks are left out of the summary.
set -e
cd "$(dirname "$0")/.."
IN="${1:?circuit.json}"
NAME="${2:-stick}"
KICAD=/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli
mkdir -p dist/kicad
./node_modules/.bin/tsci export "$IN" -f kicad_pcb -o "$PWD/dist/kicad/$NAME.kicad_pcb" > /dev/null
cp tools/kicad_rules.json "dist/kicad/$NAME.kicad_pro"
"$KICAD" pcb drc --refill-zones --format json --severity-all -o "dist/kicad/$NAME.drc.json" "dist/kicad/$NAME.kicad_pcb" > /dev/null
python3 - "dist/kicad/$NAME.drc.json" <<'PY'
import collections, json, sys
d = json.load(open(sys.argv[1]))
cosmetic = {"silk_overlap", "silk_over_copper", "silk_edge_clearance", "lib_footprint_issues", "lib_footprint_mismatch", "text_height", "text_thickness"}
real = [v for v in d["violations"] if v["type"] not in cosmetic]
print(f"KiCad: {len(real)} rule violations, {len(d['unconnected_items'])} unconnected, {len(d['violations']) - len(real)} silkscreen/library remarks")
for (kind, severity), n in collections.Counter((v["type"], v["severity"]) for v in real).most_common():
    print(f"  {n:4d}  {kind} ({severity})")
    for v in [v for v in real if v["type"] == kind][:3]:
        where = v["items"][0].get("pos", {})
        print(f"          {v['description'][:90]}  at ({where.get('x')}, {where.get('y')})")
        for i in v["items"][:2]:
            print(f"            {i['description'][:100]}")
PY
