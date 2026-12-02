# Form 表单

根据 [版本查证流程](../SKILL.md#查证与验证) 核对安装包的 `/form`、`/button` 导出与类型。

## 组织字段与提交

```ts
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Form } from '@aifuxi/semi-ui-vue/form';
```

也可以从根入口 `@aifuxi/semi-ui-vue` 导入组件。`Form.Input`、`Form.Select` 等通过祖先 `Form` 提供的 Vue 上下文按 `field` 注册，单独的原生 `<form>` 无法提供这个上下文。用 `label` 为控件提供可见标签。表单整体初始值用 `:init-values`，字段自身的 `init-value` 优先。挂载后收到的值通过 `formApi.setValues()` 更新。

用 `<Button html-type="submit">提交</Button>` 触发 Form 的校验和提交。按钮在弹窗页脚等表单外的位置时，用 `form="表单ID"` 关联 `<Form id="表单ID">`。重置按钮用 `html-type="reset"`。Button 的 `type="primary"` 控制视觉样式，`html-type` 控制原生按钮行为，默认为 `button`。请求从校验通过后的 `@submit` 发起，处理期间防止重复提交。

| Vue 模板事件    | 参数                                          | 触发时机       |
| --------------- | --------------------------------------------- | -------------- |
| `@submit`       | `values, event?: Event`                       | 提交且校验成功 |
| `@submit-fail`  | `errors: unknown, values, event?: Event`      | 提交校验失败   |
| `@change`       | `formState`，含 `values`、`errors`、`touched` | 表单状态变化   |
| `@value-change` | `values, changedValues`                       | 字段值变化     |
| `@error-change` | `errors, changedErrors`                       | 字段错误变化   |
| `@reset`        | 无                                            | 表单重置       |

`values` 是完整的表单值对象，`changedValues` 是本次变更的部分。可以通过默认插槽 `v-slot="{ formApi, formState, values }"` 或 `:get-form-api` 获取 `FormApi`。`formApi.validate()` 成功时返回值快照，失败时 reject 校验错误。

## 校验时机与提示

- 用 `:rules="[{ required: true, message: '请输入名称' }]"` 声明必填校验。Form 字段会从必填规则生成必填标记和 `aria-required`。条件必填时同步更新规则和必填状态。单独的字段 `required` 属性只设置必填标记和语义，校验仍需规则或校验器。
- 格式、长度和必填等单字段约束优先写成 `rules`。字段 `validator` 优先于该字段的 `rules`。跨字段校验可用字段 `validator(value, values)` 读取其他字段，并按依赖变化重新校验相应字段。使用 Form 级 `validator` 时，提交及 `formApi.validate()` 的校验由它负责，字段级校验器和规则在这两条路径上会被跳过。
- `trigger` 默认是 `change`。适合在用户完成输入后检查的规则可用 `blur`，只需要在提交或显式 `validate()` 时校验可用 `custom`。本地错误在重新校验通过后清除。输入格式说明可用 `help-text`，需要在报错时仍然可见的说明可用 `extra-text`。

| 情况                         | 展示方式                                                                                                                                                               |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 本地校验失败                 | 使用 Form 字段自动渲染的错误，写明问题和修改方式。                                                                                                                     |
| 服务端拒绝某个可编辑字段的值 | 按接口约定的字段标识或业务错误码映射到 `field`，用 `formApi.setError('name', '该名称已被使用，请更换名称')` 就近显示，保留用户输入。                                   |
| 多个字段共同违反约束         | 有明确的修改目标时提示对应字段。需要同时调整时，在字段组下显示一条错误，并把提示和相关控件关联起来。                                                                   |
| 无法关联字段的请求或操作失败 | 从 `@aifuxi/semi-ui-vue/toast` 导入 `Toast`，用 `Toast.error` 提示本次操作失败及可行的恢复操作，保留可继续编辑的输入。需要持续恢复的情况在相关区域提供状态与操作入口。 |

- 同一错误只展示一次。`@submit-fail` 可用于定位和聚焦首个待修正的控件，字段提示已覆盖的错误无需再触发 Toast 或通用的「请检查表单」。`auto-scroll-to-error` 只负责滚动，聚焦由应用处理。
- 异步响应到达时，确认它仍对应当前提交和字段值，再写入服务端字段错误。相关输入变更后，可在 `@value-change` 中用 `formApi.setError(field, undefined)` 清除仍在展示的服务端错误。下次提交时由服务端重新校验。
- 注册字段会生成标签和错误的可访问关联。自行管理值的控件可以放在 `Form.Slot` 中布局，用 `:label="{ text: '邮箱', name: emailId, required: true }"` 设置标签和必填标记，其中 `name` 对应控件的 `id`。用 `Form.Slot` 的 `:error="{ error, errorMessageId }"` 或 `Form.ErrorMessage` 的 `:error` 和 `:error-message-id` 展示一处错误。自控字段需自行校验，在真实控件上同步 `aria-invalid`，用 `aria-describedby` 或 `aria-errormessage` 关联错误内容的 ID。

## 示例与验证

[FormExample.vue](../assets/FormExample.vue) 演示字段注册、必填校验、错误聚焦和提交。初始应显示必填标记。留空提交应聚焦姓名输入框，并在下方显示「请输入姓名」。填写后离开输入框应清除错误，再提交应显示来自 `@submit` 值对象的姓名。

业务接入时还应触发适用的服务端字段拒绝和操作失败，检查错误位置、控件关联、修正后的清除、输入保留及重复提示。

仓库中的 Form 契约和迁移说明位于 `docs/components/form/`，Button 契约位于 `docs/components/button/index.md`。文档站示例可从 `apps/docs/content/zh-CN/input/form.md` 查找。
