"""Generate SolidCraft batches from the Radio Stamp mechanical dimensions.
Run from the repository root; execute stage JSON files with SolidCraft's batch tool.
The routed GLB is preserved as a visual mesh reference, not converted to fake solids.
"""
import json, math, struct
from pathlib import Path
OUT=Path(__file__).resolve().parent
P=dict(board_l='72.2',board_w='12.5',board_t='0.8',board_z='1.3',
       cavity_hw='6.75',frame_wall='1',tuck_gap='0.7',skin_t='1',felt_t='1',
       frame_hw='cavity_hw + frame_wall',skin_hw='frame_hw + tuck_gap + skin_t',
       felt_hw='skin_hw + felt_t',end_centre='101.4',skin_start='-5.45',
       frame_start='skin_start + skin_t + tuck_gap',inside_h='4.35',
       plastic_h='2*skin_t + inside_h',rim_h='plastic_h/2 - 0.8',
       cell_l='30',cell_w='10',cell_t='3',cell_x='75.5',
       contact_l='5.7',contact_w='10.8',contact_x='3.5',
       magnet_d='3',magnet_t='1.5',magnet_clearance='0.15',
       dock_clearance='0.5')
def cmd(c,**p):return {'command':c,'params':p}
def dump(name,c): (OUT/(name+'.json')).write_text(json.dumps({'commands':c},indent=2)+'\n')
def dsolid(name,r,x,z,h):
 return [cmd('solid.box',name=name+' straight',body_name=name,length=f'end_centre - ({x})',width=f'2*({r})',height=h,corner=[x,f'-({r})',z],operation='new'),
 cmd('solid.cylinder',name=name+' round end',radius=r,height=h,base=['end_centre',0,z],operation='join',targets=[name])]
# Stage 1: rear tray, 2 mm radius at its two tip corners, one-piece shell.
c=[cmd('parameters.add',name=k,expression=v) for k,v in P.items()]
c+=dsolid('Rear skin','skin_hw','skin_start','0','rim_h')
c += [cmd('solid.fillet',name='Rear tip corner rounds',body='Rear skin',edges=[[-5.45,-9.45,1.1875],[-5.45,9.45,1.1875]],radius='2'),
cmd('solid.shell',name='Rear skin cavity',body='Rear skin',faces=[[50,0,2.375]],thickness='skin_t'),
cmd('solid.mirror',name='Identical front skin',bodies=['Rear skin'],plane={'origin':[0,0,'plastic_h/2'],'normal':[0,0,1]}),
cmd('body.rename',body='Rear skin (2)',name='Front skin'),
cmd('solid.box',name='Recessed charging contact window',length='contact_l',width='contact_w',height='skin_t+0.2',corner=['contact_x-contact_l/2','-contact_w/2',-0.1],operation='cut',targets=['Rear skin']),
cmd('appearance.assign',bodies=['Rear skin','Front skin'],color='#c7c4bc')]
dump('01_skins',c)
# Analytic shell area: D profile minus the two small corner fillets; inset is identical with r-1.
def area(x,r,tipr):return (101.4-x)*2*r+math.pi*r*r/2-2*tipr*tipr*(1-math.pi/4)
outer=area(-5.45,9.45,2);inner=area(-4.45,8.45,1)
v=outer*2.375-inner*1.375
(OUT/'expected.json').write_text(json.dumps({'skins_volume':2*v-5.7*10.8,'skin_each_before_window':v,'skin_bbox':{'min':[-5.45,-9.45,0],'max':[110.85,9.45,6.35]}},indent=2)+'\n')
# Put the GLB in mm and in enclosure coordinates, retaining all original meshes and materials.
p=Path('renders/stick-routed.glb').read_bytes();n,t=struct.unpack_from('<II',p,12);g=json.loads(p[20:20+n]);other=p[20+n:]
roots=g['scenes'][g.get('scene',0)]['nodes'];g['nodes'].append({'name':'Board in enclosure coordinates','children':roots,'matrix':[-.001,0,0,0,0,0,.001,0,0,.001,0,0,.0361,0,.0017,1]});g['scenes'][g.get('scene',0)]['nodes']=[len(g['nodes'])-1]
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*((-len(j))%4)
(OUT/'board-reference.glb').write_bytes(struct.pack('<III',0x46546c67,2,20+len(j)+len(other))+struct.pack('<II',len(j),t)+j+other)
print(json.loads((OUT/'expected.json').read_text()))
# Stage 2: chassis carries the board, cells and magnets independently of the skins.
c=dsolid('Chassis','frame_hw','frame_start','skin_t+0.05','inside_h-0.1')
c+=dsolid('Frame cavity tool','cavity_hw','-0.3','skin_t-0.05','inside_h+0.1')
c+=[cmd('solid.combine',name='Open board and cell cavity',target='Chassis',tools=['Frame cavity tool'],operation='cut')]
c+=[cmd('solid.box',name='Charger roof and tip reinforcement',length='13.3',width='2*cavity_hw',height='skin_t+inside_h-0.05-3.6',corner=[-0.3,'-cavity_hw',3.6],operation='join',targets=['Chassis']),
cmd('solid.box',name='Board to battery divider',length=1,width='2*cavity_hw',height=0.75,corner=['board_l+0.4','-cavity_hw','skin_t+0.05'],operation='join',targets=['Chassis'])]
# Preserve the printed skins and the cell cavity. Local guides locate the PCB
# with 0.25 mm side play; the ledges reach 0.4 mm under the centered board.
ledge='cavity_hw-board_w/2+0.4'
guide='cavity_hw-board_w/2-0.25'
for x in [14,27,49,65]:
 for sign in [-1,1]:
  c.append(cmd('solid.box',name=f'PCB support {x} {sign}',length=2,width=ledge,height='board_z-skin_t-0.05',corner=[x,'-cavity_hw' if sign<0 else 'board_w/2-0.4','skin_t+0.05'],operation='join',targets=['Chassis']))
  c.append(cmd('solid.box',name=f'PCB side guide {x} {sign}',length=2,width=guide,height='board_t',corner=[x,'-cavity_hw' if sign<0 else 'board_w/2+0.25','board_z'],operation='join',targets=['Chassis']))
