# ui.xshell

[English](README.md) | 简体中文

![ui.xshell](docs/social-preview.png)

App X Shell 各个应用共用的界面组件和主题。同一份应用代码，在 macOS、iOS、Windows、Android、Linux 和 Web 上用起来都像那个平台自己的应用；用户还可以换主题，或者导入自己的主题。

ui.xshell 为 [NSH](https://nsh.dev) 从头编写，shadcn-nsh 只作为经验参考，不是起点。当前已完成完整设计体系文档、四套内置主题（Shell UI、Apple、WinUI、Material）与数据驱动的 `ui.controls` 结构配置、跨平台 Optical Glass 材质管道，以及全部 25 个原子组件与 6 个浮层，还没有发布。在 ui.xshell 可用之前，App X Shell 的应用继续用 shadcn-nsh。

## 里面有什么

- **25 个原子组件和 6 个浮层**：按钮、输入框、列表行、菜单、对话框等，每个都包一个 nsh/base 组件，只加外观。
- **主题**：每个平台默认用本平台主题（Apple、WinUI、Material）；Linux 和 Web 默认用品牌主题 Shell UI，它在墨色的基础上带上 App X Shell 的设计语言，强调色是各个壳的产品色；用户可以像 VS Code 那样导入自己的主题。
- **kit**：应用需要的较大组件，比如数据表、差异视图，只用 ui 公开的部分搭成；目前还没有做。

## 设计文档

写给贡献者和 Agent，只有英文版：

- [API 参考](docs/reference/README.md)：公开组件与主题的 Props、类型、默认值与可运行示例（同时自动生成 `skills/appxshell-ui` Agent 技能）
- [设计总纲](docs/design/README.md)：目标、原则，以及各平台上「原生调性」指什么
- [Shell UI 与品牌视觉语言](docs/design/shell-ui.md)：纸墨克制、光学玻璃、单色印章与组织一致的品牌气质
- [视觉基础](docs/design/foundations.md)：色彩、7 级字阶与 CJK 回退、同心圆角、5 层海拔与双密度
- [交互、动效与浮层](docs/design/interaction-and-motion.md)：8 态矩阵、键盘与 IME、动效编排、浮层选型与无障碍
- [令牌与主题](docs/design/tokens-and-themes.md)：令牌、主题文件、导入与校验
- [组件分层](docs/design/components.md)：每层收什么，原子和浮层清单，角色与键位
- [架构](docs/ARCHITECTURE.md)：代码怎样组织，组件怎样进库

## 所在的位置

- 各个壳（DSH Shell 等）建在 ui.xshell 之上。
- [link.xshell](https://github.com/appxshell/link) 负责设备之间的连接。ui.xshell 和 link.xshell 合起来是平台层。
- NSH 提供原生窗口、更新、导航和系统能力。

## 许可

Apache-2.0。“App X Shell” 名称和 logo 不在 Apache-2.0 授权范围内（见 [NOTICE](NOTICE)）。
