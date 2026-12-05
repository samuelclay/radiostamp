Attribute VB_Name = "RadioStampFelt"
Option Explicit

Private app As SldWorks.SldWorks
Private part As SldWorks.ModelDoc2
Private plane As SldWorks.Feature
Private sketch As SldWorks.SketchManager

Public Sub BuildFeltTools()
    On Error GoTo Failed
    Set app = Application.SldWorks
    Dim folder As Object, outDir As String, item As Variant
    Set folder = CreateObject("Shell.Application").BrowseForFolder(0, "Select an output folder for three new Radio Stamp parts", 0)
    If folder Is Nothing Then Exit Sub
    outDir = folder.Self.Path & "\"
    For Each item In Array("tracing-stencil", "forming-nest", "tucking-plug")
        If Len(Dir$(outDir & item & ".SLDPRT")) > 0 Then Err.Raise vbObjectError + 1, , "A target file already exists. Select another folder."
    Next
    BuildStencil outDir
    BuildNest outDir
    BuildPlug outDir
    MsgBox "Three jig parts saved in " & outDir
    Exit Sub
Failed:
    MsgBox Err.Description, vbExclamation, "Radio Stamp"
End Sub

Private Sub NewPart()
    Dim template As String
    template = app.GetUserPreferenceStringValue(swDefaultTemplatePart)
    If template = "" Then Err.Raise vbObjectError + 2, , "Set a default part template in SOLIDWORKS first."
    Set part = app.NewDocument(template, 0, 0, 0)
    If part Is Nothing Then Err.Raise vbObjectError + 3, , "Could not open part template."
    Set sketch = part.SketchManager
    Set plane = part.FirstFeature
    Do While Not plane Is Nothing
        If plane.GetTypeName2 = "RefPlane" Then Exit Do
        Set plane = plane.GetNextFeature
    Loop
    If plane Is Nothing Then Err.Raise vbObjectError + 4, , "Part template has no plane."
End Sub

Private Sub StartProfile()
    part.ClearSelection2 True
    If Not plane.Select2(False, 0) Then Err.Raise vbObjectError + 5, , "Could not select the sketch plane."
    sketch.InsertSketch True
    sketch.AddToDB = True
End Sub

Private Sub Stroke(ByVal x As Double, ByVal y As Double, ByVal u As Double, ByVal v As Double)
    Dim segment As SldWorks.SketchSegment
    Set segment = sketch.CreateLine(x / 1000, y / 1000, 0, u / 1000, v / 1000, 0)
    If segment Is Nothing Then Err.Raise vbObjectError + 6, , "Line creation failed."
End Sub

Private Sub Curve(ByVal cx As Double, ByVal cy As Double, ByVal x As Double, ByVal y As Double, ByVal u As Double, ByVal v As Double)
    Dim segment As SldWorks.SketchSegment
    Set segment = sketch.CreateArc(cx / 1000, cy / 1000, 0, x / 1000, y / 1000, 0, u / 1000, v / 1000, 0, 1)
    If segment Is Nothing Then Err.Raise vbObjectError + 7, , "Arc creation failed."
End Sub

Private Sub Boss(ByVal title As String, ByVal z As Double, ByVal depth As Double)
    Dim drawing As SldWorks.Sketch, profile As SldWorks.Feature, result As SldWorks.Feature
    Dim startMode As Long
    sketch.AddToDB = False
    Set drawing = sketch.ActiveSketch
    Set profile = drawing
    sketch.InsertSketch True
    part.ClearSelection2 True
    If Not profile.Select2(False, 0) Then Err.Raise vbObjectError + 8, , "Could not select profile for " & title
    If z > 0 Then startMode = swStartOffset Else startMode = swStartSketchPlane
    Set result = part.FeatureManager.FeatureExtrusion3(True, False, False, swEndCondBlind, 0, depth / 1000, 0, _
        False, False, False, False, 0, 0, False, False, False, False, True, True, True, startMode, z / 1000, False)
    If result Is Nothing Then Err.Raise vbObjectError + 9, , "Extrusion failed for " & title
    result.Name = title
End Sub

Private Sub SavePart(ByVal file As String)
    Dim errors As Long, warnings As Long, swPart As SldWorks.PartDoc, bodies As Variant
    Set swPart = part
    part.ForceRebuild3 False
    bodies = swPart.GetBodies2(swSolidBody, False)
    If IsEmpty(bodies) Then Err.Raise vbObjectError + 10, , "No solid in " & file
    If UBound(bodies) <> 0 Then Err.Raise vbObjectError + 11, , "Expected a single solid in " & file
    part.ShowNamedView2 "*Isometric", swIsometricView
    part.ViewZoomtofit2
    If Not part.Extension.SaveAs(file, swSaveAsCurrentVersion, swSaveAsOptions_Silent, Nothing, errors, warnings) Then _
        Err.Raise vbObjectError + 12, , "Save failed: " & file & " (" & errors & ")"
