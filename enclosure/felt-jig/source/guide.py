"""Render the illustrated bench guide and both full-size blanks from the CAD profiles."""
import math
from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from tooling import ROOT, BLANK, WINDOW, skin_outline, polar

for name,file in [('Body','Effra_Rg.ttf'),('Bold','Dalton Maag - Effra Std Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,str(Path.home()/'Library/Fonts'/file)))
OUT=ROOT.parents[1]/'guides/radio-stamp-felt-guide.pdf'
C=canvas.Canvas(str(OUT),pagesize=letter)
C.setTitle('Radio Stamp | Cutting and fitting the felt')
C.setAuthor('Radio Stamp')
W,H=216,letter[1]/mm
INK='#202B28';SUB='#425650';MOSS='#4E6D43';TEAL='#467976';BLUE='#50718A';GOLD='#DFA35F';PALE='#F1F4ED';RULE='#C8D2C9';WHITE='#FFFFFF';ACC='#9C492C'
def col(i):return HexColor(i)
def txt(x,y,s,sz=11,font='Body',color=INK):
    C.setFont(font,sz);C.setFillColor(col(color));C.drawString(x*mm,(H-y)*mm,s)
def line(points,color=RULE,width=.35,dash=None):
    C.saveState();C.setStrokeColor(col(color));C.setLineWidth(width*mm);C.setLineJoin(1);C.setLineCap(1)
    if dash:C.setDash([d*mm for d in dash])
    p=C.beginPath()
    for i,(x,y) in enumerate(points):(p.moveTo if i==0 else p.lineTo)(x*mm,(H-y)*mm)
    C.drawPath(p);C.restoreState()
def poly(points,color,edge=None,width=.28):
    p=C.beginPath()
    for i,(x,y) in enumerate(points):(p.moveTo if i==0 else p.lineTo)(x*mm,(H-y)*mm)
    p.close();C.setFillColor(col(color));C.setStrokeColor(col(edge or color));C.setLineWidth(width*mm);C.setLineJoin(1);C.drawPath(p,stroke=bool(edge),fill=1)
def rect(x,y,w,h,color,edge=None):
    poly([(x,y),(x+w,y),(x+w,y+h),(x,y+h)],color,edge)
def words(x,y,text,maxw,sz=11,lead=5,font='Body',color=SUB):
    words=text.split(); row=''
    for word in words:
        candidate=(row+' '+word).strip()
        if pdfmetrics.stringWidth(candidate,font,sz)>maxw*mm and row:
            txt(x,y,row,sz,font,color);y+=lead;row=word
        else:row=candidate
    if row:txt(x,y,row,sz,font,color)
    return y+lead
def contour(shape,ox,oy,scale=1,fill=None,stroke=INK,th=.28,dash=None):
    points=[(ox+x*scale,oy-y*scale) for x,y in shape.points(1.5)]
    if fill:poly(points,fill)
    if stroke:line(points,stroke,th,dash)
def title(page,tag,head,desc):
    txt(16,16,'RADIO STAMP   /   WORKSHOP',9,'Bold',TEAL)
    txt(158,16,tag,9,'Bold',TEAL)
    line([(16,21),(200,21)])
    txt(16,36,head,26,'Bold');words(16,46,desc,180,12,5.4)
def end(n):
    line([(16,261),(200,261)]);txt(16,268,'Radio Stamp   /   1 mm wool felt   /   Prototype tooling',9,'Body',SUB);txt(189,268,f'{n} / 4',9,'Bold',SUB);C.showPage()
def arrow(x,y1,y2,color=TEAL):
    line([(x,y1),(x,y2)],color,.55);d=1 if y2>y1 else -1
    line([(x-1.6,y2-2*d),(x,y2),(x+1.6,y2-2*d)],color,.55)

title(1,'TOOLS  /  SETUP','Cutting and fitting the felt','Use the empty printed skins to fit two removable covers. You can do the entire trial before the board arrives.')
tools=[('tracing-stencil','Tracing stencil','Lay it on the reverse of the felt. Its perimeter gives both blanks their shape, including the relief notches. The rectangular guide marks the rear window.'),
       ('forming-nest','Forming nest','The six raised stops center the flat blank over the pocket. Pressing the skin down turns the felt up around its sides. A finger hole helps lift the skin out.'),
       ('tucking-plug','Tucking plug','The smaller raised nose goes into the skin. The wider flange gives your fingers a flat pressing surface as you seat the folded edge.')]
for i,(slug,label,description) in enumerate(tools):
    y=62+46*i
    rect(16,y,82,40,PALE)
    C.drawImage(str(ROOT/'source/figures'/(slug+'.png')),17*mm,(H-y-40)*mm,width=80*mm,height=40*mm,mask='auto',preserveAspectRatio=True)
    txt(104,y+9,label,16,'Bold');words(104,y+17,description,94,11,4.9)
txt(16,213,'Print and prepare',16,'Bold')
words(16,221,'Print one of each STL at 100% in millimeters. Place the broad, flat face on the bed. The nest pocket and the plug nose face up for printing. Start with 0.2 mm layers. Smooth any rough edges that touch the felt.',182,11,4.8)
words(16,241,'Gather the front and rear skins, a scrap of 1 mm wool felt, a fine fabric pencil, sharp scissors, a craft knife, a cutting mat and a ruler.',182,11,4.8)
end(1)

title(2,'CUT  /  REGISTER','Cut two matching blanks','Use the stencil or the full-size paper outlines on page 4. Start with scrap from the same felt you will use for the finished stick.')
rect(16,62,184,68,PALE)
contour(BLANK,40,92,1.2,fill='#D8E3CE',stroke=MOSS,th=.45)
contour(skin_outline(0),40,92,1.2,stroke=SUB,th=.25,dash=[1.3,1.1])
contour(WINDOW,40,92,1.2,stroke=ACC,th=.5)
line([(43.7,85.6),(43.7,74),(35,74)],ACC)
txt(20,70,'Dock end',10,'Bold',ACC)
line([(166,103),(171,115),(183,115)],MOSS)
txt(149,123,'Relief notches',10,'Bold',MOSS)
txt(22,123,'Dashed line = edge of the plastic skin',9,'Body',SUB)
def step(n,y,name,desc):
    txt(16,y,f'{n:02d}',14,'Bold',ACC);txt(28,y,name,15,'Bold')
    words(28,y+7.5,desc,169,11.5,5.2)
step(1,144,'Trace the outside twice.','Lay the stencil flat on the reverse of the felt and hold it still. Trace the perimeter with a fine pencil. On one blank only, trace the rectangular window and mark that blank REAR.')
step(2,177,'Cut the solid perimeter, including each V.','Remove the stencil and cut on the mat. Cut each V from the free edge toward its point. Eight V cuts ease the rounded end, and two ease each corner of the flat docking tip. Keep the fabric face continuous up to the dashed line.')
step(3,215,'Confirm the rear window on the empty skin.','Dry-form the rear blank using page 3, steps 1 and 2. Look through the skin aperture from inside and mark its actual edges on the felt. Lift the felt out, lay it flat on the mat and cut the confirmed rectangle with the knife. Leave the front face continuous.')
end(2)

title(3,'FORM  /  TUCK','Wrap one empty skin at a time','These sections look across the straight side of the stick. Work with the fabric’s finished face down and the cavity of the plastic skin facing up.')
def section(x,y,stage):
    # Schematic drawn across the middle of one jig. Positive v points upward.
    sc=2.22
    def tr(u,v):return x+u*sc,y-v*sc
    def body(pts,fill):poly([tr(u,v) for u,v in pts],fill,INK,.21)
    def stroke(pts,color,w):line([tr(u,v) for u,v in pts],color,w)
    body([(-16,-2.4),(16,-2.4),(16,3.25),(10.7,3.25),(10.7,0),(-10.7,0),(-10.7,3.25),(-16,3.25)],'#9EBCB7')
    if stage==1:
        z=7; felt=[(-15.45,3.75),(15.45,3.75)]
    else:
        z=1
        if stage==2:felt=[(-10.0,5.6),(-10.0,1.2),(-9.55,.5),(9.55,.5),(10,1.2),(10,5.6)]
        else:felt=[(-8.05,2),(-8.05,3.55),(-8.5,3.8),(-9.6,3.8),(-10,3.4),(-10,1.2),(-9.55,.5),(9.55,.5),(10,1.2),(10,3.4),(9.6,3.8),(8.5,3.8),(8.05,3.55),(8.05,2)]
    body([(-9.45,z),(9.45,z),(9.45,z+2.375),(8.45,z+2.375),(8.45,z+1),(-8.45,z+1),(-8.45,z+2.375),(-9.45,z+2.375)],GOLD)
    stroke(felt,MOSS,1.5)
    if stage==1:arrow(x,y-28,y-22)
    if stage==2:
        for sign in [-1,1]:
            line([tr(sign*12,7),tr(sign*10.5,8),tr(sign*8.2,6.5)],TEAL,.45)
            line([tr(sign*8.4,7.8),tr(sign*8.2,6.5),tr(sign*9.5,6.6)],TEAL,.45)
    if stage==3:
        body([(-10.95,6.4),(10.95,6.4),(10.95,4.175),(7.6,4.175),(7.6,2.375),(-7.6,2.375),(-7.6,4.175),(-10.95,4.175)],'#90ADBF')
def phase(y,stage,label,desc):
    rect(16,y,80,45,PALE);section(56,y+34,stage)
    txt(102,y+8,label,15,'Bold');words(102,y+16,desc,97,11,4.8)
phase(63,1,'1. Center and lower','Set the blank inside the six stops with its flat tip at the flat end of the pocket. Match the skin to the same ends. Lower its broad outer face onto the reverse of the felt.')
phase(112,2,'2. Raise and fold','Press the skin evenly into the nest. Smooth the long sides from the middle outward, then fold the end tabs one at a time. Bring the tabs edge to edge over the rim in a single layer.')
phase(161,3,'3. Seat the tuck','Fold the edges inward with your fingertips. Turn the plug nose down and press gently until the flange meets the wrapped rim. Withdraw the plug while holding the skin in the nest.')
txt(16,218,'Check the first pair',16,'Bold')
words(16,226,'Keep the tucked edges in place as you insert the empty chassis. Lift through the finger hole and fit the other wrapped skin. Check that both skins sit evenly, all six pads will be clear, and the cradle carrier enters the rear opening freely.',181,11,4.8)
words(16,246,'If an edge bunches, reopen it and trim the surplus on the scrap. If an edge pulls out, try a slightly longer allowance on the next scrap before cutting the final pair.',182,10.5,4.5)
end(3)

title(4,'PATTERN  /  1:1','Full-size cutting pattern','Print this page at Actual Size / 100%. Turn off Fit, Shrink and borderless enlargement. Measure both bars below with a ruler before using either outline.')
for name,axis,window in [('Front',100,False),('Rear',166,True)]:
    txt(18,axis-23,name+'   /   cut one',15,'Bold')
    contour(BLANK,54,axis,1,stroke=INK,th=.22)
    contour(skin_outline(0),54,axis,1,stroke=SUB,th=.18,dash=[1.5,1.1])
    if window:contour(WINDOW,54,axis,1,stroke=INK,th=.25)
    txt(18,axis+23,'Flat docking tip',10,'Body',SUB)
    txt(132,axis+23,'Rounded battery end',10,'Body',SUB)
txt(18,205,'Scale check',14,'Bold')
line([(20,219),(70,219)],INK,.35)
for x in [20,70]:line([(x,217),(x,221)],INK,.35)
txt(35,226,'50 mm',11,'Bold')
line([(86,213),(86,233)],INK,.35)
for y in [213,233]:line([(84,y),(88,y)],INK,.35)
txt(91,224,'20 mm',11,'Bold')
words(119,215,'Solid lines are cuts. The dashed line locates the skin. Confirm the rear rectangle against the actual skin before opening it.',78,10.5,4.7)
words(18,245,'Each blank spans 128.3 × 30.9 mm. The straight-edge allowance is 6.0 mm. The rear window measures 5.7 × 10.8 mm and runs across the width of the stick.',180,10.5,4.7)
end(4)
C.save()
