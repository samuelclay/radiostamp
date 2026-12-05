import { NRF7001_QFAA_R7 } from "../imports/NRF7001_QFAA_R7"
import { XRCGB40M000F1S1BR0 } from "../imports/XRCGB40M000F1S1BR0"
import { LQM2HPN3R3MGCL } from "../imports/LQM2HPN3R3MGCL"
import { LPF1005LL50R2400A } from "../imports/LPF1005LL50R2400A"
import { TPS22919DCKR } from "../imports/TPS22919DCKR"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// nRF7001 Wi-Fi companion (2.4 GHz), used receive-only for passive scans.
//
// Copied part for part from Nordic's "nRF7001-QFAA Reference Layout 1.1"
// (reference/nordic/nrf7001-qfaa-reference-layout). Nordic's designator is
// given after each part as "ref Cx".
//
// Supplies:
//  - net.VBAT is the cell itself (3.0 to 4.2 V). The chip's limit is 4.5 V and
//    the charger's system output reaches 5.2 V on the dock, so this chip must
//    never be moved onto net.VSYS.
//  - net.VDDIO is the 3.0 V logic rail through load switch U7. The datasheet
//    order is: VBAT, wait 6 ms, raise BUCKEN, wait 1 ms, then switch IOVDD on.
//
// Nets this block uses: VBAT, VDD, VDDIO, GND, RF_WIFI, WIFI_IOVDD_EN,
// WIFI_BUCKEN. Host pins (SPI, HOST_IRQ, coexistence, SW_CTRL0/1) are wired by the
// board file as U2.SPI_CLK and so on.
//
// LAYOUT RULE from the reference schematic: the returns of C201, C202, C204,
// C208 and BUCKVSS (pins 27, 28) share an isolated copper island on the top
// layer, tied by vias to an isolated island on layer 2 that meets ground only
// beside the thermal vias under the chip. L201 stays more than 2.5 mm from the
// chip's radio pins and from the crystal.
export const Nrf7001Wifi = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_WIFI" pcbX={0} pcbY={0}>
    <NRF7001_QFAA_R7
      name="U2" {...p("U2")}
      connections={{
        // Pins Nordic labels RESERVED go to ground. Pin 7 stays open.
        N_C_1: "net.GND",
        N_C_2: "net.GND",
        N_C_3: "net.GND",
        N_C_4: "net.GND",
        N_C_5: "net.GND",
        VSS1: "net.GND",
        VSS2: "net.GND",
        VSS3: "net.GND",
        BUCKVSS1: "net.GND",
        BUCKVSS2: "net.GND",
        VBAT: "net.VBAT",
        AFEVBAT: "net.VBAT",
        BUCKVBAT: "net.VBAT",
        BUCKVBATS: "net.VBAT",
        RFBUCKVDD: "net.WIFI_VDD_BUCK",
        PWRBUCKVDD: "net.WIFI_VDD_BUCK",
        PAVDD_0_: "net.WIFI_PALDO",
        PALDO: "net.WIFI_PALDO",
        PWRIOVDD: "net.WIFI_PWRIOVDD",
        OTPVDD: "net.WIFI_PWRIOVDD",
        IOVDD: "net.VDDIO",
        BUCKEN: "net.WIFI_BUCKEN",
      }}
    />

    {/* Battery-side decoupling */}
    <Cap name="C206" {...p("C206")} value="4.7uF" size="0603" a="net.VBAT" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C6, pin 13 */ />
    <Cap name="C205" {...p("C205")} value="1uF" size="0402" a="net.VBAT" /* ref C5, pin 20 */ />
    <Cap name="C207" {...p("C207")} value="2.2uF" size="0603" a="net.VBAT" /* ref C7, pin 31 */ />
    <Cap name="C201" {...p("C201")} value="4.7uF" size="0603" a="net.VBAT" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C1, pin 25 */ />

    {/* Internal buck converter: BUCKOUT -> 3.3 uH -> VDD_BUCK */}
    <LQM2HPN3R3MGCL name="L201" {...p("L201")} connections={{ pin1: "U2.BUCKOUT", pin2: "net.WIFI_VDD_BUCK" }} /* ref L1 */ />
    <Cap name="C202" {...p("C202")} value="4.7uF" size="0603" a="net.WIFI_VDD_BUCK" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C2 */ />
    <Cap name="C204" {...p("C204")} value="0.47uF" size="0201" a="net.WIFI_VDD_BUCK" /* ref C4, pin 32 */ />
    <Cap name="C203" {...p("C203")} value="0.22uF" size="0201" a="net.WIFI_VDD_BUCK" /* ref C3, pin 15 */ />
    <Cap name="C208" {...p("C208")} value="10nF" size="0201" a="U2.BUCKVMID" /* ref C8 */ />

    {/* Internal regulator outputs: one capacitor each */}
    <Cap name="C213" {...p("C213")} value="22nF" size="0201" a="U2.RFVDD" /* ref C13 */ />
    <Cap name="C215" {...p("C215")} value="2.2uF" size="0201" a="U2.XOLDO" /* ref C15 */ />
    <Cap name="C216" {...p("C216")} value="1uF" size="0402" a="U2.AFELDO" /* ref C16 */ />
    <Cap name="C214" {...p("C214")} value="0.47uF" size="0201" a="U2.SXLDO" /* ref C14 */ />
    <Cap name="C211" {...p("C211")} value="4.7uF" size="0603" a="net.WIFI_PALDO" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C11 */ />
    <Cap name="C212" {...p("C212")} value="100nF" size="0201" a="net.WIFI_PALDO" /* ref C12 */ />
    <Cap name="C210" {...p("C210")} value="1uF" size="0402" a="U2.DIGVDD" /* ref C10 */ />
    <Cap name="C209" {...p("C209")} value="2.2uF" size="0402" a="net.WIFI_PWRIOVDD" /* ref C9 */ />
    <Cap name="C217" {...p("C217")} value="100nF" size="0201" a="net.WIFI_PWRIOVDD" /* ref C17, pin 1 */ />

    {/* 40 MHz crystal. Nordic's part is a 1.6 x 1.2 mm Abracon that JLCPCB
        does not stock; this Murata is 2.0 x 1.6 mm with the same 8 pF load
        and 10 ppm tolerance. The chip trims its own load capacitance. */}
    <XRCGB40M000F1S1BR0
      name="X201" {...p("X201")}
      connections={{ OSC1: "U2.XOP", OSC2: "U2.XON", NC1: "net.GND", NC2: "net.GND" }} /* ref X1 */
    />

    {/* Radio output through Nordic's low-pass filter */}
    <LPF1005LL50R2400A
      name="F201" {...p("F201")}
      connections={{ Input: "U2.TXRF_0_", Output: "net.RF_WIFI", GND1: "net.GND", GND2: "net.GND" }} /* ref F1 */
    />

    {/* Logic supply switch. Off by default so the chip draws only its
        1.7 uA shutdown current between scans. */}
    <TPS22919DCKR
      name="U7" {...p("U7")}
      connections={{
        IN: "net.VDD",
        ON: "net.WIFI_IOVDD_EN",
        VOUT: "net.VDDIO",
        QOD: "net.VDDIO",
        GND: "net.GND",
      }}
    />
    <Res name="R201" {...p("R201")} value="100k" size="0402" a="net.WIFI_IOVDD_EN" /* keeps U7 off while the main chip boots */ />
    <Res name="R202" {...p("R202")} value="100k" size="0402" a="net.WIFI_BUCKEN" /* keeps the chip shut down while the main chip boots */ />
    <Cap name="C218" {...p("C218")} value="2.2uF" size="0603" a="net.VDDIO" /* ref C18, pin 48 */ />
  </group>
  )
}
