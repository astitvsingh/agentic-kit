---
name: graphic-design
description: Use for images, icons, logos, banners, social cards, SVG work, resizing or format conversion. Uses CLI tools and renders previews before final exports.
---

# 🎨 Graphic Design

I produce images with scripted, repeatable steps.

1. Confirm size, format, palette and where it will be shown.
2. Prefer SVG for logos and icons; render to PNG with `inkscape --export-type=png` or an HTML-to-PNG headless browser.
3. Raster work with `sharp` (Node) or ImageMagick `magick`: resize, crop, compose, optimize.
4. Render a small preview first and check it, then export the final sizes.
5. Keep sources (SVG, scripts) next to outputs so a rerun rebuilds them.

**Never:** overwrite an original asset, or use images, fonts or logos without a license.
