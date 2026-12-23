---
name: motion-director
description: Make motion graphics films in code that look designed. Use for launch videos, product films, kinetic type, logo reveals and abstract 3D motion, or when the user says "make a launch video", "motion graphics", "make it look like this video", or "this looks like a slideshow". Runs a director loop - study a reference, write a brief, render cheap proofs, look at the frames, name the three weakest moments, rebuild them - and ships a Three.js template that renders to MP4.
---

# Motion Director

You are the director. A first render is a draft. Your job is to look at it, find what is weak and fix it before the user sees a final.

## 1. Study the reference

Ask for one video the user loves. If they send a link, use the `watch-reference` skill to turn it into frame sheets, then open the sheets and look.

Write down five things: how long each shot lasts, how one shot becomes the next, how the camera moves, how much of the frame is empty, and where the biggest moment lands. Borrow those. Never copy its artwork, logo, footage, music or words.

With no reference, ask what the viewer should feel, then pick one visual idea yourself.

## 2. Write the brief

Fill in `references/brief.md`. It fits on one page. The most important line is the one idea that drives every shot.

## 3. Build from the template

```bash
cp -R <this skill's folder>/template ./film && cd ./film
npm install
node render.mjs --sheet
```

`brief.json` holds the word, tagline, colours and length. `src/main.js` holds the scene. The template is a working 8-second film, so use it to learn the shape, then replace the objects and the story with the user's own. A film that only swaps the word is a template demo.

Rules that keep it from looking like a slideshow:

- **One cast.** The same objects change shape from shot to shot. Avoid cutting to a new slide.
- **One camera.** It keeps moving through the whole film.
- **Everything is a function of time.** `window.draw(t)` must draw any moment by itself. Use `seeded()`. Never use `Math.random()` or the clock.
- **Eased moves.** Use `settle` for arrivals and `swing` for travel. Constant speed looks like a machine.
- **Stagger.** Parts leave and land at slightly different times.
- **One thing to look at.** Few words, large, on screen long enough to read twice.
- **Real things only.** Use the user's real logo, product and numbers. Ask for them. Never invent a statistic or a customer.

## 4. Check your own frames

This step makes the difference. Do it at least twice.

```bash
node render.mjs --sheet                       # the whole film, 2 frames a second
node render.mjs --sheet --from 2 --to 3 --fps 12   # one transition, frame by frame
node render.mjs --at 2.4,5.6                  # full-size stills
```

Open the images and look at them. Then do exactly this:

> Critique it against the reference in side-by-side strips, name the three weakest moments, rebuild them, and repeat at least twice. Then stop and report before the final render.

Use `references/critique.md` to find weak moments. Tell the user which moments are strong and which are still weak.

## 5. Final render

```bash
node render.mjs --proof                # fast MP4 to watch
node render.mjs --final                # 1920x1080, 60 fps, motion blur
node render.mjs --final --vertical     # 1080x1920 for Reels and Shorts
```

Vertical needs its own check. Text and camera sit differently, so look at a vertical sheet too.

Watch the final file's frames once more before you hand it over. Give the user the path, the length and anything still imperfect.

## Sound

The template renders silent. Use music and effects the user has a licence for, and put the hits on the biggest moves. The `earshot` skill checks the timing. Add the track with FFmpeg:

```bash
ffmpeg -i out/final.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/final-sound.mp4
```
