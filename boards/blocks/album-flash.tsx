import { W25Q128JVSIQ } from "../imports/W25Q128JVSIQ"
import { Cap, Res } from "../lib/passives"
import { type Placement, spot } from "../lib/place"

// 16 MB SPI flash that holds the album: Winbond W25Q128JVSIQ, 2.7 to 3.6 V.
//
// Wired as in the Winbond datasheet's standard SPI connection. IO2 and IO3
// (write-protect and hold on other variants; this "IQ" variant ships with
// them set as data pins) go to the main chip so firmware can hold them high
// or use four-wire data later. R201 keeps the chip deselected while the main
// chip boots, because it shares its clock and data with the panel.
//
// Nets this block uses: VDD, GND, SPI_SCK, SPI_MOSI, SPI_MISO, FLASH_CS,
// FLASH_IO2, FLASH_IO3.
export const AlbumFlash = ({ place }: { place?: Placement } = {}) => {
  const p = spot(place)
  return (
  <group name="G_FLASH">
    <W25Q128JVSIQ
      name="U2" {...p("U2")}
      connections={{
        VCC: "net.VDD",
        GND: "net.GND",
        N_CS: "net.FLASH_CS",
        CLK: "net.SPI_SCK",
        DI: "net.SPI_MOSI",
        DO: "net.SPI_MISO",
        IO2: "net.FLASH_IO2",
        IO3: "net.FLASH_IO3",
      }}
    />
    <Cap name="C201" {...p("C201")} value="100nF" size="0402" a="net.VDD" />
    <Res name="R201" {...p("R201")} value="100k" size="0402" a="net.FLASH_CS" b="net.VDD" />
  </group>
  )
}
