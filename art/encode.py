"""uv run --with pillow encode.py <frames folder> <file.webp> [quality] [fps]   Makes one looping WebP."""
import sys
from pathlib import Path
from PIL import Image
frames = [Image.open(p).convert("RGB") for p in sorted(Path(sys.argv[1]).glob("*.png"))]
quality, fps = int(sys.argv[3]) if len(sys.argv) > 3 else 62, float(sys.argv[4]) if len(sys.argv) > 4 else 20
frames[0].save(sys.argv[2], save_all=True, append_images=frames[1:], duration=round(1000 / fps), loop=0, quality=quality, method=4)
print(sys.argv[2], f"{Path(sys.argv[2]).stat().st_size / 1e6:.2f} MB", len(frames), "frames", frames[0].size)
