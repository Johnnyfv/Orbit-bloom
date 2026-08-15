# Orbit Bloom — Living Field v4

A zero-build GitHub Pages generative-art instrument inspired by the supplied harmonic-field references. v4 adds four major systems on top of the six independent geometry engines.

## New in v4

- **Journey mode / Drift** — Orbit Bloom automatically evolves from one geometry world into another. Transitions crossfade, rotate, contract, expand, and shift palette instead of hard-cutting between presets. World duration and morph overlap are adjustable.
- **Direct touch physics** — touch the form itself. Hold to attract nearby filaments, drag through the artwork to bend it, flick to inject angular momentum, pinch to physically open the geometry, and double-tap to emit a harmonic shockwave.
- **Spectral color physics** — color now responds to spatial position, 3D depth, and apparent motion. Fast/deep regions create chromatic caustics on top of the line gradients.
- **Singularity** — enable a movable black hole that gravitationally lenses every geometry engine. It includes orbit capture, an event horizon, photon ring, accretion rings, and chromatic lens glow. Drag the black core to move it.

## iPhone controls

- **Drift** toggles Journey mode.
- **Switch** jumps to a different geometry engine immediately.
- **Touch/hold inside the form** sculpts and attracts the field.
- **Flick** adds rotational momentum.
- **Pinch** opens the geometry and applies a smaller camera zoom.
- **Double-tap** launches a shockwave.
- With **Singularity** enabled, touch and drag the black core to reposition it.

The bottom-sheet controls contain Journey duration, morph overlap, touch gravity, spectral energy, black-hole gravity, and event-horizon size.

## Desktop shortcuts

- `Space` — pause / play
- `R` — switch world
- `D` — Journey mode
- `G` — singularity
- `C` — recenter camera
- `S` — save frame
- `H` — hide UI
- `1`–`6` — choose a geometry engine

## Deploy to GitHub Pages

1. Replace the contents of your existing Pages repo with the contents of this folder.
2. Commit and push.
3. GitHub Pages can continue to deploy from the repository root.
4. The service-worker cache name is bumped to `orbit-bloom-living-v4`, and the app now loads `app-v4.js` + `styles-v4.css`, so existing phones should pick up the new build instead of remaining stuck on v3 assets.

No build step or external dependency is required.
