# JsonViewer v2.105.2 对齐矩阵

## 固定证据

- React Adapter：`vendor/semi-design/packages/semi-ui/jsonViewer/index.tsx`
- Foundation：`vendor/semi-design/packages/semi-foundation/jsonViewer/foundation.ts`
- Core：`vendor/semi-design/packages/semi-json-viewer-core/src/`
- Worker 构建：`vendor/semi-design/packages/semi-json-viewer-core/script/compileLib.js`
- 样式：`vendor/semi-design/packages/semi-foundation/jsonViewer/jsonViewer.scss`
- 中英文文档：`vendor/semi-design/content/plus/jsonviewer/`
- 行为证据：`vendor/semi-design/cypress/e2e/jsonViewer.spec.js` 与 `_story/`

固定基线为 Semi Design `v2.105.2`（`7db305200a2b0fd2b20f0559819f2fa55631e2ba`）。

## 组件边界

- `JsonViewer.vue`：公开 props/emits/expose、core 生命周期、尺寸变化重排和自定义 VNode 挂载。
- `JsonViewerSearchControls.vue`：查找、匹配选项、导航、替换以及输入法组合态。
- 私有 Worker manager：保持上游请求协议，以 Vite `?worker&inline` 生成 Blob Worker，并在销毁时终止。

## 公开 API

| React v2.105.2                          | Vue 映射                                                                                           | 默认值与门禁                                            |
| --------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| `value: string`                         | 同名 prop；编辑器仍为非受控，prop 改变时按上游销毁并重建                                           | `''`；验证输入编辑和 `change` 事件                      |
| `width`, `height`                       | `number \| string`，数字转为 CSS px                                                                | 各 `400`；验证根节点与编辑器几何                        |
| `showSearch`                            | 同名 Boolean prop                                                                                  | `true`；覆盖缺省、显式 `false`、显式 `true`             |
| `className`, `style`, data attrs        | `class`/`className`、`style` 与 attrs 合并到根节点                                                 | 验证透传且不落到内部编辑器                              |
| `options`                               | `JsonViewerOptions` 自包含 Vue 类型                                                                | `readOnly: false, autoWrap: true`；options 深变化后重建 |
| `limitSearchButtonBounds`               | 同名 prop，传给 `DragMove.constrainer='parent'`                                                    | `false`；验证拖拽边界和拖后不误触                       |
| `renderSearchButton(default, controls)` | 同名函数，返回 `VNodeChild`；另提供 `#searchButton` scoped slot                                    | 验证默认节点、控制方法和显隐态                          |
| `renderTooltip`                         | 同名函数，返回 `HTMLElement`                                                                       | 默认未设置，详见字符串悬浮提示                          |
| `onChange`                              | `change(value)` 与 `update:value(value)` emit，支持 `v-model:value`                                | 内容改变后、重新搜索前触发                              |
| ref methods                             | `defineExpose`：`getValue/format/search/getSearchResults/prevSearch/nextSearch/replace/replaceAll` | 真实 Worker 下逐项行为验证                              |

`SearchControls` 保持 `showSearchBar`、`onToggleSearchBar`、`onSearch`、`onPrevSearch`、`onNextSearch`、`onReplace`、`onReplaceAll`。自定义 token 的 `render` 可返回 Vue `VNodeChild` 或原生 `HTMLElement`；VNode 由 Vue renderer 挂入 core 提供的占位元素并在重排/卸载时清理。

## 状态与事件顺序

- 初始状态：搜索栏关闭；大小写、正则、全词匹配均为 `false`。
- 打开/关闭搜索栏时同步重置三项搜索选项；关闭不销毁编辑器。
- 搜索输入在非 composition 阶段即时搜索；composition end 后搜索并恢复输入焦点。
- 切换搜索选项先更新状态，再用当前输入重新搜索。
- 内容改变顺序：core 更新 model → `change` / `update:value` emit → 若搜索栏打开则用当前文本重新搜索。
- `readOnly` 时 `replace/replaceAll` 无操作，按钮为 disabled。
- `value` 或 options 深变化：dispose 旧 core/Worker → 清理自定义渲染 → 创建新 core → 重新连接 ResizeObserver。

