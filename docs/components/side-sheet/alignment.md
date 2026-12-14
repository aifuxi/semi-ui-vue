# SideSheet v2.102.0 对齐矩阵

## 权威来源

- 已就绪依赖：Button/IconButton、Icons、ConfigProvider、Portal/Teleport、Modal 的 body scroll 与动效测试基础设施均已进入 `ready`。SideSheet 不依赖后续 Table、Tag、Notification 或 Feedback，可独立形成发布与 Chromium 验收闭环。
- 初次对照来源：`vendor/semi-design` 的 `v2.102.0` / `cdfba6e520fc83ad871b30f51f36d8af3aaa5a21`。
- Adapter/DOM：`packages/semi-ui/sideSheet/index.tsx`、`SideSheetContent.tsx`；Foundation/常量/样式：`packages/semi-foundation/sideSheet/`；中英文 API 与示例：`content/show/sidesheet/`。

## 组件边界

- `SideSheet.vue`：只负责公开 props/emits/slots、全局默认值、可见周期、Foundation、body scroll、Teleport 容器与动效结束时机。
- `SideSheetContent.vue`：只负责固定 mask/header/dialog/body/footer DOM、class、style、data 属性与关闭事件。
- `SideSheetNodeRenderer.ts`：只把 prop/slot 的 `VNodeChild` 安全渲染到固定 DOM 位置。

## 公开 API 与 Vue 映射

| v2.102.0 React API                      | 默认值               | Vue API / 验收                                                                                                |
| --------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------- |
| `visible`                               | `false`              | 同名 prop + `v-model:visible`；取消时先 emit `update:visible(false)`，再 emit `cancel(event)`                 |
| `placement`                             | `right`              | `top/right/bottom/left`；保留 `.semi-sidesheet-{placement}` 与对应位移动效                                    |
| `size`                                  | `small`              | `small/medium/large`；垂直位置为 448/684/920px                                                                |
| `width`                                 | size 宽度            | left/right 设置 inner；top/bottom 固定 `100%`；`mask=false` 时外层持有宽度、inner 为 `100%`                   |
| `height`                                | 水平位置 `448`       | top/bottom 生效；left/right 为 `100%`                                                                         |
| `mask`                                  | `true`               | 同名 prop；保留 `.semi-sidesheet-mask` 与 `aria-hidden=true`                                                  |
| `maskClosable`                          | `true`               | 仅点击 mask 自身关闭，子内容冒泡不关闭                                                                        |
| `closable`                              | `true`               | 标题栏 IconButton；`closeIcon` prop 或 `#closeIcon`，显式 null 保留上游默认 IconClose 语义                    |
| `closeOnEsc`                            | `false`              | Window keydown；仅显式/全局开启时拦截 Escape 并取消                                                           |
| `disableScroll`                         | `true`               | 实际挂到 `body` 时可锁定背景滚动，动态切换即时生效                                                            |
| `motion`                                | `true`               | 保留 mask/content 180ms class；`false` 立即卸载；离场结束后触发隐藏回调                                       |
| `keepDOM`                               | `false`              | 关闭后保留并添加 `.semi-sidesheet-hidden`                                                                     |
| `getPopupContainer`                     | body                 | 显式 prop > ConfigProvider；稳定容器首次可见即为 Portal 父节点；仅组件自身 getter 启用 static Portal 与 popup |
| `zIndex`                                | `1000`               | 应用于 `.semi-portal`                                                                                         |
| `title/footer/children`                 | 无/null              | `#title/#footer/default` 优先于同名 prop；保留 `x-semi-prop`                                                  |
| `bodyStyle/headerStyle/maskStyle/style` | 无                   | 同名 StyleValue；`style` 落在 inner，attrs style 不吞掉固定布局                                               |
| `className`                             | 无                   | `class`/`className` 合并到 `.semi-sidesheet`                                                                  |
| `afterVisibleChange`                    | noop                 | prop 回调 + `afterVisibleChange` emit；打开进入渲染态、关闭完成离场后触发                                     |
| `onCancel`                              | 无                   | `cancel` emit；兼容同名 prop，并避免同一函数重复调用                                                          |
| `aria-label`                            | 无                   | 透传到 `role=dialog` 的 inner 节点                                                                            |
| `canVerticalSetWidth`                   | 无，内部公开类型存在 | 保留同名 prop；为 true 时允许 top/bottom 使用显式 width                                                       |

