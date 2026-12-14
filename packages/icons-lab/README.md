# @aifuxi/semi-icons-lab-vue

从固定 Semi Design `v2.105.2` 资源生成的实验版 Vue 3 图标组件。

> Lab 图标本身属于实验能力，可能比稳定图标更频繁地调整。本包不是 Semi Design 官方 Vue 版本。

## 安装与使用

```bash
pnpm add @aifuxi/semi-icons-lab-vue
```

```ts
import { IconAvatar } from '@aifuxi/semi-icons-lab-vue';
import IconAvatarDirect from '@aifuxi/semi-icons-lab-vue/icons/IconAvatar';
```

本包为 ESM-only，要求 Vue `>=3.5.0`，支持根入口、`Icon` 基座和逐图标子路径。

六个公开包同步升版，稳定版使用 `latest`，预发布版使用 `next`。在同一项目中直接安装多个包时，请保持版本一致。发布记录随包提供，见 [CHANGELOG](CHANGELOG.md)。

## 许可与归属

项目代码使用 MIT License。Semi Design 的原始 MIT 许可、第三方声明和 SPDX 2.3 SBOM 随包发布，详见 `dist/THIRD_PARTY_NOTICES.md`、`dist/THIRD_PARTY_LICENSES/` 与 `dist/SBOM.spdx.json`。