for i,y in enumerate([-4.5,4.5],1):
 c.append(cmd('solid.cylinder',name=f'Tip magnet pocket {i}',diameter='magnet_d+2*magnet_clearance',height='magnet_t+0.15',base=['frame_start',y,'plastic_h/2'],axis=[1,0,0],operation='cut',targets=['Chassis']))
 c.append(cmd('solid.cylinder',name=f'Tip magnet {i}',body_name=f'Magnet {i}',diameter='magnet_d',height='magnet_t',base=['frame_start+0.05',y,'plastic_h/2'],axis=[1,0,0],operation='new'))
c+=[cmd('solid.box',name='Placeholder pouch cell',body_name='Battery placeholder',length='cell_l',width='cell_w',height='cell_t',corner=['cell_x','-cell_w/2','skin_t+0.4'],operation='new'),
cmd('appearance.assign',bodies=['Chassis'],color='#e0b45b'),cmd('appearance.assign',bodies=['Battery placeholder'],color='#a4aab0'),cmd('appearance.assign',bodies=['Magnet 1','Magnet 2'],color='#81858c')]
dump('02_chassis',c)
# No guessed electronics: the entire routed board is inserted later as its original GLB.
# Stage 3: removable 1 mm felt, including the tuck folded over each skin rim.
c=dsolid('Rear felt','felt_hw','skin_start-felt_t','-felt_t','plastic_h/2+felt_t-0.02')
c+=[cmd('solid.fillet',name='Felt tip corners',body='Rear felt',edges=[[-6.45,-10.45,1],[-6.45,10.45,1]],radius='2+felt_t'),
cmd('solid.shell',name='Felt outside wrap',body='Rear felt',faces=[[50,0,3.155]],thickness='felt_t')]
# The fold follows the D-shaped outline; the tip uses concentric rounded corners.
def band(name,ro,xo,ri,xi,z,h,rout,rin):
 c=dsolid(name,ro,xo,z,h)
 c+=[cmd('solid.fillet',name=name+' outer tip rounds',body=name,edges=[[xo,-ro,z+h/2],[xo,ro,z+h/2]],radius=rout)]
 tool=name+' hollow tool';c+=dsolid(tool,ri,xi,z-.02,h+.04)
 c+=[cmd('solid.fillet',name=name+' inner tip rounds',body=tool,edges=[[xi,-ri,z+h/2],[xi,ri,z+h/2]],radius=rin),cmd('solid.combine',name=name+' hollow',target=name,tools=[tool],operation='cut')]
 return c
# Fold dimensions are explicit prototype values; the principal fit dimensions remain parameters.
c+=band('Rear rim fold',9.46,-5.46,7.77,-3.77,2.375,.78,2.01,.32)
c+=[cmd('solid.combine',name='Join felt over rim',target='Rear felt',tools=['Rear rim fold'],operation='join')]
c+=band('Rear tuck',8.43,-4.43,7.77,-3.77,1.1,1.28,.98,.32)
c+=[cmd('solid.combine',name='Join inward felt tuck',target='Rear felt',tools=['Rear tuck'],operation='join'),
cmd('solid.mirror',name='Front felt wrap',bodies=['Rear felt'],plane={'origin':[0,0,'plastic_h/2'],'normal':[0,0,1]}),
cmd('body.rename',body='Rear felt (2)',name='Front felt'),
cmd('solid.box',name='Fabric contact aperture',length='contact_l',width='contact_w',height='felt_t+0.2',corner=['contact_x-contact_l/2','-contact_w/2','-felt_t-0.1'],operation='cut',targets=['Rear felt']),
cmd('appearance.assign',bodies=['Rear felt','Front felt'],color='#505d46',pbr={'metallic':0,'roughness':.95,'dielectric_ior':1.5})]
for i in range(6):
 c.append(cmd('solid.box',name=f'Dock pad {i+1}',body_name=f'Contact {i+1}',length=5,width=1,height=.035,corner=[1,-4.5+1.6*i,'board_z-0.035'],operation='new'))
