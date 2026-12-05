"""Write a self-contained SOLIDWORKS VBA module from the same loops as the STEP files."""
from tooling import ROOT, TOOLS, polar

PREAMBLE = r'''Attribute VB_Name = "RadioStampFelt"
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
'''
def fmt(n):
    return f'{n:.9f}'.rstrip('0').rstrip('.') if abs(n)>1e-9 else '0'

def build():
    lines=[PREAMBLE]
    for (filename,layers),routine in zip(TOOLS.items(),['BuildStencil','BuildNest','BuildPlug']):
        lines.extend([f'Private Sub {routine}(ByVal folder As String)','    NewPart'])
        for name,z,height,profiles in layers:
            lines.append('    StartProfile')
            for loops in profiles:
                for loop in loops:
                    pos=loop.start
                    for kind,*args in loop.edges:
                        if kind=='line':
                            end=args[0]
                            code,coords='Stroke',(*pos,*end)
                        else:
                            center,r,a,b=args
                            end=polar(center,r,b)
                            code,coords='Curve',(*center,*pos,*end)
                        lines.append('    '+code+' '+', '.join(fmt(n) for n in coords))
                        pos=end
            lines.append(f'    Boss "{name}", {fmt(z)}, {fmt(height)}')
        lines.extend([f'    SavePart folder & "{filename}.SLDPRT"','End Sub',''])
    (ROOT/'RadioStampFelt.bas').write_bytes('\r\n'.join('\n'.join(lines).splitlines()).encode('ascii')+b'\r\n')

if __name__=='__main__': build()
