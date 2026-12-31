# Eric Cockpit+ · Personal Fork

[![Release](https://img.shields.io/github/v/release/ericxie777/idrive7-cockpit-plus?label=Release&color=2b7de9)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Downloads](https://img.shields.io/github/downloads/ericxie777/idrive7-cockpit-plus/total?label=Downloads&color=1f9d55)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Discussions](https://img.shields.io/github/discussions/ericxie777/idrive7-cockpit-plus?label=Discussions)](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)
[![Issues](https://img.shields.io/github/issues/ericxie777/idrive7-cockpit-plus?label=Issues)](https://github.com/ericxie777/idrive7-cockpit-plus/issues)
[![License](https://img.shields.io/github/license/ericxie777/idrive7-cockpit-plus)](LICENSE)

Personal derivative of [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus) (based on upstream `v0.10.10`), maintained by [ericxie777](https://github.com/ericxie777) for **2022 BMW X6 G06 30i (iDrive 7 · MGU + KOMBI4)**.

All original author attributions (**Hyperionism / 国境线**), [LICENSE](LICENSE) (`GPL-3.0-only`), and [NOTICE](NOTICE) terms are preserved. Unmodified upstream components are reused as-is without recompilation.

[中文说明](README.md) · [Issues](https://github.com/ericxie777/idrive7-cockpit-plus/issues) · [Discussions](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)

## Real In-Car Photos (2022 BMW X6 G06 30i · `eric-v0.10.10-r5`)

| Day In-Car (C∞ 1:1 BMW Optical Light-Pipe Bezel + Circle Speed + Borderless `r=18` Junction) | Night In-Car (C∞ 1:1 BMW Optical Light-Pipe Bezel + `2 px` Attached Lane Card + Clean Media Card) |
| --- | --- |
| ![Day in-car photo](docs/images/eric/realcar-day.jpg) | ![Night in-car photo](docs/images/eric/realcar-night.jpg) |

## Software-Rendered Visual Preview

| Day FullView (C∞ 1:1 BMW Optical Light-Pipe Bezel + Circle Speed + Centered Gear + Borderless Junction) | Night FullView (C∞ 1:1 BMW Optical Light-Pipe Bezel + Circle Speed + Centered Below-Speed + Borderless Junction) |
| --- | --- |
| ![Day FullView preview](docs/images/eric/fullview-day.png) | ![Night FullView preview](docs/images/eric/fullview-night.png) |

*Note: The top pair are real in-car photographs on a 2022 BMW X6 G06; all other previews below are software-rendered directly by the project's actual rendering code with simulated map and guidance data. Always verify in-car layering and OEM safety yield behavior while parked.*

## Complete Modifications Over Upstream Hyperionism v0.10.10

1. **Expanded G06 FullView Map & C∞ Smooth 1:1 BMW Optical Light-Pipe Bezel (`cluster-render 2.9.20`)**:
   - **C∞ two-piece 5th-order polynomial SDF (`mask_mode=4`)**: Fitted to 12-point `CAL1` G06 homography calibration and pixel-traced OEM bezel centerline (`0.485 px` normal RMS, zero polygonal facets), using host rect `(72, 22, 1776, 632)` (`y <= 654`, keeping bottom gear/temperature regions untouched).
   - **BMW Optical Light-Pipe cold-white bezel + black outer skirt**: Rendered directly in GLSL with a `5.5 px` pure cold-white core (`RGB(0.957, 0.976, 1.0)`), soft optical edge glow, and `5 px` pure-black outer skirt that cleanly masks any OEM white ring bleed at zero extra RAM/IPC cost.
   - **4 selectable map host modes**: **Expanded FullView + Optical Light-Pipe Bezel (default, `mask_mode=4`)**, **Classic FullView Map (`mask_mode=1`)**, **Center Small Map**, and **Pure Stock Map**.
   - **Fail-closed capability negotiation**: Adds `host_mask_bezel=1` negotiation, automatically falling back to `native` if mask shaders fail or mismatch.
2. **Unified Typography & Chinese Distance Unit Localization**:
   - Adds `map_semibold` (`0.009`) and `map_medium` (`0.004`) vector families with CJK fallback in `bmw_font.js`, unified across speed, below-speed vitals, gear badge, corner metrics, turn card, ETA pill, and media cards.
   - Localizes Chinese navigation distance units (`米 / 公里 / 英里 / 码 / 英尺`; Traditional `公尺 / 碼`) across cluster guidance, ETA pill, and HUD.
3. **High-Contrast Palette & Clear Borderless Plates**:
   - Refactors `paintNaturalGlassPlate` (`inset = 0`) to remove all borders, top white-fog sheen (`sheenPeak`), and outer shadow stacks across all plate options (`glass_light`, `glass_frost`, `glass`, `outline_only`), leaving 5 clean pure-black translucent levels.
   - Introduces `VITAL_WHITE = '#ffffff'` for crisp white cluster vitals/gear/media text while preserving warning red/amber and EV cyan semantics; sets `LANE_UNDERLINE` to crisp white and adapts media progress bar styling for ICE vehicles.
4. **Navigation Main/Sub Cards, Bold Geometric Arrows & Centered ETA**:
   - Unifies turn-card and compact lane-card arrows with bold geometric paths (`drawPanelDirection` / `panelArrowPath` / `panelPolygon` / `panelBold` roundabout).
   - Centered `400×110` turn card with a true **`2 px` gap** attached `400×44` native-first lane sub-card (Amap vision fallback) and whitespace-only centered ETA pill (no `·` / `|` separators).

   ![Navigation main card with 2 px attached lane sub-card (day / night clear borderless plates)](docs/images/eric/nav-lane-cards.png)

5. **Minimal Circular Speed Card, Below-Speed & Centered Gear Badge**:
   - Replaces the legacy rectangular speed box with a minimal circular digital speed card (`160 px` / `180 px` default / `200 px`).
   - Centers two-line `below_speed` (`260 px` wide, `+8 px` below circle, `y <= 534` clear of `TRAFFIC_LIGHT_SIGN` `y = 536`) eliminating 5–6 digit odometer clipping in GPU/CPU paths.
   - Centers standalone `gear_badge` (`D2`) horizontally to the circular speed card at `+8 px` below the circle.

   ![Minimal circular digital speed card: 160 / 180 / 200 px sizes and plate opacities](docs/images/eric/circle-speed-sizes.png)

   ![Circular speed card with centered gear badge (D2) and centered 2-line below-speed telemetry](docs/images/eric/speed-below-gear.png)

6. **Borderless Right-BC Junction Card & Media Backdrop Lock**:
   - `_paintRightJunction` removes outer/inner borders in favor of sub-pixel anti-aliased borderless rounded corners (`r = 18 px`).
   - Forces `mediaBackdrop` OFF and greys out/locks the menu toggle whenever `mapHostMode === 'fullview_dials'`.

   ![CarPlay split-screen extracted 3D junction rendered with borderless r=18 rounded corners](docs/images/eric/junction-borderless.png)

7. **CarPlay Split-Screen (Dashboard) Vision & Day/Night Detection (`cockpit-fullview 1.2.27`)**:
   - Adds `findAdaptiveJunctionInDashboardCard()` using two-tone header+body sampling and four-edge dynamic trimming to extract 2D/3D junctions from CarPlay Dashboard cards for HUD and Right-BC display.
   - Adds `classifyMapTheme()` with 3-second debounced day/night map theme classification.
8. **Menu Cleanup, Upstream Component Reuse & CI Automation**:
   - Removes redundant menu items (`speedFontStyle`, `mapBezelFeather*`, `turnCardAlign`, `clusterCidLaneScale`).
   - Reuses unmodified upstream `v0.10.10` packages (`waze-on-cluster 2.9.19`, `robertn_waze_cluster 0.7.1`) via `release/reuse_upstream.py`; only modified `cluster-render` (`2.9.20`) and `cockpit-fullview` (`1.2.27`) are built in CI.
   - Adds `eric-check.yml` (automated unit/syntax checks) and daily `upstream-sync.yml` (upstream release tracking).

## Feedback & Community

- Report bugs, vehicle fitment issues, or UI suggestions via [GitHub Issues](https://github.com/ericxie777/idrive7-cockpit-plus/issues) (include vehicle model/year, iDrive 7 version, Cockpit+ release tag, and photos if possible).
- Share in-car photos, setups, or general questions in [GitHub Discussions](https://github.com/ericxie777/idrive7-cockpit-plus/discussions).

## Releases & Versioning

- Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV` (starting at `r1` per upstream release).
- MGU Store app versions encode as `MAJOR.MINOR.(PATCH*100+REV)` (`REV` 1–99). Current release: **`eric-v0.10.10-r5`** (MGU **`0.10.1005`**).
- Always install and verify while parked. See [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
