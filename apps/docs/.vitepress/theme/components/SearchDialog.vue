<script setup lang="ts">
import { IconFile } from '@aifuxi/semi-icons-vue';
import { IllustrationNoResult, IllustrationNoResultDark } from '@aifuxi/semi-illustrations-vue';
import { Empty } from '@aifuxi/semi-ui-vue/empty';
import { Highlight } from '@aifuxi/semi-ui-vue/highlight';
import { Input, type InputExposed } from '@aifuxi/semi-ui-vue/input';
import { List, ListItem } from '@aifuxi/semi-ui-vue/list';
import { Modal } from '@aifuxi/semi-ui-vue/modal';
import { Spin } from '@aifuxi/semi-ui-vue/spin';
import '@aifuxi/semi-theme-default/empty.css';
import '@aifuxi/semi-theme-default/highlight.css';
import '@aifuxi/semi-theme-default/list.css';
import '@aifuxi/semi-theme-default/modal.css';
import '@aifuxi/semi-theme-default/spin.css';
import { computed, onMounted, onUnmounted, shallowRef, useTemplateRef, watch } from 'vue';
import { useRouter, withBase } from 'vitepress';
import { findNavPage, iconUrl } from '../composables/use-docs-data';

interface SearchEntry {
  title: string;
  path: string;
  text: string;
}

interface SearchRow {
  title: string;
  path: string;
  icon?: string | undefined;
  excerpt?: string;
}

const quickLinks: SearchRow[] = [
  {
    title: 'Getting Started 快速开始',
    path: '/zh-CN/start/getting-started',
    icon: '/doc-icons/search-start.svg',
  },
  { title: 'Icon 图标', path: '/zh-CN/basic/icon', icon: '/doc-icons/search-icon.svg' },
  {
    title: 'Customized Themes 定制主题',
    path: '/zh-CN/advanced/customize-theme',
    icon: '/doc-icons/search-design.svg',
  },
];
const matchStyle = {
  backgroundColor: 'transparent',
  color: 'var(--semi-color-primary)',
  fontWeight: 600,
};

const open = defineModel<boolean>('open', { default: false });
const router = useRouter();
const query = shallowRef('');
const entries = shallowRef<SearchEntry[] | null>(null);
const loading = shallowRef(false);
const loadError = shallowRef(false);
const input = useTemplateRef<InputExposed>('input');
const resultsPanel = useTemplateRef<HTMLDivElement>('resultsPanel');
const words = computed(() => query.value.trim().toLowerCase().split(/\s+/).filter(Boolean));

