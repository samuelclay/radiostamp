import { createHash } from "node:crypto"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import {
  initKiCadRoutingToolsAutorouter,
  KiCadRoutingToolsAutorouter,
} from "@tscircuit/krt-wasm"

// ROUTING ADAPTER.
//
// The stock tscircuit router does not converge on a board this dense. The
// router used here is the grid router that ships with tscircuit (a port of
// KiCad Routing Tools). It is fast and keeps every trace on a fine grid, but
// on its own it
//   - gives up on the whole board if one connection has no route,
//   - ignores traces that are already on the board,
//   - ignores the board outline, and
//   - cannot put a via through a ground plane.
//
// This file works around those four things. It routes one connection at a
// time and turns everything already routed (the hand-drawn traces included)
// into obstacles for the next one:
//
//   0. the short hops from a chip pin to the part beside it, without vias,
//      then a fan-out via for every other chip pin, in two staggered rows
//   1. short local links (crystals, decoupling, pull-ups)
//   2. one via to the ground plane for every ground pad that needs one
//   3. everything else, shortest first
//
// A connection that then has no route left takes one anyway: the traces in
// its way are taken off and go back in the queue (rip-up and re-route). The plane
// layer is closed to signals, and no via is placed in or against a solder
// pad. What still cannot be routed is reported by name and left out.

type Point = { x: number; y: number; layer: string; pointId?: string; pcb_port_id?: string }
type Connection = { name: string; pointsToConnect: Point[]; width?: number; nominalTraceWidth?: number }
type Obstacle = {
  /** Set on temporary reservations so they can be released again. */
  tag?: string
  /** Set on the copper of a routed item, so the item can be taken off again. */
  item?: string
  type: "rect"
  layers: string[]
  center: { x: number; y: number }
  width: number
  height: number
  connectedTo: string[]
  isCopperPour?: boolean
}
type RoutePoint =
  | { route_type: "wire"; x: number; y: number; width: number; layer: string }
  | { route_type: "via"; x: number; y: number; from_layer: string; to_layer: string }
type Trace = { type: "pcb_trace"; pcb_trace_id: string; source_trace_id?: string; connection_name: string; route: RoutePoint[]; connectsTo?: string[] }
type RouteJson = {
  layerCount: number
  bounds: { minX: number; maxX: number; minY: number; maxY: number }
  obstacles: Obstacle[]
  connections: Connection[]
  traces?: Trace[]
  outline?: { x: number; y: number }[]
  minViaDiameter?: number
  minBoardEdgeClearance?: number
  [key: string]: unknown
}

export type StagedOptions = {
  /** Routing grid, mm. */
  gridStep?: number
  /** Copper-to-copper clearance, mm. */
  clearance?: number
  /** Connections spanning less than this (mm) are routed first, on the pads' own layer if possible. */
  localSpan?: number
  /** Connections spanning more than this (mm) are steered off the top layer. */
  longSpan?: number
  /** Around a stuck connection's ends, how far (mm) to look for traces to push aside; tried in turn. */
  pushRadii?: number[]
  /** The most routed items one stuck connection may displace. */
  maxVictims?: number
  /** How often one item may be displaced before it is left alone. */
  maxPushesPerItem?: number
  /** Time limit for the rip-up stage, seconds. */
  maxSeconds?: number
  /** Route short pin-to-neighbour links on the top layer before everything else. */
  pinsFirst?: boolean
  /** Keep the lower layers under each big chip for that chip's own links. */
  chipZones?: boolean
  /** Keep each pin's way out of its fan-out via free until its link is routed. */
  keepExits?: boolean
  /** Item keys to route before all others (set by the rounds; see routeStaged). */
  first?: string[]
  /** Whole runs; each one starts with what the runs before it could not route. */
  rounds?: number
  /** Per layer, for runs longer than localSpan: 0 = along x, 1 = along y, 255 = no preference. */
  layerDirections?: number[]
  /** Cost of each step against a layer's direction (a straight step costs 1000). */
  directionCost?: number
  /** How long (mm, x plus y) such a link may be. */
  pinSpan?: number
  /** Allow vias inside solder pads of their own net (needs filled and capped vias from the board house). */
  viaInPad?: boolean
  /** Give every chip pin a fan-out via before routing (see fanOut). */
  escapes?: boolean
  /** Extra clearance around vias beyond `clearance`, mm. */
  viaExtraClearance?: number
  /** Starting order: any of "local", "ground", "rest", "rest-long-first". */
  stages?: string[]
  /** Print one line per stage and per failure. */
  log?: boolean
}

export type StagedResult = {
  traces: Trace[]
  failed: { name: string; stage: string; points: Point[] }[]
  skipped: string[]
  groundVias: number
}

const layerNames = (count: number) => [
  "top",
  ...Array.from({ length: count - 2 }, (_, i) => `inner${i + 1}`),
  "bottom",
]

const span = (c: Connection) => {
  const xs = c.pointsToConnect.map((p) => p.x)
  const ys = c.pointsToConnect.map((p) => p.y)
  return Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys)
}

/** Rectangles covering a routed trace, so later connections keep clear of it. */
export const traceToObstacles = (trace: Trace, owner: string[], viaDiameter: number, step: number, allLayers: string[]): Obstacle[] => {
  const out: Obstacle[] = []
  const rect = (x: number, y: number, w: number, h: number, layers: string[]) =>
    out.push({ type: "rect", layers, center: { x, y }, width: w, height: h, connectedTo: owner })
  const r = trace.route
  for (let i = 0; i < r.length; i++) {
    const a = r[i]
    if (a.route_type === "via") {
      rect(a.x, a.y, viaDiameter, viaDiameter, allLayers)
      continue
    }
    const b = r[i + 1]
    if (!b || b.route_type !== "wire" || b.layer !== a.layer) continue
    const dx = b.x - a.x
    const dy = b.y - a.y
    const w = a.width
    if (Math.abs(dx) < 1e-6 || Math.abs(dy) < 1e-6) {
      rect((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(dx) + w, Math.abs(dy) + w, [a.layer])
    } else {
      // A sloped segment becomes a row of overlapping squares.
      const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / step))
      for (let k = 0; k <= n; k++) rect(a.x + (dx * k) / n, a.y + (dy * k) / n, w, w, [a.layer])
    }
  }
  return out
}

