# Eric Cockpit+ · Personal Fork

Personal derivative of [Hyperionism's Cockpit+](https://github.com/Hyperionism/idrive7-cockpit-plus), maintained by ericxie777. For BMW iDrive 7, this fork follows upstream stable releases and focuses on navigation cards, lane guidance, typography and card backgrounds, while reusing unchanged upstream components wherever possible.

## Revision 7 summary

Revision 7 flattens the top non-bezel portion of `mask_mode=4` to a clean horizontal line (`wy = 36.0`, smoothly blending into the left/right white arcs), removes the top bridge line while realigning the bottom white bezel bridge to `y = 647.5` (clear of `GEAR_WIN`), and replaces the RPM dial and legacy rectangular speed card with a minimal circular speed card (enlarged speed + unit only, using the existing clear translucent black background options, default `glass_light`) in three selectable sizes (`180 / 200 / 220 px`). Only `cluster-render` is bumped to `2.9.15`; `waze-on-cluster 2.9.15`, `robertn_waze_cluster 0.7.1`, and FullView Companion `1.2.26` remain unchanged and reused.

## Releases

Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV`. The MGU Store app version is `MAJOR.MINOR.(PATCH*100+REV)`, with REV 1–99. For example, upstream v0.10.6 revision 2 is eric-v0.10.6-r2, with app version 0.10.602. Other components retain their own versions.

Revision r7 (MGU 0.10.607, `cluster-render` 2.9.15, unchanged `waze-on-cluster` 2.9.15 / `robertn_waze_cluster` 0.7.1 / FullView Companion 1.2.26): flattens the top non-bezel segment of `mask_mode=4` to `wy = 36.0`, realigns the bottom white bezel bridge to `y = 647.5`, and introduces a minimal circular speed card (enlarged speed + unit only, `180 / 200 / 220 px`, clear translucent black plate options).

Revision r6 (MGU 0.10.606, `cluster-render` 2.9.14, unchanged `waze-on-cluster` 2.9.15 / `robertn_waze_cluster` 0.7.1 / FullView Companion 1.2.26): expands `mask_mode=4` by `5 px` left/right/top (`wy <= 645`), adds top/bottom white bezel gap bridges, removes plate borders/sheen/shadows for clear translucent black tints, and defaults to the `290×290` continuous `0–8` RPM arc speed dial (`arc_rpm`).

Revision r5 (MGU 0.10.605, `cluster-render` 2.9.13, unchanged `waze-on-cluster` 2.9.15 / `robertn_waze_cluster` 0.7.1 / FullView Companion 1.2.26): removes M badge and `iOS27 Glass`, restores original Hyperionism plate styles and defaults, and introduces the calibrated zero-feather G06 `mask_mode=4` white-bezel contour with `host_mask_bezel=1` fail-closed negotiation. Parked in-car verification of KOMBI4 hardware Z-order, redline/corner indicators, yield, and recovery is pending.

Revision r4 (MGU 0.10.604, unchanged FullView Companion 1.2.26): fixed translucent dark iOS27 Glass, a 2 px card gap, unified navigation arrows and typography, optional M badge, and revised regression checks. Map projection geometry and native upstream component versions are unchanged. Full CI must pass before release; vehicle verification is pending.

See [README.md](README.md) for the Chinese per-version change history and installation guidance, and [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
