# 工具链与 IDE

Node.js 与 pnpm 的精确版本由根 `mise.toml` 管理；`package.json` 声明引擎和包管理器契约。`pnpm check:toolchain` 核对配置与实际版本，已纳入 `check:source`、`check:publish-source` 与日常 `check`。

## 本地准备

```bash
mise trust
mise install
mise run deps:install
mise run check:toolchain
```

`mise tasks` 可查看项目入口。日常集成用 `mise run check`，定向单测可用 `mise run test:unit --project node`。`mise run build` 构建公开包和主题包，`mise run dev` 启动 Storybook Vue，可在启动任务的终端按 Ctrl+C 停止。

个人终端可用 `mise activate zsh` 自动切换。mise 任务会使用项目固定版本，其他 pnpm 脚本也可通过 `mise exec -- pnpm …` 执行。无需额外启用 corepack 或全局安装 pnpm。

## WebStorm

共享运行配置在 [.run](../../.run/)，打开项目即可识别：

| 配置名称                | 用途                                 |
| ----------------------- | ------------------------------------ |
| `pnpm check:toolchain`  | 验证 IDE 的 Node/pnpm                |
| `pnpm dev`              | 启动 Storybook Vue 场景站            |
| `pnpm docs:dev`         | 启动组件库文档站（127.0.0.1:4321）   |
| `pnpm theme-studio:dev` | 启动独立主题工作台（127.0.0.1:4322） |
| `pnpm check`            | 日常源码集成                         |
| `pnpm check:artifacts`  | 公开产物与真实包消费                 |
| `pnpm check:full`       | 全量回归                             |
| `pnpm release:check`    | 发布候选验证，不发布                 |

配置使用 `$PROJECT_DIR$`、项目 Node runtime 和 `pnpm` 别名。首次设置或版本检查发现偏差时，分别选择 `mise which node`、`mise which pnpm` 返回的位置，再运行 `pnpm check:toolchain` 复核。也可以直接在 IDE 终端运行 mise 任务，由 mise 选择工具版本。

MCP 先用 `get_run_configurations` 获取名称，再用 `execute_run_configuration` 执行。npm 配置不支持动态参数覆盖；指定单测文件、浏览器 spec 或一次性环境变量时用 IDE 终端。长任务以实际退出码和日志判断结束，不能把启动成功当作检查通过。

CodeGraph 用于已索引代码的符号与依赖分析；配置、文档、索引遗漏或过期内容用定向读取补足。个人 MCP 连接保存在本地配置中，`.codex/config.toml` 不入库。

## 本地 Playwright

本地组件自动测试使用 `pnpm test:browser`，默认由标准 webServer 构建固定 React 参考应用与 Storybook 后启动 preview；React 构建保留开发语义。默认 3 workers、0 retries，并以 `channel: 'chromium'`、`headless: true` 启动完整 Chromium 的新 headless 模式。先运行 `pnpm playwright:install` 准备浏览器；定向运行使用 `pnpm exec playwright test <spec>`，添加 `--headed` 可临时打开窗口。`pnpm test:browser:dev` 用于开发服务诊断。

真实 tarball 浏览器消费使用 `pnpm test:consumer` 与独立的 `playwright.consumer.config.ts`，不依赖组件参考服务。组件单测使用 Vitest/VTU；`pnpm test:unit --project dom` 验证 DOM/hydration，`--project node` 验证无 DOM SSR 与纯工具。所有组件和浏览器消费测试在本地执行。

`pnpm playwright:cli` 复用已锁定的 `@playwright/test@1.62.1` 所带 CLI；对应官方 skill 安装在 [.agents/skills/playwright-cli](../../.agents/skills/playwright-cli/SKILL.md)。CLI 默认读取 [.playwright/cli.config.json](../../.playwright/cli.config.json)，同样使用完整 Chromium 的新 headless 模式。页面服务启动后，在项目根目录执行：

```bash
pnpm playwright:cli -s=semi-debug open 'http://127.0.0.1:4174/iframe.html?id=parity-switch--scenario&viewMode=story'
pnpm playwright:cli -s=semi-debug snapshot
pnpm playwright:cli -s=semi-debug close
# 需要可见窗口时临时启用
pnpm playwright:cli -s=semi-debug open 'http://127.0.0.1:4174/iframe.html?id=parity-switch--scenario&viewMode=story' --headed
pnpm playwright:cli -s=semi-debug close
```

CLI 用于本地页面操作和问题定位；自动回归仍由 Playwright Test 执行。诊断截图、trace 和日志保存在已忽略目录，不提交 Git。

## 依赖与共享资源

依赖由 pnpm workspace、catalog、overrides 和统一 lockfile 管理，保留严格 peer/engine 校验与 `allowBuilds`。pnpm v12 lockfile 的独立 YAML 文档记录包管理器依赖，升级时一并审阅。使用默认用户 store，位置由 `pnpm store path` 查询。

PR CI、发布与发布基准通过 `pnpm_config_registry=https://registry.npmjs.org/` 固定官方源，不修改本地 `.npmrc` 的镜像选择。pnpm 11 起不再读取 `npm_config_*`；仅设置 `npm_config_registry` 不会覆盖 pnpm 12 的仓库配置，npm 子进程仍可保留该变量。2026-11-09 的 CI 在缓存命中后等待镜像站元数据超过 10 分钟，完整日志出现 `registry.npmmirror.com` 慢请求；修正前后使用固定 pnpm 的 `config get registry` 已分别验证镜像源和官方源。此覆盖不改变 frozen-lockfile、供应链策略、peer/engine 或安装脚本检查。配置规则见 [pnpm 11 迁移说明](https://pnpm.io/blog/releases/11.0#npmrc-is-authregistry-only)。

React/Storybook 默认端口为 4173/4174，手动调试分别使用 `pnpm dev:reference`、`pnpm dev`；Storybook 单独构建使用 `pnpm build:storybook`。组件库文档站使用端口 4321，首次运行前先执行一次 `pnpm docs:prepare` 构建公开包与主题包，之后使用 `pnpm docs:dev`、`pnpm docs:build`；仅 UI/主题变化时用 `pnpm docs:prepare:ui` 做增量准备。`DOCS_EXAMPLE_TIER=tN pnpm test:docs` 会完成一次文档生产构建、preview 与梯次页面聚合巡检；需要定位生产 hydration 差异时叠加 `DOCS_HYDRATION_DIAGNOSTICS=1`。站点生成物只写入 `apps/docs` 的已忽略目录。独立[主题工作台](../../apps/theme-studio/README.md)首次运行先执行 `pnpm theme-studio:prepare`，开发端口为 4322，`pnpm test:theme-studio` 使用 4324。正式组件测试不复用已有服务，启动前先处理相同端口占用。并行工作共享代码和构建产物，由一个执行者管理服务。仓库内 worktree 放在已忽略的 `.worktrees/`。

CI 从 mise.toml 读取工具版本；普通 PR 执行全仓 `check:source` 与 `verify:artifacts`，纯版本 PR 仅在符合[证据复用条件](../releasing.md#构建与检查证据复用)时跳过这两步，发布流程执行不含文档站的 `check:publish-source`。CI 不自动执行组件或 consumer 浏览器测试。升级同步 packageManager/engines，按[验证入口](../testing/validation.md)验证受影响工具链与产物。不要清理其他项目的全局工具或缓存。
