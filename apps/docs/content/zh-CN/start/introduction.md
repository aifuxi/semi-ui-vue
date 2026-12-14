---
title: 'Introduction 介绍'
description: '了解 Semi UI Vue 的安装要求、组件用法、主题定制和浏览器兼容范围。'
type: 'start'
order: 1
icon: 'doc-intro'
---

## 什么是 Semi UI Vue

Semi Design 是一套面向企业应用的设计系统。Semi UI Vue 是基于该设计系统的独立 Vue 3 实现，由个人维护，并非 Semi Design 官方项目。组件以 Semi Design `v2.105.2` 为对照基线，使用 Vue 的 props、事件、插槽和 `v-model` 表达交互。

## 在项目中使用

在 Vue 3.5 或更高版本的项目中安装 `@aifuxi/semi-ui-vue`，然后从根入口或组件子路径导入所需组件。Vite 和 Rspack 的浏览器构建会按需加载默认主题。完整安装命令和单文件组件示例见[快速开始](./getting-started)。

可以从[组件总览](../components/)按用途查找组件。以一个带筛选条件的列表页为例：

- 用 [Form 表单](../input/form) 管理筛选条件，在 [Select 选择器](../input/select) 中提供可选值。
- 用 [Table 表格](../show/table) 展示查询结果，按需启用排序、筛选和分页。
- 用 [Modal 对话框](../show/modal) 编辑一条记录，保存成功后用 [Toast 提示](../feedback/toast) 告知用户结果。

组件页提供可运行的 Vue 示例和 API 表。表中的版本列记录上游功能的引入时间。核对项目中可用的属性和事件时，请以安装版本的公开类型为准。

## 让组件适配应用

| 需求               | 配置方式                                                                                                             |
| ------------------ | -------------------------------------------------------------------------------------------------------------------- |
| 调整品牌色和排版   | 在默认主题后加载业务 CSS，按[定制主题](../advanced/customize-theme)覆盖 CSS 变量。                                   |
| 切换明暗模式       | 给 `body` 设置 `theme-mode="dark"` 开启[暗色模式](../advanced/dark-mode)，移除属性恢复亮色。                         |
| 切换语言或阅读方向 | 通过 [LocaleProvider](../other/locale) 设置语言。需要同时设置 RTL 时使用 [ConfigProvider](../other/configprovider)。 |
| 支持键盘和读屏操作 | 按[无障碍指南](../experience/accessibility)为控件提供可访问名称，并核对组件页的键盘与焦点说明。                      |

## 兼容性

主包提供 ESM 和 TypeScript 声明。公开 JavaScript 入口支持在无 DOM 环境中导入。需要服务端渲染时，请查阅具体组件的 SSR 说明，在客户端挂载后再调用依赖 DOM 的方法。

项目使用 Chromium 验证组件的交互、布局和视觉表现。其他浏览器和移动设备未纳入完整回归范围，建议在应用的目标环境中验证关键流程。

项目与 Semi Design 的关系及素材来源见[致谢与声明](./acknowledgements)。
