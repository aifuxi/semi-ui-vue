<script setup lang="ts">
import { computed } from 'vue';
import type { ColorMode } from '@aifuxi/semi-theme-default/colors';
import { useStudio } from '../studio';
import type { TokenDefinition } from '../token-catalog';
import { channelsToHex } from '../palette';
import { contrastRatio, swatchColor } from '../token-utils';

const props = defineProps<{ colors: TokenDefinition[]; mode: ColorMode; preview?: boolean }>();
const emit = defineEmits<{ select: [token: TokenDefinition] }>();
const studio = useStudio();
const steps = computed(() =>
  props.colors.map((token, index) => {
    const active = studio.selection.name === token.name && props.mode === studio.global.mode;
    const value = studio.tokenValue(token, props.mode);
    const color =
      token.channels && !token.alphaChannel ? channelsToHex(value) : swatchColor(studio, token);
    // 编号直接叠在色块上，选择在该色块上对比度更高的黑字或白字。
    const darkText = (contrastRatio(color, false) ?? 1) < Math.sqrt(21);
    return {
      token,
      active,
      color,
      darkText,
      index: props.colors.length > 1 ? index : token.label,
      changed: token.name in studio.overrides[props.mode],
      hint: token.channels && !token.alphaChannel ? color.toUpperCase() : value,
    };
  }),
);
</script>

<template>
  <div class="scale-strip" :class="{ 'show-levels': preview || steps.some((step) => step.active) }">
    <button
      v-for="step in steps"
      :key="step.token.name"
      type="button"
      :aria-label="preview ? `编辑色阶 ${step.index}` : step.token.name"
      :aria-pressed="step.active"
      :aria-description="`${step.hint}${step.changed ? '，已自定义' : ''}`"
      :data-hint="step.hint"
      :class="{ 'level-changed': step.changed }"
      :style="{ background: step.color, color: step.darkText ? '#000' : '#fff' }"
      @click="emit('select', step.token)"
    >
      <span>{{ step.index }}</span>
    </button>
  </div>
</template>

<style scoped>
.scale-strip {
  display: flex;
  isolation: isolate;
  min-width: 0;
}
.scale-strip button {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: 0;
  height: var(--scale-height, 36px);
  border: none;
  font: 600 12px/1 var(--semi-font-family-regular);
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / 3%);
}
.scale-strip button:first-child {
  border-radius: 6px 0 0 6px;
}
.scale-strip button:last-child {
  border-radius: 0 6px 6px 0;
}
.scale-strip button:only-child {
  border-radius: 6px;
}
.scale-strip span {
  opacity: 0;
}
.scale-strip:hover span,
.scale-strip:focus-within span,
.show-levels span,
button:only-child span {
  opacity: 1;
}
.scale-strip button[aria-pressed='true'] {
  transform: scale(1.14, 1.22);
  border-radius: 6px;
  z-index: 1;
  box-shadow:
    0 0 0 2px var(--semi-color-bg-0),
    0 3px 8px #0003;
}
.level-changed::before {
  content: '';
  position: absolute;
  bottom: 3px;
  left: 50%;
  transform: translateX(-50%);
  width: 4px;
  height: 4px;
  border-radius: 100%;
  background: currentColor;
}
.scale-strip button:is(:hover, :focus-visible) {
  z-index: 2;
  box-shadow: inset 0 0 0 2px currentColor;
}
.scale-strip button:is(:hover, :focus-visible)::after {
  content: attr(data-hint);
  position: absolute;
  bottom: calc(100% + 5px);
  left: 50%;
  transform: translateX(-50%);
  padding: 5px 7px;
  max-width: 180px;
  border-radius: 5px;
  color: #fff;
  background: #25272b;
  font:
    11px/15px ui-monospace,
    monospace;
  overflow-wrap: anywhere;
  width: max-content;
  pointer-events: none;
}
.scale-strip button:is(:last-child, :nth-last-child(2))::after {
  left: auto;
  right: 0;
  transform: none;
}
@media (hover: none) {
  .scale-strip span {
    opacity: 1;
  }
}
</style>
