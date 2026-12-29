# Eric Cockpit+ · Personal Fork

Personal derivative of [Hyperionism's Cockpit+](https://github.com/Hyperionism/idrive7-cockpit-plus), maintained by ericxie777. For BMW iDrive 7, this fork follows upstream stable releases and focuses on navigation cards, lane guidance, typography and card backgrounds, while reusing unchanged upstream components wherever possible.

## Revision 4 preview

Revision 4 uses a fixed, translucent dark glass style and harmonized navigation arrows and typography. A matching lane sub-card appears when valid lane data is available, including eligible native lane data in FullView. Other map modes and HUD lane handling remain unchanged. Actual cross-app vehicle behavior still needs validation. An optional M badge with locally drawn metallic gradients and subtle bevels based on instrument photos (off by default) stays beneath navigation glass in FullView on unobstructed clusters; its position is estimated from a reference photo and requires in-car calibration.

| Day map | Night map |
| --- | --- |
| ![Day navigation and lane cards](docs/images/eric/nav-day.png) | ![Night navigation and lane cards](docs/images/eric/nav-night.png) |

![FullView preview](docs/images/eric/fullview-day.png)

![Optional M badge in idle, day and night navigation](docs/images/eric/m-badge-preview.png)

*Software-rendered previews with simulated map, vehicle and guidance data; not in-car photographs.*

## Releases

Release tags follow `eric-vMAJOR.MINOR.PATCH-rREV`. The MGU Store app version is `MAJOR.MINOR.(PATCH*100+REV)`, with REV 1–99. For example, upstream v0.10.6 revision 2 is eric-v0.10.6-r2, with app version 0.10.602. Other components retain their own versions.

Revision r4 (MGU 0.10.604, unchanged FullView Companion 1.2.26): fixed translucent dark iOS27 Glass, a 2 px card gap, unified navigation arrows and typography, optional M badge, and revised regression checks. Map projection geometry and native upstream component versions are unchanged. Full CI must pass before release; vehicle verification is pending.

See [README.md](README.md) for the Chinese per-version change history and installation guidance, and [Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) for packages.

Original author: Hyperionism (国境线). See [LICENSE](LICENSE) and [NOTICE](NOTICE).
