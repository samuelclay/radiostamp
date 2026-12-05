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
KICAD=${KICAD_CLI:-/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli}
KPY=${KICAD_PYTHON:-/Applications/KiCad/KiCad.app/Contents/Frameworks/Python.framework/Versions/Current/bin/python3}
mkdir -p dist/kicad
./node_modules/.bin/tsci export "$IN" -f kicad_pcb -o "$PWD/dist/kicad/$NAME.kicad_pcb" > /dev/null
cp tools/kicad_rules.json "dist/kicad/$NAME.kicad_pro"
check() {
  "$KICAD" pcb drc --refill-zones --format json --severity-all -o "dist/kicad/$NAME.drc.json" "dist/kicad/$NAME.kicad_pcb" > /dev/null
}
if [ "$NAME" = stick ]; then
  # Persist IDs for graphics that the tscircuit exporter left unnumbered.
  "$KPY" -c 'import pcbnew,sys; path=sys.argv[1]; pcbnew.SaveBoard(path,pcbnew.LoadBoard(path),True)' "dist/kicad/$NAME.kicad_pcb"
fi
check
if [ "$NAME" = stick ]; then
  "$KPY" tools/assembly_marks.py "dist/kicad/$NAME.kicad_pcb" "dist/kicad/$NAME.drc.json"
  check
  "$KPY" tools/audit_pins.py "$IN" "dist/kicad/$NAME.kicad_pcb"
fi
python3 - "dist/kicad/$NAME.drc.json" "$NAME" <<'PY'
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
if sys.argv[2] == "stick":
    # The exported rule area also flags the antenna's own pads and launches.
    # Match their positions, lengths and nets so any other copper still fails.
    approved = collections.Counter()
    antenna = next((i for v in real for i in v["items"] if i["description"] == "Footprint ANT1"), None)
    if antenna:
        def relative(item):
            return tuple(round(item["pos"][k] - antenna["pos"][k], 3) for k in ("x", "y"))
        approved["Footprint ANT1", (0, 0)] += 1
        for pin, (x, y) in enumerate([(-1.5, .65), (1.5, .65), (1.5, -.65), (-1.5, -.65)], 1):
            net = "RF_ANT" if pin == 4 else "GND"
            approved[f"Pad {pin} [{net}] of ANT1 on F.Cu", (x, y)] += 1
            if pin != 4:
                for length in ("0.0001", "1.0000"):
                    approved[f"Track [GND] on F.Cu, length {length} mm", (x, y)] += 1
        approved["Track [RF_ANT] on F.Cu, length 0.6499 mm", (-2.15, -.65)] += 1
    actual = collections.Counter(
        (i["description"], relative(i)) for v in real if v["type"] == "items_not_allowed"
        for i in v["items"]
    ) if antenna else collections.Counter()
    unexpected = [v for v in d["violations"] if v["type"] not in {"items_not_allowed", "lib_footprint_issues"}]
    if unexpected or d["unconnected_items"] or (real and (not antenna or actual != approved)):
        sys.exit("Unexpected KiCad findings; see the full DRC report.")
    print(f"Reviewed antenna items: {sum(actual.values())}; unexpected findings: 0")
PY
