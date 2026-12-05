import { NPM1100_QDAA_R } from "../imports/NPM1100_QDAA_R"
import { DFE201610E_2R2M_P2 } from "../imports/DFE201610E_2R2M_P2"
import { SM02B_SRSS_TB_LF__SN_ } from "../imports/SM02B_SRSS_TB_LF__SN_"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// Charger and 3.0 V supply: Nordic nPM1100, wired as in its Product
// Specification v1.3 (QFN reference circuit, Fig. 44 and Table 30).
//
// Rails:
//  - net.V5    5 V from the dock contacts.
//  - net.VBAT  the cell. Also feeds the Wi-Fi chip directly.
//  - net.VSYS  the charger's system output: the cell when undocked, up to
//              5.2 V when docked. Feeds only the FM chip's analog supply.
//  - net.VDD   3.0 V from the charger's buck converter, 150 mA max. Everything
//              else runs from this.
//
// Pin straps (hard-wired, read from the datasheet tables):
//  - VOUTBSET1 and VOUTBSET0 high  -> 3.0 V output (Table 18).
//  - VTERMSET high                 -> charge to 4.20 V (Table 12).
//  - ISET low, D- low, D+ open     -> take at most 100 mA from the dock
//                                     (Table 10; there are no USB data lines).
//  - MODE low                      -> the buck picks its own low-power mode.
//  - R401 11 k on ICHG             -> 50 mA charge current (Table 13), half
//                                     the capacity of a 100 mAh cell.
//  - R402 10 k on NTC              -> stands in for a battery thermistor.
//
// Ship mode: PMIC_SHIP is a main-chip output. Holding it high for 200 ms
// while undocked cuts the cell off from everything on VSYS and VDD; putting
// the stick on the dock wakes it. SHPHLD is left on its internal pull-up.
// TO VERIFY on the first board: that a 3.0 V logic high is enough for SHPACT.
//
// Nets this block uses: V5, VBAT, VSYS, VDD, GND, PMIC_SHIP, PMIC_CHG,
// PMIC_ERR, VBAT_SENSE.
export const StickPower = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_PWR" pcbX={0} pcbY={0}>
    <NPM1100_QDAA_R
      name="U4" {...p("U4")}
      connections={{
        VBUS: "net.V5",
        VBAT: "net.VBAT",
        VSYS: "net.VSYS",
        VOUTB: "net.VDD",
        DEC: "net.PMIC_DEC",
        // Pin 2 and pin 3. The footprint calls pin 3 "VOUTBSET2"; the
        // datasheet figure calls it VOUTBSET0.
        VOUTBSET1: "net.VSYS",
        VOUTBSET2: "net.VSYS",
        VTERMSET: "net.VSYS",
        ISET: "net.GND",
        D_NEG: "net.GND",
        MODE: "net.GND",
        SHPACT: "net.PMIC_SHIP",
        CHG: "net.PMIC_CHG",
        ERR: "net.PMIC_ERR",
        // Pin 4 is the analog ground (AVSS) in the datasheet schematic.
        NC1: "net.GND",
        PVSS: "net.GND",
        EP: "net.GND",
      }}
    />

    <Cap name="C401" {...p("C401")} value="2.2uF" size="0603" a="net.V5" /* 25 V part */ />
    <Cap name="C402" {...p("C402")} value="10uF" size="0603" a="net.VSYS" />
    <Cap name="C403" {...p("C403")} value="10uF" size="0603" a="net.PMIC_DEC" />
    <Cap name="C404" {...p("C404")} value="1uF" size="0402" a="net.VBAT" />
    <Cap name="C405" {...p("C405")} value="10uF" size="0603" a="net.VDD" /* buck output */ />
    <DFE201610E_2R2M_P2 name="L401" {...p("L401")} connections={{ pin1: "U4.SW", pin2: "net.VDD" }} />

    <Res name="R401" {...p("R401")} value="11k" size="0402" a="U4.ICHG" /* 50 mA */ />
    <Res name="R402" {...p("R402")} value="10k" size="0402" a="U4.NTC" />

    {/* Cell socket: JST SH, 1.0 mm pitch, side entry. Pin 1 is positive.
        TO DECIDE with the cell: polarity differs between battery vendors. */}
    <SM02B_SRSS_TB_LF__SN_
      name="J2" {...p("J2")}
      connections={{ pin1: "net.VBAT", pin2: "net.GND", pin3: "net.GND", pin4: "net.GND" }}
    />

    {/* Cell voltage to the main chip's ADC: half of VBAT, about 2 uA. */}
    <Res name="R403" {...p("R403")} value="1M" size="0402" a="net.VBAT" b="net.VBAT_SENSE" />
    <Res name="R404" {...p("R404")} value="1M" size="0402" a="net.VBAT_SENSE" />
    <Cap name="C406" {...p("C406")} value="100nF" size="0402" a="net.VBAT_SENSE" />
  </group>
  )
}
