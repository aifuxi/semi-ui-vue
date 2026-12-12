<script setup lang="ts">
import { IconSidebar } from '@aifuxi/semi-icons-vue';
import { nextTick, useTemplateRef, watch } from 'vue';

import { useRenderComputed } from '../_utils';
import Button from '../button/Button.vue';
import Tooltip from '../tooltip/Tooltip.vue';
import NavigationNodeRenderer from './NavigationNodeRenderer';
import type { CollapseButtonEmits, CollapseButtonProps, NavigationContent } from './types';

defineOptions({ name: 'NavigationCollapseButton' });
const props = withDefaults(defineProps<CollapseButtonProps>(), {
  isCollapsed: false,
  locale: () => ({ collapseText: '收起侧边栏', expandText: '展开侧边栏' }),
  prefixCls: 'semi-navigation',
});
const emit = defineEmits<CollapseButtonEmits>();
const root = useTemplateRef<HTMLElement>('root');
const finalText = useRenderComputed<NavigationContent>(() =>
  props.collapseText
    ? props.collapseText(props.isCollapsed)
    : props.isCollapsed
      ? props.locale.expandText
      : props.locale.collapseText,
);

// 收起时 Tooltip 会替换原按钮，只有原按钮持有焦点时才将焦点交给新按钮。
watch(
  () => props.isCollapsed,
  async () => {
    if (!root.value?.querySelector('button:focus')) return;
    await nextTick();
    root.value?.querySelector('button')?.focus({ preventScroll: true });
  },
);
</script>

<template>
  <div ref="root" :class="`${props.prefixCls}-collapse-btn`">
    <Tooltip v-if="props.isCollapsed" position="right">
      <template #content><NavigationNodeRenderer :content="finalText" /></template>
      <span :class="`${props.prefixCls}-collapse-wrapper`">
        <Button
          theme="borderless"
          type="tertiary"
          :aria-label="
            typeof finalText === 'string' && finalText ? finalText : props.locale.expandText
          "
          :aria-expanded="false"
          @click="emit('click', false)"
        >
          <template #icon><IconSidebar aria-hidden="true" /></template>
        </Button>
      </span>
    </Tooltip>
    <Button
      v-else
      theme="borderless"
      type="tertiary"
      :aria-expanded="true"
      @click="emit('click', true)"
    >
      <template #icon><IconSidebar aria-hidden="true" /></template>
      <NavigationNodeRenderer :content="finalText" />
    </Button>
  </div>
</template>
