# Routing the stick

The stick's board is tight: two 6 to 7 mm chips with 48 pins each on a 12.5 mm wide board, 178 connections, and most of them running the length of the board past the main chip. These notes record how it is routed, how a result is checked, and what was learned, so the next change does not start from scratch.

## How it is routed

Three layers of work, in order:

1. **Placement** in `boards/stick.layout.ts`. Positions are written as millimetres from the dock tip and from the centre line.
2. **Hand-drawn copper** in `boards/stick.routing.tsx`: the 50 ohm radio traces, crystals, reset, regulator loops, supply hops and ground vias for pads boxed in by other parts.
3. **The adapter** in `boards/lib/router.ts` routes everything else. It drives `@tscircuit/krt-wasm`, the grid router bundled with tscircuit, one connection at a time:
   - fan out each chip pin with a short stub and a via,
   - route short local links, ground vias, then the rest,
   - rip up and re-route what failed,
   - sweep once more at the end.

`tools/route.sh` does a whole run:
- dumps the routing problem from a build,
- routes it outside the build (about 2 minutes),
- runs the clearance check,
- stores the result in `boards/.route-cache`.

`STICK_ROUTE=1 tsci build` then reuses the stored route. The cache key covers the problem, the options and the text of `lib/router.ts`, so any change to parts, hand copper or the adapter means routing again. Only the entry for the current board is committed.

tscircuit's own router does not finish this board; `STICK_ROUTER=stock` selects it for a retry after a tscircuit upgrade. Freerouting and tscircuit's cloud router have not been tried.

## When a route counts as good

All four must pass on a circuit.json from a real `STICK_ROUTE=1 tsci build` (not the preview file `tools/route_offline.ts` writes):

| Check | Passing result |
|---|---|
| `STICK_ROUTE=1 tsci build stick.circuit.tsx` | 0 errors |
| `tsci check shorts dist/stick/circuit.json` | No shorts |
| `tools/kicad_check.sh dist/stick/circuit.json` | 0 unconnected, 343 pads match, and zero silk violations. See the [audit](board-audit.md) for the 12 antenna exceptions and 84 footprint-library warnings. |
| `python3 tools/clearance.py dist/stick/circuit.json` | 0 below 0.1 mm, 0 within 0.25 mm of the edge, 0 via holes closer than 0.2 mm |

The clearance script alone is not enough: it once passed a board whose ground vias had lost the stubs joining them to their pads. The build and KiCad checks catch connectivity.

`tools/kicad_rules.json` holds the design's own limits, at or inside JLCPCB's published ones (2 December 2026):
- multilayer vias 0.25 mm across with a 0.15 mm hole minimum,
- hole to track 0.2 mm,
- track and space 0.09 mm,
- copper to board edge 0.2 mm.

The board uses 0.3 mm vias with 0.15 mm holes and 0.1 mm signal traces.

## What moved the count

How many connections were left unrouted at each change:

| Change | Left |
|---|---|
| 11 mm board, first floorplan | 30 to 50 |
| Widened to 13 mm | about 20 |
| Charger and FM chip moved to the dock end | 18 to 29 |
| Room for a via at every chip pin, found with `ROUTE_DEBUG=2` (it prints what blocks each fan-out site) | 17 |
| Crystals, reset, regulators and boxed-in ground pads drawn by hand | 9 |
| Router's direction preference: both lower layers run along the board (`layerDirectionPreferences`, `directionPreferenceCost` 300). Stops long diagonals walling the board off. | 5 to 7 |
| 6 copper layers | 0 |

What did not help, each tried in several runs:
- longer rip-up, looser push limits, long links first,
- rounds that route the previous failures first,
- holding fan-out exits open,
- reserving the area under each chip,
- 0.1 mm instead of 0.13 mm traces.

At 4 layers the last few failures were always the same kind: lines from the main chip's lower-left pins to the Wi-Fi chip, the two programming lines from the dock pads, the cell's supply trunk, and the cell-voltage sense line. The main chip's own fan-out vias fence it in on every layer, leaving roughly 26 lanes past it for about 24 lines.

## Things worth knowing about the tools

- **Large boards.** tscircuit will not autoroute a board with more than 50 connections unless `<board routeRemaining>` is set; `STICK_ROUTE=1` sets it.
- **Courtyards.** `tsci check placement` flags courtyards that merely touch, so leave about 0.05 mm between them. A placement error makes the build skip routing entirely.
- **Decoupling capacitors.** tscircuit gives any capacitor wired straight to a chip supply pin a 1 mm trace limit, and silently skips routing when that cannot be met. `lib/passives.tsx` lifts it for every capacitor, and hand-drawn capacitor traces carry `maxLength`.
- **`pcbPath` points** are in the frame of the part that owns the `from` pin: origin at that part, axes turned with its rotation. For a part turned 90 degrees, a board offset (dx, dy) is written (dy, -dx); for -90 or 270 it is (-dy, dx). A point with `via: true` changes layer for the points after it.
- **Grid router quirks** (`@tscircuit/krt-wasm`). Used directly, it:
  - fails the whole board if one connection has no route,
  - ignores existing traces and the board outline,
  - cannot drop a via through a copper pour,
  - keeps everything on the top layer at its default via cost.

  The adapter works around each of these. Its options are documented in `node_modules/@tscircuit/krt-wasm/pkg-node/README.md` (`turnCost`, `trackMargin`, direction preferences, bus attraction).
- **What tscircuit's checks need from routed copper.** Each routed trace needs `source_trace_id` set to its connection or net, and each route end on the exact pad centre, not the nearest grid point.
- **Diagnosis tools:**
  - `tools/pins.py <circuit.json> <part> [radius]` lists pads, nets and neighbours.
  - `tools/probe.ts` shows which pin of a failed connection is boxed in.
  - `tools/walls.ts` scans for cross-sections no new trace can cross.
  - `tools/view.py` draws copper by layer.
- **Pictures.** ImageMagick does not draw traces from tscircuit's PCB SVG, so use `tools/view.py`, the build's `pcb.png`, or KiCad.
- **3D models.** The GLB that tscircuit exports has its x axis reversed relative to the board file.
