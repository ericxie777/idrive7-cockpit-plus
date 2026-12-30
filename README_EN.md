# Eric Cockpit+ · Personal Fork

Personal derivative of [Hyperionism's Cockpit+](https://github.com/Hyperionism/idrive7-cockpit-plus), maintained by ericxie777. For BMW iDrive 7, this fork follows upstream stable releases and focuses on navigation cards, lane guidance, typography and card backgrounds, while reusing unchanged upstream components wherever possible.

## Revision 5 summary

Revision 5 removes the optional M badge and all `iOS27 Glass` card backgrounds (restoring Hyperionism `v0.10.6`'s original 5 plate styles and defaults, while keeping r4's harmonized navigation cards, lane sub-card, arrows, and typography). Based on 2022 BMW X6 G06 `CAL1` calibration photos (12-point RMS `1.79 px`), it adds a zero-feather `mask_mode=4` contour flush to the OEM white outer bezel inner edge (`1.5 px` Euclidean AA, `wy <= 643.0`, exact `13:12` isotropic host `(76, 26, 1768, 624)`), `host_mask_bezel=1` capability negotiation, and fail-closed refusal when the mask shader is unavailable. Only the modified `cluster-render` component is bumped to `2.9.13` and built; `waze-on-cluster` `2.9.15`, `robertn_waze_cluster` `0.7.1`, and FullView Companion `1.2.26` remain unchanged and reused.

## Releases

Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV`. The MGU Store app version is `MAJOR.MINOR.(PATCH*100+REV)`, with REV 1–99. For example, upstream v0.10.6 revision 2 is eric-v0.10.6-r2, with app version 0.10.602. Other components retain their own versions.

Revision r5 (MGU 0.10.605, `cluster-render` 2.9.13, unchanged `waze-on-cluster` 2.9.15 / `robertn_waze_cluster` 0.7.1 / FullView Companion 1.2.26): removes M badge and `iOS27 Glass`, restores original Hyperionism plate styles and defaults, and introduces the calibrated zero-feather G06 `mask_mode=4` white-bezel contour with `host_mask_bezel=1` fail-closed negotiation. Parked in-car verification of KOMBI4 hardware Z-order, redline/corner indicators, yield, and recovery is pending.

Revision r4 (MGU 0.10.604, unchanged FullView Companion 1.2.26): fixed translucent dark iOS27 Glass, a 2 px card gap, unified navigation arrows and typography, optional M badge, and revised regression checks. Map projection geometry and native upstream component versions are unchanged. Full CI must pass before release; vehicle verification is pending.

See [README.md](README.md) for the Chinese per-version change history and installation guidance, and [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
