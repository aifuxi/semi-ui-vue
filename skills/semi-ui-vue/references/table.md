# Table 表格

根据 [版本查证流程](../SKILL.md#查证与验证) 核对安装包的 `/table` 导出与类型。

```ts
import { Table, type TableChangeInfo, type TableColumnProps } from '@aifuxi/semi-ui-vue/table';
```

也可以从根入口 `@aifuxi/semi-ui-vue` 导入 `Table`。通过 `:columns` 和 `:data-source` 分别传入列配置和行数据。默认从行的 `key` 取标识，也可以通过 `row-key` 指定字段名或函数。声明式 `Table.Column` 适合把列写在模板里，使用时省略 `columns`。

| Vue 模板事件     | 参数                                                  | 触发时机         |
| ---------------- | ----------------------------------------------------- | ---------------- |
| `@change`        | `changeInfo: TableChangeInfo<Row>`                    | 排序、筛选或分页 |
| `@page-change`   | `currentPage: number, pageSize: number`               | 分页变化         |
| `@select-change` | `selectedRowKeys: TableRowKey[], selectedRows: Row[]` | 启用行选择后变更 |

`@change` 接收一个对象，`pagination`、`filters`、`sorter` 和 `extra` 是其中的可选字段。通过 `extra?.changeType` 可以区分 `'sorter'`、`'filter'` 和 `'pagination'`。需要分页、筛选和排序共同触发一次查询时，可集中监听 `@change`。行选择通过 `:row-selection` 开启，受控选中项写入 `rowSelection.selectedRowKeys`。

示例用 `TableColumnProps[]` 和 `TableChangeInfo<Record<string, unknown>>` 对齐采用通用行类型的 `<Table>` 声明。安装包提供其他行类型时，以该声明为准。

需要局部自定义单元格时可用 `#cell="{ column, record, rowIndex, text }"`。该列配置了 `render` 时，列级 `render` 优先。

## 排序

- **允许用户切换列排序时，用 `Table` 表头。** 由外部排序时，在列上设置 `sorter: true`，通过 `sortOrder` 传入当前方向（`'ascend'` 或 `'descend'`，未排序时传 `false`）。`Table` 会渲染排序图标并反映当前方向，不必另外做同功能的按钮、下拉菜单或手绘箭头。数据完整且由表格在客户端排序时，可把 `sorter` 设为比较函数。
- **服务端分页时，排序变更后从第一页重新查询。** 在 `@change` 中识别 `extra?.changeType === 'sorter'`，用 `sorter` 中的列和方向更新查询条件并回写列的 `sortOrder`，将 `currentPage` 重置为 `1` 后重新请求。不要只重排已加载的当前页。
- **固定顺序不做成可点击表头。** 如果用户不能切换顺序，不要仅为渲染箭头而启用 `sorter`；确实需要说明时，用文字注明，例如「按更新时间从新到旧」。

[可运行示例 TableExample.vue](../assets/TableExample.vue) 演示数字排序、分页和统一 `@change`。运行后点击「分数」列标题，表格下方应显示 `sorter`。切换页码后应显示 `pagination`。

仓库中的 Table 契约和迁移说明位于 `docs/components/table/`，文档站示例可从 `apps/docs/content/zh-CN/show/table.md` 查找。
