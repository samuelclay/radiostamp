import { A_2450AT18D0100002E } from "../imports/A_2450AT18D0100002E"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// 2.4 GHz chip antenna for the dock's Bluetooth radio. No switch: this board
// has one radio.
//
// Same antenna and tuning arrangement as the stick (blocks/rf-front-end.tsx):
// a Johanson 2450AT18D0100, whose datasheet asks for a 50 ohm feed, pad 1 as
// feed with the other three pads grounded, and a pi network of one series part
// and two shunt positions. Z301 is the series part; Z302 and Z303 stay empty
// until the antenna is measured inside the dock's shell.
//
// LAYOUT RULES from the antenna datasheet:
//  - No copper on any layer in a 4.0 x 6.0 mm window in from the board edge.
//  - Put the antenna at the centre of a board edge, away from the panel's
//    metal back and from the USB socket.
//  - 50 ohm trace from net.RF_BLE through Z301 to the feed pad.
//
// Nets this block uses: GND, RF_BLE.
export const BleAntenna = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_ANT">
    <Cap name="Z302" {...p("Z302")} value="1pF" size="0201" a="net.RF_BLE" dnp /* tuning position, empty */ />
    <Res name="Z301" {...p("Z301")} value="0" size="0201" a="net.RF_BLE" b="net.RF_ANT" /* series tuning position */ />
    <Cap name="Z303" {...p("Z303")} value="1pF" size="0201" a="net.RF_ANT" dnp /* tuning position, empty */ />
    <A_2450AT18D0100002E
      name="ANT1" {...p("ANT1")}
      connections={{ FEED: "net.RF_ANT", GND1: "net.GND", GND2: "net.GND", GND3: "net.GND" }}
    />
  </group>
  )
}
