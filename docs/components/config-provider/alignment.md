# ConfigProvider v2.102.0 对齐矩阵

## 固定源码证据

- React Adapter：`vendor/semi-design/packages/semi-ui/configProvider/index.tsx`
- Context：`vendor/semi-design/packages/semi-ui/configProvider/context.tsx`
- 响应式类型：`vendor/semi-design/packages/semi-ui/configProvider/responsiveTypes.ts`
- 默认 Locale：`vendor/semi-design/packages/semi-ui/locale/source/zh_CN.ts`
- 中文/英文文档：`vendor/semi-design/content/other/configprovider/`
- 场景语料：`vendor/semi-design/packages/semi-ui/configProvider/_story/`

初次对照版本为 `v2.102.0` / `cdfba6e520fc83ad871b30f51f36d8af3aaa5a21`。ConfigProvider 没有独立 Foundation 或组件 SCSS；它只消费基础常量并提供 Context。

## 组件边界

- `ConfigProvider.vue`：合并公开 props，提供实例隔离的配置上下文，处理 RTL 包装并桥接 Typography locale。
- `ConfigConsumer.vue`：把最近 Provider 的公开上下文映射为 Vue scoped slot。
- `use-responsive-observe.ts`：管理断点快照、懒注册、两种订阅签名、动态配置与完整清理。
- `config-context.ts` / `types.ts`：维护类型化 InjectionKey、公开类型和默认六断点。
- `semi-global.ts`：保留与上游一致的进程级单例配置入口。

## 公开 API

| React v2.102.0                        | Vue 3.5                              | 结论                                                         |
| ------------------------------------- | ------------------------------------ | ------------------------------------------------------------ |
| `direction="ltr                       | rtl"`                                | 同名 prop                                                    | 等价；RTL 增加 `.semi-rtl` div，LTR 不增加元素 |
| `timeZone`                            | 同名 `string \| number` prop         | 等价透传到 Context                                           |
| `locale`                              | 同名对象 prop                        | 等价透传；当前已完成 Typography 直接消费其 `Typography` 字段 |
| `getPopupContainer`                   | 同名函数 prop                        | 等价透传，为后续 Portal 组件消费                             |
| `responsiveObserve=false`             | 同名 boolean prop                    | 等价；未启用时不访问 `matchMedia`                            |
| `responsiveMap`                       | 完整六断点对象                       | 等价；默认值与固定源码完全相同                               |
| `ConfigProvider.defaultResponsiveMap` | 同名静态属性                         | 等价                                                         |
| `ConfigConsumer` render function      | `ConfigConsumer` scoped default slot | Vue 原生映射                                                 |
| `children`                            | 默认 slot                            | Vue 原生映射                                                 |
| `semiGlobal.config`                   | 同名单例导出                         | 等价配置容器；具体组件在各自切片按固定源码支持清单接入       |

## 状态、订阅与生命周期

- 每个 Provider 拥有独立的 `screensListeners`、`changeListeners` 和 media-query 清理函数；嵌套 Provider 不共享状态。
- `onBreakpoint(callback)` 立即返回完整快照；`onBreakpoint(breakpoints, callback)` 按调用方断点顺序立即回调一次。
- 只有 `responsiveObserve=true` 且至少存在一个订阅时才注册六个监听；最后一个订阅取消后立即清理。
- `responsiveObserve` 从 true 变 false 时清理；重新开启且仍有订阅时重新注册。已注册期间替换 `responsiveMap` 会用新查询重新注册。
- 初始读取和监听注册均只在浏览器能力存在时执行；SSR 使用全 false 快照，不访问 `window`。

## DOM、样式、键盘与无障碍