End Sub

Private Sub BuildStencil(ByVal folder As String)
    NewPart
    StartProfile
    Stroke -3.45, -15.45, 101.4, -15.45
    Curve 101.4, 0, 101.4, -15.45, 103.251045945, -15.338713405
    Stroke 103.251045945, -15.338713405, 103.399675801, -10.053049124
    Stroke 103.399675801, -10.053049124, 105.559728031, -14.879487985
    Curve 101.4, 0, 105.559728031, -14.879487985, 108.980014956, -13.462758754
    Stroke 108.980014956, -13.462758754, 107.094594888, -8.522563526
    Stroke 107.094594888, -8.522563526, 110.937221123, -12.154995403
    Curve 101.4, 0, 110.937221123, -12.154995403, 113.554995403, -9.537221123
    Stroke 113.554995403, -9.537221123, 109.922563526, -5.694594888
    Stroke 109.922563526, -5.694594888, 114.862758754, -7.580014956
    Curve 101.4, 0, 114.862758754, -7.580014956, 116.279487985, -4.159728031
    Stroke 116.279487985, -4.159728031, 111.453049124, -1.999675801
    Stroke 111.453049124, -1.999675801, 116.738713405, -1.851045945
    Curve 101.4, 0, 116.738713405, -1.851045945, 116.738713405, 1.851045945
    Stroke 116.738713405, 1.851045945, 111.453049124, 1.999675801
    Stroke 111.453049124, 1.999675801, 116.279487985, 4.159728031
    Curve 101.4, 0, 116.279487985, 4.159728031, 114.862758754, 7.580014956
    Stroke 114.862758754, 7.580014956, 109.922563526, 5.694594888
    Stroke 109.922563526, 5.694594888, 113.554995403, 9.537221123
    Curve 101.4, 0, 113.554995403, 9.537221123, 110.937221123, 12.154995403
    Stroke 110.937221123, 12.154995403, 107.094594888, 8.522563526
    Stroke 107.094594888, 8.522563526, 108.980014956, 13.462758754
    Curve 101.4, 0, 108.980014956, 13.462758754, 105.559728031, 14.879487985
    Stroke 105.559728031, 14.879487985, 103.399675801, 10.053049124
    Stroke 103.399675801, 10.053049124, 103.251045945, 15.338713405
    Curve 101.4, 0, 103.251045945, 15.338713405, 101.4, 15.45
    Stroke 101.4, 15.45, -3.45, 15.45
    Curve -3.45, 7.45, -3.45, 15.45, -4.234137123, 15.411477813
    Stroke -4.234137123, 15.411477813, -4.521513611, 10.036862691
    Stroke -4.521513611, 10.036862691, -8.525146273, 13.634083627
    Curve -3.45, 7.45, -8.525146273, 13.634083627, -9.634083627, 12.525146273
    Stroke -9.634083627, 12.525146273, -6.036862691, 8.521513611
    Stroke -6.036862691, 8.521513611, -11.411477813, 8.234137123
    Curve -3.45, 7.45, -11.411477813, 8.234137123, -11.45, 7.45
    Stroke -11.45, 7.45, -11.45, -7.45
    Curve -3.45, -7.45, -11.45, -7.45, -11.411477813, -8.234137123
    Stroke -11.411477813, -8.234137123, -6.036862691, -8.521513611
    Stroke -6.036862691, -8.521513611, -9.634083627, -12.525146273
    Curve -3.45, -7.45, -9.634083627, -12.525146273, -8.525146273, -13.634083627
    Stroke -8.525146273, -13.634083627, -4.521513611, -10.036862691
    Stroke -4.521513611, -10.036862691, -4.234137123, -15.411477813
    Curve -3.45, -7.45, -4.234137123, -15.411477813, -3.45, -15.45
    Stroke 0.65, -5.4, 6.35, -5.4
    Stroke 6.35, -5.4, 6.35, 5.4
    Stroke 6.35, 5.4, 0.65, 5.4
    Stroke 0.65, 5.4, 0.65, -5.4
    Boss "Trace outline and rear window", 0, 2.4
    SavePart folder & "tracing-stencil.SLDPRT"
End Sub

