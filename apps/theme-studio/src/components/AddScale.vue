<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, ColorPicker, Input, Modal } from '@aifuxi/semi-ui-vue';
import { generateColorScale } from '@aifuxi/semi-theme-default/colors';
import { useStudio } from '../studio';
import { scaleLabels } from '../palette';

const studio = useStudio();
const visible = ref(false);
const name = ref('');
const base = ref('');
const error = ref('');
const preview = computed(() => {
  if (!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(base.value)) return;
  return (['light', 'dark'] as const).map((mode) =>
    generateColorScale(base.value, { mode, preserveBase: true }),
  );
});
function closeDialog(): void {
  visible.value = false;
}
function open(): void {
  name.value = '';
  base.value = studio.scaleBase('brand');
  error.value = '';
  visible.value = true;
}
function add(): void {
  const key = name.value.trim().toLowerCase();
  const group = 'custom-' + key;
  if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(key) || key.length > 32) {
    error.value = '名称最多 32 个字符，以英文字母开头，可用数字和连字符。';
    return;
  }
  if (Object.hasOwn(scaleLabels, key) || Object.hasOwn(studio.scaleBases.value, group)) {
    error.value = '此名称已被使用，请换一个名称。';
    return;
  }
  if (!preview.value) {
    error.value = '请输入 #RGB 或 #RRGGBB 格式的颜色。';
    return;
  }
  studio.setScaleBase(group, base.value);
  studio.selection.name = `--semi-${group}-${studio.global.mode === 'light' ? 5 : 4}`;
  visible.value = false;
}
</script>

<template>
  <Button block type="tertiary" class="add-scale" @click="open">＋ 添加色阶</Button>
  <Modal
    :visible="visible"
    title="添加色阶"
    :motion="false"
    :footer="null"
    width="min(420px, calc(100vw - 32px))"
    @cancel="closeDialog"
  >
    <form class="new-scale" @submit.prevent="add">
      <label>色阶名称<Input v-model="name" aria-label="色阶名称" placeholder="例如 ocean" /></label>
      <div>
        <label for="new-scale-hex">基准色</label>
        <div class="brand-input-row">
          <ColorPicker
            :value="ColorPicker.colorStringToValue(preview ? base : studio.global.brand)"
            :alpha="false"
            :eye-dropper="false"
            use-popover
            :popover-props="{ trigger: 'click', position: 'bottomLeft', showArrow: false }"
            @change="base = $event.hex"
          >
            <Button aria-label="新色阶取色" class="color-trigger"
              ><span :style="{ background: preview ? base : studio.global.brand }"
            /></Button>
          </ColorPicker>
          <Input id="new-scale-hex" v-model="base" aria-label="新色阶基准色" />
        </div>
      </div>
      <div v-for="(colors, i) in preview" :key="i" class="new-scale-strip">
        <small>{{ i ? '深色' : '浅色' }}</small
        ><span v-for="(color, j) in colors" :key="j" :style="{ background: color }" />
      </div>
      <p class="field-help">生成两套十级色阶，可在色盘和组件样式中引用。</p>
      <p v-if="error" class="field-error" role="alert">{{ error }}</p>
      <div class="file-actions">
        <Button type="tertiary" @click="visible = false">取消</Button>
        <Button theme="solid" html-type="submit">添加</Button>
      </div>
    </form>
  </Modal>
</template>

<style scoped>
.add-scale {
  font-size: 13px;
}
.new-scale {
  display: grid;
  gap: 14px;
  padding-bottom: 24px;
}
.new-scale label {
  display: grid;
  gap: 6px;
  margin-bottom: 6px;
}
.new-scale-strip {
  display: flex;
  align-items: center;
}
.new-scale-strip small {
  margin-right: 12px;
}
.new-scale-strip span {
  flex: 1;
  height: 28px;
}
</style>
