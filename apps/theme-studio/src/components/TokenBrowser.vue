<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Input, Switch, Button } from '@aifuxi/semi-ui-vue';
import { IconSearch, IconLayers } from '@aifuxi/semi-icons-vue';
import { componentTokens, type TokenDefinition } from '../token-catalog';
import { useStudio } from '../studio';
import { swatchColor } from '../token-utils';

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
    return (
      (!studio.selection.modifiedOnly || token.name in studio.currentOverrides.value) &&
      `${token.name} ${token.label}`.toLowerCase().includes(query.value)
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
  () => studio.selection.name,
  () => {
    const active = browser.value?.querySelector<HTMLElement>('[aria-pressed=true]');
    active?.scrollIntoView({ block: 'nearest' });
  },
  { flush: 'post' },
);
/** 基础色阶按色相成组，保留每一级可聚焦的独立按钮。 */
const palettes = computed(() => {
  /** 保留目录顺序而不按颜色值重新排序。 */
  const groups = new Map<string, typeof filtered.value>();
  for (const token of filtered.value) {
    /** 非数值后缀如 black/white 仍拥有独立分组。 */
    const group = token.name.replace(/^--(?:semi-)?/, '').replace(/-\d$/, '');
    groups.set(group, [...(groups.get(group) ?? []), token]);
  }
  return [...groups];
});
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
      <div v-for="[name, colors] in palettes" :key="name" class="palette-group">
        <div class="palette-group-heading">
          <strong>{{ name }}</strong
          ><span>{{ colors.length }} 色阶</span>
        </div>
        <div class="color-scale">
          <button
            v-for="token in colors"
            :key="token.name"
            :aria-label="token.name"
            :aria-pressed="studio.selection.name === token.name"
            :class="{ selected: studio.selection.name === token.name }"
            :style="{ background: swatchColor(studio, token) }"
            @click="selectToken(token)"
          >
            <span>{{ token.name.split('-').at(-1) }}</span>
          </button>
        </div>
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