c.append(cmd('appearance.assign',bodies=[f'Contact {i+1}' for i in range(6)],color='#d5ab42',pbr={'metallic':.8,'roughness':.3,'dielectric_ior':1.5}))
dump('03_felt',c)
# Stage 4: docking-interface prototype. Its X axis is vertical when installed beside the display.
c=[cmd('solid.box',name='Cradle backplate',body_name='Dock cradle',length='18.45',width='2*(felt_hw+dock_clearance+2)',height=2,corner=[-6.45,'-felt_hw-dock_clearance-2','-felt_t-dock_clearance-2'],operation='new'),
cmd('solid.box',name='Fabric covered tip landing',length=3,width='2*(felt_hw+dock_clearance+2)',height='plastic_h+2*felt_t+dock_clearance+2',corner=[-9.45,'-felt_hw-dock_clearance-2','-felt_t-dock_clearance-2'],operation='join',targets=['Dock cradle']),
cmd('solid.box',name='Contact carrier through fabric window',length='contact_l-0.8',width='contact_w-0.8',height='felt_t+dock_clearance+0.5',corner=['contact_x-(contact_l-0.8)/2','-(contact_w-0.8)/2','-felt_t-dock_clearance'],operation='join',targets=['Dock cradle'])]
for side in [-1,1]:
 c.append(cmd('solid.box',name=f'Dock side guide {side}',length=8,width=2,height='plastic_h+2*felt_t+dock_clearance+2',corner=[-6.45,'-felt_hw-dock_clearance-2' if side<0 else 'felt_hw+dock_clearance','-felt_t-dock_clearance-2'],operation='join',targets=['Dock cradle']))
for i in range(6):
 x=2.2 if i%2==0 else 4.8;y=-4+1.6*i
 c.append(cmd('solid.cylinder',name=f'Pogo mounting bore {i+1}',diameter=1.2,height=5,base=[x,y,-3.6],operation='cut',targets=['Dock cradle']))
 c.append(cmd('solid.cylinder',name=f'Pogo pin envelope {i+1}',body_name=f'Pogo {i+1}',diameter=.8,height='board_z-0.035+2.5',base=[x,y,-2.5],operation='new'))
for i,y in enumerate([-4.5,4.5],1):
 c.append(cmd('solid.cylinder',name=f'Dock magnet seat {i}',diameter='magnet_d+2*magnet_clearance',height=1.65,base=[-2,y,-1.5],axis=[0,0,-1],operation='cut',targets=['Dock cradle']))
 c.append(cmd('solid.cylinder',name=f'Dock magnet {i}',body_name=f'Dock magnet {i}',diameter='magnet_d',height='magnet_t',base=[-2,y,-3.05],operation='new'))
c += [cmd('appearance.assign',bodies=['Dock cradle'],color='#d7cdbb'),cmd('appearance.assign',bodies=[f'Pogo {i+1}' for i in range(6)],color='#d5ab42'),cmd('appearance.assign',bodies=['Dock magnet 1','Dock magnet 2'],color='#81858c')]
dump('04_dock',c)
# Assemble a portable replay script (solidcraft-cli run --script-relative).
all_commands=[]
for stage in ['01_skins','02_chassis']:
 all_commands += json.loads((OUT/(stage+'.json')).read_text())['commands']
all_commands += [cmd('file.insert_mesh',path='board-reference.glb',name='Routed stick PCB',up='z')]
for stage in ['03_felt','03b_fit_revisions','04_dock','04b_dock_revisions']:
 all_commands += json.loads((OUT/(stage+'.json')).read_text())['commands']
all_commands += [cmd('appearance.assign',bodies=['MeshWithTextures0 (TopMaterial_1)','MeshWithTextures0 (BottomMaterial_2)'],color='#184f38'),cmd('browser.visibility',folder='origin',visible=False)]
for body,point in [('Rear skin',[50,0,0]),('Front skin',[50,0,6.35]),('Chassis',[50,7.2,1.05]),('Dock cradle',[0,8,-3.5])]:
 all_commands.append(cmd('body.print_face',body=body,point=point))
all_commands += json.loads((OUT/'05_display.json').read_text())['commands']
dump('build',all_commands)
