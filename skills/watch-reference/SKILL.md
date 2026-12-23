---
name: watch-reference
description: Lets Claude study a reference video by turning a link or file into frame sheets it can look at. Use when the user shares a YouTube, X, Instagram, TikTok or local video and says "make it like this", "watch this video", "copy this style" or "how did they make this". Uses yt-dlp and FFmpeg.
---

# Watch a reference video

You cannot play a video, but you can read its frames in order.

```bash
python3 <this skill's folder>/scripts/watch.py "<link or file>" ./reference
```

This saves:

- `video.mp4`: the reference
- `sheet-01.png`, `sheet-02.png`...: 2 frames a second, left to right, top to bottom
- `cuts.txt`: the times where the picture changes hard

Open every sheet and look at it. For one move in detail, run it again with `--from 3 --to 5 --fps 12`.

Then tell the user, in plain words:

1. The one idea behind the video.
2. The pace: how many shots, and how long they last.
3. How shots connect.
4. What the camera does.
5. Which two or three things to borrow.

Borrow pace, movement and layout. Leave the artwork, logos, footage, music and words with their owner. Only download videos the user is allowed to save. If a site blocks the download, ask the user for the file.
