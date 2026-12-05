import { BGS12SN6E6327XTSA1 } from "../imports/BGS12SN6E6327XTSA1"
import { A_2450AT18D0100002E } from "../imports/A_2450AT18D0100002E"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// One 2.4 GHz antenna shared by both radios through a single-pole switch.
//
// This is the arrangement in Nordic's own combined design, "nRF54L15CAAA +
// nRF7002CEAA Reference Layout 0.3" (reference/nordic/
// nrf54l15caaa-nrf7002ceaa-compact): the same Infineon BGS12SN6 switch, RF1 to
// the Bluetooth chip, RF2 to the Wi-Fi chip, and the Wi-Fi chip's SW_CTRL0
// driving CTRL. With CTRL low the antenna belongs to Bluetooth, and R301 holds
// it low whenever the Wi-Fi chip is unpowered.
//
// The antenna is a Johanson 2450AT18D0100 on a long edge of the stick,
// between the two radio chips, with ground on both sides of it as its
// datasheet recommends. The datasheet asks for a 50 ohm feed into one inboard
// corner pad with the other three pads grounded, no copper on any layer in a
// 4.0 x 6.0 mm window in from the board edge, and a pi network of one series
// part and two shunt positions for tuning. Z301 is the series part; Z302 and Z303 are left empty until the
// antenna is measured inside the felt sleeve.
//
// Nets this block uses: VDD, GND, RF_BLE, RF_WIFI, RF_SW_CTRL.
export const RfFrontEnd = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_RF" pcbX={0} pcbY={0}>
    <BGS12SN6E6327XTSA1
      name="U6" {...p("U6")}
      connections={{
        RF1: "net.RF_BLE",
        RF2: "net.RF_WIFI",
        RFIN: "net.RF_COMMON",
        CTRL: "net.RF_SW_CTRL",
        VDD: "net.VDD",
        GND: "net.GND",
      }}
    />
    <Cap name="C301" {...p("C301")} value="100nF" size="0201" a="net.VDD" /* switch supply */ />
    <Res name="R301" {...p("R301")} value="100k" size="0201" a="net.RF_SW_CTRL" /* default: Bluetooth */ />

    <Cap name="Z302" {...p("Z302")} value="1pF" size="0201" a="net.RF_COMMON" dnp /* tuning position, empty */ />
    <Res name="Z301" {...p("Z301")} value="0" size="0201" a="net.RF_COMMON" b="net.RF_ANT" /* series tuning position */ />
    <Cap name="Z303" {...p("Z303")} value="1pF" size="0201" a="net.RF_ANT" dnp /* tuning position, empty */ />

    <A_2450AT18D0100002E
      name="ANT1" {...p("ANT1")}
      /* Fed from pad 4, the datasheet's "function 2": identical performance,
         and it puts the feed on the main-chip side of the antenna. */
      connections={{ pin4: "net.RF_ANT", pin1: "net.GND", pin2: "net.GND", pin3: "net.GND" }}
    />
  </group>
  )
}