Private Sub BuildNest(ByVal folder As String)
    NewPart
    StartProfile
    Stroke -14.45, -21.45, 119.85, -21.45
    Curve 119.85, -18.45, 119.85, -21.45, 122.85, -18.45
    Stroke 122.85, -18.45, 122.85, 18.45
    Curve 119.85, 18.45, 122.85, 18.45, 119.85, 21.45
    Stroke 119.85, 21.45, -14.45, 21.45
    Curve -14.45, 18.45, -14.45, 21.45, -17.45, 18.45
    Stroke -17.45, 18.45, -17.45, -18.45
    Curve -14.45, -18.45, -17.45, -18.45, -14.45, -21.45
    Curve 52.7, 0, 57.7, 0, 47.7, 0
    Curve 52.7, 0, 47.7, 0, 57.7, 0
    Boss "Floor with finger lift", 0, 2.4
    StartProfile
    Stroke -14.45, -21.45, 119.85, -21.45
    Curve 119.85, -18.45, 119.85, -21.45, 122.85, -18.45
    Stroke 122.85, -18.45, 122.85, 18.45
    Curve 119.85, 18.45, 122.85, 18.45, 119.85, 21.45
    Stroke 119.85, 21.45, -14.45, 21.45
    Curve -14.45, 18.45, -14.45, 21.45, -17.45, 18.45
    Stroke -17.45, 18.45, -17.45, -18.45
    Curve -14.45, -18.45, -17.45, -18.45, -14.45, -21.45
    Stroke -3.45, -10.7, 101.4, -10.7
    Curve 101.4, 0, 101.4, -10.7, 101.4, 10.7
    Stroke 101.4, 10.7, -3.45, 10.7
    Curve -3.45, 7.45, -3.45, 10.7, -6.7, 7.45
    Stroke -6.7, 7.45, -6.7, -7.45
    Curve -3.45, -7.45, -6.7, -7.45, -3.45, -10.7
    Boss "Forming pocket", 2.4, 3.25
    StartProfile
    Stroke 14, -17.7, 22, -17.7
    Stroke 22, -17.7, 22, -15.7
    Stroke 22, -15.7, 14, -15.7
    Stroke 14, -15.7, 14, -17.7
    Stroke 14, 15.7, 22, 15.7
    Stroke 22, 15.7, 22, 17.7
    Stroke 22, 17.7, 14, 17.7
    Stroke 14, 17.7, 14, 15.7
    Stroke 81, -17.7, 89, -17.7
    Stroke 89, -17.7, 89, -15.7
    Stroke 89, -15.7, 81, -15.7
    Stroke 81, -15.7, 81, -17.7
    Stroke 81, 15.7, 89, 15.7
    Stroke 89, 15.7, 89, 17.7
    Stroke 89, 17.7, 81, 17.7
    Stroke 81, 17.7, 81, 15.7
    Stroke -13.7, -3, -11.7, -3
    Stroke -11.7, -3, -11.7, 3
    Stroke -11.7, 3, -13.7, 3
    Stroke -13.7, 3, -13.7, -3
    Stroke 117.1, -3, 119.1, -3
    Stroke 119.1, -3, 119.1, 3
    Stroke 119.1, 3, 117.1, 3
    Stroke 117.1, 3, 117.1, -3
    Boss "Blank locating stops", 5.65, 1.6
    SavePart folder & "forming-nest.SLDPRT"
End Sub

Private Sub BuildPlug(ByVal folder As String)
    NewPart
    StartProfile
    Stroke -3.45, -10.95, 101.4, -10.95
    Curve 101.4, 0, 101.4, -10.95, 101.4, 10.95
    Stroke 101.4, 10.95, -3.45, 10.95
    Curve -3.45, 7.45, -3.45, 10.95, -6.95, 7.45
    Stroke -6.95, 7.45, -6.95, -7.45
    Curve -3.45, -7.45, -6.95, -7.45, -3.45, -10.95
    Boss "Press flange", 0, 4
    StartProfile
    Stroke -3.45, -7.6, 101.4, -7.6
    Curve 101.4, 0, 101.4, -7.6, 101.4, 7.6
    Stroke 101.4, 7.6, -3.45, 7.6
    Curve -3.45, 7.45, -3.45, 7.6, -3.6, 7.45
    Stroke -3.6, 7.45, -3.6, -7.45
    Curve -3.45, -7.45, -3.6, -7.45, -3.45, -7.6
    Boss "Tucking nose", 4, 1.8
    SavePart folder & "tucking-plug.SLDPRT"
End Sub
