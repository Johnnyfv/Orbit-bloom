# Orbit Bloom — Geometry Worlds Edition

A zero-build, iPhone-first GitHub Pages generative-art playground inspired by the supplied `F(n,t)` references.

## What changed in v3

The original build routed every preset through one spherical field renderer, so different presets could collapse into the same bright center-burst. This version uses **six independent geometry engines**. Switching worlds changes the actual path construction, not just color and parameter values.

1. **Petal Orbits** — closed loops that return to a shared origin, modeled after reference 1.
2. **Coil Sun** — radial corkscrews / chained loops, modeled after reference 2.
3. **Atomic Weave** — hypotrochoid lace with a hollow center, modeled after reference 3.
4. **Ripple Crown** — concentric interference rings plus radial filaments.
5. **Gravity Knot** — a real 3D torus-knot ribbon with braided parallel strands.
6. **Raw Field** — the original spherical interpretation of `F(n,t)`, now isolated as one optional family.

The **Switch** action deliberately chooses a *different* geometry world from the current one before randomizing it, so consecutive results are structurally different.

## iPhone-first features

- Safe-area layout for Dynamic Island, notches, and the Home indicator.
- Thumb-friendly bottom dock: **Switch, Pause/Play, Controls, Share**.
- Native-feeling bottom-sheet controls; swipe its header down to dismiss.
- One-finger orbit, pinch-to-zoom, and double-tap recentering.
- Adaptive render fidelity designed to keep the six engines responsive on iPhone.
- iOS Share Sheet image export.
- Add-to-Home-Screen metadata, app icons, standalone mode, and offline caching.
- Dynamic viewport sizing for Safari's expanding/collapsing browser chrome.

## Deploy to GitHub Pages

1. Put the **contents of this folder** at the repository root.
2. Commit and push.
3. In GitHub: **Settings → Pages → Deploy from a branch**.
4. Choose your default branch and `/ (root)`.
5. Reload the published page once after deployment so the v3 service worker replaces the older cached build.

For the most immersive iPhone experience, open the site in Safari and use **Share → Add to Home Screen**.

## Gestures & shortcuts

On iPhone: drag to orbit, pinch to zoom, double-tap to recenter, and use **Switch** to jump to a different geometry family.

On desktop: drag to orbit, wheel to zoom, `Space` to pause, `R` to switch worlds, `S` to save, `H` to hide/show UI, and number keys `1–6` to select the six worlds.

No build step or external dependency is required.
