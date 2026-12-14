<script setup lang="ts">
import { onBeforeUnmount, onMounted } from 'vue';
import {
  IconSemiLogo,
  IconUserStroked,
  IconBellStroked,
  IconSettingStroked,
  IconCalendarStroked,
  IconChevronDown,
  IconGridStroked,
  IconLineChartStroked,
  IconSearch,
  IconTriangleUp,
  IconFolderOpenStroked,
} from '@aifuxi/semi-icons-vue';
import { Lottie, type LottieAnimationItem } from '@aifuxi/semi-ui-vue/lottie';
import '@aifuxi/semi-theme-default/lottie.css';
import { createHomeMotion, firstArea, firstLine, comparison, viewBox } from './home-motion';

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
});
</script>

<template>
  <div class="preview" aria-hidden="true">
    <div class="window">
      <div class="toolbar">
        <IconSemiLogo class="mark" /> <strong>数据概览</strong>
        <IconSearch /><IconBellStroked /><span class="avatar">S</span>
      </div>
      <div class="rail">
        <IconGridStroked />
        <span><IconLineChartStroked /></span>
        <IconFolderOpenStroked />
        <IconUserStroked />
        <IconSettingStroked />
      </div>
      <div class="report">
        <div class="heading">
          <strong>访问趋势</strong>
          <span><IconCalendarStroked /> 近 7 天 <IconChevronDown /></span>
        </div>
        <div class="metric">
          28,416 <span><IconTriangleUp />12.8%</span>
        </div>
        <div class="chart">
          <svg :viewBox="viewBox" class="grid">
            <path v-for="y in [8, 48, 88, 127]" :key="y" :d="`M0 ${y} H420`" />
            <path :d="comparison" class="comparison" />
          </svg>
          <Lottie
            :params="params"
            :get-animation-instance="setAnimation"
            width="100%"
            height="100%"
          />
          <svg class="first-frame" :viewBox="viewBox">
            <path :d="firstArea" class="trend-area" />
            <path :d="firstLine" class="trend-line" stroke-width="3" fill="none" />
          </svg>
        </div>
        <div class="axis">
          <span v-for="day in 7" :key="day">06/{{ day + 10 }}</span>
        </div>
        <div class="legend"><span>本周</span><span>上周</span></div>
      </div>
    </div>
  </div>
</template>

<style scoped src="../styles/home-preview.css"></style>
