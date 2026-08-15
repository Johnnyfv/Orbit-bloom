# Orbit Bloom — Living Field v5

A zero-build GitHub Pages generative-art instrument inspired by the supplied harmonic-field references.

## New in v5

- **10 geometry worlds** — Petal Bloom, Coil Sun, Atomic Weave, Ripple Crown, Gravity Knot, DNA Halo, Möbius Veil, Lissajous Nebula, Crystal Cage, and Raw Field.
- **Raw Field is excluded from Journey mode only.** It remains fully available from the preset/geometry controls and through Switch World.
- **Cleaner Journey transitions.** The old full-scene crossfade has been replaced with a three-stage transition: the source collapses into a luminous harmonic portal, the portal carries the color/energy handoff, and the destination grows out of the same point. Long trail memory is temporarily shortened during the handoff so the old world does not linger and then vanish.
- **Preset defaults normalized.** Every authored style except Raw Field starts with all style controls at exactly 50% of their slider range. Morph Speed and Auto Orbit start at their maximum values for every style, including Raw Field. Raw Field keeps its original formula-specific tuning for the remaining controls.
- **Journey uses the real preset defaults.** It no longer secretly mutates the next world's sliders during the transition, which makes handoffs more consistent and much smoother.

## Geometry worlds

1. Petal Bloom
2. Coil Sun
3. Atomic Weave
4. Ripple Crown
5. Gravity Knot
6. DNA Halo — interlaced toroidal helices
7. Möbius Veil — one-sided ribbon threads
8. Lissajous Nebula — nested 3D harmonic loops
9. Crystal Cage — faceted geodesic shell
0. Raw Field — the original spherical F(n,t) interpretation

## Living-field controls

- **Drift** toggles Journey mode.
- **Switch World** jumps to a different geometry engine immediately; unlike Journey, it can still land on Raw Field.
- Touch/hold inside the form to attract filaments.
- Flick to inject angular momentum.
- Pinch to open the geometry.
- Double-tap to launch a shockwave.
- Enable **Singularity** and drag the black core to reposition it.

## Desktop shortcuts

- `Space` — pause / play
- `R` — switch world
- `D` — Journey mode
- `G` — singularity
- `C` — recenter camera
- `S` — save frame
- `H` — hide UI
- `1`–`9` — authored geometry worlds
- `0` — Raw Field

## Deploy to GitHub Pages

1. Replace the contents of your existing Pages repo with the contents of this folder.
2. Commit and push.
3. GitHub Pages can continue to deploy from the repository root.
4. The service-worker cache is bumped to `orbit-bloom-living-v5`, and the app loads `app-v5.js` + `styles-v5.css`, so existing phones should refresh onto this build.

No build step or external dependency is required.
