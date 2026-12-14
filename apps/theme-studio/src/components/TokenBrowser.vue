<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Input, Switch, Button, ColorPicker } from '@aifuxi/semi-ui-vue';
import { IconSearch, IconLayers } from '@aifuxi/semi-icons-vue';
import { componentTokens, type TokenDefinition } from '../token-catalog';
import { useStudio } from '../studio';
import { swatchColor } from '../token-utils';
import { scaleLabel, scaleName } from '../palette';
import AddScale from './AddScale.vue';
import ScaleStrip from './ScaleStrip.vue';

/** 浏览器与检查器共用主题状态，不创建重复主题副本。 */
const studio = useStudio();
const props = defineProps<{ component: boolean }>();
const emit = defineEmits<{ inspect: [token: TokenDefinition] }>();
const query = computed(() => studio.selection.search.trim().toLowerCase());
// 搜索和「仅已修改」可跨分类查找，避免用户必须先猜中变量所在的分类。
const filtered = computed(() => {
  const all = props.component ? componentTokens : studio.visibleGlobals.value;
  return all.filter((token) => {
    if (!query.value && !studio.selection.modifiedOnly) {
      return props.component
        ? token.component === studio.settings.component
        : token.category === studio.settings.category;
    }
    const group = scaleName(token.name);
    const modified =
      token.name in studio.currentOverrides.value ||
      (group && (group in studio.scaleBases.value || (group === 'brand' && !studio.global.fixed)));
    return (
      (!studio.selection.modifiedOnly || modified) &&
      `${token.name} ${token.label} ${group ? scaleLabel(group) : ''}`
        .toLowerCase()
        .includes(query.value)
    );
  });
});
const isPalette = computed(
  () =>
    !props.component &&
    studio.settings.category === 'palette' &&
    !query.value &&
    !studio.selection.modifiedOnly,
);

function selectToken(token: TokenDefinition): void {
  if (
    props.component
      ? token.component !== studio.settings.component
      : token.category !== studio.settings.category
  ) {
    emit('inspect', token);
  } else {
    studio.selection.name = token.name;
  }
}
const browser = ref<HTMLElement>();
watch(
  [() => studio.selection.name, isPalette],
  () => {
    const active = browser.value?.querySelector<HTMLElement>('[aria-pressed=true]');
    active?.scrollIntoView({ block: 'nearest' });
  },
  { flush: 'post' },
);
// 品牌色优先，其次是用户新建的色组，渐变、黑白等特殊变量保留独立编辑入口。
const palettes = computed(() => {
  const groups = new Map<string, TokenDefinition[]>();
  for (const token of filtered.value) {
    const name = token.name.replace(/^--(?:semi-)?/, '').replace(/-\d$/, '');
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(token);
  }
  return Array.from(groups, ([name, colors]) => {
    const scalable = !!scaleName(colors[0]!.name);
    const base = scalable ? studio.scaleBase(name) : '';
    const order = name === 'brand' ? 0 : name.startsWith('custom-') ? 1 : scalable ? 2 : 3;
    return { name, colors, base, order };
  }).sort((a, b) => a.order - b.order);
});
function changeBase(name: string, hex: string): void {
  try {
    studio.setScaleBase(name, hex);
  } catch (cause) {
    studio.message.value =
      cause instanceof RangeError ? '品牌色需要非零饱和度。' : (cause as Error).message;
  }
}
</script>

<template>
  <section ref="browser" class="token-browser" aria-label="设计变量列表">
    <div class="token-search">
      <Input
        v-model="studio.selection.search"
        aria-label="搜索设计变量"
        placeholder="搜索名称或变量"
        show-clear
        ><template #prefix><IconSearch /></template
      ></Input>
      <label class="modified-filter"
        >仅已修改<Switch
          v-model="studio.selection.modifiedOnly"
          size="small"
          aria-label="仅显示已修改变量"
      /></label>
    </div>
    <div v-if="isPalette" class="palette-list">
      <div v-for="{ name, colors, base } in palettes" :key="name" class="palette-group">
        <div class="palette-group-heading">
          <strong
            >{{ scaleLabel(name) }}
            <small v-if="base && !name.startsWith('custom-')">{{ name }}</small></strong
          >
          <span v-if="base">{{ base.toUpperCase() }}</span>
        </div>
        <div class="scale-row">
          <ColorPicker
            v-if="base"
            :value="ColorPicker.colorStringToValue(base)"
            :alpha="false"
            :eye-dropper="false"
            use-popover
            :popover-props="{ trigger: 'click', position: 'rightTop', showArrow: false }"
            @change="changeBase(name, $event.hex)"
          >
            <button
              class="scale-base"
              :style="{ background: base }"
              :aria-label="`调整${scaleLabel(name)}的基准色`"
              :title="`调整${scaleLabel(name)}的基准色 · ${base}`"
              @click="selectToken(colors[studio.global.mode === 'dark' ? 4 : 5]!)"
            />
          </ColorPicker>
          <ScaleStrip :colors="colors" :mode="studio.global.mode" @select="selectToken" />
        </div>
        <AddScale v-if="name === 'brand'" />
      </div>
    </div>
    <div
      v-else-if="filtered.length"
      :key="component ? studio.settings.component : studio.settings.category"
      class="variable-list"
    >
      <button
        v-for="token in filtered"
        :key="token.name"
        class="variable-row"
        :class="{ selected: studio.selection.name === token.name }"
        :aria-pressed="studio.selection.name === token.name"
        :aria-label="component ? `编辑${token.label}` : token.name"
        :title="token.name"
        @click="selectToken(token)"
      >
        <span
          v-if="token.kind === 'color' || token.category === 'color'"
          class="token-swatch"
          :style="{ background: swatchColor(studio, token) }"
        />
        <span
          v-else-if="token.category === 'radius'"
          class="radius-swatch"
          :style="{ borderRadius: studio.tokenValue(token) }"
        />
        <span v-else class="token-type"
          ><IconLayers v-if="token.category === 'shadow'" /><template v-else>{{
            token.category === 'typography' ? 'Aa' : token.category === 'motion' ? 'ms' : 'px'
          }}</template></span
        >
        <span class="variable-name"
          ><strong>{{ token.label }}</strong
          ><code>{{ token.name }}</code></span
        >
        <span v-if="token.kind !== 'color' && token.category !== 'color'" class="variable-value">{{
          studio.tokenValue(token)
        }}</span>
        <span
          v-if="token.name in studio.currentOverrides.value"
          class="changed-dot"
          aria-label="已修改"
        />
      </button>
    </div>
    <div v-if="!filtered.length" class="empty-state">
      <strong>没有匹配的变量</strong>
      <p>尝试其他名称，或关闭“仅已修改”。</p>
      <Button
        @click="
          studio.selection.search = '';
          studio.selection.modifiedOnly = false;
        "
        >清除筛选</Button
      >
    </div>
  </section>
</template>