默认值优先级统一为：当前 VNode 显式 camelCase/kebab-case prop > `semiGlobal.overrideDefaultProps.SideSheet` > 固定上游默认值。`closable/mask/maskClosable/motion/disableScroll/keepDOM/closeOnEsc/visible` 均覆盖缺省、显式 false、显式 true；不得使用 truthiness 推断是否传入。

## 状态与事件顺序

- 初始 `visible=false` 不渲染；初始 `visible=true` 挂载后执行 `beforeShow`，但不伪造一次 React 未产生的 prop-transition 回调。
- `false -> true`：先解除 `displayNone`、解析稳定容器并执行 Foundation `beforeShow`，随后触发 `afterVisibleChange(true)`。
- close/mask/Escape：Foundation `notifyCancel` -> `update:visible(false)` -> `cancel(event)`；受控父级决定实际关闭。
- 实际挂到 `body` 且 `disableScroll=true` 的可见 SideSheet 与 Modal 共享滚动锁。可见期间修改 `disableScroll` 或 Portal 容器时同步持有状态。最后一个持有者退出后恢复原有内联 `overflow` 和 `width`。
- `true -> false`：在退场开始时释放滚动锁并执行 Foundation `afterHide` 移除 keydown，卸载时也释放。`motion=false` 立即隐藏，`motion=true` 在 mask/content animationend 后隐藏，只触发一次 `afterVisibleChange(false)`。
- `keepDOM=true` 时关闭后 DOM 保留但 `.semi-sidesheet-hidden { display:none }`；再次打开复用内容。

## DOM、样式、主题、RTL 与动效

- 进入动效的 mask/content class 在各自 animationend 后独立移除，重新打开重新进入动效。退出等待真实 animationend；移除从状态更新起算的 180ms JS 兜底，避免 CSS 在下一帧才开始时被提前截断。Feedback 文档严格对照覆盖这一生命周期。

- Portal -> `.semi-sidesheet` -> mask + `.semi-sidesheet-inner.semi-sidesheet-inner-wrap` -> content -> header/body/footer；不引入额外布局 wrapper。
- header 恒存在并有 `role=heading aria-level=1`；inner 有 `role=dialog tabindex=-1`。上游未设置 `aria-modal`、自动焦点或 focus trap，Vue 侧不借用 Modal 的额外语义。
- `direction=rtl` 仅添加 `.semi-sidesheet-rtl`；固定 SCSS 反转 direction 与标题对齐，placement 本身不交换。
- 独立 `side-sheet.css` 编译 theme/global/animation、Portal、Button/IconButton、SideSheet 与 Icons；根 CSS 已包含固定 SideSheet SCSS。
- light/dark 依赖固定 `--semi-*` Token；截图不使用 mask，动效场景固定为 `motion=false`，另用行为测试验证 180ms class/卸载时机。

## 键盘、Portal、国际化与 SSR 门禁

- closeOnEsc 缺省 false；开启时只在可见周期监听 window，Escape `stopPropagation` 后取消，关闭/卸载移除监听。
- 稳定自定义容器在首次可见时就是 `.semi-portal` 的父节点；自定义容器不修改 body scroll；ConfigProvider RTL 生效。
- 组件无 locale 文案；zh-CN/en-US 场景用相同结构、不同内容证明 VNode 内容可渲染。
- SSR import 和 render 不访问 document/window；可见态在服务端以内联稳定 Portal/dialog 结构输出，hydration 后再迁移至 body/稳定容器且无 hydration warning。

## 测试与发布证据

