"""Render a silent, captioned bench animation, using the flat pattern and jig dimensions."""
import math
import subprocess
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from tooling import ROOT, BLANK, WINDOW, SKIN_START, skin_outline, NEST

FPS=20
WIDTH,HEIGHT=1280,720
BG='#F8F8F2';INK='#24312E';TEXT='#425650';GREEN='#476740';LIGHT='#D7E3CC'
CORAL='#A05134';GOLD='#DEAA68';NEST_C='#90B7B0';BLUE='#89ABBD';LINE='#AEBDB0'
REG=Path.home()/'Library/Fonts/Effra_Rg.ttf'
BOLD=Path.home()/'Library/Fonts/Dalton Maag - Effra Std Bold.ttf'
@lru_cache(maxsize=None)
def font(sz,bold):return ImageFont.truetype(str(BOLD if bold else REG),sz)
def txt(x,y,words,sz=26,bold=False,color=INK): draw.text((x,y),words,font=font(sz,bold),fill=color)
def smooth(t):t=max(0,min(1,t));return t*t*(3-2*t)
def mix(a,b,t):return [u+(v-u)*t for u,v in zip(a,b)]
def ptpoly(pts,fill,edge=INK,w=2):
    draw.polygon(pts,fill=fill)
    if edge:draw.line(pts+[pts[0]],fill=edge,width=w,joint='curve')
def shape(profile,origin=(244,340),scale=6.2):
    return [(origin[0]+x*scale,origin[1]-y*scale) for x,y in profile.points(2)]
def sweep(points,t):
    lengths=[math.dist(a,b) for a,b in zip(points,points[1:])]
    left=sum(lengths)*max(0,min(1,t)); out=[points[0]]
    for a,b,l in zip(points,points[1:],lengths):
        if l<=1e-8:continue
        if left<l:
            out.append(tuple(mix(a,b,left/l)));break
        left-=l;out.append(b)
    return out
def pointer(p):
    x,y=p;ptpoly([(x,y),(x+5,y-16),(x+42,y-53),(x+49,y-46),(x+12,y-7)],GOLD)
def plan_trace(t):
    contour=shape(BLANK);ptpoly(contour,'#E7BB8C',INK)
    ptpoly(shape(WINDOW),BG,INK)
    pts=sweep(contour,smooth(t/.81))
    if len(pts)>1:draw.line(pts,fill=CORAL,width=5,joint='curve')
    pointer(pts[-1]);txt(186,474,'Flat docking tip',21,True,TEXT);txt(840,474,'Round battery end',21,True,TEXT)
def register(t):
    tr=lambda p:shape(p,(250,340),6)
    ptpoly(tr(NEST[0][3][0][0]),NEST_C)
    ptpoly(tr(skin_outline(1.25)),'#668F88')
    for profile in NEST[2][3]:ptpoly(tr(profile[0]),'#41746C')
    move=1-smooth(t/.68)
    blank=shape(BLANK,(250+72*move,340-76*move),6)
    ptpoly(blank,LIGHT,GREEN,3)
    txt(522,323,'REVERSE SIDE UP',22,True,GREEN)
    txt(231,493,'Place the straight docking end against the flat-end stop.',23,False,TEXT)
def trans(u,v):return (640+u*27,426-v*27)
def crosspoly(pts,color):ptpoly([trans(u,v) for u,v in pts],color)
def section(form,fold,press,chassis=False,hover=0):
    crosspoly([(-19,-2.4),(19,-2.4),(19,3.25),(10.7,3.25),(10.7,0),(-10.7,0),(-10.7,3.25),(-19,3.25)],NEST_C)
    z=4.25-3.25*form+hover
    crosspoly([(-9.45,z),(9.45,z),(9.45,z+2.375),(8.45,z+2.375),(8.45,z+1),(-8.45,z+1),(-8.45,z+2.375),(-9.45,z+2.375)],GOLD)
    # Follow each margin from the face outward, interpolating the swept section.
    flat=[(8.8,3.75),(9.6,3.75),(10.2,3.75),(11,3.75),(12.6,3.75),(14,3.75),(15.45,3.75)]
    up=[(8.8,.5),(9.6,.55),(10,1.1),(10,2.7),(10,4.2),(10,5.4),(10,6.45)]
    tuck=[(8.8,.5),(9.6,.55),(10,1.1),(10,3.3),(9.5,3.8),(8.05,3.7),(8.05,2.0)]
    side=[mix(mix(a,b,form),c,fold) for a,b,c in zip(flat,up,tuck)]
    trace=[trans(-u,v) for u,v in reversed(side)]+[trans(u,v) for u,v in side]
    draw.line(trace,fill=GREEN,width=18,joint='curve')
    if press is not None:
        base=4.175+2.85*(1-press)
        crosspoly([(-10.95,base+2),(10.95,base+2),(10.95,base),(7.6,base),(7.6,base-1.8),(-7.6,base-1.8),(-7.6,base),(-10.95,base)],BLUE)
    if chassis:
        for s in (-1,1):crosspoly([(s*6.75,2.1),(s*7.75,2.1),(s*7.75,6.35),(s*6.75,6.35)],'#B88751')
    txt(125,500,'Felt',21,True,GREEN);txt(208,500,'Plastic skin',21,True,'#945326')
    txt(371,500,'Forming nest',21,True,'#36665E')
    if press is not None:txt(570,500,'Tucking plug',21,True,'#476D84')
