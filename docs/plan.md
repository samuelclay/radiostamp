# The plan

Decisions, reasons, costs and open questions for the Radio Stamp, as of 4 December 2026. Prices and stock were read from JLCPCB on 2 December 2026 and will drift.

## What it is

- **The stick** is carried all day. It wakes when it moves, listens for a few seconds, writes down the names it hears, and sleeps. It has no screen and no buttons.
- **The dock** sits at home. The stick stands upright in it, to the left of a 7.3 inch e-paper screen. Docking charges the stick and hands over the day's log, and the screen shows it.

## What it listens to

The reasoning is in [artifacts/radio-plan](../artifacts/radio-plan/index.html).

| Radio | What it gives | Chip |
|---|---|---|
| Bluetooth LE adverts | Names of things, maker and model IDs | nRF54L15 (main chip) |
| Wi-Fi beacons, 2.4 GHz | Network names | nRF7001 |
| FM with RDS | Station names, and on many stations the artist and song playing right then | Skyworks Si4705 |
| Drone Remote ID | A drone's serial number | Arrives inside the Bluetooth and Wi-Fi scans |
| Thread and Zigbee | A count of smart-home networks | nRF54L15 |

Left out: 5 GHz Wi-Fi, LoRa, satellite positioning, 315/433 MHz, and aircraft (ADS-B). Each costs more power or parts than it returns. ADS-B could live in the dock later.

A motion sensor (ST LIS2DW12) wakes the main chip only when the stick is moving. That gating is most of the battery budget. The estimate is about 9 mAh a day for the two Nordic chips plus about 3 mAh for FM. On the 3 mm cell (about 80 mAh) that is roughly six days. These figures are datasheet arithmetic and still need measuring.

## Decisions

- **Nordic chips**, for low power, programmed with the nRF Connect SDK.
- **No soldering by hand.** JLCPCB assembles both boards from its parts library. The only things plugged in by hand are the cell, the FM antenna wire, the display ribbon and a programmer for the first flash.
- **The cell sits in line** with the board, off its far end like a tongue, never stacked on it. It is a 3 mm thick cell, chosen thin over long battery life.
- **One 2.4 GHz chip antenna** (Johanson 2450AT18D0100) on the board's lower edge, shared by Bluetooth and Wi-Fi through an antenna switch (Infineon BGS12SN6) that the Wi-Fi chip drives.
- **FM antenna is a wire** on a small two-pin socket. FM wants a long antenna, and a 12.5 mm board that is mostly ground plane cannot hold one.
- **Six dock pads** on the back of the stick's tip: 5 V, ground, serial out, serial in, and the two programming lines. Each pad is a 5 x 1 mm stripe along the stick, 1.6 mm apart, so a dock pin only ever slides along its own pad as the stick goes in. The dock is also the programming jig.
- **Spring pins and magnets.** The dock's spring pins press on the pads from the side, and neodymium magnets hold the stick in.
- **Wool felt cover, 1 mm thick**, on two plastic halves with a seam all round. It must come off, because it will be changed.
- **Printed on a Bambu Lab H2C** (FDM): enclosure, jig and dock body.
- **The stick PCB is 12.5 mm wide with six copper layers and 0.8 mm nominal thickness.**
  - At 11 mm the chips left no room for the vias every pin needs.
  - With 4 layers, about 40 routing runs left 5 of 178 connections unrouted at 13 mm. A 15 mm trial copy still left 2.
  - 6 layers routed completely, at about $16 more for five bare boards.
- **Part order along the stick**, from the dock end: dock pads with static protection, charger (nPM1100), FM chip, FM antenna socket, main chip, antenna, Wi-Fi chip, cell socket. The charger and FM chip moved to the dock end so their many lines to the main chip never pass the Wi-Fi chip. The cost is that the FM wire now starts near the dock end and lies along the board, which may cost some FM reception.
- **The nRF7001 is not bought until the board is ready to order.** Only 9 were in stock.

## The stick board

[boards/stick.circuit.tsx](../boards/stick.circuit.tsx) has the pin map; each file in `boards/blocks/` names the datasheet or reference design it follows.