/** Rectangles covering everything within `inset` of the board edge, and everything outside it. */
export const edgeObstacles = (srj: RouteJson, inset: number, allLayers: string[]): Obstacle[] => {
  const poly = srj.outline
  if (!poly || poly.length < 3) return []
  const { minX, maxX, minY, maxY } = srj.bounds
  const cell = 0.05
  const edges = poly.map((p, i) => [p, poly[(i + 1) % poly.length]] as const)
  const inside = (x: number, y: number) => {
    let c = false
    for (const [a, b] of edges)
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c
    return c
  }
  const distance = (x: number, y: number) => {
    let best = Infinity
    for (const [a, b] of edges) {
      const vx = b.x - a.x
      const vy = b.y - a.y
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (y - a.y) * vy) / (vx * vx + vy * vy || 1)))
      best = Math.min(best, Math.hypot(x - a.x - t * vx, y - a.y - t * vy))
    }
    return best
  }
  // A cell is open only if all four of its corners are inside and far enough
  // from the edge. Corners are shared between cells, so each is tested once.
  const nx = Math.round((maxX - minX) / cell)
  const ny = Math.round((maxY - minY) / cell)
  const ok = new Uint8Array((nx + 1) * (ny + 1))
  for (let j = 0; j <= ny; j++)
    for (let i = 0; i <= nx; i++) {
      const x = minX + i * cell
      const y = minY + j * cell
      ok[j * (nx + 1) + i] = inside(x, y) && distance(x, y) >= inset - 1e-9 ? 1 : 0
    }
  const openCell = (i: number, j: number) =>
    ok[j * (nx + 1) + i] && ok[j * (nx + 1) + i + 1] && ok[(j + 1) * (nx + 1) + i] && ok[(j + 1) * (nx + 1) + i + 1]

  const rows: { y: number; h: number; runs: [number, number][] }[] = []
  for (let j = 0; j < ny; j++) {
    const y = minY + j * cell
    const runs: [number, number][] = []
    let start: number | null = null
    for (let i = 0; i < nx; i++) {
      const x = minX + i * cell
      const blocked = !openCell(i, j)
      if (blocked && start === null) start = x
      if (!blocked && start !== null) {
        runs.push([start, x])
        start = null
      }
    }
    if (start !== null) runs.push([start, maxX])
    const last = rows[rows.length - 1]
    const same =
      last &&
      last.runs.length === runs.length &&
      last.runs.every((r, i) => Math.abs(r[0] - runs[i][0]) < 1e-6 && Math.abs(r[1] - runs[i][1]) < 1e-6)
    if (same) last.h += cell
    else rows.push({ y, h: cell, runs })
  }
  return rows.flatMap((row) =>
    row.runs.map(([x0, x1]) => ({
      type: "rect" as const,
      layers: allLayers,
      center: { x: (x0 + x1) / 2, y: row.y + row.h / 2 },
      width: x1 - x0,
      height: row.h,
      connectedTo: [],
    })),
  )
}

