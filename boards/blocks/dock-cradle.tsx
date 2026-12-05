import { BWCD_L5_0W2_0H2_5 } from "../imports/BWCD_L5_0W2_0H2_5"
import { TPS2553DBVR } from "../imports/TPS2553DBVR"
import { TPD4E05U06DQAR } from "../imports/TPD4E05U06DQAR"
import { HX_PZ1_27_2x5P_TP } from "../imports/HX_PZ1_27_2x5P_TP"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// The cradle: six spring pins that press on the stick's six pads, the
// protected 5 V feed for the stick, and the stick's programming header.
//
// Spring pins P901 to P906 are in the stick's pad order across its width:
// V5, GND, TX, RX, SWDIO, SWDCLK. TX and RX are named from the stick's side,
// so net.STICK_TX is what the stick sends.
//
// LAYOUT RULES for the spring pins:
//  - The pin (BAT WIRELESS BWCD-L5.0W2.0H2.5, 5 mm tall) solders to a round
//    pad 2.3 mm across, so six cannot sit in one row at the stick's 1.6 mm
//    pitch. Place them in TWO ROWS OF THREE: every pin stays on its own
//    1.6 mm line across the stick's width, pins 1, 3, 5 in one row and pins
//    2, 4, 6 in a second row 2.54 mm further along the stick. That puts
//    neighbouring pins 3.0 mm apart centre to centre.
//  - The stick's pads are stripes along its length, so each stripe must reach
//    both rows: 2.54 mm between rows plus the travel left over when the stick
//    is not pushed fully home.
//  - The cradle's plastic has to hold the stick within about 0.3 mm across
//    its width: the stripes are 1.1 mm wide with 0.5 mm between them.
//
// 5 V feed: TI TPS2553 current-limited switch, wired as its datasheet's
// typical application. R904 (150 k) sets the limit to roughly 180 mA by TI's
// formula (check the figure against the datasheet's resistor table before
// ordering); the stick's charger never asks for more than 100 mA.
// A short across the exposed pins is held at that limit and the switch turns
// itself off if it overheats, then tries again. EN is pulled high so the
// stick is powered whenever the dock is, and the main chip can pull it low.
// FAULT pulls low while the switch is limiting.
//
// Serial: 470 ohm in each line on this side as well as on the stick, so a
// pin landing on the wrong pad cannot hurt either chip. R903 keeps the dock's
// receive line idle when the cradle is empty.
//
// Static protection: TI TPD4E05U06 on the four signal pins, which fingers
// can touch, the same part the stick uses on its pads.
//
// Programming header J902: the standard 10-pin, 1.27 mm Arm debug header
// that Nordic and SEGGER cables plug into, passed straight through to the
// stick's SWDIO and SWDCLK pins. Pin 1 (the reference voltage the programmer
// reads) comes from this board's 3.0 V rail, which is also the stick's logic
// voltage. The stick has no reset contact, so pin 10 is open; the programmer
// resets the stick over the debug wires.
//   1 VTref   2 SWDIO   3 GND   4 SWDCLK   5 GND
//   6 SWO (open)   7 key (open)   8 open   9 GND detect   10 reset (open)
// The header has no shroud: mark pin 1 on the silkscreen.
//
// Nets this block uses: VBUS, VDD, GND, STICK_UART_TX, STICK_UART_RX,
// STICK_PWR_EN, STICK_PWR_FAULT. STICK_UART_TX is what the dock's main chip
// sends.
export const DockCradle = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_DOCK">
    <BWCD_L5_0W2_0H2_5 name="P901" {...p("P901")} connections={{ pin1: "net.STICK_V5" }} />
    <BWCD_L5_0W2_0H2_5 name="P902" {...p("P902")} connections={{ pin1: "net.GND" }} />
    <BWCD_L5_0W2_0H2_5 name="P903" {...p("P903")} connections={{ pin1: "net.STICK_TX" }} />
    <BWCD_L5_0W2_0H2_5 name="P904" {...p("P904")} connections={{ pin1: "net.STICK_RX" }} />
    <BWCD_L5_0W2_0H2_5 name="P905" {...p("P905")} connections={{ pin1: "net.STICK_SWDIO" }} />
    <BWCD_L5_0W2_0H2_5 name="P906" {...p("P906")} connections={{ pin1: "net.STICK_SWDCLK" }} />

    {/* 5 V to the stick through a current limit */}
    <TPS2553DBVR
      name="U901" {...p("U901")}
      connections={{
        IN: "net.VBUS",
        OUT: "net.STICK_V5",
        GND: "net.GND",
        EN: "net.STICK_PWR_EN",
        FAULT: "net.STICK_PWR_FAULT",
        ILIM: "net.STICK_ILIM",
      }}
    />
    <Res name="R904" {...p("R904")} value="150k" size="0402" a="net.STICK_ILIM" /* sets the limit; use a 1 % part */ />
    <Res name="R905" {...p("R905")} value="100k" size="0402" a="net.STICK_PWR_EN" b="net.VDD" /* on by default */ />
    <Res name="R906" {...p("R906")} value="100k" size="0402" a="net.STICK_PWR_FAULT" b="net.VDD" /* FAULT is open-drain */ />
    <Cap name="C901" {...p("C901")} value="100nF" size="0402" a="net.VBUS" /* at U901 IN */ />
    <Cap name="C902" {...p("C902")} value="1uF" size="0603" a="net.STICK_V5" jlc="C15849" mpn="CL10A105KB8NNNC" /* at U901 OUT */ />

    {/* Serial port to the stick, crossed */}
    <Res name="R901" {...p("R901")} value="470" size="0402" a="net.STICK_UART_TX" b="net.STICK_RX" />
    <Res name="R902" {...p("R902")} value="470" size="0402" a="net.STICK_UART_RX" b="net.STICK_TX" />
    <Res name="R903" {...p("R903")} value="100k" size="0402" a="net.STICK_UART_RX" b="net.VDD" />

    <TPD4E05U06DQAR
      name="U902" {...p("U902")}
      connections={{
        D1_POS: "net.STICK_TX",
        D1_NEG: "net.STICK_RX",
        D2_POS: "net.STICK_SWDIO",
        D2_NEG: "net.STICK_SWDCLK",
        GND1: "net.GND",
        GND2: "net.GND",
      }}
    />

    {/* Programming header for the stick */}
    <HX_PZ1_27_2x5P_TP
      name="J902" {...p("J902")}
      connections={{
        pin1: "net.VDD",
        pin2: "net.STICK_SWDIO",
        pin3: "net.GND",
        pin4: "net.STICK_SWDCLK",
        pin5: "net.GND",
        pin9: "net.GND",
      }}
    />
  </group>
  )
}
