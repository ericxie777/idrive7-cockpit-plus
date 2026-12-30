# Eric Cockpit+ · 个性化分支

基于 [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus) 的个人分叉，由 [ericxie777](https://github.com/ericxie777) 维护。面向 BMW iDrive 7，以协调 CarPlay 地图与仪表显示为目标，专注导航卡片、车道指引、字体及背景的个性化优化，跟随上游稳定版本，尽量复用未修改的底层组件。

[English](README_EN.md)

## r7 功能摘要

- 地图 `mask_mode=4` 顶部中段无白框区拉平为纯水平线（`wy = 36.0`，`6 px` 平滑切线过渡接入两侧白框弧线），使其与导航卡上沿严格平行。`cluster-render` 独立升版至 **`2.9.15`** 单编；其余组件（`waze-on-cluster 2.9.15`、`robertn_waze_cluster 0.7.1`、`FullView Companion 1.2.26`）原版复用。
- 移除顶部多余白线；底部白框补桥（`bezel_bridge_bot`）下移至 `y = 647.5`（位于地图底边下方黑底区，冷白 `#f6f8fc` 线宽 `~3.3 px` 两端渐隐衔接原厂底白线，距 `GEAR_WIN` 保持 `176 px` 安全余量）。
- 取消转速圈与旧方形时速卡，统一改为**极简圆形纯时速卡**（仅显示放大后的数字时速 + `km/h`，沿用现有清透纯黑背景选项，默认 `glass_light`），并提供 **`180 px` / `200 px` / `220 px`** 三档尺寸选择。

## 安装与更新

- 适用于 BMW iDrive 7（MGU + KOMBI4）。个人主要测试车型为 2022 款 BMW X6 G06 30i。
- MGU Store 的 Releases 软件源为 `ericxie777/idrive7-cockpit-plus`。
- 请参考 [个人版 Releases](https://github.com/ericxie777/idrive7-cockpit-plus/releases) 中的配套组件版本及 [原项目安装指南](https://github.com/Hyperionism/idrive7-cockpit-plus#安装与首次配置)。现有组件的来源绑定和兼容性需在更新前核对。
- 请在停车状态下安装、调整布局并检查仪表关键显示功能。若出现异常，恢复原先正常工作的配置或版本。

## 版本命名

- GitHub 发布标签固定为 `eric-v主.次.补丁-r修订号`，每个上游版本的个人修订号从 1 开始。
- MGU Store 只接受三段数字，应用安装版本为 `主.次.(补丁×100+修订号)`，修订号范围 1–99。
- 例如上游 v0.10.6 的 r2 对应 MGU 0.10.602；上游 v0.10.7 的 r1 对应 MGU 0.10.701。
- 同一正式上游版本内递增修订号，升级上游后从 r1 开始。配套工具保留各自版本号。返回未编码的上游应用可能需要降级或重新安装，仅在停车并备份后操作。
- 历史首版 `eric-v0.10.6` 保留原发布链接，视为 r1，不重新发布。

## Eric 版本修改记录

<!-- eric-release-log:start -->
### eric-v0.10.6-r7 · 2026-12-30

基于 Hyperionism v0.10.6；MGU Store 安装版本 0.10.607；`cluster-render` 2.9.15（单编）；`waze-on-cluster` 2.9.15、`robertn_waze_cluster` 0.7.1 与 FullView Companion 1.2.26（不变，复用上游）。

- 地图 `mask_mode=4` 顶部无白框区拉平为纯水平线（`wy = 36.0`，平滑接入两侧白框弧线），与导航卡上沿平行。
- 移除顶部人工补线；底部白框补桥下移对齐至 `y = 647.5`（冷白色 `#f6f8fc`，位于地图下方黑底区，严格避开 `GEAR_WIN`）。
- 取消转速圈与旧方形时速样式，改为极简圆形纯时速卡（仅显示放大后的数字时速与单位，沿用现有清透背景深浅选项，默认 `glass_light`），支持 `180 / 200 / 220 px` 三档尺寸。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r7)

### eric-v0.10.6-r6 · 2026-12-30

基于 Hyperionism v0.10.6；MGU Store 安装版本 0.10.606；`cluster-render` 2.9.14（单编）；`waze-on-cluster` 2.9.15、`robertn_waze_cluster` 0.7.1 与 FullView Companion 1.2.26（不变，复用上游）。

- 地图 `mask_mode=4` 左右及顶部外扩 `5 px` 直贴白框消除细黑缝（底边封顶 `wy <= 645`，严守 `GEAR_WIN`）。
- 新增低层级白框上下缺口补桥图层（`bezel_bridge_top` / `bezel_bridge_bot`），两端渐隐无缝衔接原厂白框。
- 导航主卡与车道副卡间距保持 `2 px`；移除全部卡片背景描边、顶部白雾渐层与外扩阴影，改为清透纯黑半透明底板。
- 新增并默认启用 `290×290` 纯黑底 `0–8` 连续转速圆弧时速表（`arc_rpm`，含连续 RPM 圆弧、`7–8k` 暗红红线区、`0–8` 刻度与数字、数字时速/档位及底部 `RPM X1000`）。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r6)