- 78 fitted parts of 50 types, about 330 solder joints.
- **Power:** charger nPM1100, 3.0 V logic, and a load switch (TPS22919) for the Wi-Fi chip's logic supply.
- **Bring-up:** test pads on the back for reset, 3.0 V and battery.
- **Layers:**
  - layer 1: parts
  - layer 2: unbroken ground plane
  - layers 3 to 6: routing
- **Copper:** 0.1 mm signal traces; vias 0.3 mm across with a 0.15 mm hole.
- **The antenna** has its own copper-free window, 4 x 6 mm, on all layers.

## The dock board

[boards/display.circuit.tsx](../boards/display.circuit.tsx). Schematic only; its 120 x 60 mm outline is a placeholder.

- **Main chip:** nRF54L15 with its own chip antenna. Where it cost nothing, pins match Nordic's development kit so its example firmware runs unchanged.
- **Screen:** Good Display GDEP073E01, 7.3 inch, 800 x 480, six colours, with the panel's voltage converters copied from Good Display's adapter board.
- **Album storage:** a 16 MB Winbond W25Q128 flash.
- **Power and USB:** USB-C for power and a serial console through a WCH CH343P. 3.0 V for the logic, and a current-limited 5 V (TPS2553) out to the stick.
- **The cradle:** six spring pins (BWCD-L5.0W2.0H2.5) in two rows of three, so each stays on its own 1.6 mm line across the stick.
- **Screen sketches:** [artifacts/dock-display](../artifacts/dock-display/index.html) has ten ways to draw a day (skyline, waveform, strata, piano roll, dot matrix, name river, today against usual, day dial, timetable, route line) and an earlier "stamp sheet" direction. None is chosen.

## Revised enclosure — SolidCraft prototype

The latest decision supersedes the bare-foot concept below: cover essentially the whole stick in fabric, including the tip, allowing a discreet contact opening on the back. The stick should stand upright beside the display. Keep the 10 × 30 × 3 mm placeholder cell for now.

[enclosure/solidcraft/README.md](../enclosure/solidcraft/README.md) documents the editable CAD, assembled/exploded files and prototype print exports. The new envelope is 118.3 × 20.9 × 8.35 mm. It uses removable felt-covered skins, a chassis with board ledges, hidden magnets, and a 5.7 × 10.8 mm recessed window. The open-front cradle seats the covered tip on a ledge; the stick then leans back onto the pins, avoiding a long sliding contact across the fabric. This is a mechanical proposal that still needs physical validation, especially felt grip, magnets, actual spring-pin geometry/travel, plugs and wire routing. The full display dock is pending. [Printable felt tooling](../enclosure/felt-jig/README.md) now includes a stencil, forming nest, tucking plug and full-size cutting patterns.

## Earlier enclosure and felt jig concept (superseded)

Mock-ups: [renders/enclosure-hero.png](../renders/enclosure-hero.png), [-exploded](../renders/enclosure-exploded.png), [-foot](../renders/enclosure-foot.png), [-jig](../renders/enclosure-jig.png). Every dimension is in the table `P` at the top of [enclosure/enclosure_mock.py](../enclosure/enclosure_mock.py). Outside size about 116 x 21 x 8.4 mm.

**Three printed parts:**
- **Chassis.** An inner frame that holds the board and cell. Its dock end is a bare plastic foot (17.5 mm long) with a channel on the back, so the dock's pins slide straight onto the pads, and two magnets in the tip face.
- **Two skins.** Identical shallow trays that press on from front and back, each wrapped in felt. The felt folds over the skin's rim and tucks into a 0.7 mm gap between skin and chassis. The squeezed felt holds itself in place and gives the grip.
- **Opening it.** Pull a skin off and its felt comes free, so changing the felt never disturbs the electronics. A positive click needs small bumps on the chassis wall, not designed yet.

**The jig, one printed set:**
1. **Cutting template.** Lay it on the felt and cut round it. A zigzag at the round end takes out the material that would otherwise bunch up.
2. **Forming nest.** Lay the blank in it and press a skin down; the felt wraps up the walls and stands proud of the rim.
3. **Tucking plug.** Push it in to fold the felt edge down inside the skin, then swap it for the real chassis. Two nests pressed together close the stick.

**Risks:**
- The stick is thin, so the felt tuck is only about 1.4 mm deep. A 30 mm printed test piece with a few gap widths should come before anything else.
- The bare foot is 17.5 mm, shorter than the inch first imagined, because the board slides into it and the tall FM socket sits just behind it.

