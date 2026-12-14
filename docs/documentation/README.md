# 文档维护

[文档站](../../apps/docs/README.md)使用 VitePress。站点正文、Vue 示例和静态资源都在仓库内维护。组件实现与公开 API 的对照来源见[固定基线](../inventory/README.md)。

## 修改内容

| 目标                               | 编辑位置                                                    |
| ---------------------------------- | ----------------------------------------------------------- |
| 用户指南与组件页                   | [站点正文](../../apps/docs/content/zh-CN/)                  |
| 可运行的 Vue 示例                  | [示例目录](../../apps/docs/.vitepress/theme/demo/examples/) |
| 只展示源码的示例                   | [代码清单](../../apps/docs/data/code-sources.json)          |
| API、React 到 Vue 的映射与已知差异 | [组件契约](../components/README.md)                         |
| 主题编辑与预览功能                 | [Theme Studio](../../apps/theme-studio/README.md)           |

修改公开行为时，同步核对组件契约、站点 API 表和示例。站点直接消费公开包，示例应使用包的公开导出。

## 预览和验证

在仓库根目录执行以下命令。

```bash
pnpm docs:prepare
pnpm docs:dev
```

打开 <http://127.0.0.1:4321> 查看页面。仅修改正文或示例时，无需重复构建公开包。

- 用 `pnpm --filter @workspace/docs prepare:index` 检查页面元数据、分类和示例引用。
- 用 `pnpm --filter @workspace/docs typecheck` 检查主题与示例的类型，用 `pnpm docs:build` 验证生产构建。
- 根据[示例梯次](component-example-complexity-tiers.md)选择浏览器测试。测试会自行构建并启动预览服务，默认使用 4321 端口。

## 验证记录

当前组件状态以对应契约与适用的[验证结果](../testing/validation.md)为准。日志、截图和报告放在已忽略的本地目录或 CI artifacts 中。仓库只跟踪现行测试使用的快照基线。工作记录中引用的已清理附件不随仓库提供。
