# Eric Cockpit+ · Personal Fork

[![Release](https://img.shields.io/github/v/release/ericxie777/idrive7-cockpit-plus?label=Release&color=2b7de9)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Downloads](https://img.shields.io/github/downloads/ericxie777/idrive7-cockpit-plus/total?label=Downloads&color=1f9d55)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Discussions](https://img.shields.io/github/discussions/ericxie777/idrive7-cockpit-plus?label=Discussions)](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)
[![Issues](https://img.shields.io/github/issues/ericxie777/idrive7-cockpit-plus?label=Issues)](https://github.com/ericxie777/idrive7-cockpit-plus/issues)
[![License](https://img.shields.io/github/license/ericxie777/idrive7-cockpit-plus)](LICENSE)

Personal derivative of [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus) (based on upstream `v0.10.12`), maintained by [ericxie777](https://github.com/ericxie777) for **2022 BMW X6 G06 30i (iDrive 7 · MGU + KOMBI4)**.

All original author attributions (**Hyperionism / 国境线**), [LICENSE](LICENSE) (`GPL-3.0-only`), and [NOTICE](NOTICE) terms are preserved. Unmodified upstream components are reused as-is without recompilation.

[中文说明](README.md) · [Issues](https://github.com/ericxie777/idrive7-cockpit-plus/issues) · [Discussions](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)

**Current release [eric-v0.10.12-r2](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.12-r2)** · MGU Store `0.10.1202` · [Store catalog](https://github.com/ericxie777/idrive7-cockpit-plus/releases/download/catalog/catalog.json)

## Real In-Car Photos (2022 BMW X6 G06 30i · `eric-v0.10.10-r8`)

| Day In-Car (Auto White Translucent Plates + 1B Unified Speed Card + Tapered Divider + Crisp Text) | Night In-Car (Auto Dark Translucent Plates + 1B Unified Speed Card + `2 px` Lane Card + Clean Media) |
| --- | --- |
| ![Day in-car photo](docs/images/eric/realcar-day.jpg) | ![Night in-car photo](docs/images/eric/realcar-night.jpg) |

## Software-Rendered Visual Preview (`eric-v0.10.10-r11`)

| Day FullView (Auto Light Plates + 1B Unified Speed Card + Option A Brake Bar + Borderless Junction) | Night FullView (Auto Dark Plates + 1B Unified Speed+Gear Card + Hidden Idle Brake Bar + Borderless Junction) |
| --- | --- |
| ![Day FullView preview](docs/images/eric/fullview-day.png) | ![Night FullView preview](docs/images/eric/fullview-night.png) |

*Note: The top pair are real in-car photographs on a 2022 BMW X6 G06; all other previews below are software-rendered directly by the project's actual rendering code with simulated map and guidance data. Always verify in-car layering and OEM safety yield behavior while parked.*

## Fork Customizations on Hyperionism v0.10.12

1. **Expanded G06 FullView Map & C∞ Smooth 1:1 BMW Optical Light-Pipe Bezel (`cluster-render 2.9.24`)**:
   - **C∞ two-piece 5th-order polynomial SDF (`mask_mode=4`)**: Fitted to 12-point `CAL1` G06 homography calibration and pixel-traced OEM bezel centerline (`0.485 px` normal RMS, zero polygonal facets), using host rect `(64, 22, 1784, 632)` with cruise-marker masking and the original sampling rect `(72, 22, 1776, 632)` (`y <= 654`, keeping bottom gear/temperature regions untouched).
   - **Thin cool-white core and dark gray rim**. The GPU renders a `#EFF6FF` core and a `#2B3441` rim that fades into the black skirt. The locally widened cruise-marker mask stays along the left scale.
   - **4 selectable map host modes**: **Expanded FullView + Optical Light-Pipe Bezel (default, `mask_mode=4`)**, **Classic FullView Map (`mask_mode=1`)**, **Center Small Map**, and **Pure Stock Map**.
   - **Fail-closed capability negotiation**: Adds `host_mask_bezel=1` negotiation, automatically falling back to `native` if mask shaders fail or mismatch.
2. **Unified Typography & Chinese Distance Unit Localization**:
   - Adds `map_semibold` (`0.009`) and `map_medium` (`0.004`) vector families with CJK fallback in `bmw_font.js`, unified across speed, below-speed vitals, gear badge, corner metrics, turn card, ETA pill, and media cards.
   - Localizes Chinese navigation distance units (`米 / 公里 / 英里 / 码 / 英尺`; Traditional `公尺 / 碼`) across cluster guidance, ETA pill, and HUD.
3. **Adaptive Day/Night Card Theme & Clear Borderless Plates**:
   - Adds a 3-mode **Card theme mode** (`Auto` default / `Day` / `Night`) on top of the existing 4 plate opacity levels (`outline_only`, `glass_light`, `glass_frost`, `glass`, plus `none`). In `Auto` mode, follows live `cockpit-fullview` map theme detection: daytime switches to crisp white translucent plates (`45% / 66% / 78% / 91%`) with dark charcoal text/arrows (`#141c28`), while nighttime keeps pure black translucent plates (`11% / 28% / 41% / 58%`) with white text/arrows across the speed card, turn card, `2 px` lane sub-card, and ETA pill.
   - Refactors `paintNaturalGlassPlate` (`inset = 0`) to remove all borders, top white-fog sheen (`sheenPeak`), and outer shadow stacks; preserves warning red/amber, EV cyan, and ICE media progress bar styling.
4. **Navigation Main/Sub Cards, Bold Geometric Arrows & Centered ETA**:
   - Unifies turn-card and compact lane-card arrows with bold geometric paths (`drawPanelDirection` / `panelArrowPath` / `panelPolygon` / `panelBold` roundabout).
   - Centered `400×110` turn card with a true **`2 px` gap** attached `400×44` native-first lane sub-card (Amap vision fallback) and a centered ETA pill with whitespace separators. Standard cluster-panel ETA uses `400×42 px`, `23 px` type, and an `18 px` radius. Other size presets keep their existing scale factors.

   ![Navigation main card with 2 px attached lane sub-card (day auto light / night auto dark plates)](docs/images/eric/nav-lane-cards.png)

5. **1B Unified Compact Rounded Speed Card & Option A Brake Force Bar**:
   - Replaces legacy speed layouts with a compact rounded speed card matching the turn-card & junction-card design language (**`176×132` Compact / `196×148` Standard default / `216×162` Large**), vertically centered as a unified 1B card at `cy = 364` to balance the right-side media widget.
   - **1B seamless `0 px` unified extension**: When 1–2 lines of below-speed telemetry (`77757 km` / `1850 RPM +0.40 BAR`) or below-speed gear (`D4`) are enabled, the card extends seamlessly downward at a `0 px` join with a subtle `1 px` hairline divider and auto-fit typography.
   - **Option A friction brake bar**: Replaces the 20-segment boxy bar and idle grey slots with a sleek continuous rounded amber→orange→red gradient bar (bright red on ABS) that stays completely hidden when off the brake and appears smoothly only while braking.

   ![Compact rounded speed card: 160×120 / 176×132 / 196×148 sizes across day & night themes](docs/images/eric/speed-card-sizes.png)

   ![1B unified speed card with day 2-line telemetry and night gear extension](docs/images/eric/speed-below-gear.png)

6. **Borderless Right-BC Junction Card & Media Backdrop Lock**:
   - `_paintRightJunction` removes outer/inner borders in favor of sub-pixel anti-aliased borderless rounded corners (`r = 18 px`).
   - Forces `mediaBackdrop` OFF and greys out/locks the menu toggle whenever `mapHostMode === 'fullview_dials'`.

   ![CarPlay split-screen extracted 3D junction rendered with borderless r=18 rounded corners](docs/images/eric/junction-borderless.png)

7. **CarPlay Split-Screen (Dashboard) Vision & 1s Day/Night Detection (`cockpit-fullview 1.2.30`)**:
   - Adds `findAdaptiveJunctionInDashboardCard()` using two-tone header+body sampling and four-edge dynamic trimming to extract 2D/3D junctions from CarPlay Dashboard cards for HUD and Right-BC display.
   - Updates `classifyMapTheme()` to **1-second (`1000 ms` + 2 consecutive frames)** debounced day/night map theme classification for snappy automatic card theme switching.
8. **Menu Cleanup, Upstream Component Reuse & CI Automation**:
   - Removes redundant menu items (`speedFontStyle`, `belowSpeedPlate`, `mapBezelFeather*`, `turnCardAlign`, `clusterCidLaneScale`) and automatically hides hybrid/EV-only settings (`hvSocGauge`, `iceChargeBar`, `evEffUnit`) on pure ICE vehicles.
   - Reuses verified upstream `v0.10.12` packages (`waze-on-cluster 2.9.19` and `robertn_waze_cluster 0.7.1`) via `release/reuse_upstream.py`. This release builds `cluster-render 2.9.24` and reuses the verified r1 `cockpit-fullview 1.2.30` package.
   - Adds `eric-check.yml` (automated unit/syntax checks) and daily `upstream-sync.yml` (upstream release tracking).

## What’s New in eric-v0.10.12-r2

The G06 FullView bezel uses a thin cool-white core and a dark gray rim. The map sampling area and left-side cruise-marker masking carry over from r1.

### Changes carried forward from r1

- Syncs the upstream M-cluster adaptation and drive-mode pause settings, plus improvements to BC page switching, CarPlay vision, and moving-map uploads. [Upstream v0.10.12 notes](docs/releases/v0.10.12.md)
- Keeps the r13 defaults, G06 cold-white bezel and left-side cruise-marker masking. When the speed card shows RPM, the gear follows it. The Standard cluster-panel ETA pill uses `400×42 px`, `23 px` type, and an `18 px` radius.
- Linux application and native `cluster-render` tests passed. In-car G06 cruise-marker coverage at set speeds of 50–70 km/h is pending verification.

## Feedback & Community

- Report bugs, vehicle fitment issues, or UI suggestions via [GitHub Issues](https://github.com/ericxie777/idrive7-cockpit-plus/issues) (include vehicle model/year, iDrive 7 version, Cockpit+ release tag, and photos if possible).
- Share in-car photos, setups, or general questions in [GitHub Discussions](https://github.com/ericxie777/idrive7-cockpit-plus/discussions).

## Releases & Versioning

- Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV` (starting at `r1` per upstream release).
- MGU Store app versions encode as `MAJOR.MINOR.(PATCH*100+REV)` (`REV` 1–99). Current release: **`eric-v0.10.12-r2`** (MGU **`0.10.1202`**).
- Always install and verify while parked. See [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
