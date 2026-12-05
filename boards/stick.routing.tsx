// THE HAND-DRAWN PART OF THE STICK'S ROUTING.
//
// 1. The 2.4 GHz traces: short, straight, on the top layer over the unbroken
//    ground plane on layer 2.
// 2. The ground connections of the four leadless chips.
//
// Everything else is left to the router (lib/router.ts).
//
// Layers: top = parts and short links; layer 2 = ground plane; layer 3 and
// the back = long runs.

// 50 ohm on JLCPCB's 0.8 mm four-layer stack with the thin (3313) prepreg,
// 0.1 mm to the ground plane. Own calculation, to be checked against JLCPCB's
// impedance calculator before ordering.
const RF = 0.17

// Ground pins of the four leadless chips are tied straight to the chip's own
// centre pad, and the centre pad goes down to the ground plane through vias
// inside it (the usual practice for these packages; tscircuit flags vias in
// pads, see the routing notes).
const STUB = 0.2
const VIA = { fromLayer: "top", toLayer: "bottom", holeDiameter: "0.15mm", outerDiameter: "0.3mm", connectsTo: "net.GND" } as const

/** Centre-pad vias, as offsets from the chip centre in board directions. */
const padVias: Record<string, [number, number][]> = {
  U1: [[0, 0], [-1.4, 1.4], [1.4, 1.4], [-1.4, -1.4], [1.4, -1.4]],
  U2: [[0, 0], [-1.4, 1.4], [1.4, 1.4], [-1.4, -1.4], [1.4, -1.4]],
  U4: [[-0.65, 0.65], [0.65, -0.65]],
  U5: [[0, 0]],
}

/** Ground pin -> point just inside the centre pad, in the chip's own frame. */
const groundStubs: [string, string, number, number][] = [
  ["U1.VSS_PA", "U1.EP", 2.2, 0.6],
  ["U1.VSS", "U1.EP", -0.6, 2.2],
  // U2 is turned -90 degrees: its frame is (x, y) = (-board dy, board dx).
  ["U2.N_C_1", "U2.VSS3", -1.8, -2.2],
  ["U2.N_C_2", "U2.VSS3", -1.4, -2.2],
  ["U2.N_C_3", "U2.VSS3", -1.0, -2.2],
  ["U2.N_C_4", "U2.VSS3", -0.6, -2.2],
  ["U2.N_C_5", "U2.VSS3", -0.2, -2.2],
  ["U2.VSS1", "U2.VSS3", 0.6, -2.2],
  ["U2.BUCKVSS1", "U2.VSS3", 1.4, 2.2],
  ["U2.BUCKVSS2", "U2.VSS3", 1.0, 2.2],
  ["U2.VSS2", "U2.VSS3", -2.2, -1.8],
  ["U4.NC1", "U4.EP", -1.25, -0.25],
  ["U4.ISET", "U4.EP", -1.25, -0.75],
  ["U4.MODE", "U4.EP", -1.25, -1.25],
  ["U4.D_NEG", "U4.EP", 1.25, 1.25],
  ["U4.PVSS", "U4.EP", -0.75, 1.25],
  // U5 is turned 180 degrees: its frame is the board's, negated.
  ["U5.FMI", "U5.GND2", -0.75, 0.75],
  ["U5.RFGND", "U5.GND2", -0.75, 0.25],
  ["U5.GND1", "U5.GND2", 0.75, -0.75],
]

import type { Placement } from "./lib/place"

