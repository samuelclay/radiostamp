# Radio Stamp felt tooling

The set fits the fabric-covered stick with the recessed rear contacts. Print one stencil, one nest and one plug. Use the empty front and rear skins for the first trial. The illustrated guide and short animation show the sequence.

[Four-page bench guide and full-size patterns](../../guides/radio-stamp-felt-guide.pdf) · [36-second walkthrough](../../guides/felt-walkthrough.mp4)

| Tool | What it does | CAD | Slicer |
|---|---|---|---|
| Tracing stencil | Marks two matching blanks with a 6 mm allowance and twelve relief notches. Its window marks the rear piece. | [STEP](parts/tracing-stencil.step) | [STL](parts/tracing-stencil.stl) |
| Forming nest | Six stops register the blank. The pocket folds it around the skin. Push through the finger hole to release it. | [STEP](parts/forming-nest.step) | [STL](parts/forming-nest.stl) |
| Tucking plug | Seats the edge over the rim and down its inside wall. The wider flange limits how far the nose enters. | [STEP](parts/tucking-plug.step) | [STL](parts/tucking-plug.stl) |

**For the first cut.** Start with a scrap of the actual 1 mm wool felt. On the guide’s fourth page, measure the 50 mm horizontal bar and the 20 mm vertical bar after printing at 100%. Trace on the reverse. Dry-form the rear cover while the window is still solid, mark through the empty plastic skin, then remove the fabric and cut the rectangular opening flat on the mat. Press and tuck both covers before introducing electronics.

**SolidWorks.** Open the individual STEP solids or the [set](felt-tool-set.step). To build the named sketches and extrusions as native parts in desktop SOLIDWORKS on Windows, choose **Tools → Macro → New**. In the VBA editor choose **File → Import File** and select [RadioStampFelt.bas](RadioStampFelt.bas). Place the cursor in `BuildFeltTools` and press **F5**. Select an empty output folder. The macro uses the default part template and saves three SLDPRT files. The geometry was verified through the STEP exports. The VBA module still needs a run in Windows SOLIDWORKS. The macro uses the documented [CreateArc](https://help.solidworks.com/2013/english/api/sldworksapi/SolidWorks.Interop.sldworks~SolidWorks.Interop.sldworks.ISketchManager~CreateArc.html) and [FeatureExtrusion3](https://help.solidworks.com/2024/english/api/sldworksapi/solidworks.interop.sldworks~solidworks.interop.sldworks.ifeaturemanager~featureextrusion3.html) methods.

**SolidCraft.** Open the [three-tool layout](felt-tool-set.sc) to inspect the tools on the Mac.

**Fit checks.** The nominal skin width is 18.9 mm and its rim height is 2.375 mm. The nest pocket gives 1.25 mm per side around a bare skin and is 3.25 mm deep. The plug leaves 0.85 mm between its nose and the inside sidewall. With 1 mm felt under the skin and 0.8 mm of compressed felt over the rim, the plug nose stops 0.375 mm above the skin floor. The rear window is 5.7 × 10.8 mm. Both exact skin solids from the enclosure STEP cleared the nest and plug in their seated positions. Each jig STEP reopened as a single valid solid. Each print mesh enclosed positive volume and had a closed surface. Felt springback and the best cut allowance still need a bench trial.

The Python geometry generator is [tooling.py](source/tooling.py). It uses CadQuery to write the STEP and STL files, with the same outlines also used by the PDF and the SolidWorks macro generator.