- LTR 返回 slot Fragment；RTL 输出唯一的 `<div class="semi-rtl">`，子树顺序不变。
- 组件本身没有焦点、键盘、ARIA、Portal 或动效节点；相关契约由消费组件负责。
- 上游没有 ConfigProvider 专属 SCSS。`config-provider.css` 仅发布固定主题 Token/global，使逐组件样式入口可独立安装；RTL 效果来自各消费组件的固定 RTL 选择器。
- dark 不改变 Provider DOM；场景通过 Typography 和共享壳层分别验证 light/dark。窄视口专项用于验证断点快照变化，不构成移动端兼容承诺。

## Locale、RTL、SSR 与迁移

- 默认配置通过 Foundation 集成入口直接使用固定 `pinnedLocale_zh_CN`，包括 dateFnsLocale 和全部组件字段；ConfigConsumer 与 SSR 使用相同对象。完整 57 Locale 的导出验证由 Locale 切片维护，不在 ConfigProvider 中复制数据。
- 用户传入的 Locale 对象保持开放结构，后续组件可按原字段直接消费，不需要修改 ConfigProvider 公共 API。
- React Context.Consumer 的 render function 在 Vue 中迁移为 `v-slot="context"`；Context 值只读消费，更新仍由 Provider props 和内部断点观察驱动。
- SSR import/render 不创建 DOM、media query 或全局监听；hydration 后首次订阅才读取真实断点。

## 验收证据

| 层级           | 覆盖                                                                                                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 单元/SSR       | LTR/RTL DOM、公开/默认 Context、嵌套隔离、动态 locale、两类断点订阅、过滤、取消、默认禁用、静态属性、semiGlobal、SSR                                                 |
| React/Vue 场景 | 固定 React Adapter 请求、RTL 包装、Consumer、timeZone、en-US Typography、嵌套 LTR、桌面/窄视口断点                                                                   |
| Chromium       | 公开 DOM、计算样式、几何、响应式 viewport、无 console/page error、desktop/narrow light/dark 截图                                                                     |
| 发布包         | 根/`config-provider` default/named ESM 与声明、`ConfigProvider.defaultResponsiveMap`、`CONFIG_BREAKPOINTS`、`config-provider.css`、SSR import、真实 tarball 离线安装 |

当前没有 accepted visual/behavior deviation。Vue scoped slot、InjectionKey 和响应式只读上下文属于框架原生映射。

## 文档示例补充验收

三个双语 live 示例及默认 Locale/DatePicker readonly 回归见 `docs/documentation/config-provider-acceptance.md`。文档示例不以组件既有 ready 状态代替严格验收；有效结果读取 coverage.json。

### 文档消费者后续修复（2026-09-06，用户已确认）

第二份消费者补丁对齐 TextArea 默认 validation class、Checkbox normal/card enable class、Switch 缺省 checked ARIA、DatePicker 四类输入的装饰图标、TimePicker 实际触发节点、Navigation 箭头，以及 Steps 有/无监听器的点击状态。Steps 的当前项保留上游点击样式但不发出 change，另验证动态增删监听器。Navigation 的缺省 aria-expanded 被 Dropdown 覆盖，因此 Dropdown 内部触发器也保留 props.visible 缺省与显式 false 的区别（固定 `dropdown/index.tsx` 的 state.popVisible 初始为 props.visible）。未新增公开 API。

Chromium 定向回归不能替代 ConfigProvider 新文档组合矩阵；后续完整验收结果见下节。

## 2026-09-06 消费者续验

用户授权后，DatePicker/TimePicker 按固定上游区分 UTC value 更新与 state.value 的时区重投影；Modal 独立清理 mask/content 入场状态。Typography 改为正式 Tooltip/Popover 集成，ConfigProvider 直接导入 typography-locale 注入键，避免聚合入口产生循环。最终文档矩阵 16/16 通过（双语、light/dark、Direction LTR/RTL），无失败/重试/跳过；真实 tarball 安装、ESM、类型、样式与 SSR import 通过。当时的[验证记录](../../../ai-work/20260906-133100-config-provider-strict-acceptance.md)保留在仓库中，原始报告已随[旧站点清理](../../documentation/README.md)。
