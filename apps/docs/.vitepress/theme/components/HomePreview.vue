<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Lottie, type LottieAnimationItem } from '@aifuxi/semi-ui-vue/lottie';
import '@aifuxi/semi-theme-default/lottie.css';
import {
  createHomeMotion,
  cursor,
  origin,
  themeAt,
  themes,
  viewBox,
  type Theme,
} from './home-motion';

const params = { animationData: createHomeMotion(), autoplay: false };
const theme = ref<Theme>('solid');
const manual = ref(false);
let animation: LottieAnimationItem | null = null;
let motion: MediaQueryList | undefined;
let unsubscribe: (() => void) | undefined;

function syncMotion() {
  if (manual.value) return;
  if (motion?.matches) animation?.goToAndStop(0, true);
  else animation?.play();
}
function setAnimation(instance: LottieAnimationItem | null) {
  if (animation === instance) return;
  unsubscribe?.();
  animation = instance;
  unsubscribe = instance?.addEventListener('enterFrame', ({ currentTime }) => {
    if (!manual.value) theme.value = themeAt(currentTime);
  });
}
function selectTheme(value: Theme) {
  manual.value = true;
  animation?.pause();
  theme.value = value;
}
onMounted(() => {
  motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncMotion();
  motion.addEventListener('change', syncMotion);
});
onBeforeUnmount(() => {
  unsubscribe?.();
  motion?.removeEventListener('change', syncMotion);
});
</script>

<template>
  <section class="preview" aria-label="Button 组件示例">
    <div class="canvas">
      <div class="variants" role="group" aria-label="按钮样式">
        <button
          v-for="item in themes"
          :key="item.value"
          type="button"
          :aria-pressed="theme === item.value"
          @click="selectTheme(item.value)"
        >
          <span :class="item.value" aria-hidden="true"></span>{{ item.label }}
        </button>
      </div>
      <div class="selection" inert>
        <span class="label">Button</span>
        <Button :theme="theme" class="example">示例按钮</Button>
        <i v-for="i in 4" :key="i"></i>
      </div>
      <div class="snippet">
        <svg viewBox="0 0 32 28" aria-hidden="true">
          <path fill="var(--semi-color-success)" d="M0 0h6.4L16 16.6 25.6 0H32L16 28Z" />
          <path fill="var(--semi-color-text-1)" d="M6.4 0h6.4L16 5.6 19.2 0h6.4L16 16.6Z" />
        </svg>
        <code
          ><span>&lt;Button</span> theme=<b>"{{ theme }}"</b><span>&gt;</span>示例按钮<span
            >&lt;/Button&gt;</span
          ></code
        >
      </div>
      <div v-show="!manual" class="pointer" aria-hidden="true">
        <Lottie
          :params="params"
          :get-animation-instance="setAnimation"
          width="100%"
          height="100%"
        />
        <svg class="first-frame" :viewBox="viewBox">
          <polygon
            :points="cursor.join(' ')"
            :transform="`translate(${origin.join(' ')}) rotate(-9)`"
            class="cursor-fill cursor-edge"
            stroke-width="3"
            stroke-linejoin="round"
          />
        </svg>
      </div>
    </div>
  </section>
</template>

<style scoped src="../styles/home-preview.css"></style>
