# 组件契约与历史记录

组件实现以[当前固定基线](../inventory/README.md)为准。查看 Vue 用法可从[文档站](https://semi.fuxiaochen.com/zh-CN/components)进入，核对特定版本时请使用对应版本的代码和公开类型。

可按用途查阅各模块目录中的文件。

| 文件                                             | 用途                                       |
| ------------------------------------------------ | ------------------------------------------ |
| `index.md`、`index.en-US.md` 或 `index-en-US.md` | Vue 用法、公开 API 和示例                  |
| `alignment.md`                                   | 上游源码、Vue 映射、已知差异与历次验收     |
| `react-to-vue.md`（如有）                        | 独立的迁移说明，部分模块将迁移表放在正文中 |

[上游清单](../inventory/README.md)中的 85 个根模块对应 82 个组件页和 `_base`、`_utils`、`iconButton` 三个技术入口。文档站的页面与示例由[本地索引](../../apps/docs/README.md)维护。

旧矩阵中的 `v2.102.0`、提交号和测试数量说明当时的对照来源。基线升级后，查阅具体组件的更新记录与[发布审计](../release-audit-1.0.md)，尤其要区分早期的 `ready` 和后续发现的缺口。少数目录中的 `coverage.md` 只保留[退役站点](../documentation/README.md)的历史映射。

修改组件时按[组件契约](../testing/component-contract.md)同步受影响的文档和已知差异，按[验证入口](../testing/validation.md)选择检查范围。
