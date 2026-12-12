<script setup lang="ts">
import { IconClose } from '@aifuxi/semi-icons-vue';
import {
  computed,
  getCurrentInstance,
  onBeforeUpdate,
  shallowRef,
  Text,
  useAttrs,
  useSlots,
  type VNodeChild,
} from 'vue';

import { useRenderComputed } from '../_utils';
import { Avatar } from '../avatar';
import { useActionLabels } from '../locale/use-action-labels';
import TagNodeRenderer from './TagNodeRenderer';
import type { TagEmits, TagProps, TagSlots } from './types';

defineOptions({ name: 'Tag', inheritAttrs: false });
const props = withDefaults(defineProps<TagProps>(), {
  avatarShape: 'square',
  closable: false,
  color: 'grey',
  colorful: false,
  gradient: false,
  shape: 'square',
  size: 'default',
  type: 'light',
});
const emit = defineEmits<TagEmits>();
defineSlots<TagSlots>();
const attrs = useAttrs();
const actionLabels = useActionLabels();
const slots = useSlots();
const instance = getCurrentInstance();
/** visible 是否显式传入决定受控模式，事件监听存在性也会影响键盘语义。 */
const rawPropsRevision = shallowRef(0);
// 每次父更新重新读取参数集合，避免初次缺省后永久保持未受控状态。
onBeforeUpdate(() => {
  rawPropsRevision.value += 1;
});
const internalVisible = shallowRef(true);

/** 返回当前父渲染是否显式提供参数，并让使用该判断的 computed 跟随父更新。 */
function hasRawProp(name: string): boolean {
  void rawPropsRevision.value;
  /** 原始参数集合保留缺省与显式 false 的区别。 */
  const raw = instance?.vnode.props;
  /** 转换回调用于兼容 Vue 模板的 kebab-case 参数。 */
  const kebabName = name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
  return Boolean(
    raw &&
    (Object.prototype.hasOwnProperty.call(raw, name) ||
      Object.prototype.hasOwnProperty.call(raw, kebabName)),
  );
}

const controlled = computed(() => hasRawProp('visible'));
const isVisible = computed(() =>
  controlled.value ? props.visible === true : internalVisible.value,
);
const defaultNodes = useRenderComputed(() => slots.default?.());
const stringContent = useRenderComputed<string | undefined>(() => {
  if (!slots.default) return typeof props.content === 'string' ? props.content : undefined;
  const nodes = defaultNodes.value ?? [];
  return nodes.length === 1 && nodes[0]?.type === Text
    ? String(nodes[0].children ?? '')
    : undefined;
});
const content = useRenderComputed<VNodeChild>(() =>
  stringContent.value !== undefined
    ? stringContent.value
    : slots.default
      ? defaultNodes.value
      : props.content,
);
const prefixIcon = useRenderComputed(() => slots.prefixIcon?.() ?? props.prefixIcon);
const suffixIcon = useRenderComputed(() => slots.suffixIcon?.() ?? props.suffixIcon);
const clickable = computed(() => props.closable || hasRawProp('onClick'));
const rootClasses = computed(() => [
  'semi-tag',
  `semi-tag-${props.size}`,
  `semi-tag-${props.shape}`,
  `semi-tag-${props.type}`,
  `semi-tag-${props.color}-${props.type}`,
  props.closable ? 'semi-tag-closable' : undefined,
  !isVisible.value ? 'semi-tag-invisible' : undefined,
  props.avatarSrc ? `semi-tag-avatar-${props.avatarShape}` : undefined,
  props.colorful ? 'semi-tag-colorful' : undefined,
  props.gradient ? 'semi-tag-gradient' : undefined,
  props.class,
  props.className,
  attrs.class,
]);
const contentClasses = useRenderComputed(() => [
  'semi-tag-content',
  `semi-tag-content-${stringContent.value === undefined ? 'center' : 'ellipsis'}`,
]);
const ariaLabel = useRenderComputed(() => {
  if (typeof attrs['aria-label'] === 'string') return attrs['aria-label'];
  return stringContent.value === undefined
    ? ''
    : actionLabels.value.tagLabel(stringContent.value, props.closable);
});
const passthroughAttrs = computed(() =>
  Object.fromEntries(
    Object.entries(attrs).filter(
      ([name]) => name !== 'class' && name !== 'style' && name !== 'aria-label',
    ),
  ),
);

function close(event: MouseEvent | KeyboardEvent): void {
  event.stopPropagation();
  if ('stopImmediatePropagation' in event) event.stopImmediatePropagation();
  emit('close', content.value, event, props.tagKey);
  if (event.defaultPrevented) return;
  if (!controlled.value) internalVisible.value = false;
  emit('update:visible', false);
}

function handleClick(event: MouseEvent): void {
  emit('click', event);
}

function handleKeydown(event: KeyboardEvent): void {
  if (!clickable.value) return;
  if (event.key === 'Backspace' || event.key === 'Delete') {
    if (props.closable) close(event);
    event.stopPropagation();
    event.preventDefault();
  } else if (event.key === 'Enter') {
    emit('click', event);
    event.stopPropagation();
    event.preventDefault();
  } else if (event.key === 'Escape') {
    (event.target as HTMLElement | null)?.blur();
  }
  emit('keydown', event);
}
</script>

<template>
  <div
    v-bind="passthroughAttrs"
    :aria-label="ariaLabel"
    :class="rootClasses"
    :role="clickable ? 'button' : undefined"
    :style="[props.style, attrs.style]"
    :tabindex="clickable ? props.tabIndex || 0 : props.tabIndex"
    @click="handleClick"
    @keydown="handleKeydown"
    @mouseenter="emit('mouseenter', $event)"
  >
    <div v-if="prefixIcon" class="semi-tag-prefix-icon">
      <TagNodeRenderer :content="prefixIcon" />
    </div>
    <Avatar v-if="props.avatarSrc" :shape="props.avatarShape" :src="props.avatarSrc" />
    <div :class="contentClasses">
      <TagNodeRenderer :content="content" />
    </div>
    <div v-if="suffixIcon" class="semi-tag-suffix-icon">
      <TagNodeRenderer :content="suffixIcon" />
    </div>
    <div v-if="props.closable" class="semi-tag-close" @click="close">
      <IconClose aria-hidden="true" size="small" />
    </div>
  </div>
</template>
