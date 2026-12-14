<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Button, ColorPicker, Input } from '@aifuxi/semi-ui-vue';
import { useStudio } from '../studio';
import { scaleLabel } from '../palette';
import BrandEditor from './BrandEditor.vue';

const props = defineProps<{ name: string }>();
const studio = useStudio();
const base = computed(() => studio.scaleBase(props.name));
const custom = computed(() => props.name.startsWith('custom-'));
const draft = ref(base.value);
const error = ref('');
watch(base, (value) => {
  draft.value = value;
  error.value = '';
});
function apply(value: string): void {
  draft.value = value;
  try {
    studio.setScaleBase(props.name, value.trim());
    error.value = '';
  } catch (cause) {
    error.value = (cause as Error).message;
  }
}
function reset(): void {
  try {
    studio.resetScaleBase(props.name);
    if (!custom.value) draft.value = base.value;
    error.value = '';
  } catch (cause) {
    error.value = (cause as Error).message;
  }
}
</script>

<template>
  <section class="brand-settings">
    <BrandEditor
      v-if="name === 'brand'"
      :theme="studio.global"
      label="全局"
      @change="studio.updateGlobalTheme($event)"
    />
    <div v-else class="brand-editor">
      <div class="panel-heading">
        <h2>{{ scaleLabel(name) }} · 基准色</h2>
        <Button
          v-if="name in studio.scaleBases.value"
          type="tertiary"
          theme="borderless"
          size="small"
          @click="reset"
          >{{ custom ? '删除色阶' : '恢复基准色' }}</Button
        >
      </div>
      <div class="brand-input-row">
        <ColorPicker
          :value="ColorPicker.colorStringToValue(base)"
          :alpha="false"
          :eye-dropper="false"
          use-popover
          :popover-props="{ trigger: 'click', position: 'bottomLeft', showArrow: false }"
          @change="apply($event.hex)"
        >
          <Button aria-label="基准色选择器" class="color-trigger"
            ><span :style="{ background: base }"
          /></Button>
        </ColorPicker>
        <Input
          v-model="draft"
          aria-label="色阶基准色 HEX"
          :validate-status="error ? 'error' : 'default'"
          @enter-press="apply(draft)"
        />
        <Button :disabled="base === draft" @click="apply(draft)">生成</Button>
      </div>
      <p v-if="error" role="alert" class="field-error">{{ error }}</p>
      <p v-else class="field-help">浅色第 5 级和深色第 4 级保留基准色，单级自定义值优先。</p>
    </div>
  </section>
</template>

<style scoped>
h2 {
  min-width: 0;
  overflow-wrap: anywhere;
}
.panel-heading .semi-button {
  flex-shrink: 0;
}
</style>
