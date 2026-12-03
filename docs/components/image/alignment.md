# Image v2.105.2 对齐矩阵

## 路线与权威来源

- 当前路线：最近完成 Highlight；Image 是固定 `vendor/semi-design/content/order.js` 中紧随其后的公开组件，之后才是 Cropper 与 List。
- 固定基线：Semi Design `v2.105.2`，提交 `7db305200a2b0fd2b20f0559819f2fa55631e2ba`。
- Adapter、公开类型与 DOM：`vendor/semi-design/packages/semi-ui/image/` 下的 `image.tsx`、`preview.tsx`、`previewInner.tsx`、`previewImage.tsx`、header/footer/context 与 `interface.tsx`。
- Foundation 与算法：`vendor/semi-design/packages/semi-foundation/image/` 下的五个 Foundation、`constants.ts` 与 `utils.ts`。
- 样式、动效与 RTL：同目录 `variables.scss`、`image.scss`、`animation.scss`、`rtl.scss`；默认 Token 来自 `semi-theme-default/scss/`。
- 文档与行为语料：`vendor/semi-design/content/show/image/`、`packages/semi-ui/image/__test__/` 与 `_story/`。
- 已就绪依赖：Slider、Tooltip、Divider、Icon、ConfigProvider/Locale 和 Portal 基础已经完成。固定 Adapter 使用的 Skeleton.Image 与 Spin 只承担 Image 私有加载占位，本切片保留其固定 DOM/class 与必要样式，但不提前公开 Skeleton/Spin API。

## Vue 组件边界

| 文件                     | 单一职责                                                          | 契约                                   |
| ------------------------ | ----------------------------------------------------------------- | -------------------------------------- |
| `Image.vue`              | 原图加载、占位/失败态、单图预览入口与 group 消费                  | 公开 props/emits/slots、原生 img attrs |
| `ImagePreview.vue`       | 受控/非受控 group 状态、递归识别/克隆 Image VNode、提供预览上下文 | 公开具名 `ImagePreview`                |
| `ImagePreviewInner.vue`  | Teleport、遮罩、键盘/滚轮、body scroll lock、图片切换与操作区组合 | Image 内部，亦由 ImagePreview 复用     |
| `ImagePreviewImage.vue`  | 图片加载、适应/原始尺寸、缩放、旋转、拖拽和 resize                | Image 内部                             |
| `ImagePreviewHeader.vue` | group 标题、关闭入口和自定义 header/close icon                    | Image 内部                             |
| `ImagePreviewFooter.vue` | 默认/自定义操作区，组合 Slider/Tooltip/Divider/Icon               | Image 内部                             |
| `ImageNodeRenderer.ts`   | 原样承载 VNodeChild prop/slot 内容                                | Image 内部                             |
| `image-context.ts`       | 类型化 group provide/inject，provider 集中修改状态                | Image 内部                             |
| `types.ts` / `index.ts`  | Vue 原生公开类型及根/子路径导出                                   | 公开                                   |

模板可表达的 DOM 使用 SFC；只有递归识别并克隆真实 Image 子 VNode 的 group 适配使用范围受限的 render function。Foundation、DOM 实例、Map 与 timer 均保持 shallow/raw，不接受无意深层代理。

## Image API、默认值与 Vue 映射