function excerptOf(text: string, terms: string[]): string {
  const lower = text.toLowerCase();
  const positions = terms.map((term) => lower.indexOf(term)).filter((position) => position >= 0);
  const start = positions.length ? Math.max(0, Math.min(...positions) - 24) : 0;
  const end = start + 90;
  return `${start ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

const rows = computed<SearchRow[]>(() => {
  const [first, ...rest] = words.value;
  if (!first) return quickLinks;
  const terms = [first, ...rest];
  return (entries.value ?? [])
    .filter((entry) => {
      const text = `${entry.title} ${entry.text}`.toLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort(
      (left, right) =>
        Number(right.title.toLowerCase().includes(first)) -
        Number(left.title.toLowerCase().includes(first)),
    )
    .slice(0, 30)
    .map((entry) => ({
      title: entry.title,
      path: entry.path,
      icon: iconUrl(findNavPage(entry.path)?.icon),
      excerpt: excerptOf(entry.text, terms),
    }));
});

watch(open, async (visible) => {
  if (!visible || entries.value || loading.value) return;
  loading.value = true;
  loadError.value = false;
  try {
    const response = await fetch(withBase('/search-index.json'));
    if (!response.ok) throw new Error(String(response.status));
    entries.value = (await response.json()) as SearchEntry[];
  } catch {
    loadError.value = true;
  } finally {
    loading.value = false;
  }
});

function go(row: SearchRow): void {
  open.value = false;
  query.value = '';
  void router.go(withBase(row.path));
}

function onKeydown(event: KeyboardEvent): void {
  if (event.isComposing || event.keyCode === 229) {
    if (event.key === 'Escape') event.stopPropagation();
    return;
  }
  const fromInput = event.target === input.value?.input;
  if (event.key === 'Enter' && fromInput && words.value.length && rows.value[0]) {
    event.preventDefault();
    go(rows.value[0]);
    return;
  }
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
  const links = Array.from(
    resultsPanel.value?.querySelectorAll<HTMLAnchorElement>('[data-search-result]') ?? [],
  );
  const focusedLink = links.findIndex((link) => link === event.target);
  if (!fromInput && focusedLink === -1) return;
  const nextIndex = focusedLink + (event.key === 'ArrowDown' ? 1 : -1);
  event.preventDefault();
  if (nextIndex < 0) input.value?.focus();
  else links[nextIndex]?.focus();
}

function onGlobalKeydown(event: KeyboardEvent): void {
  if (
    event.isComposing ||
    event.repeat ||
    !(event.metaKey || event.ctrlKey) ||
    event.key.toLowerCase() !== 'k'
  )
    return;
  event.preventDefault();
  open.value = !open.value;
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onUnmounted(() => window.removeEventListener('keydown', onGlobalKeydown));
</script>

<template>
  <Modal
    v-model:visible="open"
    title="站内搜索"
    modal-content-class="docs-search-content"
    :header="null"
    :footer="null"
    :closable="false"
    :width="684"
    :style="{ maxWidth: 'calc(100vw - 32px)' }"
    :body-style="{ paddingBlock: '24px' }"
  >
    <div class="docs-search-panel" @keydown="onKeydown">
      <Input
        ref="input"
        v-model="query"
        aria-label="搜索组件、指南"
        placeholder="搜索组件、指南"
        autocomplete="off"
        show-clear
        auto-focus
      />
      <div ref="resultsPanel" class="docs-search-results semi-light-scrollbar">
        <div v-if="words.length && loading" class="docs-search-loading" role="status">
          <Spin size="large" aria-label="索引加载中" />
        </div>
        <Empty
          v-else-if="words.length && !rows.length"
          :description="loadError ? '搜索索引加载失败，请重新打开搜索重试' : '搜索无结果'"
        >
          <template #image
            ><IllustrationNoResult :style="{ width: '150px', height: '150px' }"
          /></template>
          <template #darkModeImage
            ><IllustrationNoResultDark :style="{ width: '150px', height: '150px' }"
          /></template>
        </Empty>
        <template v-else>
          <div class="docs-search-section">{{ words.length ? '组件与指南' : '快速访问' }}</div>
          <List :data-source="rows" :split="false">
            <template #item="{ item }">
              <ListItem :key="item.path" class="docs-search-item">
                <a
                  :href="withBase(item.path)"
                  class="docs-search-link"
                  data-search-result
                  @click.exact.prevent="go(item)"
                >
                  <img v-if="item.icon" :src="withBase(item.icon)" width="24" height="24" alt="" />
                  <IconFile v-else size="extra-large" aria-hidden="true" />
                  <span class="docs-search-text">
                    <span class="docs-search-title">
                      <Highlight
                        :source-string="item.title"
                        :search-words="words"
                        :highlight-style="matchStyle"
                        auto-escape
                      />
                    </span>
                    <span v-if="item.excerpt" class="docs-search-excerpt">
                      <Highlight
                        :source-string="item.excerpt"
                        :search-words="words"
                        :highlight-style="matchStyle"
                        auto-escape
                      />
                    </span>
                  </span>
                </a>
              </ListItem>
            </template>
          </List>
        </template>
      </div>
    </div>
  </Modal>
</template>

<style scoped>
:global(.docs-search-content) {
  --semi-border-radius-small: 3px;
  --semi-border-radius-large: 12px;
}

.docs-search-results {
  max-height: 60vh;
  margin-top: 16px;
  overflow: auto;
  overscroll-behavior: contain;
}

.docs-search-section {
  margin-bottom: 4px;
  color: var(--semi-color-text-2);
}

.docs-search-loading {
  display: grid;
  min-height: 96px;
  place-items: center;
}

.docs-search-item.semi-list-item {
  padding: 0;
}

.docs-search-link {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  width: 100%;
  min-height: 40px;
  padding: 8px;
  border-radius: 6px;
  color: var(--semi-color-text-0);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.docs-search-link:hover,
.docs-search-link:focus-visible {
  background: var(--semi-color-fill-0);
}

.docs-search-link:active {
  background: var(--semi-color-fill-2);
}

.docs-search-link:focus-visible {
  outline: 2px solid var(--semi-color-focus-border);
  outline-offset: -2px;
}

.docs-search-link img {
  flex: none;
}

.docs-search-text {
  display: grid;
  gap: 4px;
  min-width: 0;
  font-size: 16px;
  line-height: 24px;
}

.docs-search-excerpt {
  color: var(--semi-color-text-2);
  font-size: 14px;
  line-height: 20px;
}
</style>
