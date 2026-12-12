<script setup lang="ts">
import { computed, onBeforeUnmount } from 'vue';
import { Button, Switch } from '@aifuxi/semi-ui-vue';
import { defaultGlow, glowFields, glowShadow, hoverBorderColor } from '../control-glow';
import { useStudio } from '../studio';
import { swatchColor } from '../token-utils';

const studio = useStudio();
const { global, glow } = studio;
const triggers = [
  { key: 'both', label: '悬浮和聚焦' },
  { key: 'hover', label: '仅悬浮' },
  { key: 'focus', label: '仅聚焦' },
] as const;
const samples = [
  { role: 'focus-border', label: '正常' },
  { role: 'warning', label: '警告' },
  { role: 'danger', label: '错误' },
];
function color(role: string): string {
  return swatchColor(studio, studio.findToken(`--semi-color-${role}`)!);
}
const states = [
  { key: 'hover', label: '悬浮' },
  { key: 'focus', label: '聚焦' },
] as const;
const groups = computed(() =>
  states
    .filter(({ key }) => glow.trigger === 'both' || glow.trigger === key)
    .map(({ key, label }) => {
      const fields = glowFields[key];
      return {
        key,
        label,
        ranges: [
          { key: fields.width, label: '光晕宽度', max: 12, unit: 'px' },
          {
            key: fields[global.mode],
            label: global.mode === 'dark' ? '深色强度' : '浅色强度',
            max: 100,
            unit: '%',
          },
        ],
      };
    }),
);
function reset(state: keyof typeof glowFields): void {
  for (const key of Object.values(glowFields[state])) glow[key] = defaultGlow[key];
}
onBeforeUnmount(studio.endDrag);
</script>

<template>
  <section class="glow-settings quick-settings">
    <div class="panel-heading">
      <h2>控件光晕</h2>
      <Switch v-model="glow.enabled" aria-label="控件光晕" size="small" />
    </div>
    <p class="field-help">输入框、选择器和多行输入框共用。光晕跟随主题的焦点色和校验色。</p>
    <template v-if="glow.enabled">
      <div class="glow-triggers" role="group" aria-label="光晕触发状态">
        <Button
          v-for="trigger in triggers"
          :key="trigger.key"
          :type="glow.trigger === trigger.key ? 'primary' : 'tertiary'"
          :aria-pressed="glow.trigger === trigger.key"
          size="small"
          @click="glow.trigger = trigger.key"
          >{{ trigger.label }}</Button
        >
      </div>
      <section v-for="group in groups" :key="group.key" class="glow-group">
        <div class="panel-heading">
          <strong>{{ group.label }}</strong>
          <Button
            type="tertiary"
            theme="borderless"
            size="small"
            :aria-label="`恢复${group.label}光晕默认值`"
            @click="reset(group.key)"
            >恢复默认</Button
          >
        </div>
        <div class="glow-samples" :style="{ background: color('bg-0') }">
          <span
            v-for="sample in samples"
            :key="sample.role"
            :style="{
              borderColor:
                group.key === 'hover'
                  ? hoverBorderColor(glow, global.mode, color(sample.role))
                  : color(sample.role),
              color: color('text-0'),
              boxShadow: glowShadow(glow, global.mode, color(sample.role), group.key),
            }"
            >{{ sample.label }}</span
          >
        </div>
        <label v-for="range in group.ranges" :key="range.key" class="range-control">
          {{ range.label }}
          <input
            v-model.number="glow[range.key]"
            type="range"
            :aria-label="group.label + range.label"
            min="1"
            :max="range.max"
            @pointerdown="studio.startDrag"
            @pointerup="studio.endDrag"
            @pointercancel="studio.endDrag"
            @blur="studio.endDrag"
          />
          <span>{{ glow[range.key] }}{{ range.unit }}</span>
        </label>
      </section>
    </template>
  </section>
</template>

<style scoped>
.glow-settings,
.glow-group {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
}
.glow-group {
  font-size: 13px;
  gap: 8px;
}
.glow-triggers,
.glow-samples {
  display: flex;
  gap: 6px;
}
.glow-triggers .semi-button {
  flex: 1 0 auto;
}
.glow-samples {
  justify-content: space-around;
  padding: 20px 4px;
  border: 1px solid var(--semi-color-border);
  border-radius: 6px;
}
.glow-samples span {
  border: 1px solid;
  border-radius: var(--semi-border-radius-small);
  font-size: 12px;
  line-height: 24px;
  padding: 0 10px;
}
.glow-settings .range-control span {
  min-width: 4ch;
  text-align: right;
}
</style>