| React v2.102.0                     | Vue 契约                              | 默认值 / 映射                                                          | 结论         |
| ---------------------------------- | ------------------------------------- | ---------------------------------------------------------------------- | ------------ |
| `src/width/height/alt/crossOrigin` | 同名 props                            | 原生 img 语义；width/height 同时用于根尺寸                             | 等价         |
| `className/style`                  | 同名兼容 prop + Vue `class/style`     | 合并到 `.semi-image` 根节点                                            | Vue 原生映射 |
| `imgCls/imgStyle`                  | 同名 props                            | 仅落在内部 `img.semi-image-img`                                        | 等价         |
| 其它 img attributes                | Vue attrs                             | 除 class/style/listener 外落到 img；原生 listener 与组件事件不重复触发 | Vue 原生映射 |
| `placeholder/fallback`             | 同名 prop 或 `#placeholder/#fallback` | slot 优先；字符串 fallback 生成 `img[alt=fallback]`                    | Vue 原生映射 |
| `preview`                          | `boolean \| ImagePreviewOptions`      | 缺省 `true`；显式 false 禁用；对象可受控 visible 和覆盖预览 src        | 等价         |
| `onLoad/onError/onClick`           | `@load/@error/@click`                 | load/error 先通知再更新状态；click 始终通知，随后按 preview/group 打开 | Vue emit     |
| `setDownloadName`                  | 同名函数 prop                         | group provider 优先于单图 Preview 配置                                 | 等价         |

`preview` 必须覆盖缺省、显式 `false`、显式 `true` 三态。group 读取子 VNode 时，缺省按 Image 默认 true，SFC 裸 `preview=""` 与 render function `preview: true` 均为启用，只有显式 false 禁用；测试同时使用真实 SFC 模板宿主与 `h()` 宿主。

## ImagePreview API、状态与事件顺序

- `src` 接受 string/string[]；默认 `[]`。group 最终来源顺序为显式 src 后接默认 slot 中递归发现且 preview 未禁用的 Image；preview 对象的 src 覆盖缩略图 src。
- `visible/defaultVisible`、`currentIndex/defaultCurrentIndex` 分别按原始 VNode prop 存在性决定受控；`v-model:visible` 与 `v-model:currentIndex` 作为 Vue 等价双向契约，仍保留 `visibleChange/change` 事件。
- 默认：`lazyLoad=true`、`lazyLoadMargin="0px 100px 100px 0px"`、`closable=true`、`showTooltip=false`、`zoomStep=0.1`、`infinite=false`、`closeOnEsc=true`、`preLoad=true`、`preLoadGap=2`、`zIndex=1070`、`maskClosable=true`、`viewerVisibleDelay=10000`、`minZoom=0.1`、`maxZoom=5`。
- 缩略图懒加载由分组共享的 IntersectionObserver 控制。每张 Image 在 `src` 或 `srcset` 变化时自行登记，进入加载范围后一起应用两个属性。懒加载分组在 SSR 时也延后设置这两个属性。
- 点击 group Image：先 emit Image `click`，再设置/通知 group currentIndex，最后打开预览并通知 visible；受控模式只 emit 更新，不越权改变外部值。
- prev/next：计算循环/边界目标，受控 group 先请求 index 更新；随后按 `change(index)` 再 `prev(index)` 或 `next(index)` 通知，并把 rotation 重置为 0、ratio 重置 adaptation。
- close icon / Esc：先请求 visible=false，再通知 `close`；遮罩关闭只请求 visible=false，不额外发 close。`maskClosable=false`、拖动超过任一轴 5px、header/footer/左右按钮命中时均不关闭。
- zoom：步进与 wheel 均 clamp 到 min/max，实际变化才触发 zoomIn/zoomOut；ratio、rotate、download 分别触发对应回调。下载先启动固定 fetch/blob 流程，再同步通知 download；失败通知 downloadError。
- `initialZoom` 每个 src 首次加载应用一次并 clamp；切换同图的 ratio/resize 不重复应用。

## DOM、样式、Portal 与动效

```text
div.semi-image
  img.semi-image-img[.semi-image-img-preview|.semi-image-img-error]
  div.semi-image-overlay? > loading/status/fallback

Teleport target
  div.semi-portal[.semi-portal-rtl]
    div.semi-image-preview[.semi-image-preview-popup]
      section.semi-image-preview-header
      div.semi-image-preview-image > img + private Spin?
      div.semi-image-preview-icon.semi-image-preview-prev?
      div.semi-image-preview-icon.semi-image-preview-next?
      section.semi-image-preview-footer.semi-image-preview-footer-wrapper
```

