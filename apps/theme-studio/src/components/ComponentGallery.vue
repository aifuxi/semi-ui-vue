<script setup lang="ts">
import { ref } from 'vue';
import {
  Button,
  Card,
  Checkbox,
  Input,
  Modal,
  Progress,
  Radio,
  RadioGroup,
  Select,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
} from '@aifuxi/semi-ui-vue';
import { useStudio } from '../studio';

/** 场景只改变预览内容，编辑的变量始终属于同一主题。 */
defineProps<{ scene?: string | undefined; component?: string | undefined }>();
/** 预览表单与主题状态分开，保证组件仍可真实交互。 */
const text = ref('Theme Studio');
/** 下拉选项来自主题工作流自身，不包含作者或个人资料。 */
const option = ref('draft');
/** 示例开关用于检查启用状态。 */
const enabled = ref(true);
/** 勾选状态用于检查选中样式。 */
const checked = ref(true);
const includeTypography = ref(false);
const description = ref('为常用控件设置统一的颜色与间距。');
function selectAll(value: boolean): void {
  checked.value = value;
  includeTypography.value = value;
}
/** 模态框按组件正常生命周期进入默认 Portal。 */
const visible = ref(false);
/** 示范状态仅描述主题编辑工作流。 */
const options = [
  { label: '草稿', value: 'draft' },
  { label: '已保存', value: 'saved' },
  { label: '已归档', value: 'archived', disabled: true },
];
/** 表格数据只展示主题相关内容。 */
const rows = [
  { key: '1', name: '品牌颜色', type: '颜色', state: '已编辑' },
  { key: '2', name: '基础排版', type: '排版', state: '默认' },
  { key: '3', name: '组件圆角', type: '形状', state: '默认' },
];
/** 第一行默认选中，第三行不可选，用真实 Table API 展示选择和禁用状态。 */
const rowSelection = {
  defaultSelectedRowKeys: ['1'],
  /** 使用已存在的第三条样式记录演示不可选项，不改变表格数据。 */
  getCheckboxProps: (record: Record<string, unknown>) => ({ disabled: record.key === '3' }),
};
/** 不使用渲染回调，表格直接消费列定义。 */
const columns = [
  { title: '样式', dataIndex: 'name' },
  { title: '类别', dataIndex: 'type' },
  { title: '状态', dataIndex: 'state' },
];
/** 组件变量的消费边界由父主题提供。 */
const studio = useStudio();
/** 关闭默认模态框，并让组件清理 Portal。 */
function closeModal(): void {
  visible.value = false;
}
</script>

