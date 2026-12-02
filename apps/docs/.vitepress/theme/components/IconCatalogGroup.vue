<script setup lang="ts">
import { IconChevronDown } from '@aifuxi/semi-icons-vue';
import { Button } from '@aifuxi/semi-ui-vue/button';
import { Collapsible } from '@aifuxi/semi-ui-vue/collapsible';
import '@aifuxi/semi-theme-default/collapsible.css';
import { onMounted, ref, useId, watch, type Component } from 'vue';

const props = defineProps<{
  title: string;
  icons: { name: string; component: Component }[];
  drawAfterMount?: boolean;
}>();
const emit = defineEmits<{ copy: [name: string] }>();
const contentId = useId();
const expanded = ref(true);
const mounted = ref(false);

watch(
  () => props.icons,
  () => (expanded.value = true),
);
// AI 渐变图标在运行时生成 SVG ID，挂载后绘制可保持引用一致。
onMounted(() => (mounted.value = true));
</script>

<template>
  <article class="icon-group" :aria-label="title">
    <h3 class="icon-group-heading">
      <Button
        class="icon-group-toggle"
        type="tertiary"
        theme="borderless"
        icon-position="right"
        :aria-expanded="expanded"
        :aria-controls="contentId"
        @click="expanded = !expanded"
      >
        {{ title }}
        <template #icon>
          <IconChevronDown :rotate="expanded ? 0 : -90" aria-hidden="true" />
        </template>
      </Button>
    </h3>
    <Collapsible :id="contentId" :is-open="expanded" :re-calc-key="icons.length" keep-dom>
      <ul class="icon-group-tiles">
        <li v-for="icon in icons" :key="icon.name">
          <button
            type="button"
            class="icon-group-tile"
            :aria-label="`复制 ${icon.name} 的导入语句`"
            @click="emit('copy', icon.name)"
          >
            <component
              :is="icon.component"
              v-if="!drawAfterMount || mounted"
              size="extra-large"
              aria-hidden="true"
            />
            <span>{{ icon.name }}</span>
          </button>
        </li>
      </ul>
    </Collapsible>
  </article>
</template>

<style scoped>
.icon-group {
  margin-top: 24px;
}

.icon-group-heading {
  margin: 0;
}

.icon-group-toggle.semi-button {
  padding-inline: 0 8px;
  color: var(--semi-color-text-0);
  font-size: 16px;
  font-weight: 600;
}

.icon-group-tiles {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 124px), 150px));
  gap: 0 12px;
  margin: 24px 0 0;
  padding: 0;
  list-style: none;
}

.icon-group-tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-height: 96px;
  padding: 30px 16px 8px;
  border: none;
  background: transparent;
  color: var(--semi-color-text-0);
  font: inherit;
  font-size: 12px;
  text-align: center;
  overflow-wrap: anywhere;
  cursor: pointer;
}

.icon-group-tile:hover {
  color: var(--semi-color-primary);
}

.icon-group-tile:focus-visible {
  outline: 2px solid var(--semi-color-focus-border);
  outline-offset: -2px;
}
</style>
