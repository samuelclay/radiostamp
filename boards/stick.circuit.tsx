import { LIS2DW12TR } from "./imports/LIS2DW12TR"
import { TPD4E05U06DQAR } from "./imports/TPD4E05U06DQAR"
import { Nrf54l15Core } from "./blocks/nrf54l15-core"
import { Nrf7001Wifi } from "./blocks/nrf7001-wifi"
import { RfFrontEnd } from "./blocks/rf-front-end"
import { StickPower } from "./blocks/stick-power"
import { FmRadio } from "./blocks/fm-radio"
import { Cap, Res } from "./lib/passives"
import { spot } from "./lib/place"
import { gridRouter } from "./lib/router"
import { StickRouting } from "./stick.routing"
import { ANT_WINDOW, BOARD_LAYERS, BOARD_LENGTH, BOARD_WIDTH, LOWER_LAYERS, stickSpots } from "./stick.layout"

// THE STICK. Positions of all parts are in stick.layout.ts.
//
// x runs along the stick: the most negative x is the tip that sits in the
// dock, the most positive is where the cell plugs in.
//
// Every block's wiring comes from a manufacturer reference design or
// datasheet kept under ../reference; each block file says which.
//
// MAIN CHIP PIN MAP (nRF54L15, 48-pin). Port 2 is the fast SPI port and has
// no interrupts; port 1 and port 0 pins can wake the chip.
//
//   P2.00  Wi-Fi QSPI data 3 (unused in SPI mode)   } same pins as Nordic's
//   P2.01  Wi-Fi SPI clock                          } combined nRF54L15 +
//   P2.02  Wi-Fi SPI data out                       } nRF7002 reference
//   P2.03  Wi-Fi QSPI data 2 (unused in SPI mode)   } design
//   P2.04  Wi-Fi SPI data in                        }
//   P2.05  Wi-Fi SPI chip select                    }
//   P2.06  FM reset (output)
//   P2.08  Charger ship mode (output)
//   P2.09  Charger error flag (input, polled)
//   P2.07, P2.10  spare
//   P1.00, P1.01  32.768 kHz crystal
//   P1.02, P1.03  spare (NFC pins, left alone)
//   P1.04  Wi-Fi coexistence grant                  } as Nordic's design
//   P1.05  Wi-Fi coexistence request                }
//   P1.06  Wi-Fi BUCKEN (power on)                  }
//   P1.07  Wi-Fi coexistence status                 }
//   P1.08  Wi-Fi logic supply enable                }
//   P1.14  Wi-Fi interrupt                          }
//   P1.09  Motion interrupt
//   P1.10  Wi-Fi SW_CTRL1 (Nordic uses P1.15, which this package lacks)
//   P1.11  I2C data   (motion sensor 0x19, FM chip 0x11)
//   P1.12  I2C clock
//   P1.13  Cell voltage, analog input 6
//   P0.00  Serial out to the dock
//   P0.01  Serial in from the dock
//   P0.02  FM interrupt
//   P0.03  Charger charging flag
//   P0.04  32.768 kHz clock out to the FM chip (the pin's fixed function)

const p = spot(stickSpots)

// Routing is opt-in so that placement builds stay quick:
//   STICK_ROUTE=1 tsci build stick.circuit.tsx
const ROUTE = process.env.STICK_ROUTE === "1"

// STICK_ROUTER=stock uses tscircuit's own router instead of lib/router.ts.
const router = process.env.STICK_ROUTER === "stock" ? undefined : gridRouter()

const windowX = ANT_WINDOW.x0 + ANT_WINDOW.width / 2
const windowY = -BOARD_WIDTH / 2 + ANT_WINDOW.depth / 2

// Six dock contacts on the back face, each on its own line across the width
// so a dock pin only ever slides along its own pad as the stick goes in. The
// dock's spring pins are too wide to sit 1.6 mm apart in one row, so they are
// in two staggered rows; the pads are 5 mm long to reach both. They are 1 mm
// wide, which leaves 0.6 mm between them: just enough for a via.
const DOCK_PAD_PITCH = 1.6
const dockPads = ["V5", "GND", "TX", "RX", "SWDIO", "SWDCLK"] as const

