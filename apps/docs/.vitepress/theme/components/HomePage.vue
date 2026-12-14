<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { withBase } from 'vitepress';
import {
  IconApps,
  IconArrowRight,
  IconChevronRight,
  IconCopy,
  IconTick,
  IconStar,
  IconBolt,
  IconMoon,
  IconSun,
} from '@aifuxi/semi-icons-vue';
import { Lottie, type LottieAnimationItem } from '@aifuxi/semi-ui-vue/lottie';
import { version } from '@aifuxi/semi-ui-vue/package.json';
import { docsNav, splitPageTitle } from '../composables/use-docs-data';
import { createHomeMotion } from './home-motion';
import '@aifuxi/semi-theme-default/lottie.css';

const resources = [
  {
    key: 'icons',
    title: '图标库',
    description: '搜索图标，复制导入语句',
    path: '/zh-CN/basic/icon',
  },
  {
    key: 'palette',
    title: '定制主题',
    description: '调整品牌色、字体和圆角',
    path: '/zh-CN/advanced/customize-theme',
  },
  {
    key: 'mode',
    title: '暗色模式',
    description: '切换全局或局部的明暗外观',
    path: '/zh-CN/advanced/dark-mode',
  },
  {
    key: 'chat',
    title: 'AI 对话',
    description: '展示流式消息和思考过程',
    path: '/zh-CN/ai/aiChatDialogue',
  },
];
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

const params = { animationData: createHomeMotion(), autoplay: false };
let animation: LottieAnimationItem | null = null;
let motion: MediaQueryList | undefined;
function syncMotion() {
  if (motion?.matches) animation?.goToAndStop(0, true);
  else animation?.play();
}
function setAnimation(instance: LottieAnimationItem | null) {
  animation = instance;
}
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncMotion();
  motion.addEventListener('change', syncMotion);
});
onBeforeUnmount(() => {
  motion?.removeEventListener('change', syncMotion);
  clearTimeout(feedbackTimer);
});
</script>

<template>
  <main class="home">
    <section class="hero" aria-labelledby="home-title">
      <div class="intro">
        <a class="release" href="https://www.npmjs.com/package/@aifuxi/semi-ui-vue">
          <i /> v{{ version }} <IconChevronRight size="small" />
        </a>
        <h1 id="home-title">Semi UI <span>Vue</span></h1>
        <p class="tagline">为 Vue 3 打造的 Semi Design 组件库</p>
        <p class="detail">支持 TypeScript、按需加载和主题定制，适用于 Vue 3.5+。</p>
        <div class="actions">
          <a class="primary" :href="withBase('/zh-CN/start/getting-started')"
            >开始使用 <IconArrowRight
          /></a>
          <a :href="withBase('/zh-CN/components')"><IconApps /> 浏览组件</a>
        </div>
        <div class="command">
          <code>{{ command }}</code>
          <button type="button" aria-label="复制安装命令" title="复制安装命令" @click="copyCommand">
            <IconTick v-if="copied === '已复制'" /><IconCopy v-else />
          </button>
          <span role="status">{{ copied }}</span>
        </div>
      </div>
      <div class="art" aria-hidden="true">
        <div class="blueprint"></div>
        <Lottie
          :params="params"
          :get-animation-instance="setAnimation"
          width="100%"
          height="100%"
        />
        <div class="float switch"></div>
        <div class="float check"><IconTick /></div>
        <div class="float swatches"><i /><i /><i /></div>
      </div>
    </section>
    <nav class="resources" aria-label="设计与开发资源">
      <a v-for="resource in resources" :key="resource.key" :href="withBase(resource.path)">
        <div class="mini" :class="resource.key" aria-hidden="true">
          <template v-if="resource.key === 'icons'"> <IconStar /><i /><i /><IconBolt /> </template>
          <template v-else-if="resource.key === 'mode'"><IconSun /><IconMoon /></template>
          <template v-else><i /><i /><i /></template>
        </div>
        <IconArrowRight class="resource-arrow" aria-hidden="true" />
        <strong>{{ resource.title }}</strong>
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
