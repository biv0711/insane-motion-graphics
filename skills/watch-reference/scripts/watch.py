#!/usr/bin/env python3
"""Turn a video link or file into frame sheets an agent can look at. Needs yt-dlp and FFmpeg."""
import argparse, math, re, shutil, subprocess, sys
from pathlib import Path

ap = argparse.ArgumentParser(description=__doc__)
ap.add_argument("source", help="video link or local file")
ap.add_argument("out", nargs="?", default="reference", help="folder to write to")
ap.add_argument("--from", dest="start", type=float, default=0)
ap.add_argument("--to", dest="end", type=float)
ap.add_argument("--fps", type=float, default=2, help="frames per second on the sheets")
a = ap.parse_args()

is_link = re.match(r"https?://", a.source) is not None
for tool in ["ffmpeg", "ffprobe"] + (["yt-dlp"] if is_link else []):
    if not shutil.which(tool):
        sys.exit(f"{tool} is missing. Install it first (macOS: brew install {'ffmpeg' if tool != 'yt-dlp' else 'yt-dlp'}).")

out = Path(a.out)
out.mkdir(parents=True, exist_ok=True)
video = out / "video.mp4"

if is_link:
    note = out / "source.txt"
    if not (video.exists() and note.exists() and note.read_text().strip() == a.source):
        r = subprocess.run(["yt-dlp", "--no-playlist", "--force-overwrites", "-q", "--no-warnings", "-S", "res:1080,ext:mp4:m4a",
                            "--merge-output-format", "mp4", "--remux-video", "mp4", "-o", str(video), "--", a.source])
        if r.returncode or not video.exists():
            sys.exit("The download failed. Ask the user for the video file.")
        note.write_text(a.source + "\n")
else:
    video = Path(a.source)
    if not video.is_file():
        sys.exit(f"No file at {video}")

length = float(subprocess.check_output(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(video)], text=True))
end = min(a.end or length, length)
if not 0 <= a.start < end or a.fps <= 0:
    sys.exit(f"Pick times inside 0 to {length:.1f} seconds.")

w, h = map(int, subprocess.check_output(
    ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", str(video)],
    text=True).strip().splitlines()[0].rstrip("x").split("x"))
cols, rows, wide = (8, 3, 240) if h > w else (5, 5, 384)
for old in out.glob("sheet-*.png"):
    old.unlink()
clip = ["-ss", str(a.start), "-t", str(end - a.start), "-i", str(video)]
subprocess.run(["ffmpeg", "-v", "error", "-y", *clip, "-vf",
                f"fps={a.fps},scale={wide}:-2,tile={cols}x{rows}:padding=4", str(out / "sheet-%02d.png")], check=True)

log = subprocess.run(["ffmpeg", "-hide_banner", *clip, "-an", "-vf", "scale=320:-2,select='gt(scene,0.3)',showinfo", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
cuts = [a.start + float(t) for t in re.findall(r"pts_time:([\d.]+)", log)]
(out / "cuts.txt").write_text("\n".join(f"{c:.2f}" for c in cuts) + "\n")

sheets = sorted(out.glob("sheet-*.png"))
print(f"{length:.1f} s, {w}x{h}, {len(cuts)} hard cuts")
print(f"{len(sheets)} sheet(s), {a.fps:g} frames a second, {cols} per row. Look at each one:")
per = cols * rows / a.fps
for i, s in enumerate(sheets):
    print(f"  {s}   {a.start + i * per:.1f} to {min(end, a.start + (i + 1) * per):.1f} s")
