---
title: 'Icon 图标'
description: '查找、预览和使用稳定图标、AI 图标与 Lab 彩色图标。'
type: 'basic'
order: 26
icon: 'doc-icons'
---

<script setup lang="ts">
import IconCatalog from '../../../.vitepress/theme/components/IconCatalog.vue';
</script>

## 图标列表

面性、线性和 AI 图标分三个标签页，彩色图标独立展示在下方。每个分类都可折叠，分类和图标顺序来自 Semi Design v2.105.2 的图标目录。输入图标名或分类名可以筛选，点击图标可复制对应包的导入语句。

<IconCatalog />

## 选择图标集

| 类别          | 导入包                       | 颜色                                                                                          |
| ------------- | ---------------------------- | --------------------------------------------------------------------------------------------- |
| 面性、线性    | `@aifuxi/semi-icons-vue`     | 继承 CSS `color`。线性图标通常以 `Stroked` 结尾。                                             |
| AI 单色       | `@aifuxi/semi-icons-vue`     | 名称以 `Level1` 结尾，继承 CSS `color`。                                                      |
| AI 双色、多色 | `@aifuxi/semi-icons-vue`     | 名称如 `IconAIWandLevel2`、`IconAIWandLevel3`，也包括 `IconAILoading`。可用 `fill` 覆盖配色。 |
| Lab 彩色      | `@aifuxi/semi-icons-lab-vue` | 使用图标自带配色。按需安装，与组件库使用同版。                                                |

## 代码演示

### 如何引入

预置图标可直接具名导入并在模板中使用。自行绘制 SVG 时，使用 `@aifuxi/semi-ui-vue/icon` 导出的 `Icon` 基座。直接使用预置图标包时，可以像示例一样引入 `@aifuxi/semi-theme-default/icon.css`，以获得尺寸、对齐和旋转动画样式。

<DemoBlock id="zh-CN-basic-icon-1" title="如何引入" kind="import" />

### 基础使用

在 `<script setup>` 中导入 `IconHome`，模板里即可写 `<IconHome />`。此示例使用默认 16 px 尺寸和当前文字颜色。

<DemoBlock id="zh-CN-basic-icon-2" title="基础使用" kind="live" />

### 旋转

下方三个图标依次演示 `size="small"`、`:rotate="180"` 和 `spin`。`rotate` 传入整数角度，`spin` 让图标持续旋转，适合表示处理中。

<DemoBlock id="zh-CN-basic-icon-3" title="旋转" kind="live" />

### 尺寸

每行是同一个图标，从左到右依次为 `extra-small`（8 px）、`small`（12 px）、`default`（16 px）、`large`（20 px）和 `extra-large`（24 px）。用 `size="inherit"` 可按上下文的 `font-size` 缩放，适合和正文一起排版。

<DemoBlock id="zh-CN-basic-icon-4" title="尺寸" kind="live" />

### 颜色

第一行的图标继承共同容器的 `color`，第二行给每个图标设置自己的 `style.color`。需要适配亮暗色时，可将 `color` 设为 `var(--semi-color-primary)` 等主题变量。

<DemoBlock id="zh-CN-basic-icon-5" title="颜色" kind="live" />

### 双色图标

第一个图标用 `:fill="[颜色一, 颜色二]"` 分别覆盖两处填充色，第二个用单个颜色字符串统一填充。

<DemoBlock id="zh-CN-basic-icon-6" title="双色图标" kind="live" />

### 多色图标

左侧保留默认渐变，中间传入四个主题色，右侧传入两个颜色供多个渐变色位循环使用。用 `fill` 传 CSS 颜色字符串或颜色数组。

<DemoBlock id="zh-CN-basic-icon-7" title="多色图标" kind="live" />

### 自定义图标

将 SVG 或封装好的 Vue 图标组件放入 `Icon` 的默认插槽。示例复用同一份 SVG，右侧图标通过 `:rotate="180"` 旋转。用 `viewBox` 定义绘制坐标，SVG 的 `width` 和 `height` 用 `1em`，即可随 `Icon` 的 `size` 缩放。

<DemoBlock id="zh-CN-basic-icon-8" title="自定义图标" kind="live" />

### 使用 SVG 自定义图标

下面是一份可直接复制到 Vue 单文件组件的最小示例。自定义单色图标的路径可用 `fill="currentColor"` 或 `stroke="currentColor"` 跟随主题文字色。

<DemoBlock id="zh-CN-basic-icon-9" title="使用 SVG 自定义图标" kind="code" />

## API 参考

### Vue 契约

> 以下内容以 `packages/ui/src/icon/index.ts`、`packages/icons/src/components/Icon.ts`、`packages/icons/src/index.ts` 的公开类型为准。

#### Vue 用法

- `class`、`style`、ARIA 属性和原生事件监听器通过 attrs 传给根 span。
- 组件 ref 暴露只读 `element`，指向根 `HTMLSpanElement`；`convertIcon` 由 `@aifuxi/semi-icons-vue` 导出。

#### Vue 事件

**Icon 原生监听器**

| 事件                                | 参数                | 说明               |
| ----------------------------------- | ------------------- | ------------------ |
| click                               | [event: MouseEvent] | 点击图标           |
| mousedown / mouseup                 | [event: MouseEvent] | 按下或抬起鼠标按钮 |
| mouseenter / mouseleave / mousemove | [event: MouseEvent] | 鼠标指针事件       |

#### Vue 插槽

**Icon**

| 插槽    | 作用域参数 | 说明                                   |
| ------- | ---------- | -------------------------------------- |
| default | {}         | 自定义 SVG 内容；对应程序化 `svg` prop |

### Icon

| 属性      | 说明                                                                              | 类型       | 默认值    |
| --------- | --------------------------------------------------------------------------------- | ---------- | --------- |
| fill      | 双色，多色图标的填充颜色                                                          | IconFill   | 无        |
| prefixCls | 样式类名前缀                                                                      | string     | `semi`    |
| rotate    | 旋转度数                                                                          | number     | —         |
| size      | 尺寸，支持`inherit`，`extra-small`，`small`， `default`， `large`， `extra-large` | IconSize   | `default` |
| spin      | 旋转动画                                                                          | boolean    | false     |
| svg       | 图标内容                                                                          | VNodeChild | 无        |
| type      | 图标类型；用于类型 class 与默认 aria-label                                        | string     | —         |

## Accessibility

### ARIA

- 独立表达信息的图标有 `role="img"`。预置图标默认使用图标类型作为名称，例如 `IconHome` 默认是 `home`。可以传入说明图标含义的 `aria-label`。

<DemoBlock id="zh-CN-basic-icon-10" title="ARIA" kind="live" />

- 预置图标内部的 SVG 默认带 `aria-hidden`。图标随文字一起使用时，可给图标本身加 `aria-hidden="true"`。仅有图标的操作用 `Button` 或 `IconButton` 承载，由按钮通过 `aria-label` 提供操作名称。
