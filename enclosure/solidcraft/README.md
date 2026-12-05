# Fabric-covered Radio Stamp — SolidCraft prototype

The revised enclosure covers the tip as well as the body in removable 1 mm felt. The only access opening is a recessed 5.7 × 10.8 mm contact window on the back. The stick stands beside the display; place its covered tip on the cradle ledge, then lean it back onto the six contacts. The cradle shown here is a mechanical interface prototype, not the full screen dock.

Open `radiostamp-exploded.sc` to inspect the layers, or `radiostamp-assembled.sc` for the seated assembly. Both contain the same editable design. Set the `explode` parameter to 0 for assembled, or 12 mm for exploded. Z is upright in these saved designs.

![Exploded assembly](radiostamp-exploded.png)

[Cutting and forming the fabric](../felt-jig/README.md) includes the printable tooling, both full-size patterns and a short walkthrough.

## Files and dimensions

- `radiostamp-assembled.sc`, `radiostamp-exploded.sc`: native SolidCraft design, with the existing routed board imported from `renders/stick-routed.glb`.
- `radiostamp-mechanical.step`: exact CAD solids for the two skins, chassis and cradle, in their original engineering coordinates (X along the stick).
- Four separate `radiostamp-*.stl` files: prototype printed parts, each placed on its print face at Z = 0. Felt, electronics and magnets are not included in these print files.
- `build_model.py` and the JSON batches: source and replay commands. `board-reference.glb` preserves the board meshes with the required coordinate/unit transform. The saved designs embed the imported geometry.

The fabric envelope is **118.3 × 20.9 × 8.35 mm**, excluding the cradle. The board is 72.2 × 12.5 × 0.8 mm; the cell is still a **30 × 10 × 3 mm placeholder**. Skin walls and floors are 1 mm, the felt tuck gap is 0.7 mm, board side clearance is 0.25 mm, and nominal cradle side clearance is 0.5 mm. Four proposed 3 × 1.5 mm magnets sit in 3.3 mm pockets: two inside the stick and two in the cradle. These are provisional hardware sizes.

The board's component meshes are the existing routed design, not newly modeled electronic parts. SolidCraft does not import the GLB's copper/silkscreen textures; the board is colored green and six gold contact solids reproduce the docking stripes. This assembly embeds the [audited tscircuit board](../../docs/board-audit.md). Eight chassis ledges extend 0.4 mm under the centered PCB. Side guides leave 0.25 mm on either side. The skin dimensions match the printable felt tooling.

## Checks performed

- Skin, chassis and cradle volumes were checked against independently calculated dimensions.
- The enclosure, felt, battery and cradle have no unintended solid intersections. The two felt halves have a 0.04 mm modeled seam; the felt tucks stop 0.02 mm short of the chassis.
- A temporary exact board outline and bounding boxes of all **78 rendered components** were checked against the chassis, both skins, battery and cradle. No overlaps were found; the board meets its support ledges. The imported mesh itself is not eligible for SolidCraft's exact solid-interference check.
- All six modeled pogo tips contact their intended pads. Magnet pocket axes, locations and depths were inspected.
- Changed felt thickness, tuck gap, enclosure length, contact opening length and dock clearance together; the model rebuilt without errors, then the changes were rolled back.
- All four exported STLs have zero boundary or non-manifold edges at 0.00001 mm vertex quantization, positive signed volume, and their print face at Z = 0. See `mesh-check.json`. An initial tangency at the outer pogo bores was corrected before the final exports.

## Before treating this as production hardware

Print a short felt-tuck sample and the docking interface first. Verify felt compression/retention, magnetic holding force through the fabric and skin, insertion motion, connector wear, spring-pin stroke and the actual carrier footprint. The pogo cylinders are contact/travel placeholders, not a supplier-validated connector assembly. The cradle has no PCB, wiring or display enclosure yet.

The skins currently rely on the compressed felt tuck for retention; there is no validated snap latch. Confirm the cell, its leads, the mating battery/FM plugs and FM wire routing before printing a final enclosure: only the board-mounted socket bodies are represented. Battery retention/foam and RF effects of the finished cover remain to be tested. The electrical board's outstanding ordering checks in `docs/plan.md` still apply.

## Rebuild

From the repository root:

```sh
python3 enclosure/solidcraft/build_model.py
/Applications/SolidCraft.app/Contents/MacOS/solidcraft-cli run \
  enclosure/solidcraft/build.json --script-relative \
  --save /tmp/radiostamp-rebuilt.sc
```

The fit-revision JSON files intentionally edit earlier features; replay them in the order recorded in `build.json`. Native files and exports were generated with SolidCraft 0.55.0. The model is a fit prototype, not a validated production enclosure.