- 默认 Portal 首次可见即挂到 body；显式 `getPopupContainer` 优先于 ConfigProvider 容器并在首次可见时解析，只有预览自身的 getter 启用 `position: static` 的 portal wrapper 与 `position:absolute` 的 preview；仅继承 Provider 时保留 fixed 视口定位。
- 默认容器打开时记录 body 原 overflow/width，锁定滚动并补偿 scrollbar；自定义容器不修改 body。关闭与卸载必须恢复原值、移除 keydown/resize/wheel、timer、IntersectionObserver 和预加载回调引用。
- preview 全屏 fixed、overlay Token、opacity 500ms；header 60px、footer 48px，左右按钮 40px；页脚复用固定 Slider/Divider/Icon class 与几何。
- viewer 无操作超时只给 header/footer/左右按钮增加 `.semi-image-preview-hide`，图片仍显示；有效鼠标移动恢复并重启 timer。
- light/dark 由 Token 驱动；RTL 由 `.semi-rtl` / `.semi-portal-rtl` 交换 prev/next、旋转图标与 footer gap。响应式不发明上游断点，移动 viewport 只验证自然裁剪与操作区几何。

## 键盘、焦点、ARIA、国际化与 SSR

- 固定 Adapter 仅注册 window Escape；不为非交互 div 补造 tabIndex/role 或左右键导航。close、prev/next 和 footer Icon 沿用固定 Icon DOM，可点击能力与上游一致。
- 原图 `alt`/`aria-*`/data attrs 保留；预览大图固定 `alt="previewImag"`。自定义 VNode/slot 的 ARIA 由调用方负责。
- Image locale 默认中英文覆盖 preview、prev/next、zoom、rotate、download、adaptive/origin；ConfigProvider 注入的 `locale.Image` 优先，57 Locale 数据由既有 inventory 完整性门禁保持，上游缺失字段回退当前 code 的 zh-CN/en-US 默认值。
- SSR import/setup 不访问 window/document/Image/IntersectionObserver。Image SSR 输出 loading overlay；ImagePreview SSR 输出 group 内容但不创建 Teleport、observer、listener 或 body 副作用；hydration 后再建立客户端能力。

## 测试与发布门禁

- 单元：Image load/error/src 重置、placeholder/fallback、原生 attrs、class/style、preview 三态与单图受控 visible；group template/h() VNode 识别、受控/非受控 index/visible、lazy observer 命中与清理；preview switch/close/mask/Esc、zoom/ratio/rotate、disableDownload、body lock/custom container 与卸载恢复。
- SSR：根/`image` 子路径 import；Image 默认/禁用 preview；ImagePreview group 和显式 src；没有 Teleport/observer/listener/DOM 副作用。
- React/Vue 共享场景：`preview=false` 单图、两张带标题的 group、默认操作区与稳定内联 SVG；所有图片不依赖外网。loading/error/fallback、受控状态、自定义内容和 custom container 由单元/SSR 覆盖。
- Chromium：桌面 `1440×900` 与移动 `390×844` 的 light/dark、LTR/RTL；open/close、prev/next、wheel 缩放、原始尺寸、旋转、Esc、body lock/cleanup；关键颜色/显示/行高 computed style 精确相等，全部 bounding rect 轴差 `<=0.5px`。
- 截图：`threshold<=0.1`、`maxDiffPixelRatio<=0.001`。关闭场景的桌面/移动 light/dark 与 RTL 裁剪图、打开后的预览大图分别直接比较独立 React/Vue PNG buffer 且字节相等；打开态整层和 footer 保留各自独立基线，footer 文本固有排版宽度差 `0.015625 CSS px`，按统一几何门槛验收，不宣称该裁剪 PNG 字节相等。
- 发布：根与 `@aifuxi/semi-ui-vue/image` ESM/声明、默认 `Image`、具名 `Image` 和具名 `ImagePreview`、`@aifuxi/semi-theme-default/image.css`、tree-shaking、SSR-safe import、真实 tarball 安装、许可证/第三方声明/SBOM；声明与运行时不得泄漏 `vendor/**` 或私有 Foundation 类型。固定上游没有 `Image.Preview` 静态成员，本项目不虚构该入口。