## Cost estimate (2 December 2026)

Fully assembled sticks from JLCPCB. Worked out from live part prices and JLCPCB's published fee table; it is not a quote from JLCPCB.

| | 8 sticks | 20 sticks |
|---|---|---|
| Boards: 5 panels of 4, 6-layer, gold finish, filled vias | $104 | $104 |
| Parts | $163 | $355 |
| Assembly fees | $130 | $138 |
| **Total, before shipping, duty and cells** | **≈ $398 (≈ $50 each)** | **≈ $597 (≈ $30 each)** |

- **Panels are required.** The 0201 parts need JLCPCB's "Standard" assembly, whose smallest board is 70 x 70 mm. So sticks are ordered as panels of four with break-off rails. Five panels is the minimum board order, and as few as two can be assembled.
- **Parts per stick:** about $19.60, of which the four main chips are about $14.
- **Fixed fees dominate small runs.** Setup, stencil, and $1.53 for each of the 50 part types come to about $125 of the assembly fee.
- **Small vias cost extra.** The 0.15 mm via holes add about $33 to the board order.
- **Two stock problems on 2 December:**
  - The Wi-Fi filter LPF1005LL50R2400A (C724003) had none in stock.
  - The nRF7001 (C20010662) had 9, enough for 8 sticks.
- **For comparison:** five bare 4-layer boards were $70 and five bare 6-layer boards $85 (OSP finish).

## Open questions

Waiting on a decision or a measurement:

1. **The cell.** Exact dimensions and the polarity of its plug. The mock-ups use a 10 x 30 x 3 mm stand-in.
2. **The e-paper ribbon.** Which face carries the contacts, which sets the connector's orientation on the dock board.
3. **Mechanical fit.** The revised fully fabric-covered direction is agreed; prototype fit, retention and docking hardware still need testing.
4. **Which dock screen design to build.**

## Next steps

### Stick board, before ordering

The [board audit](board-audit.md) records the verified layout and open release items.

- **Power traces.** Widen them: the cell's line to about 0.3 mm, and the 3.0 V and system supplies. Then re-route and re-run all checks.
- **Stackup.** Confirm with JLCPCB, because their published 6-layer stackups start at 1.2 mm. Recompute the 50 ohm antenna trace width from it (today's 0.17 mm is an estimate, not from JLCPCB's figures).
- **Second ground plane.** Consider one: today four of the six layers carry signals.
- **nRF7001 layout rules:**
  - Implement the separate ground for its buck converter (BUCKVSS), as its reference layout does.
  - Shorten the 2.69 mm connection from U2 pin 15 to C203.
- **Parts.** Replace or source the out-of-stock Wi-Fi filter. Check the remaining stock of the nRF7001 and Si4705 when ordering.
- **Charger.** Set the charge current to the chosen cell.
- **Ordering files.** Make the 4-up panel with rails, then the Gerber, parts list and placement files.

### First boards
- **FM reception** with the antenna wire lying over the board.
- **Battery life**, measured against the estimate above.

### Dock
- Place and route the dock board.
- Design the dock body: spring pins, magnets, the slot for the stick's foot, the screen frame.

### Enclosure
- Print the felt-tuck test piece.
- Fit-test the SolidCraft chassis, skins and docking interface; refine retention and hardware from the printed samples.
- Trial the printed fabric tooling on scrap felt and adjust the cut allowance from the result.

### Firmware
- Not started: scanning schedule, motion wake, log format, transfer to the dock, screen drawing.

## Earlier pages

These are kept as written; later decisions above take precedence.

| Page | Date | Note |
|---|---|---|
| [Prior-art survey](../artifacts/precedents/index.html) | 30 Nov 2026 | Found nothing that does this; each half has a long history. |
| [First parts list](../artifacts/bom/index.html) | 30 Nov 2026 | Recommended an ESP32-C6. Superseded by the Nordic chips. |
| [Radio plan](../artifacts/radio-plan/index.html) | 2 Dec 2026 | The radio choice and power estimate above. |
| [Dock display sketches](../artifacts/dock-display/index.html) | 2 Dec 2026 | Screen layouts for the dock. |
