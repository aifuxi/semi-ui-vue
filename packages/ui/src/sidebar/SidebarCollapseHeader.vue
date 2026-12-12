<script setup lang="ts">
import { IconCodeStroked, IconFile, IconFullScreenStroked } from '@aifuxi/semi-icons-vue';

import { Button } from '../button';
import { useActionLabels } from '../locale/use-action-labels';
import type { SidebarCodeItemProps, SidebarFileItemProps } from './types';

const props = defineProps<{
  content: SidebarCodeItemProps | SidebarFileItemProps;
  mode: 'code' | 'file';
}>();
const actionLabels = useActionLabels();
const emit = defineEmits<{
  expand: [
    event: MouseEvent,
    content: SidebarCodeItemProps | SidebarFileItemProps,
    mode: 'code' | 'file',
  ];
}>();
</script>

<template>
  <div class="semi-sidebar-collapse-header-content">
    <IconCodeStroked v-if="props.mode === 'code'" aria-hidden="true" />
    <IconFile v-else aria-hidden="true" />
    <span class="semi-sidebar-collapse-header-text">{{ props.content.name }}</span>
    <Button
      class="semi-sidebar-collapse-header-expand-btn"
      theme="borderless"
      type="tertiary"
      :aria-label="actionLabels.expandDetails"
      @click="emit('expand', $event, props.content, props.mode)"
    >
      <template #icon><IconFullScreenStroked aria-hidden="true" /></template>
    </Button>
  </div>
</template>
