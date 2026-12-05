// Why did a connection not route? Rebuilds the board's copper from a routing
// result and asks the grid router small questions about it.
//   bun tools/probe.ts <problem.json> <routed circuit.json or .route-cache result> <connection name> [more names]
// For each named connection: can each pair of its points be joined, with the
// normal search limit and with a much larger one; and can each point reach
// open board 2 to 3 mm away.
import { readFileSync } from "node:fs"
import { initKiCadRoutingToolsAutorouter, KiCadRoutingToolsAutorouter } from "@tscircuit/krt-wasm"
import { edgeObstacles, traceToObstacles } from "../lib/router"

const [problemPath, resultPath, ...names] = process.argv.slice(2)
const srj = JSON.parse(readFileSync(problemPath, "utf8"))
// Either a result from .route-cache or a routed circuit.json from tools/route_offline.ts.
const loaded = JSON.parse(readFileSync(resultPath, "utf8"))
const result = Array.isArray(loaded) ? { traces: loaded.filter((e: any) => e.type === "pcb_trace" && String(e.pcb_trace_id).startsWith("staged_")) } : loaded
await initKiCadRoutingToolsAutorouter()
const layers = ["top", ...Array.from({ length: (srj.layerCount ?? 4) - 2 }, (_, i) => `inner${i + 1}`), "bottom"]
const via = 0.35
for (const key of ["minViaDiameter", "minViaPadDiameter", "min_via_pad_diameter"]) srj[key] = via
const pour = srj.obstacles.find((o: any) => o.isCopperPour)
const groundName = srj.connections.find((c: any) => pour.connectedTo.includes(c.name)).name
const pads = srj.obstacles.filter((o: any) => !o.isCopperPour && o.layers.length === 1 && o.layers[0] !== "inner2" && o.connectedTo.length > 0)
const obstacles = [
  ...srj.obstacles.filter((o: any) => !o.isCopperPour),
  ...edgeObstacles(srj, 0.17, layers),
  ...pads.map((o: any) => ({ ...o, layers: ["inner1"], connectedTo: [] })),
  ...(srj.traces ?? []).flatMap((t: any) => traceToObstacles(t, [t.connection_name, ...(t.connectsTo ?? [])], via, 0.05, layers)),
  ...result.traces.flatMap((t: any) => traceToObstacles(t, t.connection_name === groundName ? [] : [t.connection_name], via, 0.05, layers)),
]
const ask = (c: any, a: any, b: any, maxIterations: number, extra: Record<string, unknown> = {}) => {
  const t0 = Date.now()
  try {
    const out = new KiCadRoutingToolsAutorouter(
      { ...srj, obstacles, traces: [], connections: [{ ...c, pointsToConnect: [a, b] }] },
      { gridStep: 0.05, clearance: 0.1, maxIterations, layerCosts: [10, -1, 1, 1], viaCost: 1000, hWeight: 1, ...extra },
    ).solveSync() as any[]
    const n = out.flatMap((t) => t.route).filter((q: any) => q.route_type === "via").length
    return `yes (${n} vias, ${((Date.now() - t0) / 1000).toFixed(1)} s)`
  } catch {
    return `NO (${((Date.now() - t0) / 1000).toFixed(1)} s)`
  }
}
const at = (p: any) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)})`
for (const name of names) {
  const c = srj.connections.find((c: any) => c.name === name)
  if (!c) { console.log(name, "not in the problem"); continue }
  console.log(`\n${name}`)
  const pts = c.pointsToConnect
  for (const p of pts) {
    const reach = [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [2, 2], [-2, -2], [2, -2], [-2, 2]]
      .map(([dx, dy]) => ask(c, p, { x: p.x + dx, y: p.y + dy, layer: "inner2", pointId: "probe" }, 300_000))
      .filter((r) => r.startsWith("yes")).length
    console.log(`  ${at(p)} ${p.layer}: reaches ${reach} of 8 spots 2.5 mm away on the inner signal layer`)
  }
  for (let i = 1; i < pts.length; i++) {
    console.log(`  ${at(pts[0])} to ${at(pts[i])}: limit 1.5M ${ask(c, pts[0], pts[i], 1_500_000)}, limit 30M ${ask(c, pts[0], pts[i], 30_000_000)}, limit 30M greedy ${ask(c, pts[0], pts[i], 30_000_000, { hWeight: 2 })}`)
  }
}
