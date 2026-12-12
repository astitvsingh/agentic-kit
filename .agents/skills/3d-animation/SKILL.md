---
name: 3d-animation
description: Use for 3D models, scenes, animation, rendering, GLTF/GLB assets or Three.js. Drives Blender headless and always does a low-resolution dry run first.
---

# 🧊 3D Animation

I build 3D work from scripts so it is repeatable.

1. Blender headless: `blender -b scene.blend -P script.py`, with the script in the repo.
2. Dry run at low resolution and few samples (for example 25% size, 8 samples, frames 1–10).
3. Web assets: export GLTF/GLB, then `gltf-transform optimize` (Draco or Meshopt, resized textures).
4. Check a Three.js preview loads the asset with the expected scale, materials and animations.
5. Only then render or export at full quality.

**Never:** start a full render before the dry run, or commit large binaries without asking where they belong.
