# @aifuxi/semi-theme-default

## 2.4.0

### Minor Changes

- [#123](https://github.com/aifuxi/semi-ui-vue/pull/123) [`880d3b1`](https://github.com/aifuxi/semi-ui-vue/commit/880d3b142e85191f008a2e71b21980fe3d16f5de) Thanks [@aifuxi](https://github.com/aifuxi)! - 颜色工具支持 Semi DSM 控制台的色阶生成方式。`createColorTheme` 可通过 `sourceMode` 指定品牌色的起算模式，另一模式逐组反转。`generateColorScale` 可通过 `preserveBase` 保留单组基准色。原有调用和默认主题保持不变。

## 2.3.11

### Patch Changes

- [#118](https://github.com/aifuxi/semi-ui-vue/pull/118) [`f4362db`](https://github.com/aifuxi/semi-ui-vue/commit/f4362db00af6dc6ec52cc75e8d0b516ca1243029) Thanks [@aifuxi](https://github.com/aifuxi)! - 修复暗色模式下 light 样式的 Toast 透出底层内容的问题，保留成功、警告、错误和信息提示的状态配色。

## 2.3.10

### Patch Changes

- [#116](https://github.com/aifuxi/semi-ui-vue/pull/116) [`3817077`](https://github.com/aifuxi/semi-ui-vue/commit/38170770398113ee7677e8ff26b0b87c0a33226c) Thanks [@aifuxi](https://github.com/aifuxi)! - 修正 Tree 展开与折叠按钮的读屏名称，支持用 Tab 进入节点、方向键导航以及 Enter 或空格选择。补齐 TreeSelect、Cascader 和 Transfer 的键盘操作与焦点反馈，改进导航、面包屑、侧栏和标签相关控件的读屏名称，并支持用键盘移除聊天附件。

## 2.3.9

No changes in this release.

## 2.3.8

### Patch Changes

- [#111](https://github.com/aifuxi/semi-ui-vue/pull/111) [`7d4c726`](https://github.com/aifuxi/semi-ui-vue/commit/7d4c726febd90bb87452874d3e7766564f631751) Thanks [@aifuxi](https://github.com/aifuxi)! - 本地化分页、上传和轮播控件的读屏名称。分页切换每页条数后保留焦点，Select 支持调用方提供无障碍名称，上传触发器和文件卡片操作以及轮播箭头和指示器支持键盘激活。

## 2.3.7

No changes in this release.

## 2.3.6

### Patch Changes

- [#106](https://github.com/aifuxi/semi-ui-vue/pull/106) [`4d76a50`](https://github.com/aifuxi/semi-ui-vue/commit/4d76a50562707e2372f679a7d0757e11d4b250ca) Thanks [@aifuxi](https://github.com/aifuxi)! - 修复 Input、TextArea、InputNumber、AutoComplete、TagInput、Select、TreeSelect、Cascader、DatePicker 和 TimePicker 的键盘清空交互。Tab 可聚焦清空按钮，Enter 和空格复用鼠标的清空逻辑，并在清空后恢复焦点。Upload 的清空列表和移除图片操作也支持键盘。

## 2.3.5

### Patch Changes

- [#103](https://github.com/aifuxi/semi-ui-vue/pull/103) [`d986c9f`](https://github.com/aifuxi/semi-ui-vue/commit/d986c9fd57f2a2dc0441c89ab75d22e68dbb7d35) Thanks [@aifuxi](https://github.com/aifuxi)! - 为 Collapse 和 Sidebar 的折叠标题添加清晰的键盘焦点轮廓，支持亮色、暗色和系统高对比度模式。

## 2.3.4

No changes in this release.

## 2.3.3

No changes in this release.

## 2.3.2

No changes in this release.

## 2.3.1

### Patch Changes

- [#88](https://github.com/aifuxi/semi-ui-vue/pull/88) [`ba76bf1`](https://github.com/aifuxi/semi-ui-vue/commit/ba76bf149b49a2a5c9af10f3127515a6a20e9291) Thanks [@aifuxi](https://github.com/aifuxi)! - 修复纵向 Form 字段边界裁切控件的悬停和焦点光晕。

## 2.3.0

### Patch Changes

- [#80](https://github.com/aifuxi/semi-ui-vue/pull/80) [`44fff0f`](https://github.com/aifuxi/semi-ui-vue/commit/44fff0f0d7da883c10f59214f3c9e25503856730) Thanks [@aifuxi](https://github.com/aifuxi)! - 升级 Semi Design 参考基线至 v2.105.2，同步共享 Foundation、主题、语言包和四个 Pin 图标，修复 Form 默认数组行与校验滚动、Anchor 键盘与当前链接语义，并适配 Modal、Resizable、AIChatInput、Sidebar 和 Slider 的 Foundation 更新。

## 2.2.13

No changes in this release.

## 2.2.12

No changes in this release.

## 2.2.11

No changes in this release.

## 2.2.10

No changes in this release.

## 2.2.9

No changes in this release.

## 2.2.8

No changes in this release.

## 2.2.7

No changes in this release.

## 2.2.6

No changes in this release.

## 2.2.5

No changes in this release.

## 2.2.4

No changes in this release.

## 2.2.3

No changes in this release.

## 2.2.2

No changes in this release.

## 2.2.1

No changes in this release.

## 2.2.0

No changes in this release.

## 2.1.5

No changes in this release.

## 2.1.4

No changes in this release.

## 2.1.3

No changes in this release.

## 2.1.2

No changes in this release.

## 2.1.1

No changes in this release.

## 2.1.0

### Minor Changes

- [#32](https://github.com/aifuxi/semi-ui-vue/pull/32) [`da74d73`](https://github.com/aifuxi/semi-ui-vue/commit/da74d73f689c02f9eaf4126b0c5178771ed44b2a) Thanks [@aifuxi](https://github.com/aifuxi)! - 增加独立的颜色生成器公开入口，提供与固定 Semi DSM 算法结果一致的单色阶和全色盘生成、双模式语义主题及普通 CSS 输出。支持局部主题、强制深浅模式和弹层颜色继承，消费者无需 Sass 或专用构建插件；默认主题继续保持固定 Semi v2.102.0 基线。

- [#32](https://github.com/aifuxi/semi-ui-vue/pull/32) [`c5575dd`](https://github.com/aifuxi/semi-ui-vue/commit/c5575ddd2866ee556099478c06a5c49245afe310) Thanks [@aifuxi](https://github.com/aifuxi)! - 提供字体、字号、字重及行高的公开 CSS 主题变量，默认排版保持 Semi v2.102.0 基线。支持局部主题、默认弹层的排版继承，以及主题和字体变化后的 Typography 省略重算；用户定制主题无需 Sass 或专用构建插件。

### Patch Changes

- [#32](https://github.com/aifuxi/semi-ui-vue/pull/32) [`5d5daed`](https://github.com/aifuxi/semi-ui-vue/commit/5d5daed74283bd66661e337701b6a2667661989e) Thanks [@aifuxi](https://github.com/aifuxi)! - 修复普通 Typography 字重覆盖 Upload 文件名强调的级联回归。

  通过固定 Semi 基线的实际深浅模式与尺寸、状态对照，修复日期选择器面板、Select 加载指示、Cascader 初始展开、Tree 加载与虚拟布局、Table 选择禁用、虚拟列宽及分组标题、AI 输入菜单宽度与模板图标、AI 对话删除菜单、Sidebar 链接状态、Chat 默认 Markdown 排版及样式依赖、JSON 搜索焦点与音视频音量轨道尺寸差异。

## 2.0.3

No changes in this release.

## 2.0.2

No changes in this release.

## 2.0.1

No changes in this release.

## 2.0.0

### Major Changes

- [#24](https://github.com/aifuxi/semi-ui-vue/pull/24) [`1754b97`](https://github.com/aifuxi/semi-ui-vue/commit/1754b979690628dd66e0b4179afb93655f2e5c6f) Thanks [@aifuxi](https://github.com/aifuxi)! - 逐组件 CSS 改为通过 `base.css` 和共享样式资源组合依赖。手动导入逐组件 CSS 的使用者需按 `style-dependencies.json` 同时导入对应依赖；`index.css` 全量导入保持不变。

## 1.2.0

No changes in this release.

## 1.1.2

### Patch Changes

- [#20](https://github.com/aifuxi/semi-ui-vue/pull/20) [`49e565c`](https://github.com/aifuxi/semi-ui-vue/commit/49e565ce59a4d01b7c18f32ff946f96932dc969f) Thanks [@aifuxi](https://github.com/aifuxi)! - 补全 Form 样式入口，使单独引入 `form.css` 即可覆盖所有公开的 `Form.*` 字段控件。

## 1.1.1

No changes in this release.

## 1.1.0

No changes in this release.

## 1.0.0

No changes in this release.

## 1.0.0-next.1

No changes in this release.

## 1.0.0-next.0

No changes in this release.

> 0.1.0 是清除旧 alpha 计数时由 Changesets 生成的未发布迁移基线，不代表一次 npm 发布。首个外部候选由后续版本 PR 生成。

## 0.1.0

No changes in this release.
