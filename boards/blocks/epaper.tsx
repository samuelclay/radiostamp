import { A_05A20L50P } from "../imports/A_05A20L50P"
import { SI1308EDL_T1_GE3 } from "../imports/SI1308EDL_T1_GE3"
import { SI2301CDS_T1_GE3 } from "../imports/SI2301CDS_T1_GE3"
import { MBR0530T1G } from "../imports/MBR0530T1G"
import { SWPA4030S100MT } from "../imports/SWPA4030S100MT"
import { Cap, Ind, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// E-paper panel socket and the panel's two voltage converters.
// Panel: Good Display GDEP073E01, 7.3 inch, 800 x 480, six colours.
//
// Copied part for part from Good Display's own adapter board for this panel,
// "DESPI-C73" (reference/datasheets/gdep073e01/DESPI-C73-20220728-SCH.pdf).
// Good Display's designator is given after each part as "ref Cx", and the
// part numbers here follow it: ref C7 is C607, ref R4 is R604, and so on.
// Pin names come from the panel datasheet, GDEP073E01-1.0.pdf pages 6 and 7,
// in the same folder.
//
// What the circuit is: the panel's driver chip runs two switching converters
// through outside parts. Q601, L601 and D604 boost the supply to about +20 V
// (VPH, then VGH), and C603, D602 and D603 turn the same switching node into
// about -20 V (VGL). Q602, L602 and D601 make a negative rail (VPC). R603 and
// R604 let the chip measure the current in each coil. Everything else is a
// storage capacitor on a rail the chip makes for itself.
//
// Supply: the datasheet gives the logic supply as 2.5 V minimum, 3.0 V
// typical, 3.6 V maximum, and its whole specification table is written for
// 3.0 V, so the panel runs straight from net.VDD. FB601 feeds the logic pins
// and FB602 with R610 and C623 feeds the converters, as on the adapter board.
//
// Differences from the adapter board, all forced by what JLCPCB stocks:
//  - The 4.7 uF parts are 0603, 25 V, X6S (Murata) and the 1 uF parts are
//    50 V; the adapter board does not give case sizes.
//  - L601 and L602 are 10 uH, 1.5 A (the adapter board says 10 uH, 1 A).
//
// One conflict between the two documents: the adapter board ties socket pin 4
// to the logic supply, and the datasheet calls pin 4 "NC". R613 makes that
// link and is fitted, because the adapter board is the circuit known to drive
// this panel. Leave R613 out at assembly to follow the datasheet instead.
//
// BS0 and BS1 are low: four-wire SPI (clock, data, chip select, data/command).
// R607 is the empty position that would select three-wire SPI.
//
// Socket J601 is a 50-way, 0.5 mm pitch, flip-lock socket with contacts on
// the BOTTOM only (toward the board), for a 0.3 mm ribbon. The panel's ribbon
// is 50-way, 0.5 mm, 0.3 mm thick. The socket the datasheet names (Hirose
// FH34SRJ-50S-0.5SH) has contacts on both faces, so the datasheet does not
// say which face of the ribbon carries the gold fingers.
//
// LAYOUT RULES:
//  - Put J601 on the board face that leaves the ribbon's gold fingers facing
//    the board, and check pin 1 of the footprint lands on pin 1 of the ribbon
//    (panel drawing, datasheet page 5). If the ribbon arrives mirrored, the
//    pin order in the J601 connections below must be reversed.
//  - Keep each converter loop tight: C602, L601, Q601, R604 and D604, C605;
//    C601, Q602, L602, R603 and D601, C604. R603 and R604 return to ground
//    next to the socket's ground pins.
//  - C621 and C622 sit right at their socket pins.
//
// Nets this block uses: VDD, GND, SPI_SCK, SPI_MOSI, EPD_CS, EPD_DC, EPD_RST,
// EPD_BUSY.
export const Epaper = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_EPD">
    <A_05A20L50P
      name="J601" {...p("J601")}
      connections={{
        // pin1: not connected (datasheet: NC, keep apart from other NC pins)
        pin2: "net.EPD_TFT_VCOM",
        pin3: "net.EPD_FPL_VCOM",
        pin4: "net.EPD_PIN4",
        pin5: "net.EPD_GDRH",
        pin6: "net.EPD_RESEH",
        // pin7: GDRL, reserved, open
        pin8: "net.GND",
        pin9: "net.EPD_GDRC",
        pin10: "net.EPD_RESEC",
        pin11: "net.EPD_VPC",
        pin12: "net.GND",
        pin13: "net.EPD_VGL",
        pin14: "net.EPD_VPH",
        pin15: "net.EPD_VSH",
        pin16: "net.EPD_VSH_LV",
        pin17: "net.EPD_VSH_LV2",
        pin18: "net.EPD_VSL",
        pin19: "net.EPD_VSL_LV",
        pin20: "net.EPD_VSL_LV2",
        pin21: "net.GND",
        pin22: "net.EPD_REFN",
        pin23: "net.EPD_REFP",
        // pin24, pin25: TSCL, TSDA (temperature sensor bus), open
        pin26: "net.EPD_BS0",
        pin27: "net.GND", // BS1
        pin28: "net.EPD_RST",
        pin29: "net.EPD_BUSY",
        pin30: "net.EPD_DC",
        pin31: "net.EPD_CS",
        pin32: "net.SPI_SCK",
        pin33: "net.SPI_MOSI",
        // pin34 to pin36: SI1 to SI3, reserved, open
        pin37: "net.EPD_VDDD",
        pin38: "net.EPD_VDD",
        pin39: "net.GND",
        pin40: "net.EPD_VDDIO",
        pin41: "net.EPD_VCP2",
        pin42: "net.EPD_CP2N",
        pin43: "net.EPD_CP2P",
        pin44: "net.EPD_VCP1",
        pin45: "net.EPD_CP1N",
        pin46: "net.EPD_CP1P",
        // pin47, pin48: CGH1N, CGH1P, reserved, open
        pin49: "net.EPD_VGH",
        pin50: "net.EPD_VCOM",
        // The socket's two solder tabs
        pin51: "net.GND",
        pin52: "net.GND",
      }}
    />

    {/* Supply filtering */}
    <Ind name="FB601" {...p("FB601")} value="120nH" size="0603" a="net.VDD" b="net.EPD_3V0" jlc="C14709" mpn="BLM18PG121SN1D" /* ref L3: a ferrite bead, 120 ohm at 100 MHz, 2 A. The inductance value is only a placeholder. */ />
    <Cap name="C624" {...p("C624")} value="100nF" size="0402" a="net.EPD_3V0" /* ref C24 */ />
    <Res name="R611" {...p("R611")} value="0" size="0402" a="net.EPD_3V0" b="net.EPD_VDD" /* ref R11 */ />
    <Res name="R612" {...p("R612")} value="0" size="0402" a="net.EPD_3V0" b="net.EPD_VDDIO" /* ref R12 */ />
    <Res name="R613" {...p("R613")} value="0" size="0402" a="net.EPD_VDD" b="net.EPD_PIN4" /* adapter board ties pin 4 to VDD; see header */ />
    <Ind name="FB602" {...p("FB602")} value="120nH" size="0603" a="net.VDD" b="net.EPD_VB_IN" jlc="C14709" mpn="BLM18PG121SN1D" /* ref L4: same bead */ />
    <Res name="R610" {...p("R610")} value="1" size="0603" a="net.EPD_VB_IN" b="net.EPD_VB" /* ref R10 */ />
    <Cap name="C623" {...p("C623")} value="100uF" size="1206" a="net.EPD_VB" jlc="C15008" mpn="CL31A107MQHNNNE" /* ref C23, 6.3 V */ />

    {/* Positive converter: about +20 V on VPH, and VGL from the same node */}
    <Cap name="C602" {...p("C602")} value="4.7uF" size="0603" a="net.EPD_VB" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C2 */ />
    <SWPA4030S100MT name="L601" {...p("L601")} connections={{ pin1: "net.EPD_VB", pin2: "net.EPD_SWH" }} /* ref L1 */ />
    <SI1308EDL_T1_GE3
      name="Q601" {...p("Q601")}
      connections={{ D: "net.EPD_SWH", G: "net.EPD_GDRH", S: "net.EPD_RESEH" }} /* ref Q1 */
    />
    <Res name="R602" {...p("R602")} value="1M" size="0402" a="net.EPD_GDRH" /* ref R2, holds Q601 off */ />
    <Res name="R604" {...p("R604")} value="0.22" size="0603" a="net.EPD_RESEH" jlc="C3013347" mpn="FRL0603FR220TS" /* ref R4, current sense */ />
    <MBR0530T1G name="D604" {...p("D604")} connections={{ anode: "net.EPD_SWH", cathode: "net.EPD_VPH" }} /* ref D4 */ />
    <Cap name="C605" {...p("C605")} value="10uF" size="0805" a="net.EPD_VPH" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C5 */ />
    <Res name="R605" {...p("R605")} value="0" size="0603" a="net.EPD_VPH" b="net.EPD_VGH" /* ref R5 */ />
    <Cap name="C603" {...p("C603")} value="10uF" size="0805" a="net.EPD_SWH" b="net.EPD_PUMP" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C3 */ />
    <MBR0530T1G name="D603" {...p("D603")} connections={{ anode: "net.EPD_PUMP", cathode: "net.GND" }} /* ref D3 */ />
    <MBR0530T1G name="D602" {...p("D602")} connections={{ anode: "net.EPD_VGL", cathode: "net.EPD_PUMP" }} /* ref D2 */ />
    <Cap name="C606" {...p("C606")} value="10uF" size="0805" a="net.EPD_VGL" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C6 */ />

    {/* Negative converter: VPC */}
    <Cap name="C601" {...p("C601")} value="4.7uF" size="0603" a="net.EPD_VB" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C1 */ />
    <SI2301CDS_T1_GE3
      name="Q602" {...p("Q602")}
      connections={{ S: "net.EPD_VB", G: "net.EPD_GDRC", D: "net.EPD_SWC" }} /* ref Q2 */
    />
    <Res name="R601" {...p("R601")} value="1M" size="0402" a="net.EPD_GDRC" b="net.EPD_VB" /* ref R1, holds Q602 off */ />
    <SWPA4030S100MT name="L602" {...p("L602")} connections={{ pin1: "net.EPD_SWC", pin2: "net.EPD_RESEC" }} /* ref L2 */ />
    <Res name="R603" {...p("R603")} value="0.22" size="0603" a="net.EPD_RESEC" jlc="C3013347" mpn="FRL0603FR220TS" /* ref R3, current sense */ />
    <MBR0530T1G name="D601" {...p("D601")} connections={{ anode: "net.EPD_VPC", cathode: "net.EPD_SWC" }} /* ref D1 */ />
    <Cap name="C604" {...p("C604")} value="10uF" size="0805" a="net.EPD_VPC" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C4 */ />

    {/* Storage capacitors on the rails the panel makes for itself */}
    <Cap name="C608" {...p("C608")} value="10uF" size="0805" a="net.EPD_VSH" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C8, pin 15 */ />
    <Cap name="C617" {...p("C617")} value="10uF" size="0805" a="net.EPD_VSH_LV" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C17, pin 16 */ />
    <Cap name="C609" {...p("C609")} value="10uF" size="0805" a="net.EPD_VSH_LV2" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C9, pin 17 */ />
    <Cap name="C618" {...p("C618")} value="10uF" size="0805" a="net.EPD_VSL" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C18, pin 18 */ />
    <Cap name="C610" {...p("C610")} value="10uF" size="0805" a="net.EPD_VSL_LV" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C10, pin 19 */ />
    <Cap name="C619" {...p("C619")} value="10uF" size="0805" a="net.EPD_VSL_LV2" jlc="C15850" mpn="CL21A106KAYNNNE" /* ref C19, pin 20 */ />
    <Cap name="C611" {...p("C611")} value="1uF" size="0603" a="net.EPD_REFN" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C11, pin 22 */ />
    <Cap name="C620" {...p("C620")} value="1uF" size="0603" a="net.EPD_REFP" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C20, pin 23 */ />
    <Cap name="C612" {...p("C612")} value="2.2uF" size="0603" a="net.EPD_VDDD" /* ref C12, pin 37, the chip's core supply */ />
    <Cap name="C613" {...p("C613")} value="1uF" size="0603" a="net.EPD_VCP2" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C13, pin 41 */ />
    <Cap name="C621" {...p("C621")} value="1uF" size="0603" a="net.EPD_CP2N" b="net.EPD_CP2P" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C21, pins 42 and 43 */ />
    <Cap name="C614" {...p("C614")} value="1uF" size="0603" a="net.EPD_VCP1" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C14, pin 44 */ />
    <Cap name="C622" {...p("C622")} value="1uF" size="0603" a="net.EPD_CP1N" b="net.EPD_CP1P" jlc="C15849" mpn="CL10A105KB8NNNC" /* ref C22, pins 45 and 46 */ />

    {/* Common-electrode pins */}
    <Cap name="C615" {...p("C615")} value="4.7uF" size="0603" a="net.EPD_TFT_VCOM" jlc="C417145" mpn="GRM188C81E475KE11D" /* ref C15, pin 2 */ />
    <Res name="R608" {...p("R608")} value="0" size="0402" a="net.EPD_FPL_VCOM" b="net.EPD_FPL_VCOM_C" /* ref R8, pin 3 */ />
    <Cap name="C607" {...p("C607")} value="0.47uF" size="0603" a="net.EPD_FPL_VCOM_C" jlc="C1623" mpn="CL10B474KA8NNNC" /* ref C7 */ />
    <Res name="R609" {...p("R609")} value="0" size="0402" a="net.EPD_VCOM" b="net.EPD_VCOM_C" /* ref R9, pin 50 */ />
    <Cap name="C616" {...p("C616")} value="0.47uF" size="0603" a="net.EPD_VCOM_C" jlc="C1623" mpn="CL10B474KA8NNNC" /* ref C16 */ />

    {/* SPI mode strap */}
    <Res name="R606" {...p("R606")} value="0" size="0402" a="net.EPD_BS0" /* ref R6: four-wire SPI */ />
    <Res name="R607" {...p("R607")} value="0" size="0402" a="net.EPD_BS0" b="net.EPD_VDD" dnp /* ref R7, empty */ />

    {/* The adapter board's three probe points */}
    <testpoint name="TP601" {...p("TP601")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.EPD_VGH" }} />
    <testpoint name="TP602" {...p("TP602")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.EPD_VGL" }} />
    <testpoint name="TP603" {...p("TP603")} footprintVariant="pad" padShape="circle" padDiameter="1mm" connections={{ pin1: "net.EPD_VCOM" }} />
  </group>
  )
}
