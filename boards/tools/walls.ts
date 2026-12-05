// Is there a wall across the board? Rebuilds the copper from a routed
// circuit.json and asks the grid router whether a new trace could still get
// from one cross-section of the board to the next, on any signal layer.
//   bun tools/walls.ts <problem.json> <routed circuit.json> [step_mm=4]
import { readFileSync } from "node:fs"
import { initKiCadRoutingToolsAutorouter, KiCadRoutingToolsAutorouter } from "@tscircuit/krt-wasm"
import { edgeObstacles, traceToObstacles } from "../lib/router"

const [problemPath, routedPath, stepArg] = process.argv.slice(2)
const srj = JSON.parse(readFileSync(problemPath, "utf8"))
const routed = JSON.parse(readFileSync(routedPath, "utf8")).filter((e: any) => e.type === "pcb_trace" && String(e.pcb_trace_id).startsWith("staged_"))
await initKiCadRoutingToolsAutorouter()
const layers = ["top", ...Array.from({ length: (srj.layerCount ?? 4) - 2 }, (_, i) => `inner${i + 1}`), "bottom"]
const via = 0.35
for (const key of ["minViaDiameter", "minViaPadDiameter", "min_via_pad_diameter"]) srj[key] = via
const pour = srj.obstacles.find((o: any) => o.isCopperPour)
const groundName = srj.connections.find((c: any) => pour.connectedTo.includes(c.name)).name
const obstacles = [
  ...srj.obstacles.filter((o: any) => !o.isCopperPour),
  ...edgeObstacles(srj, 0.17, layers),
  ...(srj.traces ?? []).flatMap((t: any) => traceToObstacles(t, [t.connection_name, ...(t.connectsTo ?? [])], via, 0.05, layers)),
  ...routed.flatMap((t: any) => traceToObstacles(t, t.connection_name === groundName ? [] : [t.connection_name], via, 0.05, layers)),
]
const joined = (a: any, b: any) => {
  try {
    new KiCadRoutingToolsAutorouter(
      { ...srj, obstacles, traces: [], connections: [{ name: "probe", pointsToConnect: [a, b] }] },
      { gridStep: 0.05, clearance: 0.1, maxIterations: 400_000, layerCosts: [1, -1, 1, 1], viaCost: 100, hWeight: 1.5 },
    ).solveSync()
    return true
  } catch {
    return false
  }
}
const step = Number(stepArg ?? 4)
const ys = [-5.5, -4, -2.5, -1, 0.5, 2, 3.5, 5, 5.9]
const { minX, maxX } = srj.bounds
const xs: number[] = []
for (let x = minX + 3; x <= maxX - 3; x += step) xs.push(+x.toFixed(2))
// For each cross-section, the heights from which the previous one can be reached.
let open = ys.map((y) => ({ x: xs[0], y }))
console.log(`x = ${xs[0]}: start`)
for (const x of xs.slice(1)) {
  const next: { x: number; y: number }[] = []
  const tags: string[] = []
  for (const y of ys) {
    let how = ""
    for (const layer of layers.slice(2)) {
      const ok = open.some((p) => layers.slice(2).some((from) => joined({ ...p, layer: from, pointId: "a" }, { x, y, layer, pointId: "b" })))
      if (ok) how += layer === "inner2" ? "i" : "b"
    }
    if (how) next.push({ x, y })
    tags.push(`${y}:${how || "-"}`)
  }
  console.log(`x = ${x}: ${tags.join("  ")}`)
  if (!next.length) { console.log("   WALL: nothing at this cross-section can be reached from the previous one"); open = ys.map((y) => ({ x, y })) } else open = next
}