- 单元：公开入口 default/named 导出、placement/size 常量、默认 DOM/尺寸/位置、样式/data、slot 优先级、四个默认 true Boolean 的缺省/false/true、全局默认覆盖、mask/close/Escape 事件顺序、body scroll、稳定容器、keepDOM、motion 周期、RTL。
- Chromium：同进程 React/Vue 的来源、公开行为、computed style 与 bounding rect；桌面/移动 light/dark 和 RTL 成对局部 PNG，并直接比较独立 buffer。
- 发布：根/`side-sheet` ESM 与声明、逐组件 CSS、SSR-safe import、tree-shaking、合规产物和真实 tarball 消费。

## Deviation 与状态

- React `children/ReactNode/className` 映射为 Vue `slots/VNodeChild/class`，并增加原生 `v-model:visible` 与 emits；这是框架原生映射，不构成能力损失。
- 可访问名称存在明确的行为修正：固定 React 基线声明并下传 `aria-label`，但 `SideSheetContent` 没有将其输出到 dialog；Vue 按公开 API 将显式名称输出到 `role=dialog`，不复刻该缺陷。其他未解释的 DOM、样式、几何、事件或截图差异仍阻止 `pending -> ready`。
- 当前状态：`ready`；固定源码、单元/SSR、主题/打包与 Chromium 全量门禁均已通过。

## 关闭按钮读屏名称

`SideSheetContent.vue` 从 `useActionLabels()` 读取 `actionLabels.close`，为标题栏的关闭按钮提供本地化名称。调用方传入的 `aria-label` 仍用于对话框本身。

## 可访问名称修复（2026-11-08）

- Vue 会将已声明的 `aria-label` 规范化为运行时 `ariaLabel`；可选属性解析按该键读取实例值，公开类型与全局默认配置仍使用 `aria-label`。名称最终落到 dialog，而非外层 Portal。
- 显式名称（包括空字符串）优先于全局默认；动态更新、清除、标题插槽和关闭重开均由回归测试覆盖。不自动用可见标题补全未传入的名称，不改变焦点、键盘和动效契约。
- 本次验证范围与结果见 [修复记录](../../../ai-work/2026-11-08-sidesheet-accessible-name.md)，历史全量门禁不作为本次已执行的证据。

## Feedback 文档运行修复（2026-09-07）

- SSR 应用中，退出动画完成后重新挂载 Portal 必须重新求值 slots，不能缓存携带旧宿主节点的 VNode。正文、标题、footer 与关闭图标改为渲染期获取；保留状态、DOM、样式与原有动画。
- `Feedback.ssr.test.ts` 通过选择、提交、真实 `animationend` 事件和重开验证正文及按钮可再次操作；该问题在 `motion=false` 下不会复现。三组件 30 项单元/SSR、直接消费者 39 项、三组件 15 项 Chromium 对照与真实包验证通过。

## 文档严格验收尺寸修复（2026-09-13）

- `side-04` 的 Placement top 失败并非基线高度变化。固定 `sideSheet/constants.ts` 的 HEIGHT=448，React `index.tsx` 将该数值交给 `SideSheetContent.tsx`，React style 自动附加 px。归档 trace 中 React 是 `width:100%;height:448px`，Vue 只有 `width:100%`，高度随内容变为150px。
- Vue 不给数字 style 自动附加 px；`SideSheetContent.vue` 现对公开数字 height、width 及无 mask 外层 wrapperWidth 显式转换 px，字符串（包括50%、40%）原样保留。未修改默认448、尺寸常量、基线、动效或布局结构。数字220的容器场景与Placement默认448都由主agent统一浏览器重验。
- 新增公开DOM和SSR回归先失败（DOM height为空、SSR写出height:448），修复后验证默认448px、显式220px、方向切换、mask=false外层220px/内部100%、百分比原样保留；原有字符串尺寸测试继续保留。
- 2026-09-17 补充修复：初始省略 `mask` 后动态显式设置 `mask=false` 时，SideSheet 会重新读取当前 VNode raw props 并移除遮罩；再切回 `mask=true` 会恢复遮罩。该回归只修正默认 true Boolean 的动态显式性，不改变尺寸转换、Portal、滚动锁或动效边界。
- 文档正式证据与受影响历史回归由本轮主agent统一生成；旧记录中的通过结论不能代替本次输入变化后的证据。

