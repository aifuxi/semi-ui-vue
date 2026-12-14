<script setup lang="ts">
import { computed } from 'vue';
import { scaleName } from '../palette';
import ControlGlow from './ControlGlow.vue';
import ScaleEditor from './ScaleEditor.vue';
import { InputNumber, Switch } from '@aifuxi/semi-ui-vue';
import { useStudio } from '../studio';
import type { TokenDefinition } from '../token-catalog';
import BrandEditor from './BrandEditor.vue';
import TypographyEditor from './TypographyEditor.vue';
import TokenInspector from './TokenInspector.vue';

/** 路由由外壳决定，变量与预览始终共用同一会话。 */
defineProps<{ route: string }>();
const emit = defineEmits<{ inspect: [token: TokenDefinition] }>();
/** 编辑器与导航、预览共用工作台主题。 */
const studio = useStudio();
const group = computed(() => scaleName(studio.selection.name));
/** 清空 InputNumber 的临时字符串不进入主题文件，保留上次有效数值。 */
function updateButtonNumber(
  key: 'buttonSize' | 'buttonWeight' | 'buttonLineHeight',
  value: number | string,
): void {
  if (typeof value === 'number' && Number.isFinite(value)) studio.settings[key] = value;
}
</script>

<template>
  <aside id="studio-editor" class="studio-editor" aria-label="主题编辑面板">
    <template v-if="route === 'components'">
      <TokenInspector @inspect="emit('inspect', $event)" />
      <details v-if="studio.settings.component === 'button'" class="quick-settings" open>
        <summary>共享排版覆盖</summary>
        <div class="setting-row">
          <span>启用 Button 排版覆盖</span
          ><Switch v-model="studio.settings.componentEnabled" aria-label="启用 Button 排版覆盖" />
        </div>
        <div class="field-grid">
          <label
            >按钮字号<InputNumber
              :value="studio.settings.buttonSize"
              aria-label="按钮字号"
              :min="10"
              :max="32"
              :disabled="!studio.settings.componentEnabled"
              @change="updateButtonNumber('buttonSize', $event)"
          /></label>
          <label
            >按钮字重<InputNumber
              :value="studio.settings.buttonWeight"
              aria-label="按钮字重"
              :min="100"
              :max="900"
              :step="100"
              :disabled="!studio.settings.componentEnabled"
              @change="updateButtonNumber('buttonWeight', $event)"
          /></label>
          <label
            >按钮行高<InputNumber
              :value="studio.settings.buttonLineHeight"
              aria-label="按钮行高"
              :min="12"
              :max="48"
              :disabled="!studio.settings.componentEnabled"
              @change="updateButtonNumber('buttonLineHeight', $event)"
          /></label>
        </div>
      </details>
    </template>
    <template v-else-if="studio.settings.category === 'local'">
      <div class="panel-heading"><h2>局部主题</h2></div>
      <div class="setting-row">
        <span>启用独立局部边界</span
        ><Switch v-model="studio.settings.localEnabled" aria-label="启用独立局部边界" />
      </div>
      <p class="field-help">关闭后，局部预览和弹层继承外层主题。</p>
      <div v-if="studio.settings.localEnabled" class="local-fields">
        <BrandEditor
          :theme="studio.local"
          label="局部"
          @change="Object.assign(studio.local, $event)"
        />
        <div class="setting-row">
          <span>局部深色模式</span
          ><Switch
            :checked="studio.local.mode === 'dark'"
            aria-label="局部深色模式"
            @change="studio.local.mode = $event ? 'dark' : 'light'"
          />
        </div>
        <TypographyEditor
          :value="studio.local.typography"
          label="局部"
          @change="Object.assign(studio.local.typography, $event)"
        />
      </div>
    </template>
    <template v-else>
      <ControlGlow v-if="studio.settings.category === 'shadow'" />
      <ScaleEditor v-if="group" :key="group" :name="group" />
      <section v-else-if="studio.settings.category === 'color'" class="brand-settings">
        <BrandEditor
          :theme="studio.global"
          label="全局"
          @change="studio.updateGlobalTheme($event)"
        />
      </section>
      <details v-if="studio.settings.category === 'typography'" class="quick-settings" open>
        <summary>基础排版</summary>
        <TypographyEditor
          :value="studio.global.typography"
          label="全局"
          @change="Object.assign(studio.global.typography, $event)"
        />
      </details>
    </template>
    <TokenInspector
      v-if="route === 'tokens' && studio.settings.category !== 'local'"
      @inspect="emit('inspect', $event)"
    />
  </aside>
</template>
