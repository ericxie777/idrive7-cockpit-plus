# Eric Cockpit+ · 个性化分支

[![Release](https://img.shields.io/github/v/release/ericxie777/idrive7-cockpit-plus?label=Release&color=2b7de9)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Downloads](https://img.shields.io/github/downloads/ericxie777/idrive7-cockpit-plus/total?label=Downloads&color=1f9d55)](https://github.com/ericxie777/idrive7-cockpit-plus/releases)
[![Discussions](https://img.shields.io/github/discussions/ericxie777/idrive7-cockpit-plus?label=Discussions)](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)
[![Issues](https://img.shields.io/github/issues/ericxie777/idrive7-cockpit-plus?label=Issues)](https://github.com/ericxie777/idrive7-cockpit-plus/issues)
[![License](https://img.shields.io/github/license/ericxie777/idrive7-cockpit-plus)](LICENSE)

本项目是基于 [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus)（上游基线 `v0.10.12`）的个人定制分支，由 [ericxie777](https://github.com/ericxie777) 面向 **2022 BMW X6 G06 30i（iDrive 7 · MGU + KOMBI4）** 持续维护。

项目完整保留原作者 **Hyperionism（国境线）** 署名、[LICENSE](LICENSE)（GPL-3.0-only）与 [NOTICE](NOTICE) 声明，并优先复用未修改的上游核心组件包，仅对实际改动的组件独立构建与管理版本。

[English](README_EN.md) · [Issues 反馈](https://github.com/ericxie777/idrive7-cockpit-plus/issues) · [Discussions 讨论区](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)

**当前版本 [eric-v0.10.12-r2](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.12-r2)** · MGU Store `0.10.1202` · [商店目录](https://github.com/ericxie777/idrive7-cockpit-plus/releases/download/catalog/catalog.json)

## 实车效果实拍（2022 BMW X6 G06 30i · `eric-v0.10.10-r8`）

| 白天实拍（自动白透卡片 + 1B 一体化车速卡 + 收腰分隔线 + 无描边锐利黑字） | 夜间实拍（自动黑透卡片 + 1B 一体化车速卡 + `2 px` 附着车道副卡 + 纯净媒体卡） |
| --- | --- |
| ![白天实车实拍](docs/images/eric/realcar-day.jpg) | ![夜间实车实拍](docs/images/eric/realcar-night.jpg) |

## 软件渲染预览（`eric-v0.10.10-r11`）

| 白天全屏预览（自动白透卡片 + 1B 一体化车速卡 + 方案 A 刹车光条 + 无边框路口图） | 夜间全屏预览（自动黑透卡片 + 1B 融合档位车速卡 + 松刹隐藏刹车条 + 无边框路口图） |
| --- | --- |
| ![白天全屏效果](docs/images/eric/fullview-day.png) | ![夜间全屏效果](docs/images/eric/fullview-night.png) |

*说明：上方「实车效果实拍」为 2022 BMW X6 G06 实车拍摄；本节及下文其余示意图均由项目实际渲染代码与模拟地图/导航数据生成（非实车照片），仅用于展示排版与样式；不同车型实车图层覆盖与安全让位请以实车验证为准。*

## 相对 Hyperionism v0.10.12 的个人定制

### 1. G06 满屏地图投影与 C∞ 1:1 细冷白外框（`cluster-render 2.9.24`）
- **1:1 C∞ 无限光滑连续轮廓（`mask_mode=4`）**：基于 2022 BMW X6 G06 实车 `CAL1` 12 点透视反算与逐像素原厂白框中心线追踪，采用上下双段 5 次连续光滑多项式 SDF（法向拟合 RMS 仅 `0.485 px`，彻底消除分段折角感），支持巡航补黑时的宿主矩形为 `(64, 22, 1784, 632)`，地图仍按原 `(72, 22, 1776, 632)` 区域取样（严守 `y <= 654`，不侵入底部档位与温度区）。
- **细冷白芯线与深灰外沿**：GPU 沿原 G06 轮廓绘制冷白芯线（`#EFF6FF`）和深灰外沿（`#2B3441`）。深灰向纯黑遮罩渐隐，左侧巡航刻度附近沿用局部加宽的黑色遮罩。
- **4 种地图显示模式自由切换**：默认启用「扩展全屏地图 + 原厂光导管外框（`mask_mode=4`）」，同时保留「原版全屏地图（保留原厂内圈 `mask_mode=1`）」、「中央小地图」与「原厂地图」。
- **能力协商与 Fail-Closed 安全保护**：新增 `host_mask_bezel=1` 协商；若着色器编译失败或版本不匹配，自动拒接托管并安全回退至 `native` 模式。

### 2. 统一字体体系与中文距离单位本地化
- **全仪表统一矢量字族**：在 `bmw_font.js` 中新增 `map_semibold`（粗重 `0.009`）与 `map_medium`（粗重 `0.004`）字族及配套 CJK 回退映射，统一应用于仪表车速、车速下方行车信息、档位、四角数据、导航主卡、ETA 胶囊与右侧多媒体标题/歌手/时间，视觉字重更协调。
- **中文导航距离单位本地化**：在 `units.js` 与 `overlay_renderer.js` 中统一为简体中文提供 `米 / 公里 / 英里 / 码 / 英尺`（繁体中文 `公尺 / 公里 / 英里 / 碼 / 英尺`），覆盖仪表导航主卡、ETA 胶囊与 HUD 距离显示。

### 3. 日夜自适应明暗主题与清透无边框卡片底板
- **卡片明暗主题（自动 / 白天 / 黑夜）**：新增「卡片明暗主题」三档选项（默认 `自动` 跟随 `cockpit-fullview` 实时检测的地图日夜状态）；白天自动切为白透底板（4 档光学等效透明度 `45% / 66% / 78% / 91%`）+ 深炭黑文字与粗体箭头（`#141c28`），夜间保持纯黑半透明（`11% / 28% / 41% / 58%`）+ 纯白文字与箭头，统一联动车速卡、导航主卡、`2 px` 附着车道副卡与 ETA 胶囊。
- **清透无边框卡片底板**：重构 `paintNaturalGlassPlate`，移除历史遗留的 `3 px` 阴影内缩（`inset = 0`），并去掉所有卡片背景选项的外描边、顶部白雾高光（`sheenPeak`）与多层外投影，白天与夜间地图上均干净通透。
- **高对比纯白文字与原厂语义保留**：无底板文本统一为高对比纯白 `VITAL_WHITE` + 深色描边，同时完整保留告警红/琥珀色与电驱青色语义；多媒体进度条适配燃油车（ICE）专属配色方案。

### 4. 导航主副卡、粗体几何箭头与居中 ETA
- **统一粗体几何转向与车道箭头**：在 `hud-nav.js` 与 `hud_nav_renderer.js` 中新增 `drawPanelDirection` / `panelArrowPath` / `panelPolygon` 与加粗环岛绘制（`panelBold`），使导航主卡转向箭头与车道副卡紧凑箭头保持完全一致的加粗现代几何轮廓。
- **居中导航主卡 + `2 px` 附着式原生优先车道副卡**：导航主卡固定为居中 `400×110` 排版；当存在有效车道信息时，在主卡正下方以真实 **`2 px` 视觉间距**出现同宽 `400×44` 车道副卡，优先使用原生导航协议重绘，高德视觉识别作为回退路径。
- **纯空格居中 ETA 胶囊**：去掉原版 `·` / `|` 分隔符，采用纯空格分隔居中排版（如 `19:21 到达  20分钟  7.8 公里`），仪表面板 ETA 标准档为 `400×42 px`、字号 `23 px`、圆角 `R18`，其余档位按原比例缩放。

![导航主卡与 2 px 附着式车道副卡（白天自动白透 / 夜间自动黑透效果）](docs/images/eric/nav-lane-cards.png)

### 5. 1B 紧凑圆角一体化车速卡与方案 A 极简刹车光条
- **紧凑圆角数字车速卡**：取消旧方形与圆形底板，采用与导航主卡、路口图同家族的紧凑圆角卡片（**`176×132` 紧凑 / `196×148` 标准默认 / `216×162` 大号**），按整卡总高自动与右侧媒体中轴（`cy = 364`）居中对齐，自动联动卡片日夜主题与 4 档深浅。
- **1B 一体化无缝延伸（`0 px` 拼接）**：开启车速下方 1–2 行行车数据（如总里程 `77757 km` / `1850 RPM +0.40 BAR`）或车速下方档位数字（如 `D4`）时，车速卡自动向下以 `0 px` 接缝延伸为一体化单卡并带 `1 px` 微弱分隔线，文本自动适配宽度绝不裁切；未开启下方信息时保持简洁紧凑单卡。
- **机械刹车指示条（方案 A）**：取消 20 格复古方块与常态暗灰空槽，改为**松刹完全隐藏零占位、踩刹平滑浮现**的连续圆角渐变光条（琥珀 → 橙 → 警示红，ABS 亮红）+ `bar` / `g` 读数。

![紧凑圆角车速卡：160×120 / 176×132 / 196×148 三档尺寸与白天/夜间深浅对比](docs/images/eric/speed-card-sizes.png)

![1B 一体化车速卡：白天两行行车数据延伸 vs 夜间档位数字延伸](docs/images/eric/speed-below-gear.png)

### 6. 右侧 BC 无边框实景路口图与弧形封面背景锁定
- **纯圆角无边框实景路口图（方案 A）**：`_paintRightJunction` 移除原版外黑框与内白边，采用亚像素抗锯齿纯圆角裁切（`r = 18 px`），与全车极简无边框卡片风格完全统一。
- **扩展全屏模式自动锁定关闭弧形封面背景**：当 `mapHostMode === 'fullview_dials'` 时，强制关闭「多媒体卡片弧形封面背景」，且车机菜单中对应开关自动置灰锁定不可选，避免与扩展满屏地图外框冲突。

![CarPlay 分屏自适应提取的 3D 实景路口图与无边框 r=18 圆角效果](docs/images/eric/junction-borderless.png)

### 7. CarPlay 分屏（Dashboard）实景路口图自适应识别与日夜检测（`cockpit-fullview 1.2.30`）
- **解除 CarPlay 分屏实景路口图限制**：在 `vision_core.cpp` 中新增 `findAdaptiveJunctionInDashboardCard()`，针对高德地图 CarPlay 分屏导航卡片下半区，采用双底色采样与四边动态自适应裁边算法，精准提取不同尺寸与白天/夜间卡片内嵌的 2D/3D 实景路口图送显至 HUD 与仪表右侧 BC 栏。
- **1 秒极速防抖地图日夜主题检测**：通过 `classifyMapTheme()` 对主屏地图明暗状态进行 **1 秒（`1000 ms` + 连续 2 帧确认）**防抖识别并同步切换卡片日夜主题。

### 8. 车机菜单精简、未修改上游原包复用与自动化工作流
- **精简车机设置菜单与纯燃油车自动隐藏**：移除冗余的「数字车速字体风格」「车速下方数据底板样式」「地图羽化」「转向卡对齐」「车道缩放」等选项；检测到纯燃油车型（ICE）时自动隐藏「高压电池电量 %」「发动机充电状态条」「电耗单位」三项混动/电车专属项（混动与纯电车型仍正常显示）。
- **未修改上游组件原版复用**：通过 `release/reuse_upstream.py` 直接复用 Hyperionism `v0.10.12` 官方已校验原包——`waze-on-cluster 2.9.19`（含 HUD 实时地图投屏 v2 与视觉纯净滤波 v5.1）与 `robertn_waze_cluster 0.7.1`，本版更新 `cluster-render 2.9.24`，复用 r1 已校验的 `cockpit-fullview 1.2.30`。
- **自动化回归与上游同步检测**：新增 `.github/workflows/eric-check.yml`（校验 `eric` 分支）和 `.github/workflows/ci.yml`（PR 的 Linux 回归）及 `.github/workflows/upstream-sync.yml`（每日定时检测上游新版本并自动创建同步 Issue）。

## 安装与更新

- 适用于 BMW iDrive 7（MGU + KOMBI4），主要测试车型为 2022 BMW X6 G06 30i。
- MGU Store 软件源：`ericxie777/idrive7-cockpit-plus`。
- 请在**停车状态**下通过 MGU Store 安装或更新 `id7_cockpit_plus` 及配套组件（`cluster-render 2.9.24`、`cockpit-fullview 1.2.30`、`waze-on-cluster 2.9.19`），并在停车状态下核对仪表关键显示、告警灯与原厂让位功能；若出现异常，立即恢复原正常版本。
- 首次安装配置指南请参考原项目：[Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus#安装与首次配置)。

## 反馈与交流

- 遇到装车适配问题、Bug 或有界面优化建议，欢迎在 [GitHub Issues](https://github.com/ericxie777/idrive7-cockpit-plus/issues) 提交反馈（建议附车型年份、iDrive 7 版本、当前 Cockpit+ 版本号及实拍照片）。
- 车型实拍分享、日常使用经验或功能想法交流，欢迎前往 [GitHub Discussions](https://github.com/ericxie777/idrive7-cockpit-plus/discussions)。

## 版本命名规则

- GitHub 发布标签固定为 `eric-v主.次.补丁-r修订号`（每个上游版本从 `r1` 起算）。
- MGU Store 应用版本号编码为 `主.次.(补丁×100+修订号)`（修订号 `1–99`）。例如 `eric-v0.10.12-r2` 对应 MGU 版本 `0.10.1202`。
- 配套组件独立管理版本号，未修改时不随主应用递增。

## 发布记录

<!-- eric-release-log:start -->
### eric-v0.10.12-r2

- G06 扩展全屏地图采用细冷白芯线和深灰外沿。保留原轮廓、地图取样区域和左侧巡航补黑。
- MGU Store 应用版本 `0.10.1202`，`cluster-render 2.9.24`。FullView Companion 继续使用 `1.2.30`。

### eric-v0.10.12-r1 · 2027-01-02

- 同步上游 M 仪表适配与按驾驶模式暂停投屏，以及 BC 切页、CarPlay 视觉识别和移动地图传输优化。[上游 v0.10.12 更新说明](docs/releases/v0.10.12.md)
- 延续 r13 的 G06 冷白外框、左侧巡航补黑和默认布局。车速卡启用 RPM 时，挡位跟在转速后。仪表面板 ETA 标准档为 `400×42 px`、字号 `23 px`、圆角 `R18`。
- MGU Store 应用版本 `0.10.1201`，`cluster-render 2.9.23`，FullView Companion `1.2.30`。
- Linux 应用回归和 `cluster-render` 原生测试通过。G06 实车在 50–70 km/h 定速巡航设定范围内的遮挡效果待复测。[发行包与说明](https://github.com/ericxie777/idrive7-cockpit-plus/releases/tag/eric-v0.10.12-r1)

### eric-v0.10.10-r13

- 新安装默认使用标准尺寸。转向卡导航全程常显，位置 Y 偏移 `+22 px`，ETA 为 `−30 px`。
- 车速下方默认显示功率／RPM 与挡位、总里程。车内温度及左下角温度默认关闭。
- G06 左侧黑边在局部向外扩展，补足巡航绿针容易露出的弧段。白框轮廓与地图取样位置保持原样。
- MGU Store 应用版本 `0.10.1013`，`cluster-render 2.9.22`，FullView Companion `1.2.29`。

### eric-v0.10.10-r12

- 自动日夜主题在同一投屏会话短暂抓图失败时最多保留 4 秒。切换会话后清除旧主题，按原有 1 秒门槛确认新主题。
- 1B 车速卡启用 RPM 时，挡位跟在 RPM 后。RPM 信号暂缺时显示 `-- RPM · D2`，关闭 RPM 时沿用原有挡位规则。
- MGU Store 应用版本 `0.10.1012`，FullView Companion `1.2.29`。复用 `cluster-render 2.9.21`、`waze-on-cluster 2.9.19` 和 `robertn_waze_cluster 0.7.1`。

### eric-v0.10.10-r11 · 2027-01-01

字号层级精调、定速巡航绿标遮盖与未导航日夜自动切换（MGU Store 应用版本 `0.10.1011`；`cluster-render 2.9.21`；其余原生组件不变）：

- **1B 车速卡下方信息字号层级优化**：`RPM` 单位字号由 `12 px` 放大至 `16 px` 提升可读性，第 1 行主信息（如 `1583 RPM · D4`）放大至 `23 px / 22 px`，明显大于第 2 行次信息（`18 px`），主次重点分明。
- **白框外左侧巡航弧段黑底遮罩加宽（`cluster-render 2.9.21`）**：保持常规白框外 `5 px` 黑裙边不变，仅在左侧定速巡航刻度带外弧（`y ∈ [110, 520]`）平滑加宽纯黑外裙边至 `24 px`，遮盖启用定速巡航时原厂左侧时速表外缘露出的绿色设定车速标，同时完全避开油表刻度。
- **导航主卡与 ETA 胶囊卡边距与字号精调**：所有尺寸档位下适度缩小内外边距并放大字号（导航主卡距离 `36 → 39 px`、路名 `24 → 26 px`、箭头 `0.84 → 0.88`；ETA 胶囊卡 `22 → 24 px`），空间利用更饱满。
- **未进入导航前自动日夜切换**：在「卡片明暗主题 = 自动」下，未开启路线导航前也以轻量仅测明暗模式（关闭车道/路口识别）唤醒 `cockpit-fullview` 采样，上车未设导航时时速卡同样自动跟随地图白天/黑夜切换（锁车休眠仍 0% 耗电）。

### eric-v0.10.10-r10 · 2026-12-31

左右视觉重心对齐、车速卡尺寸升级与右侧多媒体排版紧凑化（MGU Store 应用版本 `0.10.1010`；全部原生配套组件版本不变）：

- **数字车速卡 3 档尺寸整体上调一档**：沿用 `紧凑 / 标准 / 大号` 命名，升级为 **`紧凑 176×132` / `标准 196×148`（默认） / `大号 216×162`**，行车远距读数更醒目。
- **1B 车速卡整体垂直居中对齐（`cy = 364`）**：开启下方 1–2 行信息或档位时，不再向下偏移重心，而是按整卡总高度自动以 `cy = 364`（与右侧媒体中心 1:1 平齐）对称展开；用户在设置中微调 X/Y 偏移时直接平移整卡中心点，切换行数或尺寸均以新中心为准。
- **右侧多媒体封面与文字下移贴近进度条**：2 行模式封面与歌名/歌手整体下移 `+18 px`（3 行含专辑模式 `+10 px`），缩小文字与进度条之间的空白间隙并保留安全余量防止长歌手名与右侧剩余时间碰字，同步更新 GPU 跑马灯标题坐标与页脚局部刷新区域。

### eric-v0.10.10-r9 · 2026-12-31

全档位显示与日夜极速响应（MGU Store 应用版本 `0.10.1009`；`cockpit-fullview 1.2.28`；其余组件不变）：

- **车速下方支持全档位显示**：将「档位数字显示位置 = 车速下方」从仅 D 档扩展至全档位（`P / R / N / D1–D8 / S1–S8 / M1–M8`），驻车 P 档或倒车 R 档同样可在 1B 车速卡中清晰显示当前档位（如 `946 RPM · P`）。
- **日夜自动切换防抖缩短为 1 秒**：将 `cockpit-fullview`（`1.2.28`）地图明暗检测防抖由 3 秒缩短为 **1 秒（`1000 ms` + 连续 2 帧一致）**，进出隧道或切换高德昼夜模式时卡片主题响应更跟手。

### eric-v0.10.10-r8 · 2026-12-31

修复 1B 车速卡档位显示与转速排版优化（MGU Store 应用版本 `0.10.1008`；所有原生配套组件版本不变）：

- **修复车速下方档位与行车信息同时开启时档位不显示**：在 1B 一体化车速卡下同时开启车速下方信息与「档位数字显示位置 = 车速下方」时，自动将档位与转速并排呈现（如 `1850 RPM · D2`），不再被互斥分支跳过。
- **方案 R1 转速醒目化排版与收腰分隔线**：转速数字（如 `1850`）与档位（如 `D4`）采用主色加粗放大（`20 px` / `19 px`），`RPM` 单位缩小弱化（`12 px` 副色），车速与下方信息之间采用**中间粗、两端渐细**的收腰分隔线，两行数字均衡醒目。
- **支持第 1 / 2 行自由互换**：为「车速下方第 1 行」新增「功率 / 转速与涡轮压力」选项，支持将「转速 · 档位」放在第 1 行、「总里程」放在第 2 行。

### eric-v0.10.10-r7 · 2026-12-31

文字渲染锐化优化（MGU Store 应用版本 `0.10.1007`；所有原生配套组件版本不变）：

- **移除带底板卡片的文字投影/描边**：移除 `drawTextClean` 中遗留的两层暗色偏移描边，使白天白透卡片上的深炭黑字与夜间黑透卡片上的纯白字均呈纯净锐利单色渲染（无底板 `none` 悬浮文字仍保留描边以确保道路上清晰可读）。

### eric-v0.10.10-r6 · 2026-12-31

日夜自适应卡片、一体化圆角车速卡与极简刹车光条（MGU Store 应用版本 `0.10.1006`；所有原生配套组件版本不变）：

- **卡片明暗主题（自动 / 白天 / 黑夜）**：保留现有 4 档背景深浅 + 无底板，新增「卡片明暗主题」三档选项（默认 `自动` 跟随 `cockpit-fullview` 实时检测的地图日夜状态）；白天切为白透底板（`45% / 66% / 78% / 91%`）+ 深炭黑文字与粗体箭头，夜间保持纯黑半透明（`11% / 28% / 41% / 58%`）+ 纯白文字与箭头，统一联动车速卡、导航主卡、`2 px` 车道副卡与 ETA 胶囊。
- **1B 紧凑圆角一体化车速卡**：将正圆车速卡升级为与导航卡、路口图同家族的紧凑圆角卡片（`160×120` / `176×132` 默认 / `196×148`）；开启车速下方 1–2 行信息或车速下方档位数字时，自动向下 `0 px` 无缝延伸为一体化单卡并带 `1 px` 微弱分隔线；移除冗余的「车速下方数据底板样式」菜单项。
- **机械刹车指示条（方案 A）**：取消 20 格老式方块与常态暗灰空槽，改为松刹完全隐藏、踩刹平滑浮现的连续圆角渐变光条（琥珀 → 橙 → 警示红，ABS 亮红）+ `bar` / `g` 读数。
- **纯燃油车菜单自动精简**：识别为纯燃油车型（ICE）时，自动隐藏「高压电池电量 %」「发动机充电状态条」「电耗单位」三项混动/电车专属设置（混动与纯电车主仍正常可见）。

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