### eric-v0.10.6-r5 · 2026-12-30

基于 Hyperionism v0.10.6；MGU Store 安装版本 0.10.605；`cluster-render` 2.9.13（单编）；`waze-on-cluster` 2.9.15、`robertn_waze_cluster` 0.7.1 与 FullView Companion 1.2.26（不变，复用上游）。

- 移除 M Logo 功能（`clusterMBadge`）及所有卡片背景的 `iOS27 Glass`（`ios_glass`），恢复 Hyperionism 原版 5 种背景选项与默认值；旧配置中的 `ios_glass` 自动回退。无底板车速在亮色地图上恢复文字阴影以保证可读性。
- 保留 r4 已确认的导航主副卡、2 px 间距、原生车道重绘、统一箭头、空格分隔 ETA 与统一字体。
- 基于 2022 BMW X6 G06 实车 `CAL1` 照片标定（12 点 RMS `1.79 px`），新增无羽化直贴白框内沿的 `mask_mode=4` 轮廓（1.5 px 欧氏抗锯齿、移除羽化设置、`13:12` 等比 Host `(76, 26, 1768, 624)`、`wy <= 643.0` 保证 `GEAR_WIN` 零侵入）。
- 新增 `host_mask_bezel=1` 能力协商与 fail-closed 着色器失败拒绝托管机制。
- 发布前需通过完整 CI 与回归测试；实车硬件图层 Z-order、红线格/左下 `0 km/h`/右下 `OFF` 显示效果及异常让位/恢复待驻车实测。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r5)

### eric-v0.10.6-r4 · 2026-12-29

基于 Hyperionism v0.10.6；MGU Store 安装版本 0.10.604；FullView Companion 1.2.26（不变）。

- iOS27 Glass 统一使用更通透的深色烟灰背景，弱化高光与折射效果，不再自动切换日夜颜色；保留其他背景选项。
- 导航主副卡间距缩至 2 px，统一转向和车道箭头，改进可读性；保留现有数字车速布局。
- 统一底部车辆信息、车速下方信息及多媒体多行信息的字体和配色。
- FullView 优先使用有效原生车道数据重绘副卡，高德视觉识别可回退；其他地图实际表现仍须实车验证。保留 HUD 和非全屏原车道处理，未修改实景路口图识别。
- 新增可选 M 标识（默认关闭），固定在仪表顶部中央，导航时位于背景下方；位置基于参考照片估算，待实车标定。
- 修正电池诊断异步测试及车道触发、间距断言。发布前必须通过完整 GitHub Actions 测试。沿用已校验的三个上游组件包。
- 地图投影区域保持不变。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r4)

### eric-v0.10.6-r3 · 2026-12-28

基于 Hyperionism v0.10.6；MGU Store 安装版本 0.10.603；配套 FullView Companion 1.2.26。

