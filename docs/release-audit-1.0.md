# 发布准备与历史审计

本页维护当前候选准备事项与 1.0 起的历史证据，文件路径保留以兼容已有链接。发布操作以[发布手册](releasing.md)为准。历史检查只证明当时输入；新候选需重新核对证据有效性与外部状态。

## 当前候选准备事项

从[六包固定分组](../.changeset/config.json)核对各包 `package.json`，用 `pnpm changeset status` 查看版本计划，并检查 `.changeset/pre.json` 是否存在及其模式。源码版本和计划均不能证明 registry 当前渠道。

1. 核对下列差异及各组件契约中的未完成项，按候选影响确认组件、产物、许可与 SBOM 的有效证据。
2. 准备发布时重新核对远端接入、registry 元数据与发布授权，再按[发布手册](releasing.md)执行。

### v2.105.2 仍需对齐的行为

- [HotKeys](components/hot-keys/alignment.md#deviation) 仍要求传入 `hotKeys`，且切换监听目标需重新挂载组件。
- [Pagination](components/pagination/alignment.md#deviation) 支持键盘翻页和本地化读屏名称。页码的按钮角色仍覆盖 `li` 语义，待改为列表项中的原生按钮。
- [Progress](components/progress/alignment.md#deviation) 尚未支持 `indeterminate`。line 和 circle 均需补齐未知进度的动画、类型和无障碍语义。

## 历史记录的适用范围

以下带日期的内容保留当时的包数量、版本和验证结论，用于历史追溯。

外部接入与 next 发布已在 2026-09-18 完成：GitHub App、仓库变量/secret、master 保护、npm Environment 和五包 Trusted Publisher 都在真实发布中生效，机器人版本 PR 的创建与更新都实测触发了 CI；next 候选的质量、Chromium、隔离消费门禁、provenance、五包版本与精确依赖、包级标签/Release 和 registry 安装均已核对，见下方历史证据。

Nuxt 文档站及旧逐示例验收已[退役](documentation/README.md)；现行 VitePress 站点作为文档入口维护，但不属于公开包发布门禁。

## Semi v2.105.2 基线升级（2026-11-28）

`vendor/semi-design`、React 对照应用、Inventory 和包内归属信息使用同一官方 tag。基线范围与修复条目见 [上游差异](https://github.com/DouyinFE/semi-design/compare/v2.102.0...v2.105.2) 和 [上游更新日志](https://github.com/DouyinFE/semi-design/blob/v2.105.2/content/ecosystem/changelog/index.md)。旧矩阵、静态文档素材与历史测试保留原始来源版本。

- 新 Foundation 已包含 TimePicker 特殊格式分隔符、Input 自定义长度为零、Transfer 树数据、Typography 小数精度和 Form `setValues` 空值处理等修复。接入时补齐 Form 和 Typography 的 Lodash 导入、AIChatInput 建议事件、Sidebar 搜索和 Slider 失焦事件，并协调 Resizable 触摸事件与 Modal 的 Vue 层级管理。
- Vue 回归已覆盖 Anchor 的 Enter 操作、当前链接无障碍状态，以及 Form 默认数组行首次渲染时读取表单值。Form 自动滚动随 Vue 的错误 DOM 提交执行。TextArea 清空自动高度和 Modal 的视觉顶层 Escape 在升级前已有 Vue 回归覆盖。
- **RadioGroup、DatePicker 和 PinCode** 的实现及回归见各自组件契约。[RadioGroup](components/radio/alignment.md)、[DatePicker](components/date-picker/alignment.md)、[PinCode](components/pin-code/alignment.md)。
- **Pagination** 已支持键盘，分页按钮的 `role` 仍覆盖 `li`，需使用内部原生按钮保留列表语义。对应 [#4005](https://github.com/DouyinFE/semi-design/pull/4005)。
- **关闭按钮 Locale** 已接入 Banner 和 Modal。后续 [SideSheet](components/side-sheet/alignment.md) 也已通过 `useActionLabels` 接入本地化关闭名称。对应 [#4098](https://github.com/DouyinFE/semi-design/pull/4098)。
- **Progress** 的 `indeterminate` 是新功能。Vue 需要补齐 line/circle 的视觉状态、公开类型，并在该模式隐藏百分比文本和 `aria-valuenow`。对应 [#3343](https://github.com/DouyinFE/semi-design/pull/3343)。

首次生产态 Chromium React/Vue 对照共 510 项，486 项通过，24 项失败。Slider 的失焦异常和 InputNumber 的旧 React 控制台断言修复后，两个规格的 10 项专项复测通过。其余失败按实际根因修复。

| 受影响的规格            | 修复                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Banner、Feedback、Modal | 关闭名称及 Feedback 占位符使用 Locale，Feedback 图标支持键盘选择，Modal 页脚采用实际可见文案并保留显式 ARIA 覆盖。                 |
| Calendar                | 事件改用逻辑定位。月卡等待浮层从视口外测量点移入视口，再等待动画结束。RTL 沿用现有视觉阈值，新增带版本号的双端截图，保留旧版原图。 |
| Sidebar                 | React 参考场景显式加载 TypeScript 高亮语法。                                                                                       |
| UserGuide               | 高亮层位于气泡下方一层，步骤遮罩、类名和零外扩生效。自定义容器由高亮层和气泡共享。                                                 |
| Collapse                | Enter 和 Space 走同一点击路径，覆盖已经打开的手风琴项关闭后再打开。                                                                |
| Select                  | 显式启用新版 Tooltip 的 Escape 关闭，避免 Select 和外层 Modal 在同一次按键中关闭。                                                 |
| Image、TimePicker       | Image 预览向 Foundation 提供按 URL 索引的加载状态 `Map`。TimePicker 等待浮层定位和动效完成后再裁剪，继续使用原内缩 2px 快照。      |

初次诊断确认，真实 tarball 的 Vite Form/FormInput 根入口与子路径同样保留 723 个模块和匹配的导出。局部标识符分配造成两端相差 1,001 字节。Vite 改为直接比较实际发出的模块与保留导出。既有绝对体积预算、Rspack 入口体积差门槛和样式断言继续执行。

本轮 `pnpm check` 的源码门禁和 1,627 项单测通过。正式生产态 Chromium React/Vue 对照 510 项、隔离 tarball Chromium 消费 116 项、主题工作台 Chromium 81 项全部通过，均使用 3 个 worker、零重试。隔离 tarball 的安装、公开入口、类型、主题、SSR 和 tree-shaking 检查通过。

## 主题与组件 UI 视觉复核（2026-11-07）

- 对照固定 Semi 基线实际查看全部 85 个功能场景、公开离散尺寸及可见状态的 light/dark 页面；具体覆盖、实际观察、修复和范围边界见[复核记录](../ai-work/2026-11-07-theme-style-review.md)。自动化结果与人工看图分别记录。
- 上述 R-000072 复现的 7 项既有 Button/Modal 失败已定位到 Storybook 漏载 iconButton 样式，补齐真实独立 CSS 入口后，正常生产构建 Chromium 全量 499 项通过，3 worker、无重试。未修改旧快照或像素阈值，因此移除该剩余项。修复前的隔离副本证据仍有效，不能把旧失败归因于新排版主题。
- 同轮修复 Upload 字重级联、日期面板、树/表格结构和聊天/媒体等实际页面差异，补充公开 CSS 依赖与回归。末次 Tree 包装层数值高度修正后，重新生产构建专项 7 项通过；公开 UI 包也重新构建并验证 780 个无 DOM 入口。主题真实 tarball 消费 16 项通过；消费者复用已有外部依赖，未运行隔离安装。本次不替代最终发布候选的完整 `release:check` 或发布授权。

## 组件契约复核（2026-09-22）

- 按固定 Semi `v2.102.0 / cdfba6e520fc83ad871b30f51f36d8af3aaa5a21` 复核 130 个根导出、85 个模块组和 85 份对齐矩阵；82 个公开组件页均有 API 契约，另外 3 个技术入口为 `_base`、`_utils`、`iconButton`。所有矩阵均包含固定基线与验收证据，85 个组件浏览器规格无 `skip` / `fixme`。
- 对缺少统一状态措辞的 Calendar、ConfigProvider、DatePicker、Form、Typography、VideoPlayer 做定向复核：18 个单元/SSR/hydration 文件、104 项测试，以及 7 个生产态 Playwright 规格、38 项测试全部通过，确认没有实现缺口。
- 全量候选检查发现并修复 Pagination small 模式文本节点合并回归，同时保留 SSR hydration 无警告；修复后的单元/SSR 12 项和生产态 Chromium 5 项通过。其余公开能力、已记录 deviation、ARIA、Portal、主题、RTL、Locale、SSR 与发布入口未发现新的未解释差异。
- 当前工作树的 `pnpm check:full` 通过：232 个 Vitest 文件、1,314 项测试，444 项生产态 Chromium，以及构建、主题、SSR、tarball 和真实 tarball consumer 门禁全部通过。
- 本项完成不替代后续候选的 `release:check`、许可/SBOM 核对或产品验收；稳定版发布前仍需以最终候选重新执行门禁。

## 文档与发布合规复核（2026-09-22）

- 盘点 82 个组件 API 页面和 61 份 React 到 Vue 迁移说明，核对包名、Vue 公开 API 与固定基线方向；通过既有上游正文重写链修正简介、主题、暗色模式和无障碍指南中残留的 React Adapter、旧插件与上游规划措辞，未增加第二套展示机制。
- 复核五个公开包的真实 tarball：项目 MIT License、Semi Design v2.102.0 原始许可、第三方声明与 SPDX 2.3 SBOM 均随包生成；`release:verify` 和隔离安装的 `verify:pack-isolated` 均通过，覆盖 exports、ESM、类型、样式、无 DOM 导入与 tree-shaking。
- 生产依赖审计发现 VitePress 1.6.4 默认 Vite 5 链路包含已知漏洞，现按官方兼容范围仅将 `vitepress>vite` 覆盖到 6.4.3；`pnpm audit:prod` 已无已知漏洞，文档构建、类型检查及通用指南生产态 Playwright 回归通过。
- `DOCS_EXAMPLE_TIER=t1` 至 `t5` 的生产态全量巡检共 113 项通过：82 个组件页的 1,033 个 live 示例均存在预览与源码且无客户端错误，22 个通用指南代码块均为 code-only，并覆盖 Select、拖拽、缩放、视频、上传、Form、Table、Chat 与 AI 组件等 11 项实际交互。
- 文档站产品验收覆盖 1280×900 桌面端与 390×844 移动端的简介、快速开始、组件总览、组件页、导航、搜索及亮暗主题。验收发现并修正 82 个组件页仍显示“示例代码仍在逐项迁移”的失真提示；生成结果现为 82 条完成提示、0 条迁移中提示，并由逐页面生产态断言防回归。
- 产品验收负责人已于 2026-09-22 确认通过；本地已执行官方 `changeset pre exit`，并在退出状态下通过 `pnpm release:check`：14 项 Changesets 集成测试、1,314 项 Vitest、444 项组件 Chromium、真实 tarball consumer、源码与产物门禁全部通过，生产依赖审计无已知漏洞。当前五包仍为 `1.0.0-next.1`；稳定版 `1.0.0` 版本 PR 尚待本次流程提交合并后由机器人生成，未执行实际发布。

## 历史证据

- **2026-09-01**：基于 `8144bf4` 完成当时的依赖审计、1,116 项单测、589 项 Chromium、构建/主题/SSR/tarball 门禁；五包为 `0.1.0-alpha.4`。旧精确标签和手工升版阻断项已由 Changesets 流程取代。
- **2026-09-11**：Changesets 在 `6302448` 接管发布，旧 `release:bump` 已删除，发布不再要求预先存在精确标签。本地迁移验证与当时的外部核对结论见[迁移记录](../ai-work/20260911-125341-changesets-migration.md)。
- **2026-09-18**：完成五包 `1.0.0-next.0` 发布。候选 `076dc123` 与版本 PR head `98d519ff` 的 tree 一致（`0dfd0bf6`），因此版本 PR 上的本地证据适用于合并后的候选：`release:check` 覆盖 1,295 项单测、444 项 Chromium、`PACK_ISOLATED=1` 真实 tarball consumer 与 `release:verify`。CI 的 `Quality`、`Pack and verify original tarballs`、`Publish with npm OIDC` 与 `postcheck` 全绿（postcheck 在 registry 元数据传播完成后重跑通过）。registry 复核：五包 `next=1.0.0-next.0`、`latest` 未改写、内部依赖为同版本精确值；五个包级标签与 Release 指向该候选；provenance 校验了仓库、workflow、候选 SHA 与产物摘要。同批修掉发布门禁自身的四个问题：PR 检查按不可变 base SHA 解析、产物门禁因缺少 `rg` 而静默跳过、可信版本 PR 被发布意图检查误拦、postcheck 元数据传播预算过短（改为五包并行共享的有界退避，默认 10 分钟）。

当时记录的 Lottie 第三方 direct-eval/大 chunk 提示与固定 React InputNumber DOM 属性告警属于已知观察项，不自动视为产品缺陷或永久豁免；实际候选检查出现相关变化时按证据判断。2026-09-18 另记两条观察项：`tests/browser/components/color-picker.spec.ts` 的 desktop/light `color-picker-data` 像素对比在整套运行中偶发超阈（diff=34、ratio=0.67%、maxChannelDelta=0.216，阈值 0.1%；单独重跑与同条件整矩阵重跑均通过，且该候选未改任何源码或样式，判定为截图抖动，不据此放宽阈值），以及 npm 元数据传播最慢达 188 秒（ui），超出旧 15 秒预算，现由 postcheck 的传播预算覆盖。
