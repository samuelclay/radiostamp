import { NRF54L15_QFAA_R } from "../imports/NRF54L15_QFAA_R"
import { NX2016SA_32MHZ_EXS00A_CS06654 } from "../imports/NX2016SA_32MHZ_EXS00A_CS06654"
import { SC_20S_32_768kHz_20PPM_9pF } from "../imports/SC_20S_32_768kHz_20PPM_9pF"
import { LQM18PN4R7MFRL } from "../imports/LQM18PN4R7MFRL"
import { Cap, Ind, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// nRF54L15 with everything it needs to run and to reach 50 ohms at net.RF_BLE.
//
// Copied part for part from Nordic's "nRF54L15-QFAA Reference Layout 0.8"
// (reference/nordic/nrf54l15-qfaa-reference-layout). The designator Nordic
// uses is given after each part as "ref Cx". Both crystals use the chip's
// internal load capacitors, so there are no load capacitors here.
//
// Nets this block uses: VDD, GND, RF_BLE, NRESET. GPIO pins are wired by the
// board file as U1.P1_04 and so on.
//
// LAYOUT RULES from the reference schematic, for when this is routed:
//  - C101 (1.5 pF) returns to U1 pin 32 (VSS_PA) only, on the top layer, and
//    pin 32 joins ground only at the centre pad under the chip.
//  - C102 (2.0 pF) must be cut off from every ground layer except the bottom.
//  - The matching parts sit as close to pin 31 as they will go.
export const Nrf54l15Core = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_MCU" pcbX={0} pcbY={0}>
    <NRF54L15_QFAA_R
      name="U1" {...p("U1")}
      connections={{
        VDD1: "net.VDD",
        VDD2: "net.VDD",
        VDD3: "net.VDD",
        VDD4: "net.VDD",
        VDD5: "net.VDD",
        VSS: "net.GND",
        VSS_PA: "net.GND",
        EP: "net.GND",
        DECD: "net.DECD",
        DECA: "net.DECA",
        DECRF: "net.DECA",
      }}
    />

    {/* Supply decoupling */}
    <Cap name="C103" {...p("C103")} value="10uF" size="0402" a="net.VDD" /* ref C3 */ />
    <Cap name="C110" {...p("C110")} value="100nF" size="0201" a="net.VDD" /* ref C10, pins 47/48 */ />
    <Cap name="C104" {...p("C104")} value="100nF" size="0201" a="net.VDD" /* ref C4, pin 10 */ />
    <Cap name="C107" {...p("C107")} value="100nF" size="0201" a="net.VDD" /* ref C7, pin 22 */ />
    <Cap name="C108" {...p("C108")} value="100nF" size="0201" a="net.VDD" /* ref C8, pin 36 */ />

    {/* Internal DC/DC converter: DCC -> 4.7 uH -> DECD, bead on to DECA/DECRF */}
    <LQM18PN4R7MFRL name="L101" {...p("L101")} connections={{ pin1: "U1.DCC", pin2: "net.DECD" }} /* ref L1 */ />
    <Cap
      name="C111" {...p("C111")}
      value="2.2uF"
      size="0201"
      a="net.DECD"
      jlc="C2174434"
      mpn="GRM033D80E225ME47D" /* ref C1 */
    />
    <Ind
      name="FB101" {...p("FB101")}
      value="1uH"
      size="0201"
      a="net.DECD"
      b="net.DECA"
      jlc="C97850"
      mpn="BLM03AG121SN1D" /* ref FB1: ferrite bead, 120 ohm at 100 MHz */
    />
    <Cap
      name="C112" {...p("C112")}
      value="2.2uF"
      size="0201"
      a="net.DECA"
      jlc="C2174434"
      mpn="GRM033D80E225ME47D" /* ref C2 */
    />
    <Cap name="C113" {...p("C113")} value="10nF" size="0201" a="net.DECA" /* ref C12 */ />
    <Cap name="C105" {...p("C105")} value="2.2nF" size="0201" a="net.DECA" /* ref C5 */ />

    {/* Crystals */}
    <NX2016SA_32MHZ_EXS00A_CS06654
      name="X101" {...p("X101")}
      loadCapacitance="8pF"
      connections={{ pin1: "U1.XC1", pin3: "U1.XC2", pin2: "net.GND", pin4: "net.GND" }} /* ref X2 */
    />
    <SC_20S_32_768kHz_20PPM_9pF
      name="X102" {...p("X102")}
      loadCapacitance="9pF"
      connections={{ pin1: "U1.XL1", pin2: "U1.XL2" }} /* ref X1 */
    />

    {/* Reset: 1 k in series, 3.9 pF at the pin */}
    <Res name="R101" {...p("R101")} value="1k" size="0201" a="U1.nRESET" b="net.NRESET" /* ref R1 */ />
    <Cap
      name="C114" {...p("C114")}
      value="3.9pF"
      size="0201"
      a="U1.nRESET"
      jlc="C1852416"
      mpn="GJM0335C1E3R9WB01D" /* ref C13 */
    />

    {/* Radio matching network: ANT -> 2.7 nH -> 3.5 nH -> 3.5 nH -> RF_BLE */}
    <Ind
      name="L102" {...p("L102")}
      value="2.7nH"
      size="0201"
      a="U1.ANT"
      b="net.RF_M1"
      jlc="C7216765"
      mpn="LQP03HQ2N7B02D" /* ref L2 */
    />
    <Cap
      name="C101" {...p("C101")}
      value="1.5pF"
      size="0201"
      a="net.RF_M1"
      jlc="C435397"
      mpn="GJM0335C1E1R5WB01D" /* ref C6, returns to pin 32 only */
    />
    <Ind
      name="L103" {...p("L103")}
      value="3.5nH"
      size="0201"
      a="net.RF_M1"
      b="net.RF_M2"
      jlc="C3911055"
      mpn="LQP03HQ3N5B02D" /* ref L3 */
    />
    <Cap
      name="C102" {...p("C102")}
      value="2pF"
      size="0201"
      a="net.RF_M2"
      jlc="C668326"
      mpn="GJM0335C1E2R0WB01D" /* ref C9, bottom-layer ground only */
    />
    <Ind
      name="L104" {...p("L104")}
      value="3.5nH"
      size="0201"
      a="net.RF_M2"
      b="net.RF_BLE"
      jlc="C3911055"
      mpn="LQP03HQ3N5B02D" /* ref L4 */
    />
    <Cap
      name="C106" {...p("C106")}
      value="0.3pF"
      size="0201"
      a="net.RF_BLE"
      jlc="C161289"
      mpn="GJM0335C1ER30WB01D" /* ref C11 */
    />
  </group>
  )
}
