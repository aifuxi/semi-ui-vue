---
name: semi-ui-vue
description: 在 Vue 3 项目中使用 @aifuxi/semi-ui-vue 搭建页面、查找组件或排查用法，包括按钮组、表格排序、表单字段、提交、校验和错误提示。按实际安装版本核对公开导入、props、事件和插槽。
---

# Semi UI Vue

## 页面选型

- 新建或改造列表页前，先按[查证流程](#查证与验证)核对项目实际安装版本的公开 API。组件内置能力能满足需求时直接复用，不另外做同功能的按钮、下拉菜单或图标。列排序的选型见 [Table 指南](references/table.md#排序)。
- 页面里的交互控件优先用当前版本的公开组件。独立搜索和选择可分别用 `Input` 和 `Select`。用 `Form.Input`、`Form.Select` 等注册字段时，外层使用同一组件库的 `<Form>`，由它渲染原生 `<form>` 并提供字段注册与校验所需的上下文。复用字段子组件时，由调用方提供这个祖先 `Form`。
- 字段错误在对应控件下方显示一次。无法归到可编辑字段的操作失败可用 `Toast.error`。用 `Banner` 展示需要持续可见的页面级说明。校验、服务端字段错误和可访问反馈的写法见 [Form 指南](references/form.md)。
- 页面结构和静态内容优先用语义 HTML，例如 `main`、`header`、`section`、标题、段落和用于导航的链接。普通布局容器可以用 `div` 和 CSS。没有合适的公开组件时，用带正确标签或无障碍名称的原生控件。

## 按钮组

- 同一层级的并列操作用 `ButtonGroup`，组内实际可点击的按钮统一 `theme`、`size` 和 `type`。单个操作直接用 `Button`。有主次层级的操作各自使用独立按钮，例如弹窗底部的取消与确认。
- 组属性应用于直接子级 `Button`。当 `Popconfirm`、`Dropdown`、`Tooltip` 等组件包装了按钮，要在实际触发的 `Button` 上显式设置与组一致的 `theme`、`size` 和 `type`。组内删除、移除等动作也沿用组内类型，危险色用在确认弹窗或浮层的确认按钮上。
- 检查不同角色、状态和权限下实际渲染的按钮组合。在桌面页面核对底色、文字色和高度，再用悬停和 Tab 聚焦验证相邻按钮和浮层触发按钮。

## 查证与验证

1. 从使用组件的应用目录解析 `@aifuxi/semi-ui-vue`。用 `node -p "require('@aifuxi/semi-ui-vue/package.json').version"` 查看实际安装版本，用 `require.resolve` 定位同一份包元数据。解析不到该入口时，用项目的包管理器或锁文件查这个应用解析出的完整版本。
2. 用 [组件用途索引](references/components.md) 查找候选组件和公开子路径。处理表格排序、筛选、分页或行选择时，读取 [Table 指南](references/table.md)。
3. 从该版本包的 `package.json` 查看 `exports`，沿公开入口的 `types` 核对 props、事件参数、插槽和 `v-model` 对应的更新事件。Vue 的版本要求看 `peerDependencies`。
   - 工作区包查当前检出的源码、组件契约及示例。已发布的包查仓库中对应安装版本的 `@aifuxi/semi-ui-vue@<version>` 标签，目录见索引。[Semi UI Vue 仓库](https://github.com/aifuxi/semi-ui-vue)
   - 找不到同版本文档时，以包的公开声明和实际交互为准。Semi Design 的 React 示例仅作行为参考，Vue 用法以本库公开接口为准。
4. 检查 Vue 模板里的组件选型，再用消费项目的类型检查和相关交互验证导入、事件参数和实际行为。

复现示例时沿用项目的依赖版本和样式入口。新 Vite 项目可用 `pnpm add @aifuxi/semi-ui-vue` 安装，再把示例复制为 `src/App.vue`。当前版本在 Vite 和 Rspack 的浏览器构建里按需加载默认主题，其他构建方式参照所用版本的样式说明。
