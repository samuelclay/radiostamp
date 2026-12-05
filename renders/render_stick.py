"""Render the stick board exported from tscircuit.

  Blender -b --python render_stick.py -- stick.glb out_prefix [cell_side]

cell_side is +1 or -1: which end of the board (along x) the cell hangs off.
Writes <out_prefix>-hero.png and <out_prefix>-top.png. The cell is a plain
3 x 10 x 30 mm stand-in block, not a model of a real part.
"""
import bpy, sys, math
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
glb, out = args[0], args[1]
cell_side = float(args[2]) if len(args) > 2 else 1.0
samples = int(args[3]) if len(args) > 3 else 96
KEY = float(args[4]) if len(args) > 4 else 2.5e5  # key light power; the scene is in mm

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
mn = Vector((1e9,) * 3); mx = Vector((-1e9,) * 3)
for o in meshes:
    for c in o.bound_box:
        w = o.matrix_world @ Vector(c)
        mn = Vector(map(min, mn, w)); mx = Vector(map(max, mx, w))
size, ctr = mx - mn, (mx + mn) / 2
print("BOUNDS", [round(v, 2) for v in mn], [round(v, 2) for v in mx])
L = size.x

def mat(name, rgb, rough=0.5, metal=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    return m

def box(name, loc, dims, material, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = dims
    bpy.ops.object.transform_apply(scale=True)
    if bevel:
        mod = o.modifiers.new("b", "BEVEL"); mod.width = bevel; mod.segments = 4
        bpy.ops.object.shade_smooth()
    o.data.materials.append(material)
    return o

# table
floor_z = mn.z - 0.02
bpy.ops.mesh.primitive_plane_add(size=L * 40, location=(ctr.x, ctr.y, floor_z))
bpy.context.object.data.materials.append(mat("table", (0.80, 0.78, 0.74), 0.9))

# stand-in cell, in line with the board, mid-plane level with the board
board_z = mn.z + 0.4
cell_len, cell_w, cell_t = 30.0, 10.0, 3.0
end_x = mx.x if cell_side > 0 else mn.x
cx = end_x + cell_side * (2.0 + cell_len / 2)
box("cell", (cx, ctr.y, floor_z + cell_t / 2 + 0.01), (cell_len, cell_w, cell_t), mat("pouch", (0.62, 0.64, 0.66), 0.35, 0.9), 0.6)
box("cell_tape", (end_x + cell_side * 3.6, ctr.y, floor_z + cell_t / 2 + 0.01), (3.2, cell_w + 0.06, cell_t + 0.06), mat("kapton", (0.80, 0.52, 0.10), 0.4), 0.6)
for dy, rgb in ((-0.5, (0.75, 0.05, 0.05)), (0.5, (0.03, 0.03, 0.03))):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.3, depth=4.4, location=(end_x + cell_side * 0.2, ctr.y + dy, board_z + 1.2), rotation=(0, math.radians(90), 0))
    bpy.context.object.data.materials.append(mat("wire", rgb, 0.5))

# light
world = bpy.data.worlds.new("w"); bpy.context.scene.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.92, 0.93, 0.95, 1)
world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
def area(loc, size_, power, color=(1, 1, 1)):
    bpy.ops.object.light_add(type="AREA", location=loc)
    l = bpy.context.object; l.data.size = size_; l.data.energy = power; l.data.color = color
    d = Vector((ctr.x, ctr.y, ctr.z)) - l.location
    l.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
area((ctr.x - L * 0.5, ctr.y - L * 0.7, L * 0.9), L * 0.8, KEY, (1.0, 0.97, 0.92))
area((ctr.x + L * 0.8, ctr.y + L * 0.5, L * 0.6), L * 0.6, KEY * 0.35, (0.9, 0.95, 1.0))

sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.samples = samples
sc.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "METAL"; prefs.get_devices()
    for d in prefs.devices: d.use = True
    sc.cycles.device = "GPU"
except Exception as e:
    print("GPU not used:", e)
sc.view_settings.view_transform = "Standard"

def shoot(name, loc, target, res, lens=None, ortho=None):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.object
    if ortho:
        cam.data.type = "ORTHO"; cam.data.ortho_scale = ortho
    else:
        cam.data.lens = lens
    cam.data.clip_start = 1; cam.data.clip_end = 100000
    cam.rotation_euler = (Vector(target) - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.camera = cam
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.filepath = f"{out}-{name}.png"
    bpy.ops.render.render(write_still=True)

mid = (ctr.x + cell_side * 16, ctr.y, ctr.z)
shoot("hero", (mid[0] - cell_side * L * 1.0, ctr.y - L * 2.1, L * 1.5), mid, (2400, 1100), lens=60)
shoot("close", (ctr.x - cell_side * L * 0.55, ctr.y - L * 0.75, L * 0.65), (ctr.x - cell_side * L * 0.2, ctr.y, ctr.z), (2400, 1100), lens=70)
shoot("top", (mid[0], ctr.y, L * 3), mid, (2400, 500), ortho=L * 1.55)
