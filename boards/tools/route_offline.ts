// Run the staged router on a dumped routing problem, without a full build:
//   bun tools/route_offline.ts <simple-route.json> <unrouted circuit.json> <out circuit.json>
// The output is the unrouted board plus the routed traces, for tools/view.py
// and tools/clearance.py.
import { readFileSync, writeFileSync } from "node:fs"
import { routeStaged, routeStagedCached } from "../lib/router"

const [srjPath, circuitPath, outPath] = process.argv.slice(2)
const srj = JSON.parse(readFileSync(srjPath, "utf8"))
const circuit = JSON.parse(readFileSync(circuitPath, "utf8"))
const t0 = Date.now()
// REGION=x0,x1,y0,y1 routes only the connections that lie wholly inside that
// box (and the ground pads in it): a quick way to study one tight spot.
if (process.env.REGION) {
  const [x0, x1, y0, y1] = process.env.REGION.split(",").map(Number)
  const within = (p: any) => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1
  srj.connections = srj.connections
    .map((c: any) => (c.pointsToConnect.length > 40 ? { ...c, pointsToConnect: c.pointsToConnect.filter(within) } : c))
    .filter((c: any) => c.pointsToConnect.every(within))
}
// ONLY=name,name routes just those connections (no ground).
if (process.env.ONLY) {
  const names = process.env.ONLY.split(",")
  srj.connections = srj.connections
    .map((c: any) => (c.pointsToConnect.length > 40 ? { ...c, pointsToConnect: [] } : c))
    .filter((c: any) => names.includes(c.name) || c.pointsToConnect.length === 0)
}
// Same options as the board file, so a result found here is reused by the build.
// ROUTE_STAGES / ROUTE_SECONDS try another starting order or time limit without touching the cache.
const trial = process.env.ROUTE_LOCAL || process.env.ROUTE_VIA_IN_PAD || process.env.ROUTE_PUSHES || process.env.ROUTE_ESCAPES || process.env.ROUTE_STAGES || process.env.ROUTE_SECONDS || process.env.REGION || process.env.ONLY
const result = trial
  ? await routeStaged(srj, {
      ...(process.env.ROUTE_ROUNDS ? { rounds: Number(process.env.ROUTE_ROUNDS) } : {}),
      ...(process.env.ROUTE_DIRS ? { layerDirections: process.env.ROUTE_DIRS.split(",").map(Number) } : {}),
      ...(process.env.ROUTE_DIRCOST ? { directionCost: Number(process.env.ROUTE_DIRCOST) } : {}),
      ...(process.env.ROUTE_STAGES ? { stages: process.env.ROUTE_STAGES.split(",") } : {}),
      ...(process.env.ROUTE_SECONDS ? { maxSeconds: Number(process.env.ROUTE_SECONDS) } : {}),
      ...(process.env.ROUTE_ESCAPES ? { escapes: process.env.ROUTE_ESCAPES === "1" } : {}),
      ...(process.env.ROUTE_PUSHES ? { maxPushesPerItem: Number(process.env.ROUTE_PUSHES) } : {}),
      ...(process.env.ROUTE_VIA_IN_PAD ? { viaInPad: true } : {}),
      ...(process.env.ROUTE_LOCAL ? { localSpan: Number(process.env.ROUTE_LOCAL) } : {}),
      log: process.env.ROUTE_QUIET !== "1",
    })
  : await routeStagedCached(srj, {})
console.log(`${result.traces.length} traces, ${result.groundVias} ground vias, ${result.failed.length} not routed, ${result.skipped.length} already hand-routed, ${((Date.now() - t0) / 1000).toFixed(1)} s`)
const shown = result.traces
const vias = shown.flatMap((t) =>
  t.route.filter((p: any) => p.route_type === "via").map((p: any, i: number) => ({
    type: "pcb_via", pcb_via_id: `${t.pcb_trace_id}_via${i}`, x: p.x, y: p.y,
    outer_diameter: srj.minViaDiameter ?? 0.4, hole_diameter: srj.minViaHoleDiameter ?? 0.2,
    layers: ["top", ...Array.from({ length: (srj.layerCount ?? 4) - 2 }, (_, i) => `inner${i + 1}`), "bottom"], connection_name: t.connection_name,
  })),
)
writeFileSync(outPath, JSON.stringify([...circuit.filter((e: any) => !e.type.endsWith("_error")), ...shown, ...vias]))
