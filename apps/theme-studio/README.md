# Theme Studio

Theme Studio 是面向 `@aifuxi/semi-ui-vue` 的独立主题设计器。编辑、交互预览、草稿和导出都在浏览器内完成。工作台不依赖业务项目、文档站路由或在线服务。

## 启动与设计迭代

在仓库根目录使用 mise 锁定的 Node 和 pnpm。

```sh
# 首次运行或公开包源码变更时，准备真实公开包和编译后的 CSS
pnpm theme-studio:prepare
pnpm theme-studio:dev
```

打开 [本地设计器](http://127.0.0.1:4322/#/tokens)。也可使用 WebStorm 的 `pnpm theme-studio:dev` 运行配置。Vite 通过 4322 端口提供热更新，修改工作台自身时无需重建公开包。相对资源路径和 hash 路由支持将 `apps/theme-studio/dist` 部署到静态子目录。文档站仅在 `VITE_THEME_STUDIO_URL` 为有效的公开 HTTPS 地址时显示工作台入口。本地开发可直接访问上述地址。

功能设计阶段先体验实际操作，按改动运行应用级检查。

```sh
pnpm exec eslint apps/theme-studio/src
pnpm theme-studio:build
```

构建包含 Vue 类型检查。现有 `tests/theme-studio`、`playwright.theme-studio.config.ts` 和 `pnpm test:theme-studio` 保留，部分断言依赖旧版模板入口、表单文案和全界面联动行为。交互定型后再对齐并恢复正式回归。当前不将其作为每轮设计调整的前置步骤，未运行的用例不计为通过。

## 在设计器内工作

- **全局样式**。全局和局部品牌色默认沿用 Semi 基线。点击色块取色或输入 HEX 可生成深浅色阶，点击「恢复默认」只复原品牌色，保留手动修改的变量。支持基础色阶、语义色、排版、圆角、间距、阴影和动效。点击画布上的配色或色阶直接定位变量，也可按中文含义和 CSS 名称跨分类检索。
- **基础色阶**。每组左侧的独立色块用于调整基准色，右侧连续色块用于微调单级。点击预览中的深浅色阶可直接切换到对应模式和级别。单级支持 HEX 和 RGB，恢复时回到当前基准色生成的值。
- **生成方式**。品牌色按编辑时的模式调用 `createColorTheme({ brand, sourceMode })`，另一模式逐组反转。单组基准色调用 `generateColorScale` 并启用 `preserveBase`，浅色第 5 级和深色第 4 级保留输入色。手工调整的色组和单级覆盖优先。旧主题没有 `sourceMode` 时保持原来的独立生成方式。
- **自定义色阶**。用「添加色阶」创建十级色组，再在色盘或组件样式的「引用其他变量」中搜索名称。例如 `ocean` 会生成 `--semi-custom-ocean-0` 至 `--semi-custom-ocean-9`。删除前需解除深浅模式中的引用。JSON 通过可选的 `scaleBases` 保存色组基准色。
- **组件样式**。在画布开启「选取组件」，点击支持的控件即可调出属性。按 Esc 退出选取，正常操作控件可检查悬浮、按下、聚焦、禁用或弹层效果。也可以直接用目录选择组件，包括通过触发器预览的 Modal 和 Tooltip。
- **实时预览**。编辑时可切换场景，或在「主题预览」集中浏览组件、表单、表格、排版、交互与局部主题。默认只让画布和对应弹层使用设计中的主题。打开「界面跟随主题」可让编辑器也使用该主题。工作台不会改写页面 body 或 html。
- **编辑方式**。取色、滑块、阴影选项和变量引用会直接生效。文本值按回车或点击「应用变量」提交。全局和组件的圆角、尺寸、间距、排版与动效均标注「深浅色共用」，修改和复原一次即可。色阶单级、颜色和阴影默认只修改当前模式，打开「同步深浅色」后可同时写入或复原两种模式。单项覆盖优先于品牌生成和基础排版设置。
- **控件光晕**。在「全局样式 → 阴影与光晕」开启，直接在画布试用输入框、选择器和多行输入框。可选择悬浮、聚焦或两者，选择器展开视为聚焦。悬浮和聚焦分别调整宽度与深浅色强度，也可分别恢复默认。两种状态默认外扩 4px，浅色强度 10%，深色 18%。悬浮时用对应语义色轻微着色已有边框，聚焦后沿用组件原本的描边。多行输入聚焦时的校验光晕沿用原有语义浅色。控件聚焦或选择器展开时不叠加悬浮光晕。旧版 JSON 中共用的光晕参数会分别载入两种状态。禁用、无边框和组合选择器的内部搜索框不添加光晕。
- **局部主题**。在全局样式中进入「局部主题」，可调整独立品牌、明暗和排版，关闭后继承外层。局部边界用于对照，导出时按需勾选。
- **草稿和历史**。撤销和重做支持工具栏及 Ctrl/⌘+Z、Ctrl/⌘+Shift+Z。保存草稿只写本地 `theme-studio-draft-v1`，刷新后用工具栏历史图标显式恢复。JSON 中的 `overrides.shared` 保存共用变量。导入旧主题时，只有一侧设置过的共用变量会沿用该值，两侧不同则采用文件保存时所选模式的值并提示。无效导入会保留当前主题。

## 给 Vue 应用使用

在「导出」中选择作用范围，核对 CSS 后复制或下载。导出始终包含深浅模式。主题依赖当前组件库的编译样式，按以下顺序在应用入口加载。

```ts
import '@aifuxi/semi-theme-default/index.css';
import './theme-studio.css';
```

**指定容器**是默认选项。使用 `data-semi-theme` 让组件库把主题同步给挂在 body 的默认弹层。旧版 `class="theme-studio-theme"` 配合显式 `theme-mode` 仍可用于容器内的组件。

```vue
<template>
  <section data-semi-theme="theme-studio-theme" theme-mode="light">
    <Button theme="solid">保存</Button>
    <!-- 导出时勾选「包含局部主题」后可使用这个独立区域 -->
    <section data-semi-theme="theme-studio-local" theme-mode="dark">
      <Button theme="solid">局部按钮</Button>
    </section>
  </section>
</template>
```

**整个页面**将主题规则绑定到 body，省去额外的容器。未指定模式时默认浅色，在 body 上设置 `theme-mode="dark"` 可切换深色。

## 适配边界

- 默认值来自固定 Semi `v2.105.2` 的公开 `base.css`。修改品牌时调用 `@aifuxi/semi-theme-default/colors`。品牌色要求带色相的不透明 HEX。基础色阶保留逗号分隔的 RGB 或 RGBA 通道，颜色选择器会转换格式。
- `src/token-catalog.ts` 描述变量和实际作用目标。公开的 `--semi-*` 直接由组件消费。工作台的 `--studio-*` 通过明确的 `.semi-*` 选择器生成普通 CSS。没有组件绑定的间距可供自定义布局使用。组件级编辑覆盖 Button、Input、TextArea、Select、Checkbox、Radio、Switch、Tag、Card、Table、Modal 和 Tooltip。
- `src/theme-css.ts` 为预览、复制和下载生成同一套声明和状态绑定，仅替换主题边界。工作台的面板、表单数据、预览布局与选取效果不会写入 CSS。
- 旧版草稿和 JSON 仍可导入。导入时，旧版迭鹿品牌色转为可编辑的基准色，原有控件光晕按默认参数启用。设计器会跳过已移除的迭鹿专属变量和依赖这些变量的覆盖，同时给出提示。普通变量覆盖、排版及其他主题设置保留。导出 CSS 仅包含字体栈，具体字体由使用项目提供。
