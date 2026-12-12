<script setup lang="ts">
import { ref } from 'vue';
import {
  Button,
  Input,
  Modal,
  Select,
  Switch,
  Tag,
  Popover,
  Typography,
} from '@aifuxi/semi-ui-vue';
import { IconSetting, IconRefresh, IconInfoCircle } from '@aifuxi/semi-icons-vue';
import type { ThemeSettings } from '../studio';
import QuickControls from './QuickControls.vue';

/** 全局与局部主题使用相同真实组件，预览直接消费公开 API。 */
defineProps<{
  name: string;
  title: string;
  theme?: ThemeSettings;
  compact?: boolean;
}>();
/** 弹窗编辑通过原预览边界的所有者更新，避免修改传入 props。 */
const emit = defineEmits<{ change: [value: Partial<ThemeSettings>] }>();
/** 表单业务值与主题相互独立。 */
const project = ref('设计系统');
/** 表单下拉值只演示组件真实交互。 */
const team = ref('design');
/** 示例开关使用当前公开组件。 */
const notifications = ref(true);
/** 默认 body Portal 的声明式弹窗。 */
const modalVisible = ref(false);
/** 主题气泡保持打开以观察外侧编辑，内容带操作，因此使用同色系 Popover。 */
const tooltipVisible = ref(false);
/** 固定的业务选项，避免把主题状态混入预览表单。 */
const teams = [
  { label: '设计团队', value: 'design' },
  { label: '研发团队', value: 'engineering' },
  { label: '所有成员', value: 'everyone' },
];
function resetForm(): void {
  project.value = '设计系统';
  team.value = 'design';
  notifications.value = true;
}
/** 显示弹窗并保留当前主题。 */
function openModal(): void {
  modalVisible.value = true;
}
/** 关闭弹窗，由组件生命周期撤回默认容器桥接属性。 */
function closeModal(): void {
  modalVisible.value = false;
}
/** 切换提示显示，便于保持打开并实时编辑主题。 */
function toggleTooltip(): void {
  tooltipVisible.value = !tooltipVisible.value;
}
</script>

<template>
  <article class="sample-card" :class="{ 'sample-compact': compact }" :data-testid="`${name}-card`">
    <div class="sample-topline">
      <Typography.Title :heading="4" :data-testid="`${name}-title`">{{ title }}</Typography.Title>
      <Tag :color="notifications ? 'green' : 'grey'">{{ notifications ? '已启用' : '已暂停' }}</Tag>
    </div>
    <Typography.Text :data-testid="`${name}-text`">管理项目的协作范围和更新提醒。</Typography.Text>
    <div class="sample-form">
      <label
        ><Typography.Text strong>项目名称</Typography.Text
        ><Input v-model="project" :aria-label="`${name}项目名称`"
      /></label>
      <label
        ><Typography.Text :id="`${name}-team-label`" strong>共享范围</Typography.Text
        ><Select
          v-model="team"
          :aria-labelledby="`${name}-team-label`"
          :option-list="teams"
          :motion="false"
      /></label>
    </div>
    <div class="sample-notification">
      <Typography.Text>接收更新提醒</Typography.Text
      ><Switch v-model="notifications" :aria-label="`${name}接收更新提醒`" />
    </div>
    <div class="sample-actions">
      <Button theme="solid" :data-testid="`${name}-primary`" @click="openModal"
        ><template #icon><IconSetting /></template>主题设置</Button
      >
      <Button @click="resetForm"
        ><template #icon><IconRefresh /></template>重置表单</Button
      >
      <Button disabled>已归档</Button>
    </div>
    <div v-if="theme" class="sample-popups">
      <Popover
        trigger="custom"
        position="top"
        show-arrow
        :visible="tooltipVisible"
        :motion="false"
        :close-on-esc="true"
        @visible-change="tooltipVisible = $event"
      >
        <Button type="tertiary" :aria-label="`${name}主题提示`" @click="toggleTooltip"
          ><template #icon><IconInfoCircle /></template>主题提示</Button
        >
        <template #content
          ><div class="tooltip-content">
            <Typography.Text link :data-testid="`${name}-tooltip-link`"
              >打开时也能实时更新</Typography.Text
            ><Typography.Text :data-testid="`${name}-tooltip-text`"
              >颜色与排版来自触发位置。</Typography.Text
            ><Button size="small" @click="toggleTooltip">关闭提示</Button>
          </div></template
        >
      </Popover>
      <Typography.Text v-if="!compact" type="tertiary" class="sample-description"
        >表单内容仅用于预览</Typography.Text
      >
    </div>
    <!-- 使用 Modal 的公开 width 支持手机视口，保留桌面 520px 内容宽度。 -->
    <Modal
      v-if="theme"
      :visible="modalVisible"
      title="快速调整主题"
      :footer="null"
      :motion="false"
      width="min(520px, calc(100vw - 32px))"
      @cancel="closeModal"
    >
      <div class="modal-preview" :data-testid="`${name}-modal`">
        <Typography.Text>在弹窗里调整主题，源预览和默认弹层会同步更新。</Typography.Text>
        <QuickControls :theme="theme" @change="emit('change', $event)" />
        <Button theme="solid" :data-testid="`${name}-modal-primary`" @click="closeModal"
          >完成</Button
        >
      </div>
    </Modal>
  </article>
</template>