## Deviation

- React render props 映射为 Vue scoped slots：`#header="{ title }"`、`#previewMenu="menuProps"`、`#leftIcon/#rightIcon`、`#closeIcon`；同名函数 props 保留以便程序化调用，slot 优先。迁移表逐项说明，能力不减少。
- 固定 `image/index.tsx` 在 `Preview` 之外还具名导出 `PreviewInner`（预览内部实现）。Vue 公开 `ImagePreview`（对应 `Preview`），`ImagePreviewInner.vue` 保持私有：`PreviewInner` 在固定文档中没有使用示例，公开分组预览能力由 `ImagePreview` 完整表达。用户影响：需要该内部组件的高级用法改由 `ImagePreview` 组合；DOM、Portal、动效与事件契约不变。
- Skeleton.Image 与 Spin 尚未作为独立公开 Vue 组件 ready；Image 内部只复现固定加载节点与本组件所需样式，不导出这些私有实现，也不据此声称 Skeleton/Spin 完成。
- 当前无 accepted visual/behavior deviation。Footer 的 `1/2` 文本由 React/Vue 渲染器产生 `0.015625 CSS px` 的亚像素宽度差，颜色、display、line-height 与所有其余轴一致，远低于既定 `0.5 CSS px` 几何门槛；这是已测量的框架排版量化差，不扩大为像素相等结论。

## 验收状态

- 当前状态：`ready`，没有 accepted deviation。
- 行为门禁：Image 聚焦 `13/13`（11 个单元 + 2 个 SSR）通过；全仓 `75` 个测试文件、`554` 个单元与 SSR 测试通过。
- 浏览器门禁：Image 定向 `7/7`、全量 Chromium `292/292` 通过；桌面/移动 light/dark、RTL、打开态交互与运行时错误均完成验收。
- 视觉门禁：关闭场景五组 React/Vue 裁剪 PNG 与打开态预览大图直接字节相等；footer 关键 computed style 精确相等，最大已测几何差为 `0.015625 CSS px`。
- 发布门禁：根/`image` 子路径 ESM 与公开声明、默认/具名 `Image`、具名 `ImagePreview`、独立 `image.css`、SSR-safe import、真实 tarball 安装、许可证/第三方声明/SBOM 全部通过，产物未泄漏 `vendor/**` 或私有 Foundation 类型。

## Image 公开入口锁定（2026-09-18）

- `Image.test.ts` 从 `./index` 同时覆盖默认 `Image`、命名 `Image` 与 `ImagePreview`，锁定根/子路径公开入口关系。SSR 继续从公开入口挂载 `Image` / `ImagePreview`，覆盖无 DOM 渲染、group ID 与非 Portal 输出。

## 2026-09-12 文档严格验收发现的页码文本排版修复

历史记录中 footer 宽度 `0.015625 CSS px` 的差异此前仅按几何门槛检查，本轮文档矩阵对全部关键 computed style 的精确比较暴露其仍不一致，不能沿用历史结论追认当前证据。diagnostic-07 的最内层 `.semi-image-preview-footer-page` 宽为 React 20.59375 / Vue 20.578125 px；其余后代关键样式相同，footer 总宽与居中 transform/right 差异由此传播。trace 明确固定 React 的 `{curPage}/{totalNum}` 是 `1`、`/`、`1` 三个独立文本节点，而 Vue 先前生成单一 `1/1` 节点。

`ImagePreviewFooter.vue` 的现有 menuItems render 边界现使用三个 `createTextVNode` 保持固定文本分段，未修改文字、API、事件、样式或参考侧。现有公开行为单元已覆盖打开第二张显示 `2/2`、切换首张更新 `1/2` 及受控索引，复用该回归而不为内部节点结构新增镜像断言。真实 Chromium 排版与文档完整矩阵仍需主 agent 统一验证；本节仅记录诊断证据与修复，不改历史浏览器报告或指纹，不宣称修复后证据已有效。