## DOM / class / 样式

- 根节点仅承载调用方 class/style/data attrs，并固定 `position: relative` 与尺寸。
- 内层 editor 保持 `.semi-json-viewer.semi-json-viewer-background` 及相同尺寸。
- core 保留 `.json-viewer-container`、`.semi-json-viewer-content-container`、`.lines-content`、`.line-scroll-container`、token/line-number/fold/error/completion class。
- 搜索 UI 保留 `.semi-json-viewer-search-bar-trigger`、`-search-bar-container`、`-search-bar`、`-replace-bar`、`-search-options*`。
- 默认主题直接编译固定 `jsonViewer.scss`，逐组件入口为 `json-viewer.css`；light/dark 逐项比较 token computed style。

## 键盘、焦点与 ARIA

- 可编辑 content 容器保留 core 的 `contentEditable`、selection、Enter、Backspace、方向键、undo/redo 和补全键盘逻辑。
- 搜索输入处理 composition，搜索/替换按钮为真实 button；图标按钮补充与本地化文案一致的 `aria-label`。
- 搜索选项为可聚焦 button 语义，`aria-pressed` 表达激活态；这是 Vue 原生可访问映射，不改变上游 class/视觉结构。
- 验证关闭按钮、前后结果、只读时禁用替换、编辑区与搜索输入的焦点行为。

## Worker、SSR、清理与响应式

- 上游 `compileLib.js` 会 bundle `json.worker.ts` 并替换 `%WORKER_RAW%`；源码直连会产生无效 Worker。本项目在唯一允许的 Foundation 边界使用 Vite `?worker&inline`，保持消息协议与 Worker 逻辑来自固定 vendor，同时让 tarball 内的 JS 产物自包含。
- 模块导入不得访问 `window/document/Worker`；core 只在 `onMounted` 创建，因此 SSR import/render 安全。
- `dispose()` 必须 terminate Worker、清空 callback、移除 core DOM/事件 emitter；卸载与 prop 重建均验证。
- `autoWrap=true` 时观察 editor 宽度；变化小于 `0.5px` 忽略，RAF 合并 layout，卸载/关闭时 disconnect/cancel。

## 主题、RTL、国际化与视觉矩阵

- 桌面 `1440x900` DPR 1：light/dark，默认可编辑、搜索打开/匹配、readOnly 自定义渲染。
- 移动 `390x844` DPR 1：固定窄宽 autoWrap 与搜索面板。
- RTL：根场景注入 direction，验证 token、行号、搜索面板与交互不发生未记录漂移；core 固定内联 left/right 结构保持上游结果。
- zh-CN/en-US：使用 LocaleProvider 的 `JsonViewer.search/replace/replaceAll`；验证文案和搜索行为。
- React/Vue 同一 BrowserContext 比较 runtime error、Worker 请求来源、computed style、bounding rect 与组件裁剪截图。

## 发布与门禁

- 根导出与 `@aifuxi/semi-ui-vue/json-viewer` 子路径 default/named 导出；声明不得出现 `vendor/**`、`@workspace/**` 或 `@douyinfe/**`。
- 主题根入口和 `@aifuxi/semi-theme-default/json-viewer.css` 均包含 JsonViewer 样式。
- 真实 tarball 消费验证根/子路径导入、类型、SSR import、Worker 内联（无额外 vendor/worker 文件请求）、编辑/搜索 API 与许可证/SBOM。
- 定向单测覆盖公开 DOM、emits、expose、Boolean 三态、composition、readOnly、custom render、resize/清理；Chromium 覆盖真实 Worker、编辑、折叠、搜索/替换、主题、移动、RTL 与 i18n。

## 字符串悬浮提示