const routeOnce = async (input: RouteJson, options: StagedOptions = {}): Promise<StagedResult> => {
  const opt = {
    gridStep: 0.05,
    clearance: 0.1,
    localSpan: 3,
    longSpan: 10,
    stages: ["local", "ground", "rest"],
    viaExtraClearance: 0.025,
    escapes: true,
    pinsFirst: true,
    chipZones: true,
    directionCost: 300,
    pinSpan: 4,
    viaInPad: false,
    pushRadii: [1.5, 3, 6],
    maxVictims: 8,
    maxPushesPerItem: 5,
    maxSeconds: 900,
    log: true,
    ...options,
  }
  await initKiCadRoutingToolsAutorouter()
  const srj: RouteJson = JSON.parse(JSON.stringify(input))
  const layers = layerNames(srj.layerCount)
  // JLCPCB wants 0.2 mm from a via's hole to any other copper. With a 0.075 mm
  // ring that is 0.125 mm from the via pad, a little more than the 0.1 mm
  // kept everywhere else, so the router is told vias are that much larger.
  const viaDiameter = (srj.minViaDiameter ?? 0.4) + 2 * opt.viaExtraClearance
  for (const key of ["minViaDiameter", "minViaPadDiameter", "min_via_pad_diameter"]) srj[key] = viaDiameter
  const say = (...a: unknown[]) => opt.log && console.log("[route]", ...a)

  // The ground plane: found from its pour. Its layer is closed to signals,
  // and the pour itself is not handed to the router (it would block vias).
  const pour = srj.obstacles.find((o) => o.isCopperPour)
  const planeLayer = pour?.layers[0]
  const ground = pour && srj.connections.find((c) => pour.connectedTo.includes(c.name))
  const spareLayer = layers.find((l) => l !== "top" && l !== "bottom" && l !== planeLayer)
  const edgeInset = Math.max(0, (srj.minBoardEdgeClearance ?? 0.25) - opt.clearance) + 0.02
  const fixed: Obstacle[] = [
    ...srj.obstacles.filter((o) => !o.isCopperPour),
    ...edgeObstacles(srj, edgeInset, layers),
  ]

  // No via in or against a solder pad: every pad casts a "shadow" on a layer
  // that is closed during that search. Traces never see it; vias, which pass
  // through every layer, do.
  const pads = srj.obstacles.filter(
    (o) => !o.isCopperPour && o.layers.length === 1 && (o.layers[0] === "top" || o.layers[0] === "bottom") && o.connectedTo.length > 0,
  )
  const shadow = (layer: string | undefined): Obstacle[] =>
    layer ? pads.map((o) => ({ type: "rect", layers: [layer], center: o.center, width: o.width, height: o.height, connectedTo: [] })) : []
  // (With viaInPad, a via may sit in a pad of its own net: no shadows.)
  const signalShadows = opt.viaInPad ? [] : shadow(planeLayer)
  const groundShadows = opt.viaInPad ? [] : shadow(spareLayer)

  // Hand-drawn traces: obstacles for everyone else, and a record of what is
  // already joined.
  const parent = new Map<string, string>()
  const find = (id: string): string => {
    if (!parent.has(id)) parent.set(id, id)
    const up = parent.get(id)!
    if (up === id) return id
    const root = find(up)
    parent.set(id, root)
    return root
  }
  const idOf = (p: Point) => p.pcb_port_id ?? p.pointId ?? `${p.x},${p.y},${p.layer}`
  for (const t of srj.traces ?? []) {
    const ends = t.connectsTo ?? []
    for (let i = 1; i < ends.length; i++) parent.set(find(ends[0]), find(ends[i]))
    fixed.push(...traceToObstacles(t, [t.connection_name, ...ends], viaDiameter, opt.gridStep, layers))
  }

  // Leave out what the hand-drawn traces already join; where they join part
  // of a net, route between the joined groups.
  const skipped: string[] = []
  const signals: Connection[] = []
  for (const c of srj.connections) {
    if (c === ground) continue
    // One point per joined group: the one on the biggest pad (a capacitor
    // pad rather than the chip pin a hand-drawn trace ties it to).
    const size = (p: Point) => {
      const pad = pads.find((o) => o.layers[0] === p.layer && Math.abs(o.center.x - p.x) < 1e-3 && Math.abs(o.center.y - p.y) < 1e-3)
      return pad ? Math.min(pad.width, pad.height) : 0
    }
    const best = new Map<string, Point>()
    for (const p of c.pointsToConnect) {
      const root = find(idOf(p))
      const had = best.get(root)
      if (!had || size(p) > size(had)) best.set(root, p)
    }
    const points = [...best.values()]
    if (points.length < 2) skipped.push(c.name)
    else signals.push({ ...c, pointsToConnect: points })
  }
  signals.sort((a, b) => span(a) - span(b))

  // Ground pads that still need a via: one per group of pads the hand-drawn
  // traces tie together, unless a hand-placed via already sits in the group.
  const groundPads: Point[] = []
  if (ground && planeLayer) {
    const handVias = srj.obstacles.filter((o) => o.layers.length > 1 && o.connectedTo.some((id) => id.startsWith("pcb_via")))
    const grounded = new Set<string>()
    const padAt = (p: Point) =>
      pads.find((o) => o.layers[0] === p.layer && Math.abs(o.center.x - p.x) < 1e-3 && Math.abs(o.center.y - p.y) < 1e-3)
    for (const p of ground.pointsToConnect) {
      const pad = padAt(p)
      if (pad && handVias.some((v) => Math.abs(v.center.x - pad.center.x) <= pad.width / 2 && Math.abs(v.center.y - pad.center.y) <= pad.height / 2))
        grounded.add(find(idOf(p)))
    }
    // ...or if a hand-drawn trace from it ends in a via.
    for (const t of srj.traces ?? [])
      if (t.route.some((q) => q.route_type === "via")) for (const end of t.connectsTo ?? []) grounded.add(find(end))
    for (const p of ground.pointsToConnect) {
      const root = find(idOf(p))
      if (grounded.has(root)) continue
      grounded.add(root)
      groundPads.push(p)
    }
  }

  type Item = { key: string; signal?: Connection; pad?: Point }
  // A net with more than two points is routed one link at a time, along its
  // shortest spanning tree. Handed to the router whole, one unreachable pin
  // would leave all of the net (a supply rail with 26 pads, say) unrouted.
  const links: Connection[] = signals
    .flatMap((c) => {
      const pts = c.pointsToConnect
      if (pts.length <= 2) return [c]
      const far = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)
      const inTree = [0]
      const out: Connection[] = []
      while (inTree.length < pts.length) {
        let pick = { from: 0, to: -1, d: Infinity }
        for (const i of inTree)
          for (let j = 0; j < pts.length; j++)
            if (!inTree.includes(j) && far(pts[i], pts[j]) < pick.d) pick = { from: i, to: j, d: far(pts[i], pts[j]) }
        inTree.push(pick.to)
        out.push({ ...c, pointsToConnect: [pts[pick.from], pts[pick.to]] })
      }
      return out
    })
    .sort((a, b) => span(a) - span(b))
  const linkCount = new Map<string, number>()
  const item = (c: Connection): Item => {
    const n = (linkCount.get(c.name) ?? 0) + 1
    linkCount.set(c.name, n)
    return { key: n === 1 ? c.name : `${c.name}#${n}`, signal: c }
  }

  const isChipPin = (p: Point) => {
    const pad = pads.find((o) => o.layers[0] === p.layer && Math.abs(o.center.x - p.x) < 1e-3 && Math.abs(o.center.y - p.y) < 1e-3)
    if (!pad) return false
    const narrow = Math.min(pad.width, pad.height)
    return narrow <= 0.3 && Math.max(pad.width, pad.height) >= 1.7 * narrow
  }
  const chipPads = pads.filter((o) => Math.min(o.width, o.height) <= 0.3 && Math.max(o.width, o.height) >= 1.7 * Math.min(o.width, o.height))
  // The area under each big chip is kept for that chip's own links. Left
  // open, long runs to other parts take the short way under it, hug its pin
  // rows on both lower layers and fence its pins in.
  const zones: { x0: number; x1: number; y0: number; y1: number }[] = []
  if (opt.chipZones && process.env.ROUTE_ZONES !== "0") {
    const left = new Set(chipPads)
    while (left.size) {
      const group: Obstacle[] = []
      const todo = [left.values().next().value as Obstacle]
      left.delete(todo[0])
      while (todo.length) {
        const a = todo.pop()!
        group.push(a)
        for (const b of [...left])
          if (a.layers[0] === b.layers[0] && Math.hypot(a.center.x - b.center.x, a.center.y - b.center.y) < 1.5) {
            left.delete(b)
            todo.push(b)
          }
      }
      const zone = {
        x0: Math.min(...group.map((o) => o.center.x - o.width / 2)),
        x1: Math.max(...group.map((o) => o.center.x + o.width / 2)),
        y0: Math.min(...group.map((o) => o.center.y - o.height / 2)),
        y1: Math.max(...group.map((o) => o.center.y + o.height / 2)),
      }
      if (group.length >= 16 && zone.x1 - zone.x0 > 2.5 && zone.y1 - zone.y0 > 2.5) zones.push(zone)
    }
    say(`chip zones: ${zones.map((z) => `(${((z.x0 + z.x1) / 2).toFixed(1)}, ${((z.y0 + z.y1) / 2).toFixed(1)})`).join(" ")}`)
  }
  const lowerLayers = layers.filter((l) => l !== "top" && l !== planeLayer)
  /** The zones a link has no pin in, as obstacles on the lower layers. */
  const closedZones = (c: Connection): Obstacle[] =>
    zones
      .filter((z) => !c.pointsToConnect.some((p) => p.x > z.x0 && p.x < z.x1 && p.y > z.y0 && p.y < z.y1))
      .map((z) => ({ type: "rect", layers: lowerLayers, center: { x: (z.x0 + z.x1) / 2, y: (z.y0 + z.y1) / 2 }, width: z.x1 - z.x0, height: z.y1 - z.y0, connectedTo: [] }))
  const linkItems = links.map(item)
  const stage: Record<string, Item[]> = {
    local: linkItems.filter((it) => span(it.signal!) < opt.localSpan),
    ground: groundPads.map((p) => ({ key: `ground@${p.x.toFixed(2)},${p.y.toFixed(2)},${p.layer}`, pad: p })),
    rest: linkItems.filter((it) => span(it.signal!) >= opt.localSpan),
    // the board-length runs on their own (they are also in "rest")
    long: linkItems.filter((it) => span(it.signal!) >= 18),
    // the same, longest first
    "rest-long-first": linkItems.filter((it) => span(it.signal!) >= opt.localSpan).reverse(),
  }
  // Items named in opt.first (those an earlier round could not route) go
  // before everything else, in that order.
  const byKey = new Map([...linkItems, ...stage.ground].map((it) => [it.key, it]))
  const firstItems = (opt.first ?? []).map((key) => byKey.get(key)).filter((it): it is Item => !!it)
  const initial: Item[] = [...firstItems, ...opt.stages.flatMap((name) => stage[name] ?? [])]

  // ---- State: what is on the board so far ----
  type Laid = { item: Item; traces: Trace[]; obstacles: Obstacle[]; box: [number, number, number, number] }
  type Escape = { stub: RoutePoint[]; via: RoutePoint; exitLayer: string }
  let obstacles: Obstacle[] = [...fixed]
  let laid = new Map<string, Laid>()
  // pad id -> the pin's fan-out (stub and via)
  let escaped = new Map<string, Escape>()
  const near = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y) < 1e-3
  const nameOf = (it: Item) => (it.pad ? ground!.name : it.signal!.name)
  // A square on the plane layer: no via can be placed on or against it.
  const noViaAt = (q: { x: number; y: number }): Obstacle => ({ type: "rect", layers: [planeLayer!], center: { x: q.x, y: q.y }, width: 0.25, height: 0.25, connectedTo: [] })
  // Hand-placed vias get the same guard: the router would put a via of the
  // same net right against one (holes need 0.2 mm between them).
  if (planeLayer) {
    for (const t of srj.traces ?? []) for (const q of t.route) if (q.route_type === "via") obstacles.push(noViaAt(q))
    for (const o of srj.obstacles) if (o.layers.length > 1 && o.connectedTo.some((id) => id.startsWith("pcb_via"))) obstacles.push(noViaAt(o.center))
  }

  const solve = (connection: Connection, layerCosts: number[], shadows: Obstacle[], extra: Record<string, unknown>, against: Obstacle[]) => {
    try {
      return new KiCadRoutingToolsAutorouter(
        { ...srj, obstacles: [...against, ...shadows], connections: [connection], traces: [] } as never,
        { gridStep: opt.gridStep, clearance: opt.clearance, maxIterations: 1_500_000, layerCosts, ...extra },
      ).solveSync() as unknown as Trace[]
    } catch {
      return null
    }
  }

  /** True if these rectangles keep their distance from all copper of other nets. */
  const isClear = (rects: Obstacle[], name: string) => {
    const gap = opt.clearance - 1e-6
    return !obstacles.some(
      (o) =>
        !o.connectedTo.includes(name) &&
        rects.some(
          (m) =>
            Math.abs(o.center.x - m.center.x) - (o.width + m.width) / 2 < gap &&
            Math.abs(o.center.y - m.center.y) - (o.height + m.height) / 2 < gap &&
            o.layers.some((layer) => m.layers.includes(layer)),
        ),
    )
  }

  /**
   * Fan one chip pin out: a straight stub outward along the pin's own axis
   * and a via, in one of two staggered rows (every other pin in the near row,
   * the rest half a millimetre further out). Laid as real copper. A regular
   * pattern matters: left to itself, the router puts each via wherever is
   * shortest, and the neighbouring pins are fenced in.
   *
   * Near-row vias leave on the inner signal layer, passing between the
   * far-row vias; far-row vias leave on the opposite outer layer. That way
   * out is held free until the pin's connection has been routed.
   */
  const fanouts: Trace[] = []
  const traceWidth = (srj.nominalTraceWidth as number) ?? 0.13
  const fanOut = (point: Point, name: string) => {
    const pad = pads.find((o) => o.layers[0] === point.layer && near(o.center, point))
    if (!pad || !spareLayer) return
    const upright = pad.width < pad.height // the pad's long side runs along y
    const along = (o: { x: number; y: number }) => (upright ? o.x : o.y)
    const across = (o: { x: number; y: number }) => (upright ? o.y : o.x)
    // The other pins of the same chip: outward is away from their middle.
    const mates = chipPads.filter((o) => o.layers[0] === point.layer && Math.hypot(o.center.x - point.x, o.center.y - point.y) < 4.5)
    const middle = mates.reduce((sum, o) => sum + across(o.center), 0) / mates.length
    const out = across(point) >= middle ? 1 : -1
    const row = mates.filter((o) => Math.abs(across(o.center) - across(point)) < 0.05 && Math.abs(along(o.center) - along(point)) > 0.05)
    const pitch = row.length ? Math.min(...row.map((o) => Math.abs(along(o.center) - along(point)))) : 0.4
    const prefer = ((Math.round(along(point) / pitch) % 2) + 2) % 2
    const tip = Math.max(pad.width, pad.height) / 2
    const other = point.layer === "top" ? "bottom" : "top"
    const at = (d: number) => (upright ? { x: point.x, y: +(point.y + out * d).toFixed(3) } : { x: +(point.x + out * d).toFixed(3), y: point.y })
    const wire = (p: { x: number; y: number }, layer: string): RoutePoint => ({ route_type: "wire", x: p.x, y: p.y, width: traceWidth, layer })
    const rects = (route: RoutePoint[]) =>
      traceToObstacles({ type: "pcb_trace", pcb_trace_id: "", connection_name: name, route }, [name], viaDiameter, opt.gridStep, layers)
    for (const [rowIndex, extra] of [[prefer, 0], [1 - prefer, 0], [prefer, 1], [1 - prefer, 1], [prefer, 2]]) {
      const site = at(tip + 0.3 + rowIndex * 0.5 + extra)
      const exitLayer = rowIndex === 0 ? spareLayer : other
      const via: RoutePoint = { route_type: "via", x: site.x, y: site.y, from_layer: point.layer, to_layer: exitLayer }
      const copper: RoutePoint[] = [wire(point, point.layer), wire(site, point.layer), via]
      const wayOut: RoutePoint[] = [wire(site, exitLayer), wire(at(tip + 1.4 + extra), exitLayer)]
      const mine = [...rects(copper), ...rects(wayOut)]
      const inPad = signalShadows.some((o) => Math.abs(o.center.x - site.x) - o.width / 2 < viaDiameter / 2 + 0.05 && Math.abs(o.center.y - site.y) - o.height / 2 < viaDiameter / 2 + 0.05)
      if (process.env.ROUTE_DEBUG === "2") {
        const gap = opt.clearance - 1e-6
        const hit = obstacles.find((o) => !o.connectedTo.includes(name) && mine.some((m) => Math.abs(o.center.x - m.center.x) - (o.width + m.width) / 2 < gap && Math.abs(o.center.y - m.center.y) - (o.height + m.height) / 2 < gap && o.layers.some((l) => m.layers.includes(l))))
        if (hit || inPad) say(`    (${point.x.toFixed(2)}, ${point.y.toFixed(2)}) site (${site.x}, ${site.y}) row ${rowIndex}+${extra}: ${hit ? `hits ${hit.width.toFixed(2)}x${hit.height.toFixed(2)} at (${hit.center.x.toFixed(2)}, ${hit.center.y.toFixed(2)}) ${hit.layers.join("/")} ${hit.tag ?? hit.item ?? hit.connectedTo.slice(0, 2).join(",")}` : "in a pad's shadow"}`)
      }
      if (!isClear(mine, name)) continue
      // Not in or against a pad either (of any net).
      if (inPad) continue
      obstacles.push(...rects(copper), ...rects(wayOut).map((o) => ({ ...o, tag: `${name}@${idOf(point)}` })))
      if (planeLayer) obstacles.push(noViaAt(site))
      fanouts.push({ type: "pcb_trace", pcb_trace_id: "", connection_name: name, route: copper })
      escaped.set(idOf(point), { stub: copper.slice(0, 2), via, exitLayer })
      return
    }
  }

  // For the report: the last reason each item found no route.

  const why = new Map<string, string>()

  /** A route for one signal, starting from the given via sites where there are any. */
  // Longer runs keep to one direction per layer (0 = along the board,
  // 1 = across, 255 = either). Without it the router cuts corners with long
  // diagonals on every layer, and two of those crossing wall the board off.
  const lanes = opt.layerDirections ? { layerDirectionPreferences: opt.layerDirections, directionPreferenceCost: opt.directionCost } : {}
  const planSignal = (it: Item, against: Obstacle[], starts: (Escape | undefined)[]): Trace[] | null => {
    {
      const signal = it.signal!
      const c: Connection = {
        ...signal,
        pointsToConnect: signal.pointsToConnect.map((p, i) => {
          const e = starts[i]
          return e ? { ...p, x: e.via.x, y: e.via.y, layer: e.exitLayer } : p
        }),
      }
      const length = span(c)
      // Short links stay on the parts' layer; long runs are steered below it.
      // (The router's default via cost is so high that it never leaves the
      // top layer; 1000 is about what 1 mm of trace costs.)
      const isLocal = length < opt.localSpan
      const topCost = isLocal ? 1 : length < opt.longSpan ? 4 : 10
      const costs = layers.map((l) => (l === planeLayer ? -1 : l === "top" ? topCost : 1))
      // The router lets a net's own vias touch each other. A real board does
      // not: holes need 0.2 mm between them. So no via beside an escape via,
      // and a route with two of its vias too close is searched again.
      const guards = planeLayer ? starts.filter((e) => !!e).map((e) => noViaAt(e!.via)) : []
      for (let tries = 0; tries < 4; tries++) {
        const found = solve(c, costs, [...signalShadows, ...guards, ...closedZones(signal)], isLocal ? { viaCost: 10_000 } : { viaCost: 1_000, hWeight: 1, ...lanes }, against)
        if (!found) {
          why.set(it.key, tries ? `no route once ${tries} of its own vias were told to move apart` : starts.some((e) => !!e) ? "no route from its fan-out vias" : "no route")
          return null
        }
        const vias = found.flatMap((t) => t.route).filter((q) => q.route_type === "via")
        const clash = vias.find((v, i) => vias.some((w, j) => j > i && !near(v, w) && Math.hypot(v.x - w.x, v.y - w.y) < 0.4))
        if (clash && planeLayer) {
          guards.push(noViaAt(clash))
          continue
        }
        return found
      }
      why.set(it.key, "its own vias kept landing against each other")
      return null
    }
  }

  /** Find a route for one item against the given obstacles. Changes nothing. */
  const plan = (it: Item, against: Obstacle[]): Trace[] | null => {
    if (it.signal) {
      // From the pins' fan-out vias: first on the layer each one leaves on,
      // then on the other signal layer, and last from the pads themselves.
      const sites = it.signal.pointsToConnect.map((p) => escaped.get(idOf(p)))
      // A pin with no fan-out via, already joined to the part beside it by a
      // short hop: the link may start from that part's pad instead.
      const moved = it.signal.pointsToConnect.map((p, i) => (!sites[i] && hopMate.has(idOf(p)) && laid.has(it.key) === false ? hopMate.get(idOf(p))! : p))
      const fromMates = (): Trace[] | null =>
        moved.some((p, i) => p !== it.signal!.pointsToConnect[i]) && !(near(moved[0], moved[1]) && moved[0].layer === moved[1].layer)
          ? planSignal({ ...it, signal: { ...it.signal!, pointsToConnect: moved } }, against, sites)
          : null
      if (!sites.some((e) => !!e)) return planSignal(it, against, sites) ?? fromMates()
      const swapped = sites.map((e) => e && { ...e, exitLayer: e.exitLayer === spareLayer ? (e.via.from_layer === "top" ? "bottom" : "top") : spareLayer! })
      return planSignal(it, against, sites) ?? planSignal(it, against, swapped) ?? planSignal(it, against, sites.map(() => undefined)) ?? fromMates()
    }
    if (it.pad && ground && planeLayer) {
      const p = it.pad
      // Only the pad's own layer and the plane are open, so the via lands
      // beside the pad. The plane target is under the pad; where there is no
      // plane there (the antenna window), nearby targets are tried.
      const costs = layers.map((l) => (l === p.layer || l === planeLayer ? 1 : -1))
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) {
        const drop: Connection = {
          ...ground,
          pointsToConnect: [p, { x: p.x + dx, y: p.y + dy, layer: planeLayer, pointId: `plane_${it.key}` }],
        }
        const found = solve(drop, costs, groundShadows, { viaCost: 1 }, against)
        if (!found) continue
        // Keep the stub and its first via: there the plane is reached, and
        // the plane is the rest of the route. (The search may come back up
        // and go down again further on; none of that is wanted.)
        const [t] = found
        // Start at the pad (the search may return either end first).
        const from = (q: RoutePoint) => Math.hypot(q.x - p.x, q.y - p.y) + (q.route_type === "wire" && q.layer === p.layer ? 0 : 100)
        if (from(t.route[t.route.length - 1]) < from(t.route[0])) t.route = [...t.route].reverse()
        const upTo = t.route.findIndex((q) => q.route_type === "via")
        if (upTo < 0) continue
        return [
          {
            ...t,
            route: t.route
              .slice(0, upTo + 1)
              .filter((q) => q.route_type === "via" || q.layer !== planeLayer)
              .map((q) => (q.route_type === "via" ? { ...q, from_layer: p.layer, to_layer: p.layer === "top" ? "bottom" : "top" } : q)),
          },
        ]
      }
    }
    return null
  }

  /** Put a planned route on the board. */
  const commit = (it: Item, found: Trace[]) => {
    const name = nameOf(it)
    // Ground copper has no owner, so later ground vias keep their distance
    // from it instead of landing on top of it.
    const owner = it.pad ? [] : [name]
    const traces = found.map((t) => ({ ...t, connection_name: name }))
    const mine: Obstacle[] = traces.flatMap((t) => traceToObstacles(t, owner, viaDiameter, opt.gridStep, layers))
    if (it.signal) {
      const mineNow = new Set(it.signal.pointsToConnect.map((p) => `${name}@${idOf(p)}`))
      obstacles = obstacles.filter((o) => !o.tag || !mineNow.has(o.tag))
      if (planeLayer) for (const q of traces.flatMap((t) => t.route)) if (q.route_type === "via") mine.push(noViaAt(q))
    }
    for (const o of mine) o.item = it.key
    obstacles.push(...mine)
    const box: Laid["box"] = [
      Math.min(...mine.map((o) => o.center.x - o.width / 2)),
      Math.max(...mine.map((o) => o.center.x + o.width / 2)),
      Math.min(...mine.map((o) => o.center.y - o.height / 2)),
      Math.max(...mine.map((o) => o.center.y + o.height / 2)),
    ]
    laid.set(it.key, { item: it, traces, obstacles: mine, box })
  }
  const unroute = (key: string) => {
    obstacles = obstacles.filter((o) => o.item !== key)
    laid.delete(key)
  }

  /** Which items already on the board a planned route would touch. */
  const victimsOf = (it: Item, found: Trace[]): string[] => {
    const name = nameOf(it)
    const mine = found.flatMap((t) => traceToObstacles(t, [name], viaDiameter, opt.gridStep, layers))
    const gap = opt.clearance - 1e-6
    const hit: string[] = []
    for (const [key, l] of laid) {
      if (key === it.key) continue
      // Another link of the same net may touch this one.
      if (it.signal && l.item.signal?.name === name) continue
      const [x0, x1, y0, y1] = l.box
      const close = mine.filter(
        (m) => m.center.x + m.width / 2 + gap > x0 && m.center.x - m.width / 2 - gap < x1 && m.center.y + m.height / 2 + gap > y0 && m.center.y - m.height / 2 - gap < y1,
      )
      if (!close.length) continue
      const touches = l.obstacles.some((o) =>
        close.some(
          (m) =>
            Math.abs(o.center.x - m.center.x) - (o.width + m.width) / 2 < gap &&
            Math.abs(o.center.y - m.center.y) - (o.height + m.height) / 2 < gap &&
            o.layers.some((layer) => m.layers.includes(layer)),
        ),
      )
      if (touches) hit.push(key)
    }
    return hit
  }

  // ---- First pass: everything in order ----
  let waiting: Item[] = []
  // Before anything else: the short hops from a chip pin to the part beside
  // it (crystal, reset, decoupling), on the parts' own layer with no via.
  // These are what later traces most easily fence in.
  // chip pin -> the part pad a short hop already joins it to
  const hopMate = new Map<string, Point>()
  const isHop = (it: Item) => {
    const c = it.signal!
    const [a, b] = c.pointsToConnect
    return span(c) < opt.pinSpan && a.layer === b.layer && c.pointsToConnect.some(isChipPin)
  }
  const fanOutLinks = (which: Item[]) => {
    for (const it of which)
      for (const p of it.signal!.pointsToConnect)
        if (isChipPin(p) && !escaped.has(idOf(p))) {
          fanOut(p, it.signal!.name)
          if (process.env.ROUTE_DEBUG && !escaped.has(idOf(p))) say(`  no fan-out for ${it.key} at (${p.x.toFixed(2)}, ${p.y.toFixed(2)})`)
        }
  }
  // Pins with a long way to go get their fan-out via before anything else,
  // so that the short hops beside them cannot take the via sites.
  if (opt.escapes && process.env.ROUTE_FANFIRST !== "0") fanOutLinks(linkItems.filter((it) => !opt.pinsFirst || !isHop(it)))
  if (opt.pinsFirst) {
    let direct = 0
    for (const it of linkItems) {
      const c = it.signal!
      const [a, b] = c.pointsToConnect
      if (!isHop(it)) continue
      const found = solve(c, layers.map((l) => (l === a.layer ? 1 : -1)), [], {}, obstacles)
      // Only if it really is a short hop: a link that has to wind around a
      // row of pins to stay on this layer would fence that row in.
      const run = (found ?? []).flatMap((t) => t.route).reduce((sum, q, i, r) => (i ? sum + Math.hypot(q.x - r[i - 1].x, q.y - r[i - 1].y) : 0), 0)
      if (!found || run > span(c) + 0.6) {
        if (process.env.ROUTE_DEBUG) say(`  no direct link ${it.key}: (${a.x.toFixed(2)}, ${a.y.toFixed(2)}) - (${b.x.toFixed(2)}, ${b.y.toFixed(2)}), ${span(c).toFixed(1)} mm`)
        continue
      }
      commit(it, found)
      if (!isChipPin(a)) hopMate.set(idOf(b), a)
      if (!isChipPin(b)) hopMate.set(idOf(a), b)
      direct++
    }
    say(`pins first: ${direct} direct links`)
  }
  // Then a fan-out via for every chip pin that still has somewhere to go.
  if (opt.escapes) {
    fanOutLinks(linkItems.filter((it) => !laid.has(it.key)))
    say(`fan-out: ${fanouts.length} pins`)
  }
  for (const it of initial) {
    if (laid.has(it.key)) continue
    const found = plan(it, obstacles)
    if (found) commit(it, found)
    else waiting.push(it)
  }
  say(`first pass: ${laid.size} routed, ${waiting.length} left`)
  // Ways out still held now belong to links that found no route. They are
  // given up, so they do not fence in anything else.
  if (!(opt.keepExits || process.env.ROUTE_KEEP === "1")) obstacles = obstacles.filter((o) => !o.tag)

  // ---- Then rip up and re-route ----
  // A connection with no route left takes one anyway, as if the traces
  // around its ends were not there. Whatever it touches is taken off the
  // board and goes back in the queue, to find another way round (or to push
  // in its turn). The state with the fewest connections missing is kept.
  const started = Date.now()
  const ripped = new Map<string, number>()
  const order = (a: Item, b: Item) => (a.pad ? 0 : span(a.signal!)) - (b.pad ? 0 : span(b.signal!))
  const snapshot = () => ({ obstacles: [...obstacles], laid: new Map(laid), escaped: new Map(escaped) })
  let queue = [...waiting].sort(order)
  let parked: Item[] = []
  let best = { missing: queue.length, state: snapshot(), left: [...queue] }
  let steps = 0
  while (queue.length && (Date.now() - started) / 1000 < opt.maxSeconds) {
    const it = queue.shift()!
    steps++
    let found = plan(it, obstacles)
    if (found) commit(it, found)
    else {
      const ends = it.pad ? [it.pad] : it.signal!.pointsToConnect
      for (const radius of opt.pushRadii) {
        const movable = new Set(
          [...laid.values()]
            .filter(
              (l) =>
                (ripped.get(l.item.key) ?? 0) < opt.maxPushesPerItem &&
                ends.some((e) => e.x > l.box[0] - radius && e.x < l.box[1] + radius && e.y > l.box[2] - radius && e.y < l.box[3] + radius),
            )
            .map((l) => l.item.key),
        )
        if (!movable.size) continue
        found = plan(it, obstacles.filter((o) => !o.item || !movable.has(o.item)))
        if (!found) continue
        const victims = victimsOf(it, found).map((key) => laid.get(key)!.item)
        if (victims.length > opt.maxVictims) {
          found = null
          continue
        }
        for (const v of victims) {
          ripped.set(v.key, (ripped.get(v.key) ?? 0) + 1)
          unroute(v.key)
        }
        commit(it, found)
        // The displaced go next, ground vias and short links first.
        queue = [...victims.sort(order), ...queue]
        break
      }
      if (!found) parked.push(it)
    }
    const missing = queue.length + parked.length
    if (missing < best.missing) {
      best = { missing, state: snapshot(), left: [...queue, ...parked] }
      say(`step ${steps}: ${missing} left, ${((Date.now() - started) / 1000).toFixed(0)} s`)
    }
    // When the queue runs dry, the parked get another turn if anything moved.
    if (!queue.length && parked.length && parked.length < waiting.length) {
      queue = parked.sort(order)
      waiting = [...queue]
      parked = []
    }
  }
  obstacles = best.state.obstacles
  laid = best.state.laid
  escaped = best.state.escaped
  waiting = best.left
  // Last sweep: whatever now fits as the board stands.
  for (let moved = true; moved; ) {
    moved = false
    for (const it of [...waiting]) {
      const found = plan(it, obstacles)
      if (!found) continue
      commit(it, found)
      waiting = waiting.filter((w) => w !== it)
      moved = true
    }
  }
  say(`rip-up: ${steps} steps, ${waiting.length} left, ${((Date.now() - started) / 1000).toFixed(0)} s`)

  // A fan-out whose via no route left from is dropped (a pin reached some
  // other way would keep a stub and a via that lead nowhere).
  const routes = [...laid.values()].flatMap((l) => l.traces)
  const usedFanouts = fanouts.flatMap((f) => {
    const via = f.route[f.route.length - 1]
    const padLayer = (f.route[0] as { layer: string }).layer
    const here = routes.filter((t) => t.connection_name === f.connection_name).flatMap((t) => t.route.filter((q) => Math.hypot(q.x - via.x, q.y - via.y) < opt.gridStep * 0.75))
    if (here.some((q) => q.route_type === "via" || q.layer !== padLayer)) return [f]
    return here.length ? [{ ...f, route: f.route.slice(0, -1) }] : []
  })
  if (usedFanouts.length < fanouts.length) say(`${fanouts.length - usedFanouts.length} unused fan-outs dropped`)
  const traces = [...usedFanouts, ...routes].map((t, i) => ({
    ...t,
    pcb_trace_id: `staged_${i}`,
    // tscircuit reads this as "the trace or net this copper belongs to".
    // Without it, a piece that does not end on two pads (a ground stub and
    // its via, a branch of a net) is checked as copper of no net.
    source_trace_id: t.connection_name,
  }))
  // Routes end on the routing grid, up to 0.035 mm from the pad centre they
  // serve. A last point on the exact centre lets tscircuit's connection
  // check tie the trace to its pad whatever the pad's shape.
  const centres = srj.connections.flatMap((c) => c.pointsToConnect.map((p) => ({ ...p, name: c.name })))
  for (const t of traces) {
    for (const end of ["first", "last"] as const) {
      const q = end === "first" ? t.route[0] : t.route[t.route.length - 1]
      if (!q || q.route_type !== "wire") continue
      const c = centres.find((p) => p.name === t.connection_name && p.layer === q.layer && Math.hypot(p.x - q.x, p.y - q.y) < opt.gridStep * 0.75)
      if (!c || (c.x === q.x && c.y === q.y)) continue
      const exact = { ...q, x: c.x, y: c.y }
      if (end === "first") t.route.unshift(exact)
      else t.route.push(exact)
    }
  }
  const groundVias = [...laid.values()].filter((l) => l.item.pad).length
  const failed = waiting.map((it) => ({
    name: it.key,
    stage: it.pad ? "ground" : "signal",
    points: it.pad ? [it.pad] : it.signal!.pointsToConnect,
  }))
  say(`${traces.length} traces, ${groundVias} ground vias, ${failed.length} not routed`)
  for (const f of failed)
    say(`NOT ROUTED ${f.name} [${why.get(f.name) ?? "no room for a via beside the pad"}]:`, f.points.map((p) => `(${p.x.toFixed(2)}, ${p.y.toFixed(2)}) ${p.layer}`).join(" - "))
  return { traces, failed, skipped, groundVias }
}