- 新增默认的 iOS27 Glass（自动切换日夜模式），使用半透明渐变、边缘高光与模拟折射纹理；仅应用于导航主卡、车道副卡、ETA 和数字车速。保留原背景选项。
- 导航仅保留长卡片布局，主卡 400×110；车道指引作为同宽 400×44 的临时副卡紧贴主卡下方，随识别出现或消失；箭头缩短至 28 px，推荐与非推荐以明暗区分。HUD 的原车道绘制方式不变。
- ETA 删除全部分隔符，只保留空格，整体居中。
- 数字车速采用与地图相协调的字体、移除数字描边、缩短背景至 264×108；保留既有车速平滑机制，不改车辆原始速度信号。
- 右侧媒体、行程、胎压等不添加玻璃背景；汽油车媒体强调色调整为红橙色。
- FullView Companion 增加地图画面日夜识别，上报稳定后的明暗状态；不依赖 CarPlay 私有日夜 API。确认后自动切换玻璃与文字颜色。
- 发行流程复用上游 v0.10.6 中匹配版本且通过 SHA-256 校验的 cluster-render 2.9.12、waze-on-cluster 2.9.15、robertn_waze_cluster 0.7.1 原包，不再重新编译。仅构建本次修改的 Cockpit+ 与 FullView Companion。
- 日夜实际软件渲染、车道尺寸与出现/消失、ETA 空格分隔已通过测试；实车的识别、切换与 MGU 渲染性能仍待确认。玻璃为轻量模拟纹理，不是实时光学折射。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r3)

### eric-v0.10.6-r2 · 2026-12-28

基于 Hyperionism v0.10.6（个人修改版）；MGU Store 安装版本 0.10.602；配套 FullView Companion 1.2.25。

- 取消导航转向卡、ETA、数字车速、车速下方信息及重绘车道指引胶囊的背景描边。
- 保留原版全部背景选项、颜色、不透明度、圆角及布局；仅去除有填充背景的描边，专门的「仅描边」模式保持原样。
- 推荐车道箭头下方蓝色横线改为白色（仪表与 HUD 共用绘制逻辑），非推荐车道仍为灰色。
- 优化高德 CarPlay 宽屏分屏车道识别：增加左舵宽地图布局锚点，限制识别区域在右上导航卡底部。
- 优化全屏顶部下移导航卡识别，减少地图内容误判为车道。
- 使用 2048×768 截图及 1920×720 缩放图验证，两种模式均识别为三条推荐直行及一条非推荐右转；实车验证待完成。
- 优化重绘数字车速：150 ms 低通、相邻数字稳定确认与约 200 ms 更新间隔；停稳、起步、信号无效或相差至少两个显示单位时优先即时更新。保持原始车速、补偿设定、原厂仪表及 HUD 不变。
- 导航转向卡、ETA 与重绘 HUD 导航的距离单位跟随显示语言（默认跟随车机）：简体中文米/公里/英里/码/英尺、繁体中文公尺/公里/英里/碼/英尺，英文保持 m/km/mi/yd/ft；ETA 小时及分钟本地化，不改变公英制换算。
- 上方转向卡保留距离数字字号，单位跟随第二行道路名称的实际字号；保持原位置。
- 仪表导航卡、ETA 与多媒体使用内置 Noto Sans / Noto Sans CJK，以近似 Medium / Semibold 字重匹配地图风格；保持数字车速、其他仪表元素与 HUD 的字体选择。
- 保留上一版本的纯白导航文字和 ETA 间隔号。
- 补齐 Eric 应用名称的简体、繁体中文翻译。

### eric-v0.10.6-r1 · 2026-12-27（原标签 eric-v0.10.6）

基于 Hyperionism v0.10.6。

- 导航转向卡的距离、单位、道路名称及出口编号统一为纯白。
- ETA 到达时间、剩余时间、剩余距离统一为纯白。
- ETA 分隔符由竖线改为间隔号「·」。
- 保留原版字体、字号、背景和组件布局。

[安装包与版本说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6)
<!-- eric-release-log:end -->

## 上游与许可

原版的功能介绍、设置教程和上游版本更新记录请见 [Hyperionism 原项目](https://github.com/Hyperionism/idrive7-cockpit-plus) 及 [上游 Releases](https://github.com/Hyperionism/idrive7-cockpit-plus/releases)。

本修改版为开源衍生项目，与 BMW 官方无关。保留原作者及依赖项目署名和许可声明。详见 [LICENSE](LICENSE) 与 [NOTICE](NOTICE)；支持原作者可访问 [Hyperionism 项目支持页](https://hyperionism.github.io/cockpit-plus-donate/)。
