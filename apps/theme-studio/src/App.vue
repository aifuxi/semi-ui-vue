<script setup lang="ts">
import { computed, h, onBeforeUnmount, provide, ref, watch } from 'vue';
import { Button, Switch } from '@aifuxi/semi-ui-vue';
import {
  IconColorPalette,
  IconUndo,
  IconRedo,
  IconRefresh,
  IconHistory,
  IconMoon,
  IconSun,
  IconScan,
  IconComponentStroked,
  IconEyeOpenedStroked,
  IconClose,
  IconLayers,
} from '@aifuxi/semi-icons-vue';
import { createStudio, studioKey } from './studio';
import { categories, components, componentTokens, type TokenDefinition } from './token-catalog';
import StudioEditor from './components/StudioEditor.vue';
import ThemePreview from './components/ThemePreview.vue';
import ThemeFiles from './components/ThemeFiles.vue';
import TokenBrowser from './components/TokenBrowser.vue';

const studio = createStudio();
provide(studioKey, studio);
const { settings, selection, global, selectedToken } = studio;
const routes = [
  { value: 'tokens', label: '全局样式', icon: IconColorPalette },
  { value: 'components', label: '组件样式', icon: IconComponentStroked },
  { value: 'preview', label: '主题预览', icon: IconEyeOpenedStroked },
];
const scenes = [
  { value: 'overview', label: '组件总览' },
  { value: 'typography', label: '文字排版' },
  { value: 'effects', label: '阴影与交互' },
  { value: 'form', label: '数据表单' },
  { value: 'table', label: '数据表格' },
  { value: 'scopes', label: '局部主题对照' },
];
const route = ref(readRoute());
const scene = ref('overview');
const editingScene = ref('');
const picking = ref(false);
const follow = ref(false);
const activeComponent = computed(() =>
  components.find((item) => item.value === settings.component),
);
const activeScene = computed(() => {
  if (route.value === 'preview') return scene.value;
  if (route.value === 'tokens' && settings.category === 'local') return 'scopes';
  if (editingScene.value) return editingScene.value;
  if (route.value === 'tokens' && settings.category === 'shadow') return 'effects';
  if (route.value === 'tokens' && settings.category === 'typography') return 'typography';
  return undefined;
});
const changes = computed(() => Object.keys(studio.currentOverrides.value).length);
const scaleChanges = computed(
  () => Object.keys(studio.scaleBases.value).length + Number(!global.fixed),
);
const center = ref<HTMLElement>();
watch([route, activeScene, activeComponent], () => center.value?.scrollTo(0, 0));
const themeAttrs = computed(() => ({
  'data-semi-theme': 'studio-global',
  'theme-mode': global.mode,
  class: `semi-always-${global.mode}`,
}));
/** 样式表写入 head，让已打开的默认 Portal 也能接收变量变化。 */
function ThemeStyles() {
  return h('style', { 'data-studio-styles': '', textContent: studio.css.value });
}

