import { TYPE_C_31_M_12 } from "../imports/TYPE_C_31_M_12"
import { CH343P } from "../imports/CH343P"
import { TPD4E05U06DQAR } from "../imports/TPD4E05U06DQAR"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// USB-C socket (power in, and a serial port to the main chip).
//
// Socket: a 16-pin USB 2.0 Type-C receptacle. R701 and R702 are the 5.1 k
// pull-downs the USB Type-C specification requires on CC1 and CC2 so that a
// charger or computer switches 5 V on. Both D+ pads are joined and both D-
// pads are joined, so the cable works either way up.
//
// Serial bridge: WCH CH343P, wired as in WCH's CH343 datasheet (CH343DS1) for
// a 5 V supply: VDD5 from the socket, 100 nF on V3 (its own 3.3 V regulator),
// and VIO from net.VDD so its logic levels match the main chip at 3.0 V. Its
// VBUS pin senses the socket's 5 V. The modem pins the board does not use
// (DCD, DSR, RI, DTR, ACT) are left open.
//
// Static protection: TI TPD4E05U06 (the part already on the stick) across
// D+, D-, CC1 and CC2, as in its datasheet's USB example.
//
// LAYOUT RULES:
//  - U702 sits between the socket and everything else, with the data lines
//    passing straight across its pads.
//  - D+ and D- run as a pair of matched length, 90 ohm differential.
//
// Nets this block uses: VBUS, VDD, GND, CON_TX, CON_RX, CON_RTS, CON_CTS.
// The names are from the main chip's side: CON_TX is what the main chip sends.
export const UsbSerial = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_USB">
    <TYPE_C_31_M_12
      name="J701" {...p("J701")}
      connections={{
        VBUS1: "net.VBUS",
        VBUS2: "net.VBUS",
        GND1: "net.GND",
        GND2: "net.GND",
        EH1: "net.GND",
        EH2: "net.GND",
        EH3: "net.GND",
        EH4: "net.GND",
        CC1: "net.USB_CC1",
        CC2: "net.USB_CC2",
        DP1: "net.USB_DP",
        DP2: "net.USB_DP",
        DN1: "net.USB_DN",
        DN2: "net.USB_DN",
        // SBU1, SBU2: not used by USB 2.0, open
      }}
    />
    <Res name="R701" {...p("R701")} value="5.1k" size="0402" a="net.USB_CC1" />
    <Res name="R702" {...p("R702")} value="5.1k" size="0402" a="net.USB_CC2" />

    <TPD4E05U06DQAR
      name="U702" {...p("U702")}
      connections={{
        D1_POS: "net.USB_DP",
        D1_NEG: "net.USB_DN",
        D2_POS: "net.USB_CC1",
        D2_NEG: "net.USB_CC2",
        GND1: "net.GND",
        GND2: "net.GND",
      }}
    />

    <CH343P
      name="U701" {...p("U701")}
      connections={{
        VDD5: "net.VBUS",
        VBUS: "net.VBUS",
        VIO: "net.VDD",
        V3: "net.USB_V3",
        GND: "net.GND",
        EP: "net.GND",
        UD_POS: "net.USB_DP",
        UD_NEG: "net.USB_DN",
        RXD: "net.CON_TX",
        TXD: "net.CON_RX",
        CTS: "net.CON_RTS",
        RTS: "net.CON_CTS",
      }}
    />
    <Cap name="C701" {...p("C701")} value="1uF" size="0603" a="net.VBUS" jlc="C15849" mpn="CL10A105KB8NNNC" /* VDD5 */ />
    <Cap name="C702" {...p("C702")} value="100nF" size="0402" a="net.USB_V3" /* V3 */ />
    <Cap name="C703" {...p("C703")} value="100nF" size="0402" a="net.VDD" /* VIO */ />
  </group>
  )
}
