// Part positions are kept out of the circuit blocks: a block says what is
// connected to what, and a board's layout file says where each part sits.

/** Centre of a part in millimetres, and its rotation in degrees. */
export type Spot = { x: number; y: number; rot?: number }
export type Placement = Record<string, Spot>

/** Turns a placement table into the props a part needs, by part name. */
export const spot = (place: Placement | undefined) => (name: string) => {
  const s = place?.[name]
  if (!s) return {}
  return { pcbX: s.x, pcbY: s.y, ...(s.rot ? { pcbRotation: s.rot } : {}) }
}

/** Shifts a table of positions given relative to a chip onto the board. */
export const around = (cx: number, cy: number, rel: Placement): Placement =>
  Object.fromEntries(
    Object.entries(rel).map(([name, s]) => [
      name,
      { ...s, x: +(cx + s.x).toFixed(3), y: +(cy + s.y).toFixed(3) },
    ]),
  )
