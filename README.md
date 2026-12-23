# Insane motion graphics with Claude

Every skill and tool I use to make motion graphics videos with Claude Code. By [IK](https://www.instagram.com/ik_builds) (@ik_builds).

## Install

Open Claude Code and paste this:

```text
Set up https://github.com/biv0711/insane-motion-graphics for me. Read the README, install the skills and tools in the list, and ask me before each install.
```

Or add my four skills by hand:

```bash
npx skills add biv0711/insane-motion-graphics
```

## The list

| Name | What it does | Get it |
|---|---|---|
| **HyperFrames** | Text, cards, captions and overlays | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes): `npx skills add heygen-com/hyperframes` |
| **Motion Director** | Makes Claude plan the film, check its own frames and fix the weak shots | In this repo: [skills/motion-director](skills/motion-director) |
| **Atlas Motion** | Product launch films in code, by Atlas | [Original post by @atlastwts](https://x.com/atlastwts/status/2135113217105895428) |
| **Blender** | Real 3D scenes | [blender.org](https://www.blender.org/download/), then [MCP for Blender](https://github.com/ahujasid/mcp-for-blender): `uvx mcp-for-blender setup`. My paper city skill: [skills/blender-film](skills/blender-film) |
| **FFmpeg** | Cuts, joins and exports video | [ffmpeg.org](https://ffmpeg.org/download.html), or on a Mac: `brew install ffmpeg` |
| **Whisper** | Turns speech into timed captions | [openai/whisper](https://github.com/openai/whisper). My captions skill sets it up: [skills/captions](skills/captions) |
| **Earshot** | Lets Claude check sound and make sound effects | [Leonxlnx/earshot](https://github.com/Leonxlnx/earshot): `npx skills add Leonxlnx/earshot` |
| **YT-DLP** | Saves a reference video so Claude can study it | [yt-dlp/yt-dlp](https://github.com/yt-dlp/yt-dlp), or on a Mac: `brew install yt-dlp`. My skill: [skills/watch-reference](skills/watch-reference) |

You also need [Node.js](https://nodejs.org) 22.19 or newer and [uv](https://docs.astral.sh/uv/getting-started/installation/).

## Use it

Give Claude a video you love and paste this:

```text
Watch this video: <link>

Use the motion-director skill to make a launch video for <your product> with the same energy.
Look at your own frames, name the three weakest moments, rebuild them, and repeat at least twice.
Show me the draft before the final render.
```

Borrow the pace and the movement. Use your own logo, footage, words and music.

## Credits

HyperFrames, Atlas Motion, Blender, MCP for Blender, FFmpeg, Whisper, Earshot and yt-dlp belong to their creators and keep their own licenses. The four skills in this repo are MIT licensed.
