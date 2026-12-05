# Radio Stamp stick PCB audit

The routed stick measures **72.2 × 12.5 × 0.8 mm** on six copper layers. The tscircuit source drives the board outline, component positions, manual RF and oscillator traces, and cached routing. The KiCad project is an export for inspection and fabrication review. [tscircuit source](../boards/stick.circuit.tsx) · [KiCad board](../boards/out/stick.kicad_pcb) · [Copper by layer](../renders/stick-routing-draft.png)

![Dock contact order on the back of the stick](../renders/stick-back.png)

## Changes from the 13 mm PCB

- Moved the MCU and RF switch 0.25 mm toward the lower edge to keep the upper row of passives inside the narrower outline.
- Rotated the 40 MHz Wi-Fi crystal 90 degrees, moved its neighboring capacitors, and hand-routed both leads on top copper. The previous KiCad artwork measured 6.51 and 1.92 mm. The new traces measure **3.63 and 3.40 mm** between pad centers, with no vias.
- Removed the solder-paste apertures accidentally generated for the six docking stripes and three probe pads. A fresh KiCad stencil plot has zero flashes or draws on the back and 334 on the component side. The back legend identifies all six contacts.
- On the KiCad assembly drawing, retained the footprint outlines and references that were too small to print or that overlapped exposed copper, each other, or the edge. KiCad reports zero silkscreen violations on the finished artwork.

## Electrical checks

| Check | Result |
|---|---|
| Full routed tscircuit build | Zero errors, 306 PCB traces, 256 vias |
| Physical pad membership | All 343 numbered pads across 84 footprints match the source. The design has 70 nets and 31 explicitly reviewed open pads. |
| Shorts and opens | The tscircuit shorts check found zero shorts. KiCad 10.0.8 refilled the ground zone and reported zero unconnected items. |
| Copper and drills | 2,533 shapes checked. Zero different-net clearances under 0.10 mm, zero trace or via edge clearances under 0.25 mm, and zero via-hole spacings under 0.20 mm. KiCad also checked pad-to-edge spacing. |
| Antenna window | KiCad reports 12 items inside the rule area. All are on the top side at ANT1. They comprise the footprint, four pads, the feed segment, and six segments forming the three ground launches. The checker matches the positions, lengths and nets to the reviewed geometry. |
| Footprint libraries | KiCad reports 84 library warnings for the generated footprints. The board embeds the footprint geometry. Supplier land-pattern and parts checks remain open. |

The pin check compares both ends of anonymous signals as well as named nets and open pins. It separately checks the intended package numbers for the dock supply, serial and debug lines, battery and switched rails, I²C, FM reference clock, battery measurement, and RF switch. U1 pin 29 supplies the FM reference through GRTC CLKOUT32K. U1 pin 41 is the battery-divider ADC input. U3 uses its I²C strapping and has its reserved pin 7 grounded. [Nordic QFN48 pin assignments](https://docs.nordicsemi.com/r/bundle/ps_nrf54l15/page/chapters/pin.html-qfn48) · [ST LIS2DW12, Table 1](https://www.st.com/resource/en/datasheet/lis2dw12.pdf) · [Pin audit and intentional opens](../boards/tools/audit_pins.py)

## Enclosure fit

The SolidCraft assembly embeds the revised PCB. All 78 rendered component envelopes clear both skins, the chassis, the cradle and the placeholder cell. Eight local guides leave 0.25 mm of side clearance. At full lateral travel the opposite ledges still overlap the PCB by 0.15 mm. The existing felt tooling fits both skins and the rear contact aperture. These are model checks. A printed sample and the selected battery and plugs are needed for a physical fit test. [SolidCraft models and prints](../enclosure/solidcraft/README.md) · [Felt guide](../guides/radio-stamp-felt-guide.pdf)

## Before ordering the board

1. **Power distribution and RF layout.** The routed power rails still have 0.10 mm sections. Verify voltage drop at the radio load and widen the battery and supply paths. Implement Nordic’s localized BUCKVSS return for U2 and its buck capacitors, and shorten the 2.69 mm RFBUCKVDD connection to C203. Obtain the manufacturer’s six-layer stackup and set the RF trace width for 50 Ω on that stackup. The current 0.17 mm RF width is provisional. Antenna matching and oscillator startup need measurements on assembled hardware. [Nordic nRF7001 reference layout 1.1](https://www.nordicsemi.com/Products/nRF7001/Downloads)
2. **Battery and charging.** J2 pin 1 is positive. Confirm lead polarity against the actual battery. The 11 kΩ ICHG resistor selects a nominal 50 mA charge current, and the fixed 10 kΩ NTC resistor supplies a constant temperature reading. Choose the cell and temperature protection before charging it. The 30 × 10 × 3 mm cell in CAD is a placeholder. [Nordic nPM1100 product specification](https://docs-be.nordicsemi.com/bundle/nPM1100_PS_v1.4/raw/resource/enus/nPM1100_PS_v1.4.pdf)
3. **Assembly details.** Confirm the assembler's process for the 13 ground vias in thermal pads, reconcile the 48 supplier footprint mismatch warnings, and match the exact components to manufacturer drawings. The supplier lookup for C204 and C214 did not resolve. Source the Wi-Fi filter and check FB101 by manufacturer part number BLM03AG121SN1D, a 120 Ω ferrite bead at 100 MHz. The generic inductor symbol currently displays 1 µH. [Murata bead specification](https://datasheet.lcsc.com/datasheet/pdf/62df0886443e4f1a86f65ce350d8dbdd.pdf)

## Repeat the audit

From the repository root with the locked board dependencies installed and KiCad available:

```sh
cd boards
STICK_ROUTE=1 ./node_modules/.bin/tsci build stick.circuit.tsx
./node_modules/.bin/tsci check shorts dist/stick/circuit.json
python3 tools/clearance.py dist/stick/circuit.json
sh tools/kicad_check.sh dist/stick/circuit.json
```

The last command exports a fresh board into `dist/kicad`, checks the silkscreen, moves conflicting markings onto the assembly layers, then runs the pad audit and final DRC. Set `KICAD_CLI` and `KICAD_PYTHON` when KiCad and its Python interpreter are installed outside the default macOS paths. After changing placement or copper, rerun `sh tools/route.sh` and update the tracked cache entry before rebuilding.
