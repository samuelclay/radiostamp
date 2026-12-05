# Radio Stamp

A felt-covered stick, about the size of a large popsicle stick, that listens to the radios around it and keeps the names it hears: Wi-Fi network names, Bluetooth device names, drone IDs, and FM station names with the song that was playing. It has no screen. At home it stands in a dock with an e-paper display, which shows the day's collection.

![Three finished sticks in different felts](renders/enclosure-hero.png)

## Where it stands

| Part | State |
|---|---|
| Stick circuit board | 72.2 × 12.5 × 0.8 mm, six layers. All 343 numbered pads match the tscircuit design. Zero shorts or unconnected items. See the [board audit and remaining fabrication work](docs/board-audit.md). |
| Dock circuit board | Schematic done. Placement and routing not started. |
| Enclosure and felt jig | Revised fabric-covered enclosure modeled in SolidCraft, with prototype print files. Printable felt stencil, forming nest and tucking plug are in [enclosure/felt-jig](enclosure/felt-jig/README.md). Physical fit testing pending. |
| Dock body | Upright contact-cradle prototype in SolidCraft. Full display enclosure not started. |
| Firmware | Not started. |

Nothing has been ordered. [docs/plan.md](docs/plan.md) has the decisions, the cost estimate, open questions and next steps.

The latest mechanical design is in [enclosure/solidcraft](enclosure/solidcraft/README.md): the fabric now covers the docking tip too, with a small recessed contact opening on the back. Native assembled and exploded SolidCraft files, STEP and individual prototype STLs are included. The Blender pictures below show the earlier bare-foot concept.

[Felt cutting guide and full-size patterns](guides/radio-stamp-felt-guide.pdf) · [Video walkthrough](guides/felt-walkthrough.mp4) · [Download the printable jig kit](guides/radio-stamp-felt-kit.zip)

## What is in this repository

| Path | What it is |
|---|---|
| [docs/plan.md](docs/plan.md) | The plan: what gets built, why, what it costs, what is still open. |
| [docs/routing.md](docs/routing.md) | How the stick's board is routed and checked, and what was learned getting it to route. |
| [boards/](boards/) | Both circuit boards in [tscircuit](https://tscircuit.com) (TypeScript/React). `stick.circuit.tsx` and `display.circuit.tsx` are the two boards; `blocks/` holds one file per circuit block, each citing the datasheet or reference design it follows. |
| `boards/stick.layout.ts` | Where every part on the stick sits. |
| `boards/stick.routing.tsx` | Copper drawn by hand: radio traces, crystals, regulator loops, ground vias. |
| `boards/lib/router.ts` | The routing adapter that finishes the stick (see docs/routing.md). |
| `boards/tools/` | Routing, checking and drawing scripts. |
| `boards/out/` | The routed stick exported for KiCad, as of the last commit that changed it. |
| [enclosure/enclosure_mock.py](enclosure/enclosure_mock.py) | Blender script for the enclosure and jig mock-ups, with every dimension in one table. |
| [renders/](renders/) | Pictures and 3D models of the boards and enclosure. |
| [artifacts/](artifacts/) | Earlier planning pages (open `index.html` in a browser): prior-art survey, first parts list, radio plan, and sketches for the dock display. |
| [reference/](reference/) | Where the datasheets and reference designs came from. The files themselves are not redistributed here. |

## Pictures

| | |
|---|---|
| ![Exploded view](renders/enclosure-exploded.png) | ![Foot with dock pads and magnets](renders/enclosure-foot.png) |
| Exploded: felt, skin, chassis with board and cell, skin, felt. | The bare foot that sits in the dock: pin channel and magnets. |
| ![Felt jig](renders/enclosure-jig.png) | ![Routed board](renders/stick-hero.png) |
| Felt jig: cutting template, forming nest, tucking plug. | The routed board with a stand-in cell. |

![Back of the PCB with labeled charging, serial and debug contacts](renders/stick-back.png)

![Copper by layer](renders/stick-routing-draft.png)

Copper by layer: top red, layer 3 green, layer 4 yellow, layer 5 purple, back blue. Layer 2 is a solid ground plane and is not drawn.

## Working on the boards

Needs [Bun](https://bun.sh), and for the checks KiCad 10 and Python 3.

```sh
cd boards
bun install

# Placement only (about 20 s)
./node_modules/.bin/tsci build stick.circuit.tsx
./node_modules/.bin/tsci check placement stick.circuit.tsx

# Routed build: reuses the route stored in .route-cache
STICK_ROUTE=1 ./node_modules/.bin/tsci build stick.circuit.tsx

# Route again after changing parts or copper (about 2 minutes), then rebuild
tools/route.sh
STICK_ROUTE=1 ./node_modules/.bin/tsci build stick.circuit.tsx

# Checks on the routed build
./node_modules/.bin/tsci check shorts dist/stick/circuit.json
tools/kicad_check.sh dist/stick/circuit.json
python3 tools/clearance.py dist/stick/circuit.json
```

docs/routing.md says what a passing result looks like.

## Pictures from the design

```sh
# Copper by layer
python3 boards/tools/view.py boards/dist/stick/circuit.json renders/stick-routing-draft.png

# Board render (Blender 5)
cd boards && ./node_modules/.bin/tsci export dist/stick/circuit.json -f glb -o "$PWD/../renders/stick-routed.glb"
cd ../renders && Blender -b --python render_stick.py -- stick-routed.glb stick -1

# Enclosure and jig mock-ups
cd enclosure && Blender -b --python enclosure_mock.py -- ../renders/stick-routed.glb ../renders/enclosure
```

## License

MIT, see [LICENSE](LICENSE). `boards/.claude/skills` and `boards/.agents/skills` are tscircuit's own agent guide, under its own MIT license. `boards/imports/` holds part footprints imported from JLCPCB's library with `tsci import`.