## 多实例 Portal 锚点修复（2026-09-13）

- Outside 首开报 `insertBefore` 的节点不属于父节点。独立 Chromium 探针确认新内容完整渲染、目标为 body，但插入 anchor 位于后挂载 Container 示例内；与 slot 文本或尺寸无关。
- Vue Teleport 在 target 改变时移动 targetAnchor，初始 targetStart 仍在原目标；renderer 的 getNextHostNode 遇到该 start 会跳到对应 end 后的节点。原先所有 SideSheet 未挂载时都指定 body，随后 Container 改目标，使相邻 body SideSheet 的分支替换取得容器内 anchor。
- 客户端在 onBeforeMount 创建实例私有、离线的 DocumentFragment，供未解析目标阶段的 disabled Teleport 使用；SSR 仍保留 body selector 和可见内容。原始 VNode 及 DOM 经 Teleport 移动，不通过 key 重建；初始 start 锚点始终留在离线片段，不影响实际容器的其他 Portal。片段无全局引用，卸载时由 Teleport 清理。
- 双实例 SFC 回归先复现相同 NotFoundError，修复后首开、外部编辑、关闭和重开通过。增加有效目标切换与 keepDOM 隐藏重开的输入节点身份和值保持断言；SSR hydration 验证挂载前已输入的值及原 DOM 节点迁移后保持。14 项单元/SSR通过，正式浏览器由主 agent 统一重验。

## 关闭按钮尺寸扩展（BUG-000139）

固定 v2.102.0 的原生关闭 Button 写死 `size="small"`。Vue 新增 `closeButtonSize?: ButtonSize`，默认 small，复用 Button 的 default/large 档位和主题样式，不修改 vendor。现有 closeIcon prop/slot 独立控制图形，默认尺寸、关闭事件、键盘、Portal 与焦点契约保持原规则。该属性是有意增加的能力，不要求 React 基线提供同名 API。

新增回归覆盖默认 small、undefined、实例/全局优先级、动态尺寸、VNode/slot 图形、命令式 Modal 更新，以及真实 tarball 下的明暗主题、方形尺寸、窄容器、鼠标/Enter/Esc。执行结果见 [修复记录](../../../ai-work/2026-11-11-overlay-close-size.md)。SideSheet 保留基线无自动焦点返回的契约。

## Provider 自定义宿主定位修复（2026-11-14）

- 复现：1280×900，Provider 指向应用末尾零高度 relative 宿主。SideSheet 和 Image.Preview 原先误用 absolute，根层 y=900、height=0；Feedback popup 在 200vh 长页面中取消按钮 y=1744，默认 body 对照 y=844。
- 固定依据：`sideSheet/index.tsx:224/236` 与 `image/previewInner.tsx:391/401` 仅根据组件自身的 getPopupContainer 设置 static Portal 和 popup class；`_portal/index.tsx` 才负责 Provider 容器回退。现将挂载点与局部定位请求分开；保留显式容器、SideSheet 全局默认参数及既有滚动、主题和动效行为，不修改 vendor 或 CSS。
- 验证：新增 9 项公开 DOM 配置边界用例（含显式 body getter），其中三个继承 Provider 的路径在旧实现先失败。相关 Modal/SideSheet/Image/Feedback/ConfigProvider 的 20 个文件、123 项 Unit/SSR/hydration 通过；三组件 15 项固定 React/Vue Chromium 对照通过，未更新旧快照。
- 安装包：8 项 Chromium 回归通过，包括 SideSheet 名称与重开，以及三组件在 light/dark、body/Provider/显式容器中的几何、DOM 归属和正常操作。图片可旋转、切换和重开；Feedback 可填写、提交、重开及取消；侧栏可保存、重开及关闭。Provider 对照仍挂在原宿主，实际矩形与 body 对照相等；显式容器继续保持局部定位。
- 产物与边界：`pnpm check:artifacts` 通过主题、无 DOM 导入及真实 tarball 的 exports/类型/样式/tree-shaking 检查。诊断截图和日志留在本地忽略目录。本轮没有发布或升级迭鹿业务项目，业务联调验收仍需在消费升级后执行。
