# Eric Cockpit+ · Personal Fork

Personal derivative of [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus) (based on upstream `v0.10.10`), maintained by [ericxie777](https://github.com/ericxie777) for **2022 BMW X6 G06 30i (iDrive 7 · MGU + KOMBI4)**.

All original author attributions (**Hyperionism / 国境线**), [LICENSE](LICENSE) (`GPL-3.0-only`), and [NOTICE](NOTICE) terms are preserved. Unmodified upstream components are reused as-is without recompilation.

[中文说明](README.md)

## Visual Preview

| Day FullView (8 px Metallic Bezel + Circle Speed + Clear Plates) | Night FullView (8 px Metallic Bezel + Circle Speed + Clear Plates) |
| --- | --- |
| ![Day FullView preview](docs/images/eric/fullview-day.png) | ![Night FullView preview](docs/images/eric/fullview-night.png) |

![Minimal circular digital speed card: 160 / 180 / 200 px sizes and plate opacities](docs/images/eric/circle-speed-sizes.png)

![Navigation main card with 2 px attached lane sub-card (day / night clear borderless plates)](docs/images/eric/nav-lane-cards.png)

*Software-rendered previews generated directly by the project's rendering code with simulated map and guidance data; not in-car photographs.*

## Key Modifications Over Upstream Hyperionism v0.10.10

1. **Expanded G06 FullView Map & 1:1 Pixel-Traced 8 px Closed Metallic Silver Bezel (`cluster-render 2.9.19`)**:
   - 4-segment analytical BMW CAD contour (`mask_mode=4`, fitted to 12-point `CAL1` G06 calibration photos at `1.17 px` RMS) expanding map coverage cleanly over the OEM inner gauge ring and outer white bezel using an exact `13:12` isotropic host `(76, 26, 1768, 624)`.
   - Continuous 8 px brushed metallic silver ring rendered directly in GLSL with 3D specular ridge and perimeter sheen, seamlessly closed at top and bottom with zero extra RAM/IPC overhead and strict `GEAR_WIN` (`y >= 646`) zero-pixel clearance (`wy <= 645.7`).
   - Provides 4 selectable map display modes: **Expanded FullView + Metallic Bezel (default, `mask_mode=4`)**, **Classic FullView Map (`mask_mode=1`)**, **Center Small Map**, and **Pure Stock Map**.
   - Adds `host_mask_bezel=1` capability negotiation and fail-closed refusal falling back to `native` if mask shaders are unavailable; removes legacy map feather menu controls.
2. **Minimal Circular Digital Speed Card**:
   - Replaces the legacy rectangular speed box with a clean circular speed card showing only enlarged speed digits and unit (`km/h`), selectable in **`160 px (Small)` / `180 px (Standard, default)` / `200 px (Large)`**.
   - Removes the redundant `Speed font style` menu item.
3. **Clear Borderless Card Plates & Harmonized Navigation UI**:
   - Removes borders, top white-fog sheen, and outer shadow stacks from all translucent plate options (`glass_light`, `glass_frost`, `glass`, `outline_only`) for crystal-clear pure-black tints on both day and night maps.
   - Centered `400×110` turn card with an attached `400×44` native-first lane sub-card (`2 px` gap), unified turn/lane arrows, whitespace-only centered ETA pill, and unified map typography.
   - Adaptive CarPlay Split-Screen (Dashboard) 2D/3D junction extraction (`cockpit-fullview 1.2.27`) with dynamic four-edge margin trimming for HUD and Right-BC display.
4. **Upstream Component Reuse**:
   - Only modified `cluster-render` (`2.9.19`) and `cockpit-fullview` (`1.2.27`) are bumped and built in CI.
   - `waze-on-cluster 2.9.19` and `robertn_waze_cluster 0.7.1` remain unchanged and reused from upstream `v0.10.10`.

## Releases & Versioning

- Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV` (starting at `r1` per upstream release).
- MGU Store app versions encode as `MAJOR.MINOR.(PATCH*100+REV)` (`REV` 1–99). Current release: **`eric-v0.10.10-r4`** (MGU **`0.10.1004`**).
- Always install and verify while parked. See [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
