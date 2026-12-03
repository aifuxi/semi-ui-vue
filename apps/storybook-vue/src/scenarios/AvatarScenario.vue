<script setup lang="ts">
import { shallowRef } from 'vue';
import { Avatar, AvatarGroup } from '@aifuxi/semi-ui-vue/avatar';

const status = shallowRef('等待操作');
const query = new URLSearchParams(window.location.search);
/** medium 为默认尺寸别名，专项 query 显式验证该公开取值。 */
const reviewMedium = query.get('reviewSize') === 'medium';
const testLazyLoading = query.has('testLazyLoading');
const nativeLazySource = '/avatar-lazy-native.svg';
const sourcesReady = shallowRef(false);
const avatarImage =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"%3E%3Crect width="96" height="96" rx="48" fill="%236B5CE7"/%3E%3Ccircle cx="48" cy="37" r="17" fill="white"/%3E%3Cpath d="M18 88c3-20 14-30 30-30s27 10 30 30" fill="white"/%3E%3C/svg%3E';
</script>

<template>
  <div class="avatar-scenario" data-testid="avatar-vue">
    <section class="avatar-scenario__section avatar-scenario__section--wide">
      <span class="avatar-scenario__label">尺寸</span>
      <div class="avatar-scenario__row avatar-scenario__row--baseline">
        <Avatar size="extra-extra-small" alt="User">U</Avatar>
        <Avatar size="extra-small" alt="User">U</Avatar>
        <Avatar size="small" alt="User">U</Avatar>
        <Avatar size="default" alt="User">U</Avatar>
        <Avatar data-parity-target="avatar-default" alt="User">U</Avatar>
        <Avatar size="large" alt="User">U</Avatar>
        <Avatar size="extra-large" alt="User">U</Avatar>
        <Avatar v-if="reviewMedium" size="medium" alt="Medium">M</Avatar>
      </div>
    </section>
    <section class="avatar-scenario__section">
      <span class="avatar-scenario__label">颜色 / 形状 / 图片</span>
      <div class="avatar-scenario__row">
        <Avatar color="red" alt="Red">R</Avatar>
        <Avatar color="light-blue" alt="Blue">B</Avatar>
        <Avatar data-parity-target="avatar-square" shape="square" color="amber" alt="Square"
          >S</Avatar
        >
        <Avatar data-parity-target="avatar-image" :src="avatarImage" alt="Profile" />
        <Avatar
          data-parity-target="avatar-hover"
          color="purple"
          alt="Hover"
          @click="status = '头像已点击'"
        >
          H
          <template #hoverMask><span class="avatar-scenario__mask">编辑</span></template>
        </Avatar>
      </div>
    </section>
    <section class="avatar-scenario__section">
      <span class="avatar-scenario__label">头像组</span>
      <div data-parity-target="avatar-group">
        <AvatarGroup :max-count="3">
          <Avatar color="red" alt="Alice">A</Avatar>
          <Avatar color="orange" alt="Bob">B</Avatar>
          <Avatar color="green" alt="Carol">C</Avatar>
          <Avatar color="blue" alt="David">D</Avatar>
          <Avatar color="purple" alt="Eve">E</Avatar>
        </AvatarGroup>
      </div>
    </section>
    <section class="avatar-scenario__section">
      <span class="avatar-scenario__label">顶部 / 底部 / 边框</span>
      <div class="avatar-scenario__row avatar-scenario__row--decorated">
        <Avatar
          data-parity-target="avatar-decoration"
          size="large"
          color="amber"
          :border="{ color: '#fe2c55' }"
          :top-slot="{ text: '直播', gradientStart: '#ff1764', gradientEnd: '#ed3494' }"
          :bottom-slot="{ shape: 'circle', bgColor: '#fe2c55', text: '+' }"
          alt="Live"
          >T</Avatar
        >
        <Avatar
          size="large"
          color="cyan"
          :bottom-slot="{ shape: 'square', bgColor: '#0095ee', text: '在线' }"
          alt="Online"
          >O</Avatar
        >
      </div>
    </section>
    <output class="avatar-scenario__status" aria-live="polite">{{ status }}</output>
  </div>
  <template v-if="testLazyLoading">
    <button type="button" @click="sourcesReady = true">设置头像地址</button>
    <div style="margin-top: 8000px">
      <img
        data-testid="native-lazy-avatar"
        :src="nativeLazySource"
        loading="lazy"
        width="48"
        height="48"
        alt="原生懒加载头像"
      />
      <Avatar
        data-testid="initial-lazy-avatar"
        src="/avatar-lazy-initial.svg"
        :img-attr="{ loading: 'lazy' }"
      />
      <Avatar
        data-testid="updated-lazy-avatar"
        v-bind="sourcesReady ? { src: '/avatar-lazy-updated.svg' } : {}"
        :img-attr="{ loading: 'lazy' }"
      />
      <Avatar
        data-testid="updated-eager-avatar"
        v-bind="sourcesReady ? { src: '/avatar-lazy-eager.svg' } : {}"
      />
    </div>
  </template>
</template>
