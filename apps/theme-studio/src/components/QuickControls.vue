<script setup lang="ts">
import { InputNumber, Switch } from '@aifuxi/semi-ui-vue';
import type { ThemeSettings } from '../studio';
import BrandEditor from './BrandEditor.vue';

/** 在 Modal 中直接更新源主题，验证默认 Portal 打开时的动态同步。 */
defineProps<{ theme: ThemeSettings }>();
/** 默认弹层中的编辑交回源主题所有者。 */
const emit = defineEmits<{ change: [value: Partial<ThemeSettings>] }>();
/** 数值清空不写入无效 CSS，其余排版字段保持原值。 */
function updateSize(value: number | string, theme: ThemeSettings): void {
  if (typeof value === 'number' && Number.isFinite(value))
    emit('change', { typography: { ...theme.typography, size: value } });
}
</script>

<template>
  <div class="quick-controls">
    <label
      >深色模式<Switch
        :checked="theme.mode === 'dark'"
        aria-label="弹窗深色模式"
        @change="emit('change', { mode: $event ? 'dark' : 'light' })"
    /></label>
    <BrandEditor :theme="theme" label="弹窗" @change="emit('change', $event)" />
    <label
      >正文字号<InputNumber
        :value="theme.typography.size"
        aria-label="弹窗正文字号"
        :min="10"
        :max="32"
        @change="updateSize($event, theme)"
    /></label>
  </div>
</template>