function readRoute(): string {
  const hash = location.hash.slice(2);
  return routes.some((item) => item.value === hash) ? hash : 'tokens';
}
function clearFilters(): void {
  selection.search = '';
  selection.modifiedOnly = false;
}
function chooseCategory(value: string): void {
  settings.category = value;
  clearFilters();
  const first = studio.visibleGlobals.value.find((token) => token.category === value);
  if (first) selection.name = value === 'palette' ? '--semi-brand-5' : first.name;
}
function chooseComponent(value: string): void {
  settings.component = value;
  clearFilters();
  const first = componentTokens.find((token) => token.component === value);
  if (first) selection.name = first.name;
}
function navigate(value: string): void {
  location.hash = `/${value}`;
}
function syncRoute(): void {
  route.value = readRoute();
  picking.value = false;
  editingScene.value = '';
  clearFilters();
  if (route.value === 'components' && selectedToken.value?.component !== settings.component) {
    chooseComponent(settings.component);
  } else if (route.value === 'tokens' && selectedToken.value?.component) {
    chooseCategory(settings.category);
  }
  window.scrollTo(0, 0);
}
syncRoute();
/** 跨分类引用和画布拾取使用同一入口，直达目标变量。 */
function inspect(token: TokenDefinition): void {
  picking.value = false;
  if (token.component) {
    chooseComponent(token.component);
    navigate('components');
  } else {
    chooseCategory(token.category);
    navigate('tokens');
  }
  selection.name = token.name;
}
function pickComponent(value: string): void {
  picking.value = false;
  editingScene.value = '';
  chooseComponent(value);
  navigate('components');
}
watch(studio.visibleGlobals, (items) => {
  if (
    route.value === 'tokens' &&
    settings.category !== 'local' &&
    !items.some((item) => item.name === selection.name)
  )
    chooseCategory(settings.category);
});
function handleKey(event: KeyboardEvent): void {
  if (event.key === 'Escape') picking.value = false;
  if (
    !(event.metaKey || event.ctrlKey) ||
    event.key.toLowerCase() !== 'z' ||
    (event.target instanceof Element &&
      event.target.closest('input, textarea, [contenteditable=true]'))
  )
    return;
  event.preventDefault();
  studio.moveHistory(event.shiftKey ? 1 : -1);
}
window.addEventListener('hashchange', syncRoute);
window.addEventListener('keydown', handleKey);
onBeforeUnmount(() => {
  window.removeEventListener('hashchange', syncRoute);
  window.removeEventListener('keydown', handleKey);
});
function jumpTo(panel: string): void {
  document.getElementById(panel)?.scrollIntoView({ block: 'start' });
}
function focusWorkspace(): void {
  document.getElementById('studio-content')?.focus();
}
</script>

