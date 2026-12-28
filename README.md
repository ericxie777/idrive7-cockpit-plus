# Eric Cockpit+ for BMW iDrive 7

这是 [Hyperionism / idrive7-cockpit-plus](https://github.com/Hyperionism/idrive7-cockpit-plus) 的个人修改版，由 [ericxie777](https://github.com/ericxie777) 维护。原项目由 Hyperionism（国境线）开发。本项目跟随上游稳定版本，主要调整仪表显示细节，使导航信息协调于 CarPlay 地图，同时保留 BMW 原厂仪表风格。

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
