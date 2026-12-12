<script setup lang="ts">
import { computed, watch, onBeforeUnmount } from 'vue';
import { Tag } from '@aifuxi/semi-ui-vue';
import { useStudio } from '../studio';
import { tokenByName, type TokenDefinition } from '../token-catalog';
import { swatchColor } from '../token-utils';
import PreviewCard from './PreviewCard.vue';
import ComponentGallery from './ComponentGallery.vue';
import TypographyPreview from './TypographyPreview.vue';

/** 组件预览与场景切换不会创建新的主题。 */
const props = defineProps<{
  scene?: string | undefined;
  component?: string | undefined;
  picking: boolean;
}>();
const emit = defineEmits<{ pick: [component: string]; inspect: [token: TokenDefinition] }>();
const targets = new Map([
  ['semi-button', 'button'],
  ['semi-input-wrapper', 'input'],
  ['semi-input-textarea-wrapper', 'textarea'],
  ['semi-select', 'select'],
  ['semi-switch', 'switch'],
  ['semi-checkbox', 'checkbox'],
  ['semi-radio', 'radio'],
  ['semi-card', 'card'],
  ['semi-tag', 'tag'],
  ['semi-table-wrapper', 'table'],
]);
const selector = [...targets.keys()].map((name) => '.' + name).join(',');
let highlighted: Element | null = null;
function highlight(element: Element | null): void {
  if (element === highlighted) return;
  highlighted?.removeAttribute('data-pick-target');
  highlighted = element;
  highlighted?.setAttribute('data-pick-target', '');
}
function target(event: MouseEvent): Element | null {
  if (
    !(event.target instanceof Element) ||
    event.target.closest('[data-semi-theme="studio-local"]')
  )
    return null;
  return event.target.closest(selector);
}
function pick(event: MouseEvent): void {
  if (!props.picking || (event.target instanceof Element && event.target.closest('.color-board')))
    return;
  event.preventDefault();
  event.stopPropagation();
  const element = target(event);
  if (!element) return;
  for (const [name, component] of targets) {
    if (element.classList.contains(name)) {
      emit('pick', component);
      return;
    }
  }
}
watch(
  () => props.picking,
  () => highlight(null),
);
onBeforeUnmount(() => highlight(null));

/** 预览仅消费当前应用提供的状态。 */
const studio = useStudio();
/** 关闭局部边界时撤回所有主题声明。 */
const localClass = computed(() =>
  studio.settings.localEnabled
    ? [
        `theme-brand-${studio.local.fixed ? 'fixed' : studio.local.brand.slice(1)}`,
        studio.local.mode === 'dark' ? 'semi-always-dark' : 'semi-always-light',
      ]
    : [],
);
const roles = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'].map((role) =>
  tokenByName.get(`--semi-color-${role}`)!,
);
// 色阶与检查器共享解析后的值，逐级调整不会被原始生成色盘遮蔽。
const scale = computed(() => {
  const source = studio.tokenValue(roles[0]!).match(/var\((--[\w-]+-)\d\)/)?.[1];
  const prefix = source ?? (studio.global.fixed ? '--semi-blue-' : '--semi-brand-');
  return Array.from({ length: 10 }, (_, level) => tokenByName.get(prefix + level)).filter(
    (item): item is TokenDefinition => item?.category === 'palette',
  );
});
</script>

<template>
  <div
    class="preview-canvas"
    :class="{ picking }"
    @mouseover="picking && highlight(target($event))"
    @mouseleave="highlight(null)"
    @mousedown.capture="picking && $event.preventDefault()"
    @click.capture="pick"
  >
    <section
      class="theme-surface global-preview"
      data-testid="global-scope"
      aria-label="当前主题预览"
    >
      <TypographyPreview v-if="scene === 'typography'" />
      <ComponentGallery
        v-else-if="component || (scene && scene !== 'scopes')"
        :scene="scene"
        :component="component"
      />
      <PreviewCard
        v-if="!scene || scene === 'form' || scene === 'scopes'"
        name="global"
        title="协作空间"
        :theme="studio.global"
        @change="studio.updateGlobalTheme($event)"
      />
      <section
        v-if="scene === 'scopes'"
        class="local-preview theme-surface"
        :data-semi-theme="studio.settings.localEnabled ? 'studio-local' : undefined"
        :theme-mode="studio.settings.localEnabled ? studio.local.mode : undefined"
        :class="localClass"
        data-testid="local-scope"
        aria-label="局部主题预览"
      >
        <div class="scope-caption">
          {{ studio.settings.localEnabled ? '独立局部主题' : '继承外层主题'
          }}<Tag size="small">{{
            studio.settings.localEnabled ? studio.local.mode : studio.global.mode
          }}</Tag>
        </div>
        <PreviewCard
          name="local"
          title="局部空间"
          :theme="studio.settings.localEnabled ? studio.local : studio.global"
          compact
          @change="
            studio.settings.localEnabled
              ? Object.assign(studio.local, $event)
              : studio.updateGlobalTheme($event)
          "
        />
      </section>
    </section>
    <section v-if="!component && !scene" class="theme-surface color-board" aria-label="主题配色">
      <div class="panel-heading">
        <h2>主题配色</h2>
        <span>点击色块编辑</span>
      </div>
      <div class="role-colors">
        <button
          v-for="token in roles"
          :key="token.name"
          :aria-label="`调整${token.label}`"
          @click="emit('inspect', token)"
        >
          <span :style="{ background: swatchColor(studio, token) }" />{{ token.label }}
        </button>
      </div>
      <div v-if="scale.length === 10" class="palette-strip" aria-label="当前基础色阶">
        <button
          v-for="(token, index) in scale"
          :key="token.name"
          :style="{ background: swatchColor(studio, token) }"
          :title="`${token.name} · ${studio.tokenValue(token)}`"
          :aria-label="`编辑色阶 ${index}`"
          @click="emit('inspect', token)"
        >
          <span>{{ index }}</span>
        </button>
      </div>
    </section>
  </div>
</template>
