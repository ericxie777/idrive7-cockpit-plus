# Eric Cockpit+ · 个性化分支

本项目是基于 [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus)（上游基线 `v0.10.10`）的个人定制分支，由 [ericxie777](https://github.com/ericxie777) 面向 **2022 BMW X6 G06 30i（iDrive 7 · MGU + KOMBI4）** 持续维护。

项目完整保留原作者 **Hyperionism（国境线）** 署名、[LICENSE](LICENSE)（GPL-3.0-only）与 [NOTICE](NOTICE) 声明，并优先复用未修改的上游核心组件包，仅对实际改动的组件独立构建与管理版本。

[English](README_EN.md)

## 效果预览

| 白天全屏效果（8 px 银色金属外框 + 圆形车速 + 清透卡片） | 夜间全屏效果（8 px 银色金属外框 + 圆形车速 + 清透卡片） |
| --- | --- |
| ![白天全屏效果](docs/images/eric/fullview-day.png) | ![夜间全屏效果](docs/images/eric/fullview-night.png) |

![极简圆形数字车速卡：160 / 180 / 200 px 尺寸与背景深浅对比](docs/images/eric/circle-speed-sizes.png)

![导航主卡与 2 px 附着式车道副卡（白天 / 夜间清透无描边效果）](docs/images/eric/nav-lane-cards.png)

*以上为使用项目实际渲染代码与模拟地图/导航数据生成的软件预览，并非实车照片。*

## 相对 Hyperionism 原版的主要修改

### 1. G06 满屏地图投影与 1:1 丝滑原厂光导管外框（`cluster-render 2.9.20`）
- **4 段解析 BMW CAD 轮廓（`mask_mode=4`）**：基于 2022 X6 G06 实车 `CAL1` 12 点单应性标定（拟合 RMS 仅 `1.17 px`），将全屏地图投影范围从原厂橙色内圈扩展至完整覆盖原厂白色外框；采用精确 `13:12` 等比宿主矩形 `(76, 26, 1768, 624)`，零拉伸、无需改动 `waze-on-cluster`。
- **8 px 闭合拉丝银色金属外框**：直接在 GPU GLSL 着色器中绘制一整圈无缺口、顶部与底部完全闭合的 8 px 银色金属光泽外框（3D 高光脊 + 环周光泽），零额外内存占用，与地图边缘像素级咬合，自动位于所有 UI 卡片下方；底边严格封顶 `y <= 645.7`，确保 `GEAR_WIN`（`y >= 646`）零像素侵入。
- **4 种地图显示模式可选**：默认启用「扩充全屏地图 + 银色金属外框（`mask_mode=4`）」，同时保留「原版全屏地图（保留原厂内圈 `mask_mode=1`）」、「中央小地图」与「原厂地图」共 4 档自由切换。
- **能力协商与 Fail-Closed 安全保护**：新增 `host_mask_bezel=1` 协商；若着色器编译失败或版本不匹配，自动拒接托管并安全回退至 `native` 模式。移除冗余的地图羽化菜单项。

### 2. 极简圆形数字车速卡
- 取消原版方形车速底板，改为**极简圆形纯数字车速卡**（仅显示放大后的数字车速与 `km/h` 单位）。
- 提供 **`160 px (小号)` / `180 px (标准，默认)` / `200 px (大号)`** 三档尺寸选项；移除冗余的「数字车速字体风格」菜单项。
- 沿用统一清透半透明黑底选项（默认 `glass_light`）。

### 3. 清透无描边卡片背景与导航/车道排版优化
- **清透纯黑半透明背景**：移除所有原版卡片背景（`glass_light` / `glass_frost` / `glass` / `outline_only`）的外描边、顶部白雾渐层（`sheenPeak`）与多层外阴影，在白天与夜间地图上均保持干净通透。
- **导航主卡与附着式车道副卡**：居中 `400×110` 导航主卡；有有效车道数据时在其下方以 **`2 px` 间距**出现同宽 `400×44` 车道副卡，优先使用原生协议车道重绘，高德视觉识别作为回退路径。
- **CarPlay 分屏（Dashboard）2D/3D 实景路口图自适应识别（`cockpit-fullview 1.2.27`）**：解除原版对 CarPlay 分屏模式实景路口图的硬编码禁用，在高德分屏卡片下半区采用双底色采样与四边动态自适应裁边，精准提取内嵌的 2D/3D 实景路口图送显至 HUD 与仪表右侧 BC 栏（自动适应不同尺寸与白天/夜间卡片）。
- **统一视觉细节**：统一转向与车道箭头几何风格、统一全屏卡片与底部车辆/多媒体信息字体，ETA 胶囊采用纯空格分隔居中显示；右侧媒体/行程/胎压模块保持无底板。

### 4. 未修改上游组件原版复用
- `waze-on-cluster`：`2.9.19`（复用 Hyperionism `v0.10.10` 官方已校验原包，含 HUD 实时地图投屏 v2 与视觉纯净滤波 v5.1）
- `robertn_waze_cluster`：`0.7.1`（复用 Hyperionism 官方已校验原包）
- 仅对本次修改的 `cluster-render`（`2.9.20`）与 `cockpit-fullview`（`1.2.27`）独立升版并在 CI 构建。

## 安装与更新

- 适用于 BMW iDrive 7（MGU + KOMBI4），主要测试车型为 2022 BMW X6 G06 30i。
- MGU Store 软件源：`ericxie777/idrive7-cockpit-plus`。
- 请在**停车状态**下通过 MGU Store 安装或更新 `id7_cockpit_plus` 及配套组件（`cluster-render 2.9.20`、`cockpit-fullview 1.2.27`、`waze-on-cluster 2.9.19`），并在停车状态下核对仪表关键显示、告警灯与原厂让位功能；若出现异常，立即恢复原正常版本。
- 首次安装配置指南请参考原项目：[Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus#安装与首次配置)。

## 版本命名规则

- GitHub 发布标签固定为 `eric-v主.次.补丁-r修订号`（每个上游版本从 `r1` 起算）。
- MGU Store 应用版本号编码为 `主.次.(补丁×100+修订号)`（修订号 `1–99`）。例如 `eric-v0.10.10-r5` 对应 MGU 版本 `0.10.1005`。
- 配套组件独立管理版本号，未修改时不随主应用递增。

## 发布记录

<!-- eric-release-log:start -->
### eric-v0.10.10-r5 · 2026-12-30

质感与细节全面打磨（MGU Store 应用版本 `0.10.1005`；`cluster-render 2.9.20`；其余组件不变）：

- **C∞ 无限光滑 1:1 原厂光导管外框**：将 `mask_mode=4` 折线段升级为上下双段 5 次连续光滑多项式（法向 RMS `0.485 px`，彻底消除鼻尖分段折角感），采用宝马原厂光导管风格（`5.5 px` 纯净冷白芯线 + 边缘微柔光 + `5 px` 纯黑外裙边）。
- **右侧 BC 实景路口图极简化（方案 A）**：移除错位外黑框与内白边，改为亚像素精准抗锯齿纯圆角无边框（`r = 18 px`），与全车无边框极简卡片风格统一。
- **修复车速下方档位数字居中**：选择「档位数字显示在车速下方（如 `D2`）」时，自动按圆形车速卡圆心动态水平居中并紧贴圆底下方 `8 px`（修复原偏右 `16 px` 问题）。
- 更新 `NOTICE` 基线声明至 `Hyperionism v0.10.10`。

### eric-v0.10.10-r4 · 2026-12-30

**1:1 逐像素重绘宝马 G06 原厂仪表外框**（MGU Store 应用版本 `0.10.1004`；`cluster-render 2.9.19`；其余组件不变）：

- 基于 `CAL1` 双张实车标定图 12 点透视反算（`1920×720` 正视平面）与逐像素白框中心线追踪，将原 4 段近似公式升级为 **35 顶点精确展开式 GLSL ES 1.00 距离场（RMS `0.42 px`）**，底部拐角采用 C1 相切圆弧（`R = 100 px`）、顶部偶次抛物线平滑闭合（零尖角）、底边水平对齐原厂 `y = 648.0`。
- 外缘保留 **`5 px` 纯黑遮罩裙边**（Host `(72, 22, 1776, 632)`，`y ≤ 654`），彻底杜绝四周与下沿任何原厂白框外露。

### eric-v0.10.10-r3 · 2026-12-30

实车调优修复（MGU Store 应用版本 `0.10.1003`；`cluster-render 2.9.18`；其余组件不变）：

- **外框完全覆盖原厂白框**：`mask_mode=4` 保持 8 px 闭合拉丝银金属外框，轮廓外扩贴合原厂白框中心（下沿下移至 `645.0`，Host 区域 `(72, 22, 1776, 632)`，`y ≤ 654`），外缘新增 `5 px` 纯黑遮罩裙边彻底盖净四周外露原厂白线与下沿弯钩。
- **扩展全屏禁用弧形封面背景**：在 `扩展全屏 + 银色金属外框` 模式下强制关闭「多媒体卡片弧形封面背景」，车机菜单对应开关自动置灰锁定不可选。
- **修复圆形车速卡下方两行信息**：自动居中锚定至圆形底边下方 `+10 px`（适配 `160 / 180 / 200 px`），宽度扩至 `260 px` 并修复 5–6 位总里程（如 `77757 km`）在 GPU/CPU 渲染路径的左侧裁切问题。

### eric-v0.10.10-r2 · 2026-12-30

移除 `paintNaturalGlassPlate` 历史遗留的 `3 px` 阴影内缩（`inset=0`），使导航主卡与附着式车道副卡在实车上呈现真实的 **2 px** 视觉间距；并更新 README 导航主副卡实渲染预览图（含 4 车道箭头）；MGU Store 应用版本 `0.10.1002`；其余组件版本不变（`cluster-render 2.9.17`、`cockpit-fullview 1.2.27`、`waze-on-cluster 2.9.19`、`robertn_waze_cluster 0.7.1`）。

### eric-v0.10.10-r1 · 2026-12-30

升级至 Hyperionism `v0.10.10` 上游基线（整合右侧 BC 极速切页与 GPU 卸载、HUD 实时地图投屏 v2 与视觉纯净滤波 v5.1、内置 M 仪表适配及 `cluster-render` Dcsm2 稳定性修复）；MGU Store 应用版本 `0.10.1001`；`cluster-render 2.9.17` 与 `cockpit-fullview 1.2.27`；`waze-on-cluster 2.9.19` 与 `robertn_waze_cluster 0.7.1`（复用上游原包）。

- 完整保留 G06 4 段解析 BMW CAD 轮廓（`mask_mode=4`，RMS `1.17 px`）与 GPU 原生 8 px 闭合银色金属光泽外框（顶部与底部无缝闭合、`13:12` 等比宿主、`GEAR_WIN` 零侵入、`host_mask_bezel=1` fail-closed 保护）及 4 档地图显示模式。
- 完整保留 CarPlay 分屏（Dashboard）2D/3D 实景路口图四边动态自适应裁边识别（`cockpit-fullview 1.2.27`）。
- 完整保留极简圆形数字车速卡（`160 / 180 / 200 px`）、清透无描边纯黑半透明卡片底板、居中 `400×110` 导航主卡与 `2 px` 附着式 `400×44` 原生优先车道副卡。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.10-r1)

### eric-v0.10.6-r1 · 2026-12-30

基于 Hyperionism `v0.10.6` 的首版正式个人定制发布；MGU Store 应用版本 `0.10.601`；`cluster-render 2.9.16` 与 `cockpit-fullview 1.2.27`；`waze-on-cluster 2.9.15` 与 `robertn_waze_cluster 0.7.1`（复用上游原包）。

- 新增基于 G06 实车标定的 4 段解析 BMW CAD 轮廓（`mask_mode=4`，RMS `1.17 px`）与 GPU 原生 8 px 闭合银色金属光泽外框（顶部与底部无缝闭合、`13:12` 等比宿主、严守 `GEAR_WIN` 零侵入、`host_mask_bezel=1` fail-closed 保护）；提供 4 档地图显示模式自由切换。
- 新增 CarPlay 分屏（Dashboard）2D/3D 实景路口图四边动态自适应裁边识别（`cockpit-fullview 1.2.27`），自动支持 HUD 与仪表右侧 BC 栏弹出。
- 改为极简圆形数字车速卡（仅显示放大数字车速 + 单位，提供 `160 / 180 / 200 px` 三档尺寸，移除「数字车速字体风格」菜单项）。
- 移除全部卡片背景的描边、顶部白雾渐层与外阴影，改为清透纯黑半透明底板。
- 保留居中 `400×110` 导航主卡、`2 px` 间距附着式 `400×44` 原生优先车道副卡、统一转向/车道箭头、纯空格居中 ETA 与统一字体排版。

[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.6-r1)
<!-- eric-release-log:end -->

---

原作者：[Hyperionism（国境线）](https://github.com/Hyperionism/idrive7-cockpit-plus) · 开源许可：[LICENSE](LICENSE) · 声明：[NOTICE](NOTICE)
