# @aifuxi/semi-illustrations-vue

从固定 Semi Design `v2.105.2` 资源生成的 Vue 3 light/dark 插画组件。

> 本包是独立 Vue 复刻项目的一部分，不是 Semi Design 官方 Vue 版本。

## 安装与使用

```bash
pnpm add @aifuxi/semi-illustrations-vue
```

```ts
import { IllustrationNoContent } from '@aifuxi/semi-illustrations-vue';
import IllustrationNoContentDirect from '@aifuxi/semi-illustrations-vue/illustrations/IllustrationNoContent';
```

本包为 ESM-only，要求 Vue `>=3.5.0`，支持根入口、`Illustration` 工厂和逐插画子路径。

六个公开包同步升版，稳定版使用 `latest`，预发布版使用 `next`。在同一项目中直接安装多个包时，请保持版本一致。发布记录随包提供，见 [CHANGELOG](CHANGELOG.md)。

## 许可与归属

项目代码使用 MIT License。Semi Design 的原始 MIT 许可、第三方声明和 SPDX 2.3 SBOM 随包发布，详见 `dist/THIRD_PARTY_NOTICES.md`、`dist/THIRD_PARTY_LICENSES/` 与 `dist/SBOM.spdx.json`。
