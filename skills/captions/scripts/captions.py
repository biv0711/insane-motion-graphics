#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["openai-whisper", "pillow"]
# ///
"""Word-timed captions with Whisper and FFmpeg. Run it with uv, which installs Whisper on the first run."""
import argparse, json, re, shutil, subprocess, sys, tempfile
from pathlib import Path

import whisper
from PIL import Image, ImageDraw, ImageFont

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("video")
ap.add_argument("--words", type=int, default=3)
ap.add_argument("--model", default="base")
ap.add_argument("--language")
ap.add_argument("--fix", action="append", default=[], metavar="HEARD=RIGHT")
ap.add_argument("--height", type=float, default=0.72, help="caption position, 0 is the top and 1 is the bottom")
ap.add_argument("--only-text", action="store_true")
a = ap.parse_args()

src = Path(a.video).resolve()
if not src.is_file():
    sys.exit(f"No file at {src}")
if a.words < 1:
    sys.exit("--words must be 1 or more.")
if not shutil.which("ffmpeg"):
    sys.exit("FFmpeg is missing. Install it first (macOS: brew install ffmpeg).")

data = whisper.load_model(a.model).transcribe(str(src), word_timestamps=True, language=a.language, fp16=False)

fixes = {}
for f in a.fix:
    heard, eq, right = f.partition("=")
    if not eq:
        sys.exit(f"Write fixes as heard=right, for example --fix cloud=Claude (got {f})")
    fixes[heard.lower()] = right

words = []
for seg in data["segments"]:
    for w in seg.get("words", []):
        text = w["word"].strip()
        core = re.sub(r"^\W+|\W+$", "", text)
        if core.lower() in fixes:
            text = text.replace(core, fixes[core.lower()])
        if text:
            words.append({"word": text, "start": round(w["start"], 3), "end": round(w["end"], 3)})
if not words:
    sys.exit("Whisper heard no words.")

# Break on the word limit, at the end of a sentence, and at pauses.
lines, cur = [], []
for w in words:
    if cur and (len(cur) >= a.words or w["start"] - cur[-1]["end"] > 0.5 or cur[-1]["word"][-1] in ".?!"):
        lines.append(cur); cur = []
    cur.append(w)
lines.append(cur)

def stamp(t):
    ms = round(t * 1000)
    return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"

shown = []  # (start, end, text)
for i, l in enumerate(lines):
    after = lines[i + 1][0]["start"] if i + 1 < len(lines) else l[-1]["end"] + 0.4
    shown.append((l[0]["start"], max(l[-1]["end"], min(after, l[-1]["end"] + 0.4)), " ".join(w["word"] for w in l)))
srt = [f"{i + 1}\n{stamp(s)} --> {stamp(e)}\n{text}\n" for i, (s, e, text) in enumerate(shown)]

base = src.with_suffix("")
Path(f"{base}.words.json").write_text(json.dumps(words, indent=1, ensure_ascii=False))
Path(f"{base}.srt").write_text("\n".join(srt), encoding="utf-8")
print("Transcript:", " ".join(w["word"] for w in words))

if a.only_text:
    sys.exit()

# Draw each caption as a transparent picture. This works with every FFmpeg build.
probe = json.loads(subprocess.check_output(
    ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height:stream_side_data=rotation",
     "-of", "json", str(src)], text=True))["streams"][0]
W, H = probe["width"], probe["height"]
if any(abs(int(d.get("rotation", 0))) in (90, 270) for d in probe.get("side_data_list", [])):
    W, H = H, W  # phones often store a vertical video sideways

FONTS = ["/System/Library/Fonts/Supplemental/Arial Bold.ttf", "C:/Windows/Fonts/arialbd.ttf",
         "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "DejaVuSans-Bold.ttf"]

def font(size):
    for f in FONTS:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default(size)

strip = int(min(W, H) * 0.2) // 2 * 2

def picture(text, path):
    img = Image.new("RGBA", (W, strip), (0, 0, 0, 0))
    if text:
        d = ImageDraw.Draw(img)
        size = int(min(W, H) * 0.062)
        while size > 12 and d.textlength(text, font=font(size)) > W * 0.84:
            size -= 2
        d.text((W / 2, strip / 2), text, font=font(size), anchor="mm", fill="white",
               stroke_width=max(2, size // 14), stroke_fill=(0, 0, 0, 215))
    img.save(path)

with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    picture("", tmp / "blank.png")
    clock, parts = 0.0, ["ffconcat version 1.0"]
    for i, (start, end, text) in enumerate(shown):
        if start > clock:
            parts += ["file blank.png", f"duration {start - clock:.3f}"]
        picture(text, tmp / f"{i}.png")
        parts += [f"file {i}.png", f"duration {end - max(start, clock):.3f}"]
        clock = end
    parts += ["file blank.png", "duration 0.1", "file blank.png"]
    (tmp / "list.txt").write_text("\n".join(parts) + "\n")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-f", "concat", "-i", str(tmp / "list.txt"),
                    "-filter_complex", f"[0:v][1:v]overlay=0:{int(H * a.height) - strip // 2}:eof_action=pass[v]",
                    "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "17", "-preset", "medium",
                    "-pix_fmt", "yuv420p", "-c:a", "copy", f"{base}.captioned.mp4"], check=True)
print(f"Saved {base}.captioned.mp4")
