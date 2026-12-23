---
name: captions
description: Adds word-timed captions to a talking video with Whisper and FFmpeg. Use when the user says "add captions", "add subtitles", "transcribe this" or wants a Reel, Short or TikTok captioned. Runs on the user's own computer.
---

# Captions

```bash
uv run <this skill's folder>/scripts/captions.py talking.mp4
```

It writes `talking.words.json` (every word with its time), `talking.srt`, and `talking.captioned.mp4`.

- `--words 3` sets how many words show at once.
- `--model small` is more accurate than the default `base` and slower.
- `--fix "cloud=Claude"` corrects a word Whisper heard wrong. Repeat it for more words.
- `--height 0.72` moves the captions. 0 is the top of the frame and 1 is the bottom.
- `--only-text` skips the video.

The first run downloads Whisper, so it takes a few minutes.

Always read the transcript before you hand the video over. Whisper often misses names and product words, so fix those with `--fix`. Then pull three frames from the finished video and check that captions sit clear of the face and stay inside the frame.

For animated captions, cards and overlays, pass `talking.words.json` to HyperFrames.
