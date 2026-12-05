import { TLV75730PDBVR } from "../imports/TLV75730PDBVR"
import { Cap } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// 5 V from the USB socket down to the board's 3.0 V rail.
//
// Regulator: TI TLV75730P, fixed 3.0 V, 1 A, wired as its datasheet's typical
// application (1 uF or more on each side, enable tied to the input).
//
// Sizing: the panel datasheet's current table is printed with its numbers
// missing, so the regulator is sized from Good Display's adapter board
// instead: both converter coils are 1 A parts and the adapter board buffers
// the converters with 1 ohm and 100 uF (R610, C623 here), which keeps the
// peaks off this rail. 1 A leaves room for the panel, the flash and the
// radio together.
//
// Heat: the part drops 2 V, so it turns 0.2 W into heat for every 100 mA.
// Give the ground pin and the output copper to spread it.
//
// C801 is rated 25 V because USB sockets see spikes when a cable is plugged
// in. Everything connected straight to net.VBUS adds up to under the 10 uF a
// USB device is allowed.
//
// Nets this block uses: VBUS, VDD, GND.
export const DisplayPower = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_PWR">
    <TLV75730PDBVR
      name="U801" {...p("U801")}
      connections={{ IN: "net.VBUS", EN: "net.VBUS", OUT: "net.VDD", GND: "net.GND" }}
    />
    <Cap name="C801" {...p("C801")} value="4.7uF" size="0603" a="net.VBUS" jlc="C417145" mpn="GRM188C81E475KE11D" />
    <Cap name="C802" {...p("C802")} value="10uF" size="0805" a="net.VDD" jlc="C15850" mpn="CL21A106KAYNNNE" />
    <testpoint name="TP801" {...p("TP801")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.VBUS" }} />
    <testpoint name="TP802" {...p("TP802")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.VDD" }} />
    <testpoint name="TP803" {...p("TP803")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.GND" }} />
  </group>
  )
}