/**
 * Routing the stick takes minutes, so a result is kept on disk and reused for
 * as long as the board (every pad, hand-drawn trace and rule) is unchanged.
 */
/**
 * Route in rounds. Each round is a whole run that starts with the links the
 * earlier rounds could not route, so the ones that keep losing get first
 * pick of the room. The best round is returned.
 */
export const routeStaged = async (input: RouteJson, options: StagedOptions = {}): Promise<StagedResult> => {
  const rounds = options.rounds ?? 3
  let best: StagedResult | undefined
  const first: string[] = [...(options.first ?? [])]
  for (let round = 1; round <= rounds; round++) {
    const result = await routeOnce(JSON.parse(JSON.stringify(input)), { ...options, first: [...first] })
    if (options.log !== false) console.log(`[route] round ${round}: ${result.failed.length} not routed`)
    if (!best || result.failed.length < best.failed.length) best = result
    if (!result.failed.length) break
    const fresh = result.failed.map((f) => f.name).filter((name) => !first.includes(name))
    if (!fresh.length && round > 1) break
    first.push(...fresh)
  }
  return best!
}

export const routeStagedCached = async (input: RouteJson, options: StagedOptions = {}, cacheDir = ".route-cache") => {
  // The key covers this file too, so a change to the adapter is never
  // answered with a result from the old one.
  let self = "router"
  try {
    self = readFileSync(fileURLToPath(import.meta.url), "utf8")
  } catch {}
  const key = createHash("sha1").update(JSON.stringify([input, options, self])).digest("hex").slice(0, 16)
  const file = `${cacheDir}/${key}.json`
  if (existsSync(file)) {
    const cached = JSON.parse(readFileSync(file, "utf8")) as StagedResult
    if (options.log !== false) console.log(`[route] reusing ${file}: ${cached.traces.length} traces, ${cached.failed.length} not routed`)
    return cached
  }
  const result = await routeStaged(input, options)
  mkdirSync(cacheDir, { recursive: true })
  writeFileSync(file, JSON.stringify(result))
  return result
}

