<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { withBase } from 'vitepress';
import {
  IconApps,
  IconArrowRight,
  IconChevronRight,
  IconCopy,
  IconTick,
} from '@aifuxi/semi-icons-vue';
import HomePreview from './HomePreview.vue';
import { version } from '@aifuxi/semi-ui-vue/package.json';
import { docsNav, splitPageTitle } from '../composables/use-docs-data';
import HomeResourceIcon from './HomeResourceIcon.vue';

const resources = [
  {
    icon: 'icons',
    title: '图标库',
    description: '查找并复制图标代码',
    path: '/zh-CN/basic/icon',
  },
  {
    icon: 'theme',
    title: '定制主题',
    description: '调整配色与圆角',
    path: '/zh-CN/advanced/customize-theme',
  },
  {
    icon: 'night',
    title: '暗色模式',
    description: '切换页面或局部主题',
    path: '/zh-CN/advanced/dark-mode',
  },
  {
    icon: 'chat',
    title: 'AI 对话',
    description: '查看流式对话示例',
    path: '/zh-CN/ai/aiChatDialogue',
  },
] as const;
const groups = docsNav.categories.filter(
  ({ id }) => !['start', 'advanced', 'experience'].includes(id),
);
const selected = ref('basic');
const pages = computed(() => groups.find(({ id }) => id === selected.value)?.pages);
const command = 'pnpm add @aifuxi/semi-ui-vue';
const copied = ref('');
let feedbackTimer: ReturnType<typeof setTimeout>;
async function copyCommand() {
  try {
    await navigator.clipboard.writeText(command);
    copied.value = '已复制';
  } catch {
    copied.value = '请手动复制';
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    copied.value = '';
  }, 2200);
}

onBeforeUnmount(() => clearTimeout(feedbackTimer));
</script>

<template>
  <main class="home">
    <section class="hero" aria-labelledby="home-title">
      <div class="intro">
        <div class="title">
          <h1 id="home-title">Semi UI <span>Vue</span></h1>
          <a
            class="release"
            href="https://www.npmjs.com/package/@aifuxi/semi-ui-vue"
            :aria-label="`在 npm 查看 v${version}`"
            >v{{ version }}</a
          >
        </div>
        <p class="tagline">基于 Semi Design 的 Vue 3 组件库</p>
        <p class="detail">适用于 Vue 3.5+，支持 TypeScript、按需加载和主题定制。</p>
        <div class="actions">
          <a
            class="semi-button semi-button-size-large semi-button-primary semi-button-solid"
            :href="withBase('/zh-CN/start/getting-started')"
            >开始使用 <IconArrowRight
          /></a>
          <a
            class="semi-button semi-button-size-large semi-button-tertiary semi-button-light"
            :href="withBase('/zh-CN/components')"
            ><IconApps /> 浏览组件</a
          >
        </div>
        <div class="command">
          <code>{{ command }}</code>
          <button type="button" aria-label="复制安装命令" title="复制安装命令" @click="copyCommand">
            <IconTick v-if="copied === '已复制'" /><IconCopy v-else />
          </button>
          <span role="status">{{ copied }}</span>
        </div>
      </div>
      <HomePreview />
    </section>
    <nav class="resources" aria-label="设计与开发资源">
      <a v-for="resource in resources" :key="resource.path" :href="withBase(resource.path)">
        <HomeResourceIcon :name="resource.icon" class="resource-icon" />
        <strong>{{ resource.title }} <IconChevronRight size="small" aria-hidden="true" /></strong>
        <span>{{ resource.description }}</span>
      </a>
    </nav>
    <section class="directory" aria-label="组件索引">
      <div class="directory-heading">
        <h2>组件索引</h2>
        <a :href="withBase('/zh-CN/components')">全部组件 <IconArrowRight /></a>
      </div>
      <div class="groups" role="group" aria-label="组件分类">
        <button
          v-for="group in groups"
          :key="group.id"
          type="button"
          :aria-pressed="selected === group.id"
          @click="selected = group.id"
        >
          {{ group.label }}
        </button>
      </div>
      <div class="links">
        <a v-for="page in pages" :key="page.path" :href="withBase(page.path)">
          {{ page.englishTitle }} <span>{{ splitPageTitle(page.title).chineseTitle }}</span>
        </a>
      </div>
    </section>
    <footer>
      <p>Semi UI Vue 是个人维护的非官方项目，由 AI 辅助开发，基于 Semi Design v2.105.2。</p>
      <a :href="withBase('/zh-CN/start/acknowledgements')">致谢与声明</a>
      <a href="https://semi.design/zh-CN/start/getting-started">官方 React 版</a>
      <a href="https://github.com/DouyinFE/semi-design">Semi Design GitHub</a>
    </footer>
  </main>
</template>

<style scoped src="../styles/home.css"></style>
