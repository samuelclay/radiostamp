// Short helpers so each block reads like a netlist: a part, its value, its
// size, and the two things it joins. `b` defaults to ground because most
// capacitors on these boards are decoupling.

type Common = {
  name: string
  /** Net or pin on pin 1, e.g. "net.VDD" or "U1.DECD". */
  a: string
  /** Net or pin on pin 2. */
  b?: string
  /** Footprint size code. */
  size?: string
  /** Exact JLCPCB part number where the value or tolerance matters. */
  jlc?: string
  /** Exact manufacturer part number that goes with `jlc`. */
  mpn?: string
  /** Leave the pads empty at assembly (tuning positions). */
  dnp?: boolean
  pcbX?: number
  pcbY?: number
  pcbRotation?: number
}

const partNumbers = (jlc?: string) =>
  jlc ? { supplierPartNumbers: { jlcpcb: [jlc] } } : {}

export const Cap = ({
  name,
  value,
  a,
  b = "net.GND",
  size = "0402",
  jlc,
  mpn,
  dnp,
  ...place
}: Common & { value: string }) => (
  <capacitor
    name={name}
    capacitance={value}
    footprint={size}
    manufacturerPartNumber={mpn}
    doNotPlace={dnp}
    connections={{ pin1: a, pin2: b }}
    // tscircuit gives a capacitor wired straight to a chip's supply pin a
    // 1 mm trace limit and skips routing when it cannot be met. Placement is
    // set by hand in the layout files, so the limit is lifted here.
    maxDecouplingTraceLength={100}
    {...partNumbers(jlc)}
    {...place}
  />
)

export const Res = ({
  name,
  value,
  a,
  b = "net.GND",
  size = "0402",
  jlc,
  mpn,
  dnp,
  ...place
}: Common & { value: string }) => (
  <resistor
    name={name}
    resistance={value}
    footprint={size}
    manufacturerPartNumber={mpn}
    doNotPlace={dnp}
    connections={{ pin1: a, pin2: b }}
    {...partNumbers(jlc)}
    {...place}
  />
)

export const Ind = ({
  name,
  value,
  a,
  b = "net.GND",
  size = "0402",
  jlc,
  mpn,
  dnp,
  ...place
}: Common & { value: string }) => (
  <inductor
    name={name}
    inductance={value}
    footprint={size}
    manufacturerPartNumber={mpn}
    doNotPlace={dnp}
    connections={{ pin1: a, pin2: b }}
    {...partNumbers(jlc)}
    {...place}
  />
)
