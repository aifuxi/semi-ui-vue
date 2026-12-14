# Semi UI Vue

面向 Vue 3.5+ 的独立组件库，以 Semi Design `v2.105.2` 为固定基线，对齐视觉、行为、可访问性和主题。

[Vue 文档站](https://semi.fuxiaochen.com/) · [快速开始](https://semi.fuxiaochen.com/zh-CN/start/getting-started) · [组件总览](https://semi.fuxiaochen.com/zh-CN/components)

## 致谢与声明

Semi UI Vue 是个人维护、借助大量 AI 辅助开发的非官方项目，并非 Semi Design 官方推出或维护的 Vue 3 组件库。项目仍在持续完善，可能存在不稳定、不完整或与官方实现行为不一致的情况，请在使用前自行评估风险。

我很喜欢 Semi Design 的设计理念、视觉风格与工程实践。感谢 Semi Design 团队在设计、工程和开源社区中的投入与贡献。项目文档最初参考 Semi Design `v2.102.0` 官方文档，现按 Vue 3 的组件接口和使用方式独立维护。

Semi Design 的名称、Logo、图标、插画及项目引用的官方素材，其相关权利归 Semi Design 官方及相应权利人所有。相关引用与改写仅用于 Vue 3 兼容实现和文档说明，不代表 Semi Design 官方的授权、认可或背书。

- [Semi Design 官方文档](https://semi.design/zh-CN/start/introduction)
- [Semi Design GitHub](https://github.com/DouyinFE/semi-design)
- [第三方归属声明](THIRD_PARTY_NOTICES.md)

## 安装与使用

下列命令从当前配置的 registry 安装默认渠道；需要预发布版本时显式选择 `@next`，需要固定版本时指定版本号。可用版本与渠道以安装时的 registry 元数据为准。

```bash
pnpm add @aifuxi/semi-ui-vue
```

```vue
<script setup lang="ts">
import { Button } from '@aifuxi/semi-ui-vue/button';
</script>

<template>
  <Button type="primary">开始使用</Button>
</template>
```

主包为 ESM，支持根入口和逐组件导入。Vite 和 Rspack 的浏览器构建会按需加载默认主题。主包已声明所需主题、图标和插画依赖，消费者无需克隆上游 submodule。如果应用直接从这些包导入，请将对应包添加为直接依赖并与主包保持同版。

| 公开包                           | 内容                        |
| -------------------------------- | --------------------------- |
| `@aifuxi/semi-ui-vue`            | Vue 组件                    |
| `@aifuxi/semi-theme-default`     | Semi 默认根主题和逐组件 CSS |
| `@aifuxi/semi-theme-modern`      | 可选现代主题圆角覆盖 CSS    |
| `@aifuxi/semi-icons-vue`         | 稳定图标                    |
| `@aifuxi/semi-icons-lab-vue`     | 实验图标                    |
| `@aifuxi/semi-illustrations-vue` | light/dark 插画             |

支持 Agent Skills 的 AI 编码客户端可以加载 [Semi UI Vue Skill](skills/semi-ui-vue/SKILL.md) 所在的目录，按用途查找组件，并核对安装版本的 API 和示例。

## 开发与发布状态

固定基线的 85 个公开根模块已具备组件切片记录（含 `_base`、`_utils`），资产覆盖 57 个语言源、稳定/Lab 图标和公开插画。源码版本以六个公开包的 `package.json` 为准，预发布模式以 `.changeset/pre.json` 与 Changesets 状态为准；每个发布候选仍需有效的组件与产物验证。

- [组件契约与记录](docs/components/)：公开 API、对齐矩阵和已知差异。
- [测试体系迁移方案](docs/testing/vue-testing-strategy-proposal.md)：已实施并验证的 Vitest、Storybook 与本地 Playwright 分层。
- [发布审计](docs/release-audit-1.0.md)：当前候选准备事项与历史证据。
- [发布手册](docs/releasing.md)：Changesets 版本流程、渠道与外部接入状态；仓库中的版本号不代表 npm 已发布版本。

## 本地开发

[mise.toml](mise.toml) 固定 Node.js 与 pnpm。首次在仓库根执行：

```bash
git submodule update --init --recursive
mise trust
mise install
mise run deps:install
mise run dev
```

Storybook Vue 场景站默认运行于 `http://127.0.0.1:4174`，固定 React 参考应用通过 `mise exec -- pnpm dev:reference` 启动于 `http://127.0.0.1:4173`。浏览器检查前运行 `mise exec -- pnpm playwright:install`。`pnpm test:browser` 自行构建并启动 React/Storybook preview，默认完整 Chromium 新 headless、3 workers、0 retries；请先关闭占用相同端口的手动服务。真实安装包浏览器消费使用独立的 `pnpm test:consumer`。WebStorm 可直接使用 [.run](.run/) 中的共享配置，环境准备见[工具链](docs/architecture/toolchain.md)。

日常本地集成用 `pnpm check`（静态检查与 Vitest 单测），公开产物用 `pnpm check:artifacts`，完整本地回归用 `pnpm check:full`，发布候选用 `pnpm release:check`。组件单测（含源码 SSR）与浏览器消费测试在本地执行；普通 PR 的 CI 运行全仓 `check:source` 和 `verify:artifacts`，发布流水线使用不含文档站的 `check:publish-source`。按影响选择，详见[验证入口](docs/testing/validation.md)。工程边界见[工作区架构](docs/architecture/workspace.md)，代理规则见 [AGENTS.md](AGENTS.md)。

| 本地应用                                    | 首次准备                    | 启动                    | 地址                             |
| ------------------------------------------- | --------------------------- | ----------------------- | -------------------------------- |
| [VitePress 文档站](apps/docs/README.md)     | `pnpm docs:prepare`         | `pnpm docs:dev`         | <http://127.0.0.1:4321>          |
| [Theme Studio](apps/theme-studio/README.md) | `pnpm theme-studio:prepare` | `pnpm theme-studio:dev` | <http://127.0.0.1:4322/#/tokens> |

两个应用独立构建和部署。旧 Nuxt 站点和逐示例验收体系的退役范围见[历史说明](docs/documentation/README.md)。

本项目使用 [MIT License](LICENSE)。发布包携带 Semi Design 及适用第三方许可证、归属声明和 SPDX SBOM。
