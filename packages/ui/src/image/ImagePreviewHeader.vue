<script setup lang="ts">
import { IconClose } from '@aifuxi/semi-icons-vue';
import { useSlots, useTemplateRef, type VNodeChild } from 'vue';

import { useRenderComputed } from '../_utils';
import { useActionLabels } from '../locale/use-action-labels';
import ImageNodeRenderer from './ImageNodeRenderer';

const props = defineProps<{
  className?: string | undefined;
  closable: boolean;
  renderCloseIcon?: VNodeChild | (() => VNodeChild) | undefined;
  renderHeader?: ((title: VNodeChild) => VNodeChild) | undefined;
  title?: VNodeChild | undefined;
}>();
const emit = defineEmits<{ close: [event: MouseEvent] }>();
const actionLabels = useActionLabels();
const slots = useSlots();
const root = useTemplateRef<HTMLElement>('root');
const headerContent = useRenderComputed(
  () => slots.header?.({ title: props.title }) ?? props.renderHeader?.(props.title) ?? props.title,
);
const closeContent = useRenderComputed(
  () =>
    slots.closeIcon?.() ??
    (typeof props.renderCloseIcon === 'function' ? props.renderCloseIcon() : props.renderCloseIcon),
);

function activateFromKeyboard(event: KeyboardEvent): void {
  (event.currentTarget as HTMLElement).click();
}

defineExpose({ element: root });
</script>

<template>
  <section ref="root" :class="['semi-image-preview-header', props.className]">
    <section class="semi-image-preview-header-title">
      <ImageNodeRenderer :content="headerContent" />
    </section>
    <section
      v-if="props.closable"
      class="semi-image-preview-header-close"
      :aria-label="actionLabels.close"
      role="button"
      tabindex="0"
      @mouseup="emit('close', $event)"
      @click="(event) => event.detail === 0 && emit('close', event)"
      @keydown.enter.self.prevent="activateFromKeyboard"
      @keydown.space.self.prevent
      @keyup.space.self.prevent="activateFromKeyboard"
    >
      <ImageNodeRenderer v-if="closeContent" :content="closeContent" />
      <IconClose v-else aria-hidden="true" />
    </section>
  </section>
</template>
