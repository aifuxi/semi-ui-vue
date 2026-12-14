# Semi UI Vue

面向 Vue 3.5+ 和 TypeScript 的组件库，提供表单、表格、导航、反馈、数据展示和 AI 对话等组件。支持按需导入、明暗主题和国际化。

[文档站](https://semi.fuxiaochen.com/) · [快速开始](https://semi.fuxiaochen.com/zh-CN/start/getting-started) · [组件总览](https://semi.fuxiaochen.com/zh-CN/components) · [定制主题](https://semi.fuxiaochen.com/zh-CN/advanced/customize-theme)

Semi UI Vue 由个人独立维护，开发过程中大量使用了 AI 辅助，并非 Semi Design 官方项目。组件以 Semi Design `v2.105.2` 为对照基线，具体行为和已知差异见[组件契约](docs/components/README.md)。

## 安装

在已有的 Vue 项目中安装主包即可。

```bash
pnpm add @aifuxi/semi-ui-vue
```

在 `App.vue` 中添加一个按钮，每次点击时更新计数。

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

也可以从 `@aifuxi/semi-ui-vue` 根入口导入组件。主包提供 ESM 和 TypeScript 声明，Vite 和 Rspack 的浏览器构建会按需加载默认主题。

## 主题与资源

主包会安装默认主题、图标和插画依赖。若应用代码直接从这些包导入，请将对应包列为直接依赖，并与主包保持同一版本。

| 包                                                                   | 用途                                |
| -------------------------------------------------------------------- | ----------------------------------- |
| [`@aifuxi/semi-ui-vue`](packages/ui/README.md)                       | Vue 组件和语言包                    |
| [`@aifuxi/semi-theme-default`](packages/theme-default/README.md)     | 默认主题、逐组件 CSS 和品牌色生成器 |
| [`@aifuxi/semi-theme-modern`](packages/theme-modern/README.md)       | 可选主题，在默认主题上调整圆角      |
| [`@aifuxi/semi-icons-vue`](packages/icons/README.md)                 | 稳定图标                            |
| [`@aifuxi/semi-icons-lab-vue`](packages/icons-lab/README.md)         | 实验图标                            |
| [`@aifuxi/semi-illustrations-vue`](packages/illustrations/README.md) | 亮色和暗色插画                      |

给 `body` 添加 `theme-mode="dark"` 即可开启[暗色模式](https://semi.fuxiaochen.com/zh-CN/advanced/dark-mode)。多语言应用可通过 [LocaleProvider](https://semi.fuxiaochen.com/zh-CN/other/locale) 切换组件文案。

支持 Agent Skills 的编码客户端可以加载 [Semi UI Vue Skill](skills/semi-ui-vue/SKILL.md)，按用途查找组件，并核对安装版本的 API 和示例。

## 本地开发

以下步骤用于开发组件库。克隆仓库后，在根目录用 mise 安装 [mise.toml](mise.toml) 指定的 Node.js 和 pnpm 版本。

```bash
git submodule update --init --recursive
mise trust
mise install
mise run deps:install
```

按需启动应用。未在终端启用 mise 时，可用 `mise exec -- pnpm <命令>` 执行下表中的脚本。

| 应用                                        | 首次准备                    | 启动                    | 本地地址                         |
| ------------------------------------------- | --------------------------- | ----------------------- | -------------------------------- |
| [组件文档站](apps/docs/README.md)           | `pnpm docs:prepare`         | `pnpm docs:dev`         | <http://127.0.0.1:4321>          |
| [Theme Studio](apps/theme-studio/README.md) | `pnpm theme-studio:prepare` | `pnpm theme-studio:dev` | <http://127.0.0.1:4322/#/tokens> |
| Storybook Vue 组件场景                      | —                           | `pnpm dev`              | <http://127.0.0.1:4174>          |
| React 对照场景                              | —                           | `pnpm dev:reference`    | <http://127.0.0.1:4173>          |

日常开发使用 `pnpm check` 运行静态检查和单测。首次运行浏览器测试前执行 `pnpm playwright:install`。按改动范围选择[验证命令](docs/testing/validation.md)。

[工具链与 IDE](docs/architecture/toolchain.md) · [工作区架构](docs/architecture/workspace.md) · [文档维护](docs/documentation/README.md) · [项目协作](AGENTS.md) · [发布手册](docs/releasing.md)

## 致谢与许可

感谢 [Semi Design 团队](https://github.com/DouyinFE/semi-design)在设计、工程和开源社区中的贡献。本文档参考 [Semi Design 官方文档](https://semi.design/zh-CN/start/introduction)，由本项目按 Vue 3 接口独立维护。

本项目使用 [MIT License](LICENSE)。Semi Design 的名称、Logo、图标、插画及引用素材的相关权利归相应权利人所有，引用与改写不代表官方授权、认可或背书。发布包附带适用的许可证、[第三方归属声明](THIRD_PARTY_NOTICES.md)和 SPDX SBOM。