`v2.102.0` 的 Foundation 没有订阅 `hoverNode`。升级到 `v2.105.2` 后，core 的 `src/view/hover/hoverWidget.ts` 在鼠标停留于字符串值节点 700 毫秒后发出 `hoverNode`。Foundation 通过 Vue Adapter 的 `notifyHover` 调用 `renderTooltip(value, element)`。若返回元素，Foundation 发出 `renderHoverNode`，由 core 插入提示容器并定位。移出节点和提示区域时隐藏提示并清空内容。

## 文档回归发现的 Worker 请求隔离修复

Navigation 文档回归的全仓门禁发现 JsonViewer 首轮出现 `ErrorWidget._problems` 为 undefined、重试通过。固定 `src/worker/jsonWorkerManager.ts` 及集成边界原先以 `Date.now() + Math.random()` 生成 messageId；同毫秒内浮点数碰撞会覆盖 callback，使 init 的空响应送到 validate。定时与随机值固定的协议单测已复现该错误。

集成边界改用每个 Worker 实例递增的 messageId；消息格式、Worker 核心及公开行为不变，React/Vue 参考共同使用该既有构建边界。此处是为确定性和请求隔离做的适配，不以增加 retries 掩盖失败。验收包含 init/validate 响应隔离单测、JsonViewer 公开行为/SSR、重复 Chromium 矩阵与全仓回归。

## 公开包 Worker 副作用保留

双语文档补齐在实际公开包上复现：首次搜索后点击替换，文档捕获 `notifyChangeModelContent` 异常。构建后的 inline Worker 字符串为空，Worker收到了 init/foldRange/validate 请求但没有消息处理器，折叠模型因此未初始化。固定 core 的 `worker/json.worker.ts` 通过顶层 `self.onmessage` 注册协议，而其 package.json 的 sideEffects:false 导致公开包的独立 Worker 构建裁掉该模块。

公开包的 Vite worker 构建对这一精确固定入口标记 moduleSideEffects:true，复用现有 Foundation 构建隔离边界；不改 vendor、协议、组件 API 或默认行为。参考静态工作台已有相同保留语义。回归必须用生产构建的真实 Worker 完成初始化、格式化和替换响应，只有源码测试或检查 Worker 构造器存在不能证明修复。

Worker 专属构建同时固定 `common/worker.ts` 为 DedicatedWorker 环境，并以不可调用的报错入口隔离嵌套 manager，避免把主线程的 `%WORKER_RAW%` 模板带入发布产物。该 manager 在固定 JSONModel 的 Worker 分支不会调用。新增构建测试验证真实协议响应；真实 tarball 门禁通过安装包构建浏览器消费者，完成查找、替换与关闭搜索。原有 MIT 归属及 SBOM 来源沿用固定 core，随公开构建重新生成。

## 验收结论（2026-09-18 复核）

- 状态：`ready`。
- 单元/SSR：JsonViewer 单测与 SSR 用例在 `pnpm check` 内通过（该轮 226 个测试文件、1295 条用例）。
- Chromium：`tests/browser/components/json-viewer.spec.ts` 5/5 通过，覆盖固定源码来源、Worker 搜索/替换、公开 DOM、computed style/几何与 light/dark、RTL 对照截图。
- 发布：`pnpm check:artifacts` 通过，覆盖构建（含 Worker 入口保留）、主题入口、SSR dist 枚举与真实 tarball 的 exports、类型、`json-viewer.css`、tree-shaking、许可与 SBOM。
- 静态文档：本轮补齐仓库内 [index.md](./index.md)、[index.en-US.md](./index.en-US.md) 与 [react-to-vue.md](./react-to-vue.md)，覆盖 props/events/slots/methods、options/自定义渲染、搜索与替换、可访问性/键盘、主题/RTL/SSR 与 Worker 发布边界。旧站点的映射见[历史清单](coverage.md)。

## 主题视觉复核（2026-11-07）

普通搜索输入与 composition end 一样，在核心更新搜索高亮后通过 nextTick 恢复查找输入框焦点，对齐固定 `jsonViewer/index.tsx` 的 onChange 行为。真实 light/dark 页面复核搜索匹配、输入框焦点边框及替换栏；浏览器回归继续输入字符，验证焦点不会被 JSON contenteditable 核心抢走。
