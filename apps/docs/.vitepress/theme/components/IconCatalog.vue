<script setup lang="ts">
import * as labIcons from '@aifuxi/semi-icons-lab-vue';
import * as stableIcons from '@aifuxi/semi-icons-vue';
import { Input } from '@aifuxi/semi-ui-vue/input';
import { TabPane, Tabs } from '@aifuxi/semi-ui-vue/tabs';
import { Toast } from '@aifuxi/semi-ui-vue/toast';
import { Title } from '@aifuxi/semi-ui-vue/typography';
import '@aifuxi/semi-theme-default/icon.css';
import '@aifuxi/semi-theme-default/tabs.css';
import '@aifuxi/semi-theme-default/toast.css';
import '@aifuxi/semi-theme-default/typography.css';
import { computed, ref, type Component } from 'vue';
import catalog from '../../../data/icon-catalog.json';
import IconCatalogGroup from './IconCatalogGroup.vue';

const stablePackage = '@aifuxi/semi-icons-vue';
const labPackage = '@aifuxi/semi-icons-lab-vue';
const tabs = [
  { key: 'fill', title: '面性图标' },
  { key: 'stroked', title: '线性图标' },
  { key: 'ai', title: 'AI 图标' },
] as const;

const query = ref('');
const keyword = computed(() => query.value.trim().toLowerCase());

function groupsOf(groups: Record<string, string[]>, icons: Record<string, unknown>) {
  return Object.entries(groups).map(([title, names]) => ({
    title,
    icons: names.map((name) => ({ name, component: icons[name] as Component })),
  }));
}

const groups = {
  fill: groupsOf(catalog.fill, stableIcons),
  stroked: groupsOf(catalog.stroked, stableIcons),
  ai: groupsOf(catalog.ai, stableIcons),
  lab: groupsOf(catalog.lab, labIcons),
};

function matchingGroups(family: keyof typeof groups) {
  const term = keyword.value;
  if (!term) return groups[family];
  return groups[family]
    .map((group) =>
      group.title.toLowerCase().includes(term)
        ? group
        : { ...group, icons: group.icons.filter((icon) => icon.name.toLowerCase().includes(term)) },
    )
    .filter((group) => group.icons.length);
}

const tabCatalogs = computed(() =>
  tabs.map((tab) => {
    const matches = matchingGroups(tab.key);
    return {
      ...tab,
      groups: matches,
      count: matches.reduce((total, group) => total + group.icons.length, 0),
    };
  }),
);
const labGroups = computed(() => matchingGroups('lab'));
const stableCount = tabs.reduce(
  (total, tab) => total + groups[tab.key].reduce((sum, group) => sum + group.icons.length, 0),
  0,
);
const labCount = groups.lab.reduce((total, group) => total + group.icons.length, 0);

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
  <section aria-label="图标目录" class="icon-catalog">
    <div class="icon-catalog-packages">
      <span
        ><code>{{ stablePackage }}</code> · {{ stableCount }}</span
      >
      <span
        ><code>{{ labPackage }}</code> · {{ labCount }}</span
      >
    </div>
    <Input
      v-model="query"
      aria-label="搜索图标名称或分类"
      placeholder="搜索图标名称或分类"
      show-clear
    >
      <template #prefix><stableIcons.IconSearch aria-hidden="true" /></template>
    </Input>
    <Tabs class="icon-catalog-tabs" default-active-key="fill" keep-dom lazy-render>
      <TabPane v-for="tab in tabCatalogs" :key="tab.key" :item-key="tab.key">
        <template #tab>{{ tab.title }}{{ keyword ? ` (${tab.count})` : '' }}</template>
        <IconCatalogGroup
          v-for="group in tab.groups"
          :key="group.title"
          :title="group.title"
          :icons="group.icons"
          :draw-after-mount="tab.key === 'ai'"
          @copy="copyImport($event, stablePackage)"
        />
        <p v-if="!tab.groups.length" role="status">此类别没有匹配的图标</p>
      </TabPane>
    </Tabs>
    <section aria-label="彩色图标" class="icon-catalog-lab">
      <Title :heading="2">彩色图标</Title>
      <IconCatalogGroup
        v-for="group in labGroups"
        :key="group.title"
        :title="group.title"
        :icons="group.icons"
        @copy="copyImport($event, labPackage)"
      />
      <p v-if="!labGroups.length" role="status">没有匹配的彩色图标</p>
    </section>
  </section>
</template>

<style scoped>
.icon-catalog-packages {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 24px;
  margin-bottom: 16px;
  color: var(--semi-color-text-2);
}

.icon-catalog-tabs {
  margin-top: 24px;
}

.icon-catalog-lab {
  margin-top: 32px;
}
</style>