export const StickRouting = ({ spots }: { spots: Placement }) => (
  <>
    {Object.entries(padVias).flatMap(([chip, offsets]) =>
      offsets.map(([dx, dy], i) => (
        <via key={`${chip}-${i}`} name={`V_${chip}_${i}`} {...VIA} pcbX={spots[chip].x + dx} pcbY={spots[chip].y + dy} />
      )),
    )}
    {groundStubs.map(([from, to, x, y]) => (
      <trace key={from} from={from} to={to} thickness={STUB} pcbPath={[{ x, y }]} />
    ))}

    {/* The radio switch's ground pad sits between its two radio pads: straight
        out, then down to the plane. (U6 is turned 180 degrees.) */}
    <trace
      from="U6.GND"
      to="net.GND"
      thickness={0.13}
      pcbPath={[{ x: 0, y: -0.85, via: true, fromLayer: "top", toLayer: "bottom" }]}
    />
    {/* ---- Crystals and reset: short, direct, on the top layer ----
        Drawn by hand because they must not wander: left to the router they
        come last and get fenced in by the pins' fan-out vias. */}
    {/* 32 MHz crystal. XC1 runs between C105 and C108 to the near pad; XC2
        runs beside it, then up and around the crystal to the far pad. */}
    <trace from="U1.XC1" to="X101.pin1" thickness={0.13} pcbPath={[{ x: 5.75, y: 1.4 }, { x: 6.3, y: 1.95 }]} />
    <trace
      from="U1.XC2"
      to="X101.pin3"
      thickness={0.13}
      pcbPath={[{ x: 5.6, y: 1.8 }, { x: 5.6, y: 4.4 }, { x: 5.75, y: 4.55 }, { x: 7.55, y: 4.55 }, { x: 7.7, y: 4.4 }]}
    />
    {/* Reset: out under the antenna trace, down past C101 to R101, on to C114. */}
    <trace from="U1.nRESET" to="R101.pin1" thickness={0.13} pcbPath={[{ x: 5.14, y: -0.2 }, { x: 5.27, y: -0.33 }]} />
    <trace from="R101.pin1" to="C114.pin1" thickness={0.13} pcbPath={[]} />

    {/* ---- Above the main chip: its DC/DC converter and regulator parts ----
        Nordic's arrangement, drawn by hand so the pins between keep room
        for their vias. (U1's frame is the board's.) maxLength lifts
        tscircuit's automatic 1 mm limit on capacitor traces. */}
    <trace from="U1.DCC" to="L101.pin1" thickness={0.13} pcbPath={[{ x: -1.4, y: 4.1 }, { x: -1.95, y: 4.65 }]} />
    <trace from="U1.DECD" to="L101.pin2" thickness={0.13} pcbPath={[{ x: -1.0, y: 4.3 }, { x: -0.8, y: 4.5 }]} />
    <trace from="L101.pin2" to="C111.pin1" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    <trace from="C111.pin1" to="FB101.pin1" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    <trace from="U1.DECA" to="C113.pin1" maxLength="6mm" thickness={0.13} pcbPath={[{ x: -0.2, y: 5.58 }]} />
    <trace from="C113.pin1" to="FB101.pin2" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    <trace from="FB101.pin2" to="C112.pin1" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    {/* C113's ground via sits clear of the lines the two pins below it
        (P1_12, P1_13) leave their vias on. */}
    <trace from="C113.pin2" to="net.GND" maxLength="6mm" thickness={0.13} pcbPath={[{ x: 0.33, y: 0.5 }, { x: -0.05, y: 0.5, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    <trace from="U1.VDD3" to="C110.pin1" maxLength="6mm" thickness={0.13} pcbPath={[{ x: -2.2, y: 3.9 }, { x: -2.6, y: 4.3 }]} />
    <trace from="U1.VDD2" to="U1.VDD3" thickness={0.13} pcbPath={[{ x: -1.8, y: 3.9 }, { x: -2.2, y: 3.9 }]} />
    <trace from="C110.pin1" to="C103.pin1" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    <trace from="C108.pin2" to="net.GND" thickness={0.13} pcbPath={[{ x: 0.33, y: 0.65, via: true, fromLayer: "top", toLayer: "bottom" }]} />

    {/* Dock protection chip: its two ground pads joined, and a via in the
        gap between two dock pads on the back. (Turned 90 degrees.) */}
    <trace from="U8.GND1" to="U8.GND2" thickness={0.13} pcbPath={[]} />
    <trace from="U8.GND2" to="net.GND" thickness={0.13} pcbPath={[{ x: 0, y: -1.05, via: true, fromLayer: "top", toLayer: "bottom" }]} />

    {/* ---- Below the Wi-Fi chip ----
        40 MHz crystal, turned 90 degrees: its frame is (x, y) = (board dy,
        -board dx). XON drops straight into the pad under it. XOP runs down
        between C215 and the crystal, under it, and up into the far pad. */}
    <trace from="X201.OSC2" to="U2.XON" thickness={0.13} pcbPath={[{ x: 0.65, y: 0.65 }]} />
    <trace
      from="X201.OSC1"
      to="U2.XOP"
      thickness={0.13}
      pcbPath={[{ x: -1.6, y: -0.45 }, { x: -1.75, y: -0.3 }, { x: -1.75, y: 0.87 }, { x: -1.6, y: 1.02 }, { x: 1.75, y: 1.02 }]}
    />
    {/* The crystal's two case pads, each to the ground plane beside it. */}
    <trace from="X201.NC2" to="net.GND" thickness={0.13} pcbPath={[{ x: -1.35, y: 0.45, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    <trace from="X201.NC1" to="net.GND" thickness={0.13} pcbPath={[{ x: 0.65, y: -1.05, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    {/* The two pins right of the crystal pins, each to its capacitor: nested
        L shapes, the inner pin on the upper line. (U2's frame, see above.) */}
    <trace from="U2.AFEVBAT" to="C205.pin1" maxLength="6mm" thickness={0.13} pcbPath={[{ x: 3.5, y: 0.6 }, { x: 3.65, y: 0.75 }, { x: 3.65, y: 3.02 }, { x: 3.8, y: 3.17 }]} />
    <trace from="U2.AFELDO" to="C216.pin1" maxLength="6mm" thickness={0.13} pcbPath={[{ x: 3.85, y: 0.2 }, { x: 4.0, y: 0.35 }, { x: 4.0, y: 1.97 }]} />
    {/* The supply pin between C213 and C215, down between them to C203; and
        those two capacitors' ground pads, each to a via below it. */}
    <trace from="U2.RFBUCKVDD" to="C203.pin1" maxLength="6mm" thickness={0.13} pcbPath={[]} />
    <trace from="C213.pin2" to="net.GND" thickness={0.13} pcbPath={[{ x: 0.87, y: -0.15, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    <trace from="C215.pin2" to="net.GND" thickness={0.13} pcbPath={[{ x: 0.87, y: 0.07, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    {/* Ground vias for three pads left of the Wi-Fi chip that have parts on
        every other side. (All three parts are turned 180 degrees.) */}
    <trace from="C217.pin2" to="net.GND" maxLength="6mm" thickness={0.13} pcbPath={[{ x: 0.93, y: 0, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    <trace from="C214.pin2" to="net.GND" maxLength="6mm" thickness={0.13} pcbPath={[{ x: 0.93, y: 0, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    <trace from="F201.GND2" to="net.GND" thickness={0.13} pcbPath={[{ x: 0, y: 0.62, via: true, fromLayer: "top", toLayer: "bottom" }]} />
    {/* The buck converter's switching pin, straight to its inductor. */}
    <trace from="U2.BUCKOUT" to="L201.pin1" thickness={0.2} pcbPath={[{ x: 1.8, y: 5.67 }]} />

    {/* ---- Bluetooth: antenna pin -> matching chain -> switch ---- */}
    <trace from="U1.ANT" to="L102.pin1" thickness={RF} pcbPath={[{ x: 3.9, y: 0.2 }]} />
    <trace from="L102.pin2" to="L103.pin1" thickness={RF} pcbPath={[{ x: 0.7, y: 0 }]} />
    <trace from="L103.pin1" to="C101.pin1" thickness={RF} pcbPath={[{ x: -0.34, y: -0.4 }]} />
    <trace from="L103.pin2" to="L104.pin1" thickness={RF} pcbPath={[{ x: 0.9, y: 0 }]} />
    <trace from="L104.pin1" to="C102.pin1" thickness={RF} pcbPath={[{ x: -0.8, y: 0 }]} />
    <trace from="L104.pin2" to="U6.RF1" thickness={RF} pcbPath={[{ x: 1.0, y: 0 }]} />
    <trace from="L104.pin2" to="C106.pin1" thickness={RF} pcbPath={[{ x: 0.7, y: 0 }]} />

    {/* ---- Switch -> tuning parts -> antenna ---- */}
    <trace from="Z301.pin1" to="U6.RFIN" thickness={RF} pcbPath={[{ x: -1.4, y: 0 }]} />
    <trace from="Z301.pin1" to="Z302.pin1" thickness={RF} pcbPath={[{ x: -0.7, y: 0 }]} />
    <trace from="Z301.pin2" to="ANT1.pin4" thickness={RF} pcbPath={[{ x: 0.9, y: 0 }]} />
    <trace from="Z301.pin2" to="Z303.pin1" thickness={RF} pcbPath={[{ x: 0.4, y: 0 }]} />

    {/* ---- Wi-Fi: chip -> filter -> across the strip above the antenna
            window -> switch. The filter is turned 180 degrees, so these
            points are in its turned frame (x and y negated). ---- */}
    <trace from="F201.Input" to="U2.TXRF_0_" thickness={RF} pcbPath={[{ x: -1.0, y: 0 }]} />
    <trace
      from="F201.Output"
      to="U6.RF2"
      thickness={RF}
      pcbPath={[
        { x: 1.1, y: 0 },
        { x: 2.2, y: -1.1 },
        { x: 7.6, y: -1.1 },
        { x: 8.43, y: -0.27 },
      ]}
    />

  </>
)