def window(t):
    # Magnified view of the docking end, on the cutting mat after registering to the skin.
    rect=(355,251,925,456);draw.rounded_rectangle(rect,radius=18,fill=LIGHT,outline=GREEN,width=3)
    x,y=532,353;w,h=60,113
    p=[(x-w/2,y-h/2),(x+w/2,y-h/2),(x+w/2,y+h/2),(x-w/2,y+h/2),(x-w/2,y-h/2)]
    draw.line(p,fill=CORAL,width=2)
    pts=sweep(p,smooth((t-.15)/.59))
    if len(pts)>1:draw.line(pts,fill=INK,width=5)
    if t<.8:pointer(pts[-1])
    else:ptpoly(p[:-1],BG,INK)
    txt(651,313,'REAR ONLY',24,True,GREEN)
    txt(651,350,'5.7 × 10.8 mm',25,False,TEXT)
    txt(394,492,'Detail of the flat docking end',22,False,TEXT)
def tuck(t):
    f=smooth(t/.43);p=smooth((t-.43)/.37)
    section(1,f,p if t>.42 else None)
def release(t):
    if t<.55:section(1,1,1-smooth(t/.54))
    else:section(1,1,None,True)

shots=[
 ('Trace two blanks','Trace the stencil on the reverse of the felt. Lift it off and cut on the mat.','Cut each V in from the edge. Leave both faces intact for the first dry fit.',plan_trace),
 ('Register the blank','Lay the felt inside the six stops, finished face down.','Match the flat docking end of the felt to the flat end of the pocket.',register),
 ('Press the empty skin into the pocket','Lower the skin with its cavity facing up. The nest turns the felt up the walls.','Smooth the long sides first, then bring the end tabs together.',lambda t:section(smooth((t-.38)/.48),0,None,hover=2.4*(1-smooth(t/.36)))),
 ('Open the rear window','With the rear blank formed, mark the opening through the actual empty skin.','Lift the felt out and cut it flat on the mat. Keep the front blank solid.',window),
 ('Fold the edges and seat the tuck','Return the rear blank to the nest. Fold one layer inward over the rim.','Press the plug nose down gently until its flange rests on the wrapped edge.',tuck),
 ('Replace the plug with the chassis','Hold the skin down, lift the plug and fit the chassis while the tuck stays supported.','Use the finger hole to lift the skin. Fit the second cover and check the dock opening.',release)]
def render():
    global draw
    target=ROOT.parents[1]/'guides/felt-walkthrough.mp4'
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{WIDTH}x{HEIGHT}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-movflags','+faststart',str(target)],stdin=subprocess.PIPE)
    for i,(name,cap1,cap2,animate) in enumerate(shots):
        for fr in range(FPS*6):
            t=fr/(FPS*6-1);img=Image.new('RGB',(WIDTH,HEIGHT),BG);draw=ImageDraw.Draw(img)
            txt(59,35,'RADIO STAMP   /   FELT WORKSHOP',23,True,'#427066')
            txt(1087,35,f'{i+1:02d}   /   06',23,True,TEXT)
            draw.line((59,80,1220,80),fill=LINE,width=2)
            txt(59,97,name,52,True)
            # Fade in the motion diagram, clipped to its work area.
            layer=Image.new('RGB',(WIDTH,HEIGHT),BG);draw=ImageDraw.Draw(layer);animate(t)
            img.paste(layer.crop((0,173,WIDTH,541)),(0,173));draw=ImageDraw.Draw(img)
            txt(59,561,cap1,28,True);txt(59,603,cap2,26,False,TEXT)
            draw.rectangle((59,677,1220,682),fill='#E0E7DC')
            draw.rectangle((59,677,59+1161*(i+t)/6,682),fill=GREEN)
            ff.stdin.write(img.tobytes())
    ff.stdin.close()
    if ff.wait():raise RuntimeError('Video encoding failed')
if __name__=='__main__': render()