本次修复静态与行为检查：UI `vue-tsc --noEmit`、本次文件 ESLint/Prettier 通过；复用 Image 的 11 项单元及 2 项 SSR（共 13 项）全部通过，无跳过或新增快照。真实 Chromium 样式修复结论待统一诊断。

## 2026-09-13 Group 默认 ID 兼容修复

diagnostic-16 的 Group 默认态只有 `.semi-image-preview-group` 缺少固定 React 提供的实例 ID；其余已采样属性一致。固定 `preview.tsx` 构造器生成 group ID，Observer 按该 ID 查找根；Vue 原来已用模板 ref 正确隔离根，但遗漏公开 DOM 标识。现以 setup 中一次 `useId()` 生成带固定 `semi-image-preview-group-` 前缀的稳定 ID，在 `v-bind="attrs"` 前绑定，保留调用方显式 ID 覆盖。Observer 仍直接使用相同实例的 groupRoot ref，不新增全局查询、共享计数器或 DOM 访问。

新增公开 DOM 测试覆盖同宿主三实例默认 ID 非空且不同、响应式更新后稳定、显式 ID 保留；既有 SSR 场景追加默认 ID 存在断言。文档 Container 外层恢复固定 `id="container"`，实际 Portal 解析仍使用该元素 ref。真实默认态视觉和完整矩阵待统一诊断，不删除 ID 测量或改历史证据。

本次 Group ID 修复已通过 UI vue-tsc、修改文件 ESLint/Prettier，以及 Image 12 项单元 + 2 项 SSR（共14项，无失败/跳过）。真实浏览器默认态仍由统一诊断完成。

## Provider 自定义宿主定位修复（2026-11-14）

- 复现：1280×900，Provider 指向应用末尾零高度 relative 宿主。SideSheet 和 Image.Preview 原先误用 absolute，根层 y=900、height=0；Feedback popup 在 200vh 长页面中取消按钮 y=1744，默认 body 对照 y=844。
- 固定依据：`sideSheet/index.tsx:224/236` 与 `image/previewInner.tsx:391/401` 仅根据组件自身的 getPopupContainer 设置 static Portal 和 popup class；`_portal/index.tsx` 才负责 Provider 容器回退。现将挂载点与局部定位请求分开；保留显式容器、SideSheet 全局默认参数及既有滚动、主题和动效行为，不修改 vendor 或 CSS。
- 验证：新增 9 项公开 DOM 配置边界用例（含显式 body getter），其中三个继承 Provider 的路径在旧实现先失败。相关 Modal/SideSheet/Image/Feedback/ConfigProvider 的 20 个文件、123 项 Unit/SSR/hydration 通过；三组件 15 项固定 React/Vue Chromium 对照通过，未更新旧快照。
- 安装包：8 项 Chromium 回归通过，包括 SideSheet 名称与重开，以及三组件在 light/dark、body/Provider/显式容器中的几何、DOM 归属和正常操作。图片可旋转、切换和重开；Feedback 可填写、提交、重开及取消；侧栏可保存、重开及关闭。Provider 对照仍挂在原宿主，实际矩形与 body 对照相等；显式容器继续保持局部定位。
- 产物与边界：`pnpm check:artifacts` 通过主题、无 DOM 导入及真实 tarball 的 exports/类型/样式/tree-shaking 检查。诊断截图和日志留在本地忽略目录。本轮没有发布或升级迭鹿业务项目，业务联调验收仍需在消费升级后执行。

## v2.105.2 对照更新

预览图片加载成功时向 Foundation 提供按 URL 索引的 `Map`，供当前图和相邻预加载共享。分组预览继续覆盖打开整层、图片、页脚和切换。
