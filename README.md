<h1 align="center">
  <img src="./assets/readme/hero.svg" width="100%" alt="Semi UI Vue · Vue 3 组件库，开关、滑块与计数按钮的明暗主题对照" />
</h1>

<p align="center">
  <a href="https://semi.fuxiaochen.com/">文档站</a> ·
  <a href="https://semi.fuxiaochen.com/zh-CN/start/getting-started">快速开始</a> ·
  <a href="https://semi.fuxiaochen.com/zh-CN/components/">组件总览</a> ·
  <a href="https://semi.fuxiaochen.com/zh-CN/advanced/customize-theme">定制主题</a> ·
  <a href="packages/ui/CHANGELOG.md">更新日志</a>
</p>

**Semi UI Vue** 是面向 Vue 3.5+ 和 TypeScript 的组件库。用 [Form](https://semi.fuxiaochen.com/zh-CN/input/form) 和 [Table](https://semi.fuxiaochen.com/zh-CN/show/table) 搭建带筛选的列表页，或用 [AIChatInput](https://semi.fuxiaochen.com/zh-CN/ai/aiChatInput) 和 [AIChatDialogue](https://semi.fuxiaochen.com/zh-CN/ai/aiChatDialogue) 构建对话界面。

本项目由个人独立维护，开发过程中大量使用 AI 辅助，并非 Semi Design 官方项目。组件以 Semi Design `v2.105.2` 为对照基线，具体行为和已知差异见[组件契约](docs/components/README.md)。

## 快速开始

在已有的 Vue 项目中安装主包。使用 Vite 或 Rspack 构建浏览器应用时，组件会按需加载默认主题 CSS。

```bash
pnpm add @aifuxi/semi-ui-vue
```

将下面的代码复制到 `src/App.vue`。每次点击[按钮](https://semi.fuxiaochen.com/zh-CN/basic/button)，计数都会加一。

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Button } from '@aifuxi/semi-ui-vue/button';

const count = ref(0);
</script>

<template>
  <Button theme="solid" @click="count++">已点击 {{ count }} 次</Button>
</template>
```

也可以从 `@aifuxi/semi-ui-vue` 根入口导入组件。主包提供 ESM 和 TypeScript 声明，支持在无 DOM 的环境中导入。

## 主题与多语言

- **切换明暗模式**　给 `body` 添加 `theme-mode="dark"` 开启[暗色模式](https://semi.fuxiaochen.com/zh-CN/advanced/dark-mode)，移除该属性即可恢复亮色。
- **定制品牌色**　在 [Theme Studio](apps/theme-studio/README.md) 中预览组件效果，导出 CSS 或 JSON。
- **切换语言**　在应用根组件使用 [LocaleProvider](https://semi.fuxiaochen.com/zh-CN/other/locale) 设置组件文案的语言，默认为中文。

## 组件与资源包

安装主包时会一并安装默认主题、图标和插画。应用代码直接导入其他包时，请将其列为直接依赖，并与主包保持同一版本。

| 包                                                                   | 用途                                |
| -------------------------------------------------------------------- | ----------------------------------- |
| [`@aifuxi/semi-ui-vue`](packages/ui/README.md)                       | Vue 组件和语言包                    |
| [`@aifuxi/semi-theme-default`](packages/theme-default/README.md)     | 默认主题、逐组件 CSS 和品牌色生成器 |
| [`@aifuxi/semi-theme-modern`](packages/theme-modern/README.md)       | 可选主题，在默认主题上调整圆角      |
| [`@aifuxi/semi-icons-vue`](packages/icons/README.md)                 | 稳定图标                            |
| [`@aifuxi/semi-icons-lab-vue`](packages/icons-lab/README.md)         | 实验图标                            |
| [`@aifuxi/semi-illustrations-vue`](packages/illustrations/README.md) | 亮色和暗色插画                      |

如果编程助手支持 Agent Skills，可加载 [Semi UI Vue Skill](skills/semi-ui-vue/SKILL.md)，按用途查找组件并核对已安装版本的 API 和示例。

## 本地开发

克隆仓库后，在根目录初始化子模块，用 mise 安装 [mise.toml](mise.toml) 指定的 Node.js 和 pnpm 版本，再安装工作区依赖。

```bash
git submodule update --init --recursive
mise trust
mise install
mise run deps:install
```

首次启动文档站或 Theme Studio 前，先执行对应的 `prepare` 命令。终端未启用 mise 时，可用 `mise exec -- pnpm <命令>` 运行脚本。

| 本地应用                                              | 运行命令                                              |
| ----------------------------------------------------- | ----------------------------------------------------- |
| [文档站 · 4321](http://127.0.0.1:4321)                | `pnpm docs:prepare` → `pnpm docs:dev`                 |
| [Theme Studio · 4322](http://127.0.0.1:4322/#/tokens) | `pnpm theme-studio:prepare` → `pnpm theme-studio:dev` |
| [Vue Storybook · 4174](http://127.0.0.1:4174)         | `pnpm dev`                                            |
| [React 对照场景 · 4173](http://127.0.0.1:4173)        | `pnpm dev:reference`                                  |

日常开发使用 `pnpm check` 运行静态检查和单测。首次运行浏览器测试前执行 `pnpm playwright:install`。按改动范围选择[验证命令](docs/testing/validation.md)。

[工具链与 IDE](docs/architecture/toolchain.md) · [工作区架构](docs/architecture/workspace.md) · [文档站开发](apps/docs/README.md) · [文档维护](docs/documentation/README.md) · [项目协作](AGENTS.md) · [发布手册](docs/releasing.md)

## 致谢与许可

感谢 [Semi Design 团队](https://github.com/DouyinFE/semi-design)在设计、工程和开源社区中的贡献。本文档参考 [Semi Design 官方文档](https://semi.design/zh-CN/start/introduction)，由本项目按 Vue 3 接口独立维护。

本项目使用 [MIT License](LICENSE)。Semi Design 的名称、Logo、图标、插画及引用素材的相关权利归相应权利人所有，引用与改写不代表官方授权、认可或背书。发布包附带适用的许可证、[第三方归属声明](THIRD_PARTY_NOTICES.md)和 SPDX SBOM。
