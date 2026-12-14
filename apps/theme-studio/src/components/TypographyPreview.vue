<script setup lang="ts">
import { Typography } from '@aifuxi/semi-ui-vue';

const headings = [1, 2, 3, 4, 5, 6] as const;
</script>

<template>
  <section class="typography-gallery" aria-label="文字排版角色">
    <div v-for="level in headings" :key="level" class="type-role-row">
      <div class="type-role-label">
        标题 {{ level }}<code>H{{ level }}</code>
      </div>
      <Typography.Title :heading="level">设计系统与组件</Typography.Title>
    </div>
    <Typography.Text>正文 · 快速预览界面层级与行距。</Typography.Text>
    <Typography.Text size="small" type="tertiary"
      >辅助说明 · Theme Studio 0123456789</Typography.Text
    >
  </section>
</template>
