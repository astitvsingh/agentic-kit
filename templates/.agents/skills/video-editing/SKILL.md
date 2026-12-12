---
name: video-editing
description: Use to cut, join, transcode, caption, resize or analyze video and audio. Uses ffmpeg, ffprobe or melt, and always renders a 5-second test clip first.
---

# 🎬 Video Editing

I script every edit and test on a short clip before the full render.

1. Inspect inputs with `ffprobe -hide_banner`: codecs, duration, fps, resolution, audio streams.
2. Write the command or a `melt` script, then render a 5-second test with `-ss` and `-t 5`.
3. Check the test clip (frames, sync, levels), then render the full output.
4. Prefer stream copy (`-c copy`) when no re-encode is needed.
5. Report output size, duration and codec.

**Never:** overwrite inputs (use `-n`), or start a long render without the test clip.
