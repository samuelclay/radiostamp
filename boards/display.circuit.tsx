import { HX_PZ1_27_2x5P_TP } from "./imports/HX_PZ1_27_2x5P_TP"
import { TS_1187A_B_A_B } from "./imports/TS_1187A_B_A_B"
import { KT_0603R } from "./imports/KT_0603R"
import { Nrf54l15Core } from "./blocks/nrf54l15-core"
import { BleAntenna } from "./blocks/ble-antenna"
import { Epaper } from "./blocks/epaper"
import { AlbumFlash } from "./blocks/album-flash"
import { UsbSerial } from "./blocks/usb-serial"
import { DisplayPower } from "./blocks/display-power"
import { DockCradle } from "./blocks/dock-cradle"
import { Res } from "./lib/passives"

// THE DISPLAY (the dock). Schematic complete; placement and routing not
// started. The outline below is a placeholder, not a decision.
//
// Powered only from its USB-C socket: 5 V in, 3.0 V for everything on the
// board (the same logic voltage as the stick), and a current-limited 5 V out
// to the stick through the cradle pins.
//
// Every block's wiring comes from a manufacturer reference design or
// datasheet kept under ../reference; each block file says which.
//
// MAIN CHIP PIN MAP (nRF54L15, 48-pin). Port 2 is the fast SPI port and has
// no interrupts; port 1 and port 0 pins can wake the chip. Where it costs
// nothing, pins match Nordic's nRF54L15 development kit so its example
// firmware runs unchanged.
//
//   P2.00  Flash IO3                                 } same pins as the
//   P2.01  SPI clock (flash and panel)               } flash chip on
//   P2.02  SPI data out (flash and panel)            } Nordic's
//   P2.03  Flash IO2                                 } development kit
//   P2.04  SPI data in (flash only)                  }
//   P2.05  Flash chip select                         }
//   P2.06  Panel chip select
//   P2.07  SWO trace output to the programming header
//   P2.08  Panel data/command
//   P2.09  spare
//   P2.10  Panel reset
//   P1.00, P1.01  32.768 kHz crystal
//   P1.02, P1.03  spare (NFC pins, left alone)
//   P1.04  USB serial out                            } the development
//   P1.05  USB serial in                             } kit's console
//   P1.06  USB serial RTS (out)                      } pins
//   P1.07  USB serial CTS (in)                       }
//   P1.08  spare
//   P1.09  Stick power enable (high or floating = on)
//   P1.10  Status LED (high = lit)
//   P1.11  Panel busy (input, low = busy, can wake the chip)
//   P1.12  Stick power fault (input, low = current limit active)
//   P1.13  User button (low = pressed; needs the pin's pull-up)
//   P1.14  spare
//   P0.00  Serial out to the stick
//   P0.01  Serial in from the stick
//   P0.02, P0.03, P0.04  spare

export default () => (
  <board width="120mm" height="60mm" layers={4} thickness="1.6mm">
    <DisplayPower />
    <UsbSerial />
    <Nrf54l15Core />
    <BleAntenna />
    <AlbumFlash />
    <Epaper />
    <DockCradle />

    {/* SPI bus: flash and panel share clock and data out */}
    <trace from="U1.P2_01" to="net.SPI_SCK" />
    <trace from="U1.P2_02" to="net.SPI_MOSI" />
    <trace from="U1.P2_04" to="net.SPI_MISO" />
    <trace from="U1.P2_05" to="net.FLASH_CS" />
    <trace from="U1.P2_03" to="net.FLASH_IO2" />
    <trace from="U1.P2_00" to="net.FLASH_IO3" />

    {/* Panel control. R1 keeps the panel deselected while the chip boots. */}
    <trace from="U1.P2_06" to="net.EPD_CS" />
    <trace from="U1.P2_08" to="net.EPD_DC" />
    <trace from="U1.P2_10" to="net.EPD_RST" />
    <trace from="U1.P1_11" to="net.EPD_BUSY" />
    <Res name="R1" value="100k" size="0402" a="net.EPD_CS" b="net.VDD" />

    {/* USB serial port */}
    <trace from="U1.P1_04" to="net.CON_TX" />
    <trace from="U1.P1_05" to="net.CON_RX" />
    <trace from="U1.P1_06" to="net.CON_RTS" />
    <trace from="U1.P1_07" to="net.CON_CTS" />

    {/* Stick: serial port and power control */}
    <trace from="U1.P0_00" to="net.STICK_UART_TX" />
    <trace from="U1.P0_01" to="net.STICK_UART_RX" />
    <trace from="U1.P1_09" to="net.STICK_PWR_EN" />
    <trace from="U1.P1_12" to="net.STICK_PWR_FAULT" />

    {/* Programming header for the dock's own chip: the standard 10-pin,
        1.27 mm Arm debug header.
          1 VTref   2 SWDIO   3 GND   4 SWDCLK   5 GND
          6 SWO   7 key (open)   8 open   9 GND detect   10 reset */}
    <HX_PZ1_27_2x5P_TP
      name="J1"
      connections={{
        pin1: "net.VDD",
        pin2: "net.SWDIO",
        pin3: "net.GND",
        pin4: "net.SWDCLK",
        pin5: "net.GND",
        pin6: "net.SWO",
        pin9: "net.GND",
        pin10: "net.NRESET",
      }}
    />
    <trace from="U1.SWDIO" to="net.SWDIO" />
    <trace from="U1.SWDCLK" to="net.SWDCLK" />
    <trace from="U1.P2_07" to="net.SWO" />

    {/* Reset button. Only two diagonal pads of each button are used, so the
        circuit is right whichever way the switch pairs its pads inside. */}
    <TS_1187A_B_A_B name="SW1" connections={{ A: "net.NRESET", D: "net.GND" }} />

    {/* User button */}
    <TS_1187A_B_A_B name="SW2" connections={{ A: "net.BUTTON", D: "net.GND" }} />
    <trace from="U1.P1_13" to="net.BUTTON" />

    {/* Status LED: red, because a green one needs more than 3.0 V */}
    <Res name="R2" value="1k" size="0402" a="net.LED" b="net.LED_A" />
    <KT_0603R name="D1" connections={{ anode: "net.LED_A", cathode: "net.GND" }} />
    <trace from="U1.P1_10" to="net.LED" />
  </board>
)
