---
name: blender-film
description: Build and render 3D film shots in Blender from Python. Use for paper worlds, cities, miniatures, realistic light, depth of field, or any shot that needs real 3D and shadows. Use when the user says "Blender", "3D scene", "paper city" or "make it look handmade". Includes a working paper city that springs out of the ground.
---

# Blender film

Two ways to work:

- **Blender open, live:** use the Blender MCP tools. Good for exploring a look with the user.
- **Script, no window:** use this skill. Good for a film, because any frame can be rendered again and come out the same.

```bash
blender -b --python <this skill's folder>/scripts/paper_city.py -- --out ./city --stills 1,24,40,72
blender -b --python <this skill's folder>/scripts/paper_city.py -- --out ./city --sheet-size --frames 1-72
```

On a Mac, `blender` is usually `/Applications/Blender.app/Contents/MacOS/Blender`.

Copy the script into the project, then change the scene. It writes numbered PNG frames. Join them:

```bash
ffmpeg -framerate 24 -i city/%04d.png -c:v libx264 -crf 16 -pix_fmt yuv420p city.mp4
```

## How to get a good shot

1. Render four stills first. Fix the light and the framing before any motion.
2. Then render the whole move small with `--sheet-size` and look at a sheet of it.
3. Name the three weakest moments and rebuild them. Repeat at least twice.
4. Render full size last.

## What makes it look handmade

- One material family. Paper, card and one accent colour beat ten textures.
- A low, warm sun with long shadows and a cool sky to fill them.
- Shallow depth of field, so it reads as a miniature.
- Small random turns and height changes. Perfect rows look computer-made.
- Things arrive one after another, with a small overshoot, then settle.

## Keep it fast

- Share one mesh between copies. Thousands of unique meshes fill the memory.
- Time one full-size frame, multiply by the frame count and tell the user before a long render.
- Render frames in order to PNG. If the render stops, run it again and finished frames are skipped.
- Turn denoising on and keep samples low.
