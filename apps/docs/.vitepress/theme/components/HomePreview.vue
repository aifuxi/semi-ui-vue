<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Rating } from '@aifuxi/semi-ui-vue/rating';
import { Switch } from '@aifuxi/semi-ui-vue/switch';
import { Slider } from '@aifuxi/semi-ui-vue/slider';
import {
  IconBellStroked,
  IconVolume2Stroked,
  IconVolumeSilentStroked,
} from '@aifuxi/semi-icons-vue';
import { Lottie, type LottieAnimationItem } from '@aifuxi/semi-ui-vue/lottie';
import '@aifuxi/semi-theme-default/lottie.css';
import '@aifuxi/semi-theme-default/rating.css';
import '@aifuxi/semi-theme-default/switch.css';
import '@aifuxi/semi-theme-default/slider.css';
import {
  boxes,
  createHomeMotion,
  cursor,
  height,
  initial,
  origin,
  sampleAt,
  themes,
  trackStyle,
  viewBox,
  width,
  type ComponentName,
} from './home-motion';

const params = { animationData: createHomeMotion(), autoplay: false };
const sample = reactive({ ...initial });
const manual = ref(false);
const snippet = computed(() => {
  switch (sample.active) {
    case 'Switch':
      return { prop: ':checked', value: sample.checked };
    case 'Rating':
      return { prop: ':value', value: sample.rating };
    case 'Slider':
      return { prop: ':value', value: sample.volume };
    default:
      return { prop: 'theme', value: sample.theme };
  }
});

function place(name: ComponentName, inset = 0) {
  const { x, y, w, h } = boxes[name];
  return {
    left: ((x - w / 2 - inset) / width) * 100 + '%',
    top: ((y - h / 2 - inset) / height) * 100 + '%',
    width: ((w + 2 * inset) / width) * 100 + '%',
    height: ((h + 2 * inset) / height) * 100 + '%',
  };
}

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
    if (!manual.value) Object.assign(sample, sampleAt(currentTime));
  });
}
function select(name: ComponentName) {
  manual.value = true;
  animation?.pause();
  sample.active = name;
}
function cycleTheme() {
  select('Button');
  const next = themes.findIndex(({ value }) => value === sample.theme) + 1;
  sample.theme = themes[next]?.value ?? 'solid';
}
function changeVolume(value: number | number[]) {
  if (typeof value === 'number') sample.volume = value;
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
  <section class="preview" aria-label="Semi 组件交互示例">
    <div class="canvas">
      <div class="selection" :style="place(sample.active, 7)" aria-hidden="true">
        <span class="label">{{ sample.active }}</span>
        <i v-for="i in 4" :key="i"></i>
      </div>
      <div
        class="surface stars"
        :style="place('Rating')"
        @pointerdown.capture="select('Rating')"
        @focusin="select('Rating')"
      >
        <Rating v-model="sample.rating" :allow-clear="false" />
      </div>
      <div
        class="surface notifications"
        :style="place('Switch')"
        @pointerdown.capture="select('Switch')"
        @focusin="select('Switch')"
      >
        <IconBellStroked aria-hidden="true" />
        <Switch v-model="sample.checked" aria-label="示例通知" />
      </div>
      <div
        class="surface volume"
        :style="place('Slider')"
        @pointerdown.capture="select('Slider')"
        @focusin="select('Slider')"
      >
        <IconVolume2Stroked v-if="sample.volume" aria-hidden="true" /><IconVolumeSilentStroked
          v-else
          aria-hidden="true"
        />
        <div class="track" :style="trackStyle">
          <Slider
            :value="sample.volume"
            :tip-formatter="null"
            aria-label="示例音量"
            @change="changeVolume"
          />
        </div>
        <span>{{ sample.volume }}%</span>
      </div>
      <div class="surface variants" role="group" aria-label="按钮样式">
        <button
          v-for="item in themes"
          :key="item.value"
          type="button"
          :aria-pressed="sample.theme === item.value"
          @focus="select('Button')"
          @click="
            select('Button');
            sample.theme = item.value;
          "
        >
          <span :class="item.value" aria-hidden="true"></span>{{ item.label }}
        </button>
      </div>
      <div class="button-example" :style="place('Button')">
        <Button
          :theme="sample.theme"
          title="切换按钮样式"
          @focus="select('Button')"
          @click="cycleTheme"
          >示例按钮</Button
        >
      </div>
      <div class="surface snippet">
        <svg viewBox="0 0 32 28" aria-hidden="true">
          <path fill="var(--semi-color-success)" d="M0 0h6.4L16 16.6 25.6 0H32L16 28Z" />
          <path fill="var(--semi-color-text-1)" d="M6.4 0h6.4L16 5.6 19.2 0h6.4L16 16.6Z" />
        </svg>
        <code
          ><span>&lt;{{ sample.active }}</span> {{ snippet.prop }}=<b>"{{ snippet.value }}"</b
          ><template v-if="sample.active === 'Button'"
            ><span>&gt;</span>示例按钮<span>&lt;/Button&gt;</span></template
          ><span v-else> /&gt;</span></code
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
