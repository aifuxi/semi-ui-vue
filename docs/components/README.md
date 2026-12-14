# 组件契约与使用说明

组件实现以[当前固定基线](../inventory/README.md)为准。查看 Vue 用法可从[文档站](https://semi.fuxiaochen.com/zh-CN/components)进入，核对特定版本时请使用对应版本的代码和公开类型。

可按用途查阅各模块目录中的文件。

| 文件                                             | 用途                                       |
| ------------------------------------------------ | ------------------------------------------ |
| `index.md`、`index.en-US.md` 或 `index-en-US.md` | Vue 用法、公开 API 和示例                  |
| `alignment.md`                                   | 上游源码、Vue 映射、已知差异与验收结果     |
| `react-to-vue.md`（如有）                        | 独立的迁移说明，部分模块将迁移表放在正文中 |

[上游清单](../inventory/README.md)中的 85 个根模块对应 82 个组件页和 `_base`、`_utils`、`iconButton` 三个技术入口。文档站的页面与示例由[本地索引](../../apps/docs/README.md)维护。

修改组件时按[组件契约](../testing/component-contract.md)同步受影响的文档和已知差异，按[验证入口](../testing/validation.md)选择检查范围。
