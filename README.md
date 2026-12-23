<p align="center">
  <img src="media/hero.webp" width="100%" alt="1,600 blocks spell INSANE, MOTION and GRAPHICS, turning into an ocean, three towers and a galaxy in between">
</p>

<h3 align="center">Every skill I use to make motion graphics with Claude</h3>

<p align="center">
  Every moving picture on this page is code. Claude wrote it with the skills below.<br>
  By <a href="https://www.instagram.com/ik_builds">@ik_builds</a>
</p>

<br>

<img src="media/heading-install.webp" width="100%" alt="Install">

Open Claude Code and paste this:

```text
Set up https://github.com/biv0711/insane-motion-graphics for me. Read the README, install the skills and tools in the list, and ask me before each install.
```

Or add my four skills by hand:

```bash
npx skills add biv0711/insane-motion-graphics
```

<br>

<img src="media/heading-skills.webp" width="100%" alt="The skills">

<table>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/heygen-com/hyperframes"><img src="media/hyperframes.webp" width="100%" alt="A flip board changing from HYPER to FRAMES"></a>
<h3>HyperFrames</h3>
Text, cards, captions and overlays.<br><br>
<code>npx skills add heygen-com/hyperframes</code><br><br>
<a href="https://github.com/heygen-com/hyperframes">Get it</a>
</td>
<td width="50%" valign="top">
<a href="skills/motion-director"><img src="media/motion-director.webp" width="100%" alt="A clapperboard snapping shut"></a>
<h3>Motion Director</h3>
Claude plans the film, checks its own frames and fixes the weak shots.<br><br>
<a href="skills/motion-director">In this repo</a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://x.com/atlastwts/status/2135113217105895428"><img src="media/atlas-motion.webp" width="100%" alt="A spinning globe made of blocks"></a>
<h3>Atlas Motion</h3>
Product launch films in code, by Atlas.<br><br>
<a href="https://x.com/atlastwts/status/2135113217105895428">Original post by @atlastwts</a>
</td>
<td width="50%" valign="top">
<a href="skills/blender-film"><img src="media/blender.webp" width="100%" alt="A paper city rising out of the ground"></a>
<h3>Blender</h3>
Real 3D scenes with real light.<br><br>
<code>uvx mcp-for-blender setup</code><br><br>
<a href="https://www.blender.org/download/">Blender</a> · <a href="https://github.com/ahujasid/mcp-for-blender">MCP for Blender</a> · <a href="skills/blender-film">My paper city skill</a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://ffmpeg.org/download.html"><img src="media/ffmpeg.webp" width="100%" alt="A clip lifts out of a film strip and the ends join"></a>
<h3>FFmpeg</h3>
Cuts, joins and exports video.<br><br>
<code>brew install ffmpeg</code><br><br>
<a href="https://ffmpeg.org/download.html">Get it</a>
</td>
<td width="50%" valign="top">
<a href="skills/captions"><img src="media/whisper.webp" width="100%" alt="A sound wave turning into the word HELLO"></a>
<h3>Whisper</h3>
Turns speech into timed captions.<br><br>
<a href="https://github.com/openai/whisper">Whisper</a> · <a href="skills/captions">My captions skill sets it up</a>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="https://github.com/Leonxlnx/earshot"><img src="media/earshot.webp" width="100%" alt="A block lands and a ripple spreads across the floor"></a>
<h3>Earshot</h3>
Lets Claude check sound and make sound effects.<br><br>
<code>npx skills add Leonxlnx/earshot</code><br><br>
<a href="https://github.com/Leonxlnx/earshot">Get it</a>
</td>
<td width="50%" valign="top">
<a href="skills/watch-reference"><img src="media/yt-dlp.webp" width="100%" alt="A play button breaking into a sheet of frames"></a>
<h3>YT-DLP</h3>
Saves a reference video so Claude can study it.<br><br>
<code>brew install yt-dlp</code><br><br>
<a href="https://github.com/yt-dlp/yt-dlp">Get it</a> · <a href="skills/watch-reference">My reference skill</a>
</td>
</tr>
</table>

The `brew` commands are for a Mac. You also need [Node.js](https://nodejs.org) 22.19 or newer and [uv](https://docs.astral.sh/uv/getting-started/installation/).

<br>

<img src="media/heading-use.webp" width="100%" alt="Use it">

Give Claude a video you love and paste this:

```text
Watch this video: <link>

Use the motion-director skill to make a launch video for <your product> with the same energy.
Look at your own frames, name the three weakest moments, rebuild them, and repeat at least twice.
Show me the draft before the final render.
```

Borrow the pace and the movement. Use your own logo, footage, words and music.

<br>

<a href="skills/blender-film"><img src="media/city-wide.webp" width="100%" alt="A paper city springs up around one red tower"></a>

<p align="center"><sub>One Python file, rendered in Blender: <a href="skills/blender-film/scripts/paper_city.py">paper_city.py</a>. The code for everything else on this page is in <a href="art">art</a>.</sub></p>

## Credits

HyperFrames, Atlas Motion, Blender, MCP for Blender, FFmpeg, Whisper, Earshot and yt-dlp belong to their creators and keep their own licenses. The four skills and the art in this repo are MIT licensed.