export default () => (
  <board
    width={`${BOARD_LENGTH}mm`}
    height={`${BOARD_WIDTH}mm`}
    layers={BOARD_LAYERS}
    thickness="0.8mm"
    borderRadius="2mm"
    minTraceWidth="0.1mm"
    defaultTraceWidth="0.1mm"
    minViaHoleDiameter="0.15mm"
    minViaPadDiameter="0.3mm"
    minBoardEdgeClearance="0.25mm"
    pcbStyle={{ viaPadDiameter: "0.3mm", viaHoleDiameter: "0.15mm" }}
    isViaInPadAllowed
    routeRemaining={ROUTE}
    autorouter={router}
  >
    {/* Layer 2 is one unbroken ground plane under everything (it stops at
        the antenna window by itself). Ground pins reach it through vias, so
        ground is never routed as traces. */}
    <copperpour connectsTo="net.GND" layer="inner1" boardEdgeMargin="0.3mm" unbroken />

    {/* Antenna window: no copper on any layer, 4 mm along the lower edge and
        6 mm deep (Johanson's layout). Only the antenna's own four pads and the
        short traces onto them are allowed, at the two ends of the window. */}
    <keepout
      shape="rect"
      pcbX={windowX}
      pcbY={windowY}
      width={ANT_WINDOW.width}
      height={ANT_WINDOW.depth}
      layers={["top"]}
      allowTraces
      excludeRefs={[".ANT1"]}
    />
    <keepout
      shape="rect"
      pcbX={windowX}
      pcbY={windowY}
      width={ANT_WINDOW.width}
      height={ANT_WINDOW.depth}
      layers={LOWER_LAYERS as never}
    />
    {/* Top layer, the part of the window traces must stay out of: everything
        inboard of the antenna, and the strip between its two pad pairs. */}
    <keepout
      shape="rect"
      pcbX={windowX}
      pcbY={windowY + 1.15}
      width={ANT_WINDOW.width}
      height={ANT_WINDOW.depth - 2.3}
      layers={["top"]}
      excludeRefs={[".ANT1"]}
    />
    <keepout
      shape="rect"
      pcbX={windowX}
      pcbY={-BOARD_WIDTH / 2 + 1.15}
      width={ANT_WINDOW.width - 2.2}
      height={2.3}
      layers={["top"]}
      excludeRefs={[".ANT1"]}
    />

    <StickRouting spots={stickSpots} />

    <RfFrontEnd place={stickSpots} />
    <StickPower place={stickSpots} />
    <Nrf54l15Core place={stickSpots} />
    <FmRadio place={stickSpots} />
    <Nrf7001Wifi place={stickSpots} />

    {/* Dock contacts: bare gold pads, nothing fitted. */}
    <chip
      name="J1"
      layer="bottom"
      {...p("J1")}
      doNotPlace
      pinLabels={Object.fromEntries(
        dockPads.map((label, i) => [`pin${i + 1}`, [label]]),
      )}
      connections={{
        V5: "net.V5",
        GND: "net.GND",
        TX: "net.DOCK_TX",
        RX: "net.DOCK_RX",
        SWDIO: "net.SWDIO",
        SWDCLK: "net.SWDCLK",
      }}
      footprint={
        <footprint>
          {dockPads.map((label, i) => (
            <smtpad
              key={label}
              shape="rect"
              noSolderPaste
              width="5mm"
              height="1mm"
              pcbX={0}
              pcbY={(i - 2.5) * DOCK_PAD_PITCH}
              portHints={[`pin${i + 1}`]}
            />
          ))}
        </footprint>
      }
    />

    {["5V", "GND", "TX", "RX", "SWDIO", "SWCLK"].map((text, i) => (
      <silkscreentext key={text} text={text} layer="bottom" fontSize="0.8mm"
        pcbX={stickSpots.J1.x + 8.2} pcbY={(i - 2.5) * DOCK_PAD_PITCH} />
    ))}
    <silkscreentext text="RADIO STAMP" layer="bottom" fontSize="1mm" pcbX={0} pcbY={0} />

    {/* Static protection for the four signal contacts, which fingers touch. */}
    <TPD4E05U06DQAR
      name="U8"
      {...p("U8")}
      connections={{
        D1_POS: "net.DOCK_TX",
        D1_NEG: "net.DOCK_RX",
        D2_POS: "net.SWDIO",
        D2_NEG: "net.SWDCLK",
        GND1: "net.GND",
        GND2: "net.GND",
      }}
    />

    {/* Serial port, with series resistors so a dock at a slightly different
        voltage cannot push current into an unpowered stick. */}
    <Res name="R1" {...p("R1")} value="470" size="0402" a="U1.P0_00" b="net.DOCK_TX" />
    <Res name="R2" {...p("R2")} value="470" size="0402" a="U1.P0_01" b="net.DOCK_RX" />
    <trace from="U1.SWDIO" to="net.SWDIO" />
    <trace from="U1.SWDCLK" to="net.SWDCLK" />

    {/* Wi-Fi host interface */}
    <trace from="U1.P2_01" to="U2.SPI_CLK" />
    <trace from="U1.P2_02" to="U2.SPI_MOSI" />
    <trace from="U1.P2_04" to="U2.SPI_MISO" />
    <trace from="U1.P2_05" to="U2.SPI_SS" />
    <trace from="U1.P2_03" to="U2.QSPI_DATA2" />
    <trace from="U1.P2_00" to="U2.QSPI_DATA3" />
    <trace from="U1.P1_06" to="net.WIFI_BUCKEN" />
    <trace from="U1.P1_08" to="net.WIFI_IOVDD_EN" />
    <trace from="U1.P1_14" to="U2.HOST_IRQ" />
    <trace from="U1.P1_04" to="U2.COEX_GRANT" />
    <trace from="U1.P1_05" to="U2.COEX_REQ" />
    <trace from="U1.P1_07" to="U2.COEX_STATUS0" />
    <trace from="U1.P1_10" to="U2.SW_CTRL1" />
    <trace from="U2.SW_CTRL0" to="net.RF_SW_CTRL" />

    {/* I2C bus */}
    <trace from="U1.P1_11" to="net.I2C_SDA" />
    <trace from="U1.P1_12" to="net.I2C_SCL" />
    <Res name="R3" {...p("R3")} value="4.7k" size="0402" a="net.I2C_SDA" b="net.VDD" />
    <Res name="R4" {...p("R4")} value="4.7k" size="0402" a="net.I2C_SCL" b="net.VDD" />

    {/* Motion sensor. CS and SA0 are tied high because both have internal
        pull-ups that would leak if tied low; SA0 high makes the address 0x19. */}
    <LIS2DW12TR
      name="U3"
      {...p("U3")}
      connections={{
        VDD: "net.VDD",
        VDDIO: "net.VDD",
        GND1: "net.GND",
        GND2: "net.GND",
        RES: "net.GND",
        CS: "net.VDD",
        SA0: "net.VDD",
        SCL: "net.I2C_SCL",
        SDA: "net.I2C_SDA",
        INT1: "net.MOTION_INT",
      }}
    />
    <Cap name="C1" {...p("C1")} value="100nF" size="0402" a="net.VDD" />
    <trace from="U1.P1_09" to="net.MOTION_INT" />

    {/* FM chip */}
    <trace from="U1.P0_04" to="net.FM_RCLK" />
    <trace from="U1.P0_02" to="net.FM_INT" />
    <trace from="U1.P2_06" to="net.FM_RST" />

    {/* Charger */}
    <trace from="U1.P1_13" to="net.VBAT_SENSE" />
    <trace from="U1.P0_03" to="net.PMIC_CHG" />
    <trace from="U1.P2_08" to="net.PMIC_SHIP" />
    <trace from="U1.P2_09" to="net.PMIC_ERR" />

    {/* Bring-up access on the back face */}
    {([["TP1", "net.NRESET"], ["TP2", "net.VDD"], ["TP3", "net.VBAT"]] as const).map(([name, net]) => (
      <testpoint
        key={name}
        name={name}
        {...p(name)}
        layer="bottom"
        footprintVariant="pad"
        padDiameter="1mm"
        footprint={<footprint><smtpad shape="circle" radius="0.5mm" noSolderPaste portHints={["pin1"]} /></footprint>}
        connections={{ pin1: net }}
      />
    ))}
  </board>
)