<template>
  <div class="studio-shell" v-bind="follow ? themeAttrs : {}">
    <Teleport to="head"><ThemeStyles /></Teleport>
    <a class="skip-link" href="#studio-content" @click.prevent="focusWorkspace">跳转到样式工作区</a>
    <header class="studio-header">
      <a class="studio-wordmark" href="#/tokens" aria-label="Theme Studio 首页">
        <IconLayers size="extra-large" /><strong>Theme Studio</strong>
      </a>
      <nav class="studio-tabs" aria-label="工作台导航">
        <Button
          v-for="item in routes"
          :key="item.value"
          type="tertiary"
          :aria-label="item.value === 'preview' ? item.label : item.label + '定制'"
          :class="{ active: route === item.value }"
          :aria-current="route === item.value ? 'page' : undefined"
          @click="navigate(item.value)"
        >
          <template #icon><component :is="item.icon" /></template>{{ item.label }}
        </Button>
      </nav>
      <div class="header-actions">
        <Button
          type="tertiary"
          aria-label="撤销修改"
          title="撤销修改"
          :disabled="!studio.canUndo.value"
          @click="studio.moveHistory(-1)"
          ><template #icon><IconUndo /></template
        ></Button>
        <Button
          type="tertiary"
          aria-label="重做修改"
          title="重做修改"
          :disabled="!studio.canRedo.value"
          @click="studio.moveHistory(1)"
          ><template #icon><IconRedo /></template
        ></Button>
        <Button type="tertiary" aria-label="复原主题" title="复原主题" @click="studio.reset"
          ><template #icon><IconRefresh /></template
        ></Button>
        <Button
          type="tertiary"
          aria-label="恢复已保存草稿"
          title="恢复已保存草稿"
          @click="studio.load"
          ><template #icon><IconHistory /></template
        ></Button>
        <span class="toolbar-divider" />
        <ThemeFiles />
      </div>
    </header>
    <main
      id="studio-content"
      tabindex="-1"
      class="studio-main"
      :class="{
        'preview-only': route === 'preview',
        'editing-palette': route === 'tokens' && settings.category === 'palette',
      }"
    >
      <nav class="mobile-jump" aria-label="工作区定位">
        <button @click="jumpTo('studio-catalog')">目录</button>
        <button v-if="route !== 'preview'" @click="jumpTo('studio-editor')">编辑</button>
        <button @click="jumpTo('studio-preview')">预览</button>
      </nav>
      <div id="studio-catalog" class="category-rail">
        <div class="panel-heading rail-heading">
          <h1>
            {{ route === 'preview' ? '预览场景' : route === 'tokens' ? '设计变量' : '组件样式' }}
          </h1>
          <span v-if="route === 'tokens' && settings.category === 'palette' && scaleChanges"
            >{{ scaleChanges }} 组基准色 · {{ changes }} 项覆盖</span
          >
          <span v-else-if="route !== 'preview'">{{
            changes ? `${changes} 项覆盖` : '无单项覆盖'
          }}</span>
        </div>
        <nav v-if="route === 'tokens'" class="category-grid" aria-label="设计变量分类">
          <button
            v-for="item in [...categories, { value: 'local', label: '局部主题' }]"
            :key="item.value"
            :aria-pressed="settings.category === item.value"
            @click="chooseCategory(item.value)"
          >
            {{ item.label }}
          </button>
        </nav>
        <nav
          v-else-if="route === 'components'"
          class="category-grid component-nav"
          aria-label="组件分类"
        >
          <button
            v-for="item in components"
            :key="item.value"
            :aria-label="item.label"
            :aria-pressed="settings.component === item.value"
            @click="chooseComponent(item.value)"
          >
            {{ item.label.split(' ')[1] }} <small>{{ item.label.split(' ')[0] }}</small>
          </button>
        </nav>
        <nav v-else class="category-grid scene-nav" aria-label="预览场景">
          <button
            v-for="item in scenes"
            :key="item.value"
            :aria-pressed="scene === item.value"
            @click="scene = item.value"
          >
            {{ item.label }}
          </button>
        </nav>
        <TokenBrowser
          v-if="route === 'components' || (route === 'tokens' && settings.category !== 'local')"
          :component="route === 'components'"
          @inspect="inspect"
        />
        <p v-else-if="route === 'tokens'" class="field-help">
          可单独调整局部品牌、明暗与排版。画布将展示外层和局部两份表单。
        </p>
      </div>
      <div id="studio-preview" ref="center" class="studio-center">
        <div class="workspace-toolbar">
          <h2 v-if="route === 'preview'" class="canvas-title">主题效果总览</h2>
          <span v-else-if="route === 'tokens' && settings.category === 'local'" class="canvas-title"
            >局部主题对照</span
          >
          <select v-else v-model="editingScene" aria-label="切换预览场景">
            <option value="">
              {{ route === 'components' ? activeComponent?.label : '随编辑内容预览' }}
            </option>
            <option v-for="item in scenes" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
          <div class="canvas-actions">
            <Button
              size="small"
              :type="picking ? 'primary' : 'tertiary'"
              :theme="picking ? 'light' : 'borderless'"
              :aria-pressed="picking"
              @click="picking = !picking"
            >
              <template #icon><IconScan /></template>{{ picking ? '取消选取' : '选取组件' }}
            </Button>
            <span class="toolbar-divider" />
            <Button
              role="switch"
              type="tertiary"
              theme="borderless"
              size="small"
              aria-label="全局深色模式"
              :aria-checked="global.mode === 'dark'"
              :title="global.mode === 'dark' ? '切换为浅色模式' : '切换为深色模式'"
              @click="global.mode = global.mode === 'dark' ? 'light' : 'dark'"
            >
              <template #icon><IconMoon v-if="global.mode === 'dark'" /><IconSun v-else /></template
              >{{ global.mode === 'dark' ? '深色' : '浅色' }}
            </Button>
          </div>
        </div>
        <section class="preview-workspace" aria-label="主题效果">
          <div class="canvas-info">
            <span><i />{{ picking ? '点击画布中的组件，编辑它的样式' : '实时预览' }}</span>
            <label
              >界面跟随主题<Switch v-model="follow" size="small" aria-label="界面跟随主题"
            /></label>
          </div>
          <ThemePreview
            :key="route"
            v-bind="follow ? {} : themeAttrs"
            :scene="activeScene"
            :component="route === 'components' && !editingScene ? settings.component : undefined"
            :picking="picking"
            @pick="pickComponent"
            @inspect="inspect"
          />
        </section>
      </div>
      <StudioEditor
        v-if="route !== 'preview'"
        :key="settings.revision"
        :route="route"
        @inspect="inspect"
      />
    </main>
    <div v-if="studio.message.value" class="studio-status" role="status">
      {{ studio.message.value
      }}<button aria-label="关闭提示消息" @click="studio.message.value = ''"><IconClose /></button>
    </div>
  </div>
</template>
