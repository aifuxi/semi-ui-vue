<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { Button, ColorPicker, Input, type ColorValue } from '@aifuxi/semi-ui-vue';
import { createColorTheme } from '@aifuxi/semi-theme-default/colors';
import { baselineBrand, type ThemeSettings } from '../studio';

/** 直接修改指定边界；文字输入在有效时才提交为主题。 */
const props = defineProps<{ theme: ThemeSettings; label: string }>();
/** 有效编辑通过事件交给会话所有者应用，子面板不直接修改 props。 */
const emit = defineEmits<{ change: [value: Partial<ThemeSettings>] }>();
/** 草稿保留非法或尚未输入完整的 HEX，不静默修改颜色。 */
const draft = ref(props.theme.brand);
/** 错误只属于当前输入，不清空上一次有效主题。 */
const error = ref('');
const isDefault = computed(() => props.theme.fixed && props.theme.brand === baselineBrand);
/** ColorPicker 的公开静态方法提供完整受控颜色对象。 */
const pickerValue = computed(() => ColorPicker.colorStringToValue(props.theme.brand));
// 输入 #RGB 时保留短写，避免色盘回填六位 HEX 打断后续输入。
let editedBrand: string | undefined;
watch(
  () => props.theme.brand,
  (brand) => {
    if (brand !== editedBrand) syncDraft(brand);
    editedBrand = undefined;
  },
);
/** 将外部合法颜色同步到输入草稿。 */
function syncDraft(value: string): void {
  draft.value = value;
  error.value = '';
}
/** 在公开生成器边界校验输入；灰色、alpha 和非法 HEX 都明确反馈。 */
function apply(value: string): void {
  draft.value = value;
  try {
    /** 仅使用返回的规范化 HEX，不对无效颜色做隐式回退。 */
    const theme = createColorTheme({ brand: value, sourceMode: props.theme.mode });
    editedBrand = theme.brand;
    emit('change', { brand: theme.brand, fixed: false, sourceMode: props.theme.mode });
    error.value = '';
  } catch (cause) {
    if (!(cause instanceof TypeError || cause instanceof RangeError)) throw cause;
    error.value =
      cause instanceof RangeError
        ? '品牌色需要非零饱和度，请选择有色相的颜色。'
        : '请输入不透明的 #RGB 或 #RRGGBB。';
  }
}
function resetBrand(): void {
  syncDraft(baselineBrand);
  emit('change', { fixed: true, brand: baselineBrand, sourceMode: undefined });
}
/** 关闭 alpha 的颜色选择器仍通过公共边界校验无色相输入。 */
function pick(value: ColorValue): void {
  apply(value.hex);
}
</script>

<template>
  <div class="brand-editor">
    <div class="panel-heading">
      <h2>品牌颜色</h2>
      <Button
        v-if="!isDefault || error"
        theme="borderless"
        type="tertiary"
        size="small"
        :aria-label="`${label}品牌色恢复默认`"
        @click="resetBrand"
        >恢复默认</Button
      >
    </div>
    <div class="brand-input-row">
      <ColorPicker
        :value="pickerValue"
        :alpha="false"
        :eye-dropper="false"
        use-popover
        :popover-props="{ trigger: 'click', position: 'bottomLeft', showArrow: false }"
        @change="pick"
      >
        <Button :aria-label="`${label}颜色选择器`" class="color-trigger"
          ><span :style="{ background: theme.brand }"
        /></Button>
      </ColorPicker>
      <Input
        :id="`${label}-hex`"
        :aria-label="`${label}品牌 HEX`"
        :value="draft"
        :validate-status="error ? 'error' : 'default'"
        :aria-describedby="error ? `${label}-error` : undefined"
        @change="apply"
      />
    </div>
    <p v-if="error" :id="`${label}-error`" class="field-error" role="alert">{{ error }}</p>
    <p v-else class="field-help">
      {{
        isDefault
          ? '默认沿用 Semi 基线，改色后生成深浅色阶。'
          : theme.sourceMode === 'dark'
            ? '按深色模式生成，浅色色阶反转排列。'
            : theme.sourceMode === 'light'
              ? '按浅色模式生成，深色色阶反转排列。'
              : '主色、链接和焦点同步更新，单项覆盖优先。'
      }}
    </p>
  </div>
</template>
