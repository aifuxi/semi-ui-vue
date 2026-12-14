# @aifuxi/semi-ui-vue

面向 Vue 3.5+、以 Semi Design `v2.105.2` 为固定参考基线的独立组件库实现。

> 本项目不是 Semi Design 官方 Vue 版本，也不代表 DouyinFE 的授权、合作或品牌身份。

## 安装

```bash
pnpm add @aifuxi/semi-ui-vue
```

```ts
import { Button } from '@aifuxi/semi-ui-vue/button';
```

主包是 ESM-only，要求 Vue `>=3.5.0`。可以从根入口导入，也可以使用 `exports` 中列出的组件子路径。Vite 和 Rspack 的浏览器构建会按需加载默认主题。默认主题、稳定图标、Lab 图标与插画包随主包安装，应用直接从这些包导入时请将它们声明为直接依赖。

六个公开包同步升版，稳定版使用 `latest`，预发布版使用 `next`。在同一项目中直接安装多个包时，请保持版本一致。发布记录随包提供，见 [CHANGELOG](CHANGELOG.md)。

## 许可与归属

本实现使用 MIT License。发布包同时携带 Semi Design v2.105.2 及实际运行时依赖的许可证、第三方声明和 SPDX 2.3 SBOM，详见 `dist/THIRD_PARTY_NOTICES.md` 与 `dist/THIRD_PARTY_LICENSES/`。
