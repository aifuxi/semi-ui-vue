<script setup lang="ts">
import * as labIcons from '@aifuxi/semi-icons-lab-vue';
import * as stableIcons from '@aifuxi/semi-icons-vue';
import { Input } from '@aifuxi/semi-ui-vue/input';
import { Pagination } from '@aifuxi/semi-ui-vue/pagination';
import { Select, type SelectModelValue } from '@aifuxi/semi-ui-vue/select';
import { Toast } from '@aifuxi/semi-ui-vue/toast';
import '@aifuxi/semi-theme-default/icon.css';
import '@aifuxi/semi-theme-default/pagination.css';
import '@aifuxi/semi-theme-default/select.css';
import '@aifuxi/semi-theme-default/toast.css';
import { computed, onMounted, ref, useId, watch, type Component } from 'vue';

const stablePackage = '@aifuxi/semi-icons-vue';
const labPackage = '@aifuxi/semi-icons-lab-vue';
const pageSize = 48;
const families = [
  { label: '全部图标', value: 'all' },
  { label: '面性', value: 'filled' },
  { label: '线性', value: 'stroked' },
  { label: 'AI', value: 'ai' },
  { label: 'Lab 彩色', value: 'lab' },
];

function listIcons(icons: typeof stableIcons | typeof labIcons, packageName: string) {
  return Object.entries(icons)
    .filter((entry): entry is [string, Component] => /^Icon[A-Z]/.test(entry[0]))
    .map(([name, component]) => {
      const ai = /^IconAI.*Level[123]$/.test(name) || name === 'IconAILoading';
      return {
        name,
        component,
        packageName,
        family:
          packageName === labPackage
            ? 'lab'
            : ai
              ? 'ai'
              : name.endsWith('Stroked')
                ? 'stroked'
                : 'filled',
      };
    });
}

const icons = [...listIcons(stableIcons, stablePackage), ...listIcons(labIcons, labPackage)].sort(
  (left, right) => left.name.localeCompare(right.name, 'en'),
);

const familyLabelId = useId();
const query = ref('');
const family = ref<SelectModelValue>('all');
const page = ref(1);
const mounted = ref(false);

// AI 渐变图标的 SVG ID 在运行时生成，挂载后绘制可保持引用一致。
onMounted(() => (mounted.value = true));
watch([query, family], () => (page.value = 1));

const matchingIcons = computed(() => {
  const keyword = query.value.trim().toLowerCase();
  return icons.filter(
    (icon) =>
      (family.value === 'all' || icon.family === family.value) &&
      icon.name.toLowerCase().includes(keyword),
  );
});
const visibleIcons = computed(() =>
  matchingIcons.value.slice((page.value - 1) * pageSize, page.value * pageSize),
);

async function copyImport(name: string, packageName: string) {
  try {
    await navigator.clipboard.writeText(`import { ${name} } from '${packageName}';`);
    Toast.success({ content: `已复制 ${name} 的导入语句`, id: 'icon-catalog-copy', duration: 2 });
  } catch {
    Toast.error({ content: '无法写入剪贴板，请手动复制图标名称', id: 'icon-catalog-copy' });
  }
}
</script>

<template>
  <section aria-label="图标目录">
    <div class="icon-catalog-controls">
      <Input v-model="query" aria-label="搜索图标名称" placeholder="搜索图标名称" show-clear>
        <template #prefix><stableIcons.IconSearch aria-hidden="true" /></template>
      </Input>
      <span :id="familyLabelId">图标类别</span>
      <Select v-model="family" :aria-labelledby="familyLabelId" :option-list="families" />
    </div>
    <p class="icon-catalog-result" role="status">
      {{ matchingIcons.length ? `共 ${matchingIcons.length} 个图标` : '没有匹配的图标' }}
    </p>
    <ul v-if="visibleIcons.length" class="icon-catalog-grid">
      <li v-for="icon in visibleIcons" :key="`${icon.packageName}/${icon.name}`">
        <button
          type="button"
          class="icon-catalog-tile"
          :aria-label="`复制 ${icon.name}${icon.family === 'lab' ? '（Lab）' : ''} 的导入语句`"
          @click="copyImport(icon.name, icon.packageName)"
        >
          <span class="icon-catalog-preview">
            <component
              :is="icon.component"
              v-if="mounted || icon.family !== 'ai'"
              size="extra-large"
              aria-hidden="true"
            />
          </span>
          <span>{{ icon.name }}<small v-if="icon.family === 'lab'"> Lab</small></span>
        </button>
      </li>
    </ul>
    <Pagination
      v-if="matchingIcons.length > pageSize"
      v-model:current-page="page"
      :page-size="pageSize"
      :total="matchingIcons.length"
      size="small"
    />
  </section>
</template>

<style scoped>
.icon-catalog-controls {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto 136px;
  align-items: center;
  gap: 8px;
}

.icon-catalog-result {
  color: var(--semi-color-text-2);
}

.icon-catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 136px), 1fr));
  gap: 8px;
  padding: 0;
  list-style: none;
}

.icon-catalog-tile {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 6px;
  width: 100%;
  height: 100%;
  min-height: 76px;
  padding: 8px;
  border: 1px solid var(--semi-color-border);
  border-radius: var(--semi-border-radius-medium);
  background: var(--semi-color-bg-0);
  color: var(--semi-color-text-0);
  font: inherit;
  font-size: 12px;
  text-align: center;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.icon-catalog-tile:hover {
  background: var(--semi-color-fill-0);
}

.icon-catalog-tile:focus-visible {
  outline: 2px solid var(--semi-color-focus-border);
  outline-offset: 2px;
}

.icon-catalog-preview {
  display: grid;
  place-items: center;
  min-height: 24px;
}

.icon-catalog-tile small {
  color: var(--semi-color-text-2);
}

@media (max-width: 480px) {
  .icon-catalog-controls {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .icon-catalog-controls > :first-child {
    grid-column: 1 / -1;
  }
}
</style>