<template>
  <div class="component-gallery" data-testid="component-gallery">
    <section v-if="scene === 'overview' || component === 'button'" class="gallery-section">
      <h3>按钮</h3>
      <div class="component-example">
        <Button theme="solid">主要按钮</Button><Button>浅色按钮</Button
        ><Button theme="outline">描边按钮</Button><Button theme="borderless">文字按钮</Button
        ><Button disabled>禁用按钮</Button>
      </div>
      <div class="component-example">
        <Button type="secondary" theme="solid">次要按钮</Button
        ><Button type="warning" theme="solid">警示按钮</Button
        ><Button type="danger" theme="solid">危险按钮</Button>
      </div>
      <div class="component-example">
        <Button theme="solid" size="large">大尺寸</Button><Button theme="solid">默认尺寸</Button
        ><Button theme="solid" size="small">小尺寸</Button><Button loading>加载中</Button>
      </div>
    </section>
    <section
      v-if="(!component && scene !== 'table') || component === 'input' || component === 'select'"
      class="gallery-section"
    >
      <h3>{{ component === 'select' ? '选择器' : '输入与选择' }}</h3>
      <div class="gallery-form">
        <label v-if="component !== 'select'"
          >主题名称<Input v-model="text" aria-label="预览主题名称"
        /></label>
        <label v-if="component !== 'input'"
          ><span id="preview-state-label">主题状态</span
          ><Select
            v-model="option"
            aria-labelledby="preview-state-label"
            :option-list="options"
            :motion="false"
        /></label>
        <label v-if="component !== 'select'"
          >输入错误<Input
            value=""
            placeholder="请输入主题名称"
            validate-status="error"
            aria-label="预览错误输入"
        /></label>
        <label v-if="component !== 'input'"
          >禁用状态<Select
            value="draft"
            :option-list="options"
            disabled
            aria-label="预览禁用选择器"
        /></label>
      </div>
      <div v-if="component === 'input'" class="gallery-form">
        <label>小号输入<Input size="small" value="紧凑主题" aria-label="预览小号输入" /></label>
        <label>大号输入<Input size="large" value="主题标题" aria-label="预览大号输入" /></label>
      </div>
      <div v-if="!component" class="component-example">
        <Checkbox v-model="checked">保存当前模式</Checkbox
        ><Switch v-model="enabled" aria-label="预览启用主题" />
        <Radio default-checked aria-label="使用当前主题">使用当前主题</Radio>
      </div>
      <div v-if="!component" class="component-example">
        <Checkbox disabled default-checked>禁用复选框</Checkbox>
        <Switch disabled default-checked aria-label="预览禁用开关" />
        <Radio disabled default-checked>禁用单选框</Radio>
      </div>
    </section>
    <section v-if="component === 'textarea' || scene === 'overview'" class="gallery-section">
      <h3>多行输入框</h3>
      <div class="gallery-form">
        <label
          >主题说明<Input.TextArea v-model="description" :rows="3" aria-label="主题说明"
        /></label>
        <label
          >禁用<Input.TextArea disabled value="不可编辑" :rows="3" aria-label="禁用说明"
        /></label>
        <label
          >警告<Input.TextArea
            validate-status="warning"
            placeholder="请精简说明"
            :rows="3"
            aria-label="警告说明"
        /></label>
        <label
          >错误<Input.TextArea
            validate-status="error"
            placeholder="请填写说明"
            :rows="3"
            aria-label="错误说明"
        /></label>
      </div>
    </section>
    <section v-if="component === 'checkbox'" class="gallery-section">
      <h3>复选框</h3>
      <div class="component-example">
        <Checkbox
          :checked="checked && includeTypography"
          :indeterminate="checked !== includeTypography"
          @update:checked="selectAll"
          >全选</Checkbox
        >
        <Checkbox v-model="checked">颜色</Checkbox>
        <Checkbox v-model="includeTypography">排版</Checkbox>
      </div>
      <div class="component-example">
        <Checkbox disabled>禁用</Checkbox>
        <Checkbox disabled default-checked>禁用已选</Checkbox>
      </div>
    </section>
    <section v-if="component === 'radio'" class="gallery-section">
      <h3>单选框</h3>
      <RadioGroup name="preview-density" aria-label="界面密度" default-value="regular">
        <Radio value="compact">紧凑</Radio>
        <Radio value="regular">标准</Radio>
        <Radio value="loose">宽松</Radio>
        <Radio value="disabled" disabled>禁用</Radio>
      </RadioGroup>
    </section>
    <section v-if="component === 'switch'" class="gallery-section">
      <h3>开关</h3>
      <div class="component-example">
        <Switch size="small" default-checked aria-label="小号开关" />
        <Switch v-model="enabled" aria-label="默认开关" />
        <Switch size="large" checked-text="开" unchecked-text="关" aria-label="大号开关" />
      </div>
      <div class="component-example">
        <Switch disabled aria-label="禁用开关" />
        <Switch disabled default-checked aria-label="禁用已开启" />
        <Switch loading aria-label="加载中" />
      </div>
    </section>
    <section v-if="scene === 'effects'" class="gallery-section effects-section">
      <h3>状态与光晕</h3>
      <div class="gallery-form">
        <label
          >警告输入<Input
            validate-status="warning"
            placeholder="检查主题名称"
            aria-label="交互警告输入"
        /></label>
        <label
          ><span id="effects-warning-select-label">警告选择</span
          ><Select
            :option-list="options"
            value="draft"
            validate-status="warning"
            :motion="false"
            aria-labelledby="effects-warning-select-label"
        /></label>
        <label
          ><span id="effects-error-select-label">错误选择</span
          ><Select
            :option-list="options"
            value="draft"
            validate-status="error"
            :motion="false"
            aria-labelledby="effects-error-select-label"
        /></label>
        <label>禁用输入<Input disabled value="不可编辑" aria-label="交互禁用输入" /></label>
        <label>只读输入<Input readonly value="仅供查看" aria-label="交互只读输入" /></label>
        <label
          >无边框输入<Input borderless placeholder="透明背景保持原样" aria-label="交互无边框输入"
        /></label>
        <label>多行输入<Input.TextArea placeholder="主题说明" aria-label="交互多行输入" /></label>
        <label
          >多行警告<Input.TextArea
            validate-status="warning"
            placeholder="检查主题说明"
            aria-label="交互多行警告"
        /></label>
        <label
          >多行错误<Input.TextArea
            validate-status="error"
            placeholder="请修改主题说明"
            aria-label="交互多行错误"
        /></label>
      </div>
      <Card title="悬浮阴影" shadows="hover"
        ><Typography.Text>悬浮查看卡片层次变化。</Typography.Text></Card
      >
    </section>
    <section v-if="scene === 'overview' || component === 'tag'" class="gallery-section">
      <h3>标签与反馈</h3>
      <div class="component-example">
        <Tag color="blue">颜色</Tag><Tag color="green">已保存</Tag><Tag color="orange">待调整</Tag
        ><Tag color="red">对比不足</Tag><Tag color="white" size="small">默认标签</Tag>
      </div>
      <Progress :percent="65" />
    </section>
    <section
      v-if="scene === 'overview' || scene === 'table' || component === 'table'"
      class="gallery-section"
    >
      <h3>样式列表</h3>
      <Table
        :columns="columns"
        :data-source="rows"
        :row-selection="rowSelection"
        :pagination="false"
        size="small"
      />
    </section>
    <section v-if="scene === 'overview' || component === 'card'" class="gallery-section">
      <h3>主题卡片</h3>
      <Card title="当前主题" shadows="always"
        ><Typography.Text>颜色、排版与组件样式实时同步。</Typography.Text
        ><template #footer
          ><Button theme="solid" @click="studio.save">保存主题草稿</Button></template
        ></Card
      >
    </section>
    <section v-if="component === 'modal' || component === 'tooltip'" class="gallery-section">
      <h3>{{ component === 'modal' ? '模态框' : '文字提示' }}</h3>
      <Tooltip v-if="component === 'tooltip'" content="当前主题的提示样式" :motion="false"
        ><Button>悬停查看提示</Button></Tooltip
      ><Button v-else theme="solid" @click="visible = true">预览模态框</Button
      ><Modal
        :visible="visible"
        title="保存主题"
        :motion="false"
        width="min(520px, calc(100vw - 32px))"
        @cancel="closeModal"
        @ok="closeModal"
        ><Typography.Text>当前预览使用正在编辑的主题样式。</Typography.Text></Modal
      >
    </section>
  </div>
</template>
