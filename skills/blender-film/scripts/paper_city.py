"""A paper city that springs out of the ground. Run with: blender -b --python paper_city.py -- --out ./city --stills 1,24,40,72"""
import argparse, math, random, sys
from pathlib import Path

import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument("--out", default="./city")
ap.add_argument("--stills", help="frame numbers, for example 1,24,40")
ap.add_argument("--frames", default="1-72", help="range, for example 1-72")
ap.add_argument("--sheet-size", action="store_true", help="small and fast, for checking motion")
ap.add_argument("--vertical", action="store_true")
ap.add_argument("--samples", type=int, default=48)
ap.add_argument("--percent", type=int, default=100, help="picture size, 100 is full HD")
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])

random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def paper(name, color, rough=0.9):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    node.inputs["Base Color"].default_value = (*color, 1)
    node.inputs["Roughness"].default_value = rough
    return mat


cream, sand = paper("cream", (0.80, 0.72, 0.62)), paper("sand", (0.58, 0.39, 0.25))
window, red = paper("window", (0.20, 0.15, 0.12)), paper("red", (0.75, 0.05, 0.03))


def building(name, floors, wide, deep, body):
    """One mesh: a card box that stands on z=0, with window strips on all four sides."""
    verts, faces, mats = [], [], []

    def box(x0, x1, y0, y1, z0, z1, m):
        n = len(verts)
        verts.extend([(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))])
        for f in ((0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)):
            faces.append([n + i for i in f])
            mats.append(m)

    step, w, d = 0.16, wide / 2, deep / 2
    top = floors * step + 0.08
    box(-w, w, -d, d, 0, top, 0)
    box(-w - 0.015, w + 0.015, -d - 0.015, d + 0.015, top, top + 0.025, 0)
    for f in range(floors):
        z = 0.07 + f * step
        for size, other, turned in ((wide, d, False), (deep, w, True)):
            count = max(2, int(size / 0.13))
            for i in range(count):
                c = (i + 0.5) / count * size - size / 2
                for side in (-1, 1):
                    lo, hi = sorted((side * other, side * (other + 0.004)))
                    if turned:
                        box(lo, hi, c - 0.03, c + 0.03, z, z + 0.085, 1)
                    else:
                        box(c - 0.03, c + 0.03, lo, hi, z, z + 0.085, 1)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(body)
    mesh.materials.append(window)
    mesh.polygons.foreach_set("material_index", mats)
    mesh.update()
    return mesh


# A few shared meshes make the whole city.
low = [building(f"low{i}", random.randint(2, 5), random.uniform(0.4, 0.7), random.uniform(0.4, 0.6), cream) for i in range(6)]
high = [building(f"high{i}", random.randint(8, 19), random.uniform(0.4, 0.62), random.uniform(0.4, 0.6), cream) for i in range(8)]
hero_mesh = building("hero", 24, 0.62, 0.62, red)


def pop(obj, frame):
    """Grow out of the ground, pass full height a little, then settle."""
    for f, z in ((frame, 0.001), (frame + 7, 1.10), (frame + 11, 0.97), (frame + 15, 1.0)):
        obj.scale = (1, 1, z)
        obj.keyframe_insert("scale", frame=f)
    obj.hide_render = True
    obj.keyframe_insert("hide_render", frame=frame - 1)
    obj.hide_render = False
    obj.keyframe_insert("hide_render", frame=frame)


GAP, REACH = 0.86, 17
for gx in range(-REACH, REACH + 1):
    for gy in range(-REACH, REACH + 1):
        away = math.hypot(gx, gy)
        if away > REACH or gx % 5 == 2 or gy % 6 == 3 or (gx, gy) == (0, 0):
            continue  # streets, and the place for the hero
        centre = max(0, 1 - away / 9)
        mesh = random.choice(high if random.random() < 0.12 + centre * 0.75 else low)
        o = bpy.data.objects.new("b", mesh)
        o.location = (gx * GAP + random.uniform(-0.06, 0.06), gy * GAP + random.uniform(-0.06, 0.06), 0)
        o.rotation_euler.z = random.choice((0, math.pi / 2)) + random.uniform(-0.05, 0.05)
        scene.collection.objects.link(o)
        pop(o, -14 + int(away * 2.6 + random.uniform(0, 6)))  # the first ones are already up at frame 1

hero = bpy.data.objects.new("hero", hero_mesh)
scene.collection.objects.link(hero)
pop(hero, 30)

bpy.ops.mesh.primitive_plane_add(size=200)
bpy.context.object.data.materials.append(sand)

# Light: a low warm sun and a cool sky.
sun = bpy.data.lights.new("sun", "SUN")
sun.energy, sun.angle, sun.color = 5.5, math.radians(0.8), (1.0, 0.74, 0.50)
lamp = bpy.data.objects.new("sun", sun)
lamp.rotation_euler = (math.radians(64), 0, math.radians(-38))
scene.collection.objects.link(lamp)
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
sky = next(n for n in world.node_tree.nodes if n.type == "BACKGROUND")
sky.inputs["Color"].default_value = (0.60, 0.64, 0.74, 1)
sky.inputs["Strength"].default_value = 0.38

# Camera: one slow pull back, focused on the hero.
cam = bpy.data.cameras.new("cam")
eye = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(eye)
scene.camera = eye
cam.lens = 30 if a.vertical else 42
cam.dof.use_dof = True
cam.dof.aperture_fstop = 0.35
for f, where, aim in ((1, (5.5, -8.5, 3.0), (0, 0, 0.6)), (72, (8.0, -13.0, 7.2), (0, 0, 1.3))):
    eye.location = where
    eye.rotation_euler = (Vector(aim) - Vector(where)).to_track_quat("-Z", "Y").to_euler()
    cam.dof.focus_distance = (Vector(aim) - Vector(where)).length
    eye.keyframe_insert("location", frame=f)
    eye.keyframe_insert("rotation_euler", frame=f)
    cam.dof.keyframe_insert("focus_distance", frame=f)

# Render settings
scene.render.engine = "CYCLES"
scene.cycles.samples = 12 if a.sheet_size else a.samples
scene.cycles.use_denoising = True
scene.render.use_persistent_data = True
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("METAL", "OPTIX", "CUDA", "HIP", "ONEAPI"):
    try:
        prefs.compute_device_type = kind
    except TypeError:
        continue
    prefs.get_devices()
    if any(d.type == kind for d in prefs.devices):
        for d in prefs.devices:
            d.use = d.type == kind
        scene.cycles.device = "GPU"
        break
size = (1080, 1920) if a.vertical else (1920, 1080)
scene.render.resolution_x, scene.render.resolution_y = size
scene.render.resolution_percentage = 25 if a.sheet_size else a.percent
scene.render.fps = 24
scene.render.image_settings.file_format = "PNG"

out = Path(a.out).resolve()
out.mkdir(parents=True, exist_ok=True)
if a.stills:
    frames = [int(f) for f in a.stills.split(",")]
else:
    first, last = map(int, a.frames.split("-"))
    frames = range(first, last + 1)
for f in frames:
    path = out / (f"still-{f:04d}.png" if a.stills else f"{f:04d}.png")
    if path.exists() and not a.stills:
        continue  # finished on an earlier run
    scene.frame_set(f)
    part = path.with_name("part-" + path.name)
    scene.render.filepath = str(part)
    bpy.ops.render.render(write_still=True)
    part.replace(path)
    print("saved", path, flush=True)
