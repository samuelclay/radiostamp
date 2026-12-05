import { SI4705_D60_GM } from "../imports/SI4705_D60_GM"
import { SM02B_SRSS_TB_LF__SN_ } from "../imports/SM02B_SRSS_TB_LF__SN_"
import { Cap, Ind, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// FM receiver with RDS: Skyworks Si4705-D60, wired from its datasheet
// (typical application, QFN) and application note AN383 section 5
// (reference/datasheets).
//
// Antenna: AN383 wants a wire or trace of 10 cm or more, at least 5 mm clear
// of any ground copper, on the short-antenna input (LPI), resonated by a
// 120 nH inductor to ground. A 13 mm wide board that is solid ground cannot
// hold that trace, so the antenna is a wire: J3 is a second battery-style
// socket, and a ready-made pigtail plugs in. J3 sits beside the FM chip, near
// the dock end, and opens across the board; the pigtail turns inside the
// shell and runs along the stick towards the cell. TO VERIFY on the first
// board: reception with the wire lying over the board's ground plane (it
// could lie along the cell only if the FM chip were at the cell end, which
// made the board unroutable). Both socket pins carry the antenna, so either
// wire of the pigtail works. L501 is the starting value; AN383's check is to read the
// chip's tuning-capacitor value across the band once the stick is assembled.
//
// Supplies: VA (analog, 2.7 to 5.5 V) from net.VSYS so buck ripple stays out
// of the radio; VD (logic) from net.VDD. Powered down the chip draws about
// 7 uA in total, so it has no power switch.
//
// The chip needs a 32.768 kHz reference on RCLK; the main chip outputs its own
// crystal clock for that. SEN low selects I2C address 0x11.
//
// Nets this block uses: VSYS, VDD, GND, I2C_SDA, I2C_SCL, FM_RCLK, FM_RST,
// FM_INT.
export const FmRadio = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_FM" pcbX={0} pcbY={0}>
    <SI4705_D60_GM
      name="U5" {...p("U5")}
      connections={{
        VA: "net.VSYS",
        VD: "net.VDD",
        GND1: "net.GND",
        GND2: "net.GND",
        RFGND: "net.GND",
        // Unused headphone-antenna input: AN383 says to ground it.
        FMI: "net.GND",
        LPI: "net.FM_ANT",
        N_RST: "net.FM_RST",
        N_SEN: "net.GND",
        SCLK: "net.I2C_SCL",
        SDIO: "net.I2C_SDA",
        RCLK: "net.FM_RCLK",
        GPO2: "net.FM_INT",
      }}
    />
    <Cap name="C501" {...p("C501")} value="22nF" size="0402" a="net.VSYS" /* datasheet C1, at VA */ />
    <Cap name="C502" {...p("C502")} value="100nF" size="0402" a="net.VDD" /* datasheet C4, at VD */ />
    <Res name="R501" {...p("R501")} value="100k" size="0402" a="net.FM_RST" /* holds the chip in reset until the main chip is up */ />
    <Ind
      name="L501" {...p("L501")}
      value="120nH"
      size="0402"
      a="net.FM_ANT"
      jlc="C86067"
      mpn="LQG15HSR12J02D" /* AN383 L1 */
    />
    <SM02B_SRSS_TB_LF__SN_
      name="J3" {...p("J3")}
      connections={{ pin1: "net.FM_ANT", pin2: "net.FM_ANT" }}
    />
  </group>
  )
}