/** What tscircuit's `autorouter={{ algorithmFn }}` expects back. */
class StagedAutorouter {
  private handlers: Record<string, ((event: never) => void)[]> = { complete: [], error: [], progress: [] }
  isRouting = false
  constructor(
    private input: RouteJson,
    private options: StagedOptions,
  ) {}
  on(event: string, callback: (event: never) => void) {
    ;(this.handlers[event] ??= []).push(callback)
  }
  start() {
    this.isRouting = true
    this.solve().then(
      (traces) => this.emit("complete", { type: "complete", traces }),
      (error) => this.emit("error", { type: "error", error }),
    )
  }
  stop() {
    this.isRouting = false
  }
  async solve() {
    // ROUTE_DUMP_ONLY=1 with `tsci build --autorouter-dump-srj all` writes the
    // routing problem to dist/autorouter-debug without spending time on it.
    if (process.env.ROUTE_DUMP_ONLY === "1") return []
    const result = await routeStagedCached(this.input, this.options)
    this.isRouting = false
    return result.traces
  }
  private emit(event: string, payload: unknown) {
    for (const handler of this.handlers[event] ?? []) handler(payload as never)
  }
}

export const gridRouter = (options: StagedOptions = {}) => ({
  algorithmFn: async (simpleRouteJson: unknown) => new StagedAutorouter(simpleRouteJson as RouteJson, options),
})
