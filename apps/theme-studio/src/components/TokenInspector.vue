<script setup lang="ts">
import { computed, ref, watch, onBeforeUnmount } from 'vue';
import { Button, ColorPicker, Input, Select, Switch, type ColorValue } from '@aifuxi/semi-ui-vue';
import { IconRefresh } from '@aifuxi/semi-icons-vue';
import { isSharedToken, type TokenDefinition } from '../token-catalog';
import { channelsToHex, hexToChannels } from '../palette';
import { useStudio } from '../studio';
import { contrastRatio, swatchColor, resolveToken } from '../token-utils';

/** 检查器只编辑当前完整名称对应的变量。 */
const studio = useStudio();
const emit = defineEmits<{ inspect: [token: TokenDefinition] }>();
const token = studio.selectedToken;
const shared = computed(() => !!token.value && isSharedToken(token.value));
const both = ref(false);
const rgbLevel = computed(
  () => token.value?.category === 'palette' && token.value.channels && !token.value.alphaChannel,
);
const overridden = computed(
  () => !!token.value && token.value.name in studio.currentOverrides.value,
);
const levelSource = computed(() =>
  token.value && studio.isGenerated(token.value) ? '算法生成' : 'Semi 基线',
);
onBeforeUnmount(studio.endDrag);
const shadows = [
  { label: '无', value: 'none' },
  { label: '轻微', value: '0 1px 4px rgb(0 0 0 / 12%)' },
  { label: '柔和', value: '0 4px 16px rgb(0 0 0 / 14%)' },
  { label: '悬浮', value: '0 12px 32px rgb(0 0 0 / 24%)' },
];
const range = computed(() => {
  const item = token.value;
  if (
    !item ||
    item.kind === 'color' ||
    !['spacing', 'radius', 'typography', 'motion'].includes(item.category)
  )
    return;
  const match = resolveToken(studio, item).match(/^(\d+(?:\.\d+)?)(px|%|ms)?$/);
  if (!match) return;
  const value = Number(match[1]);
  const unit =
    match[2] ??
    item.unit ??
    (item.category === 'spacing' || item.category === 'radius' ? 'px' : '');
  const max =
    unit === 'ms'
      ? 1000
      : unit === '%'
        ? 100
        : unit === 'px'
          ? item.category === 'radius'
            ? 40
            : 80
          : 900;
  return {
    value,
    unit,
    min: item.min ?? 0,
    max: Math.min(item.max ?? max, Math.max(max, value)),
    step: unit === 'ms' ? 10 : unit === '' ? 50 : 1,
  };
});
function slide(event: Event): void {
  if (!range.value) return;
  draft.value = (event.target as HTMLInputElement).value + range.value.unit;
  apply();
}
/** 未提交输入与合法主题分开，错误不会污染预览。 */
const draft = ref('');
/** 字段错误只属于当前变量。 */
const error = ref('');
/** 对比度检查默认采用白色背景，允许切换为黑色。 */
const contrastBackground = ref('white');
/** 每次重播只重建动效样例，不重建整个预览主题。 */
const replay = ref(0);
function syncDraft(): void {
  const value = token.value ? studio.tokenValue(token.value) : '';
  // 小数通道无法无损写成 HEX，保留原始精度，避免再次提交时被取整。
  draft.value = rgbLevel.value && !value.includes('.') ? channelsToHex(value) : value;
  error.value = '';
}
// 切换预览模式时保留共用变量尚未提交的输入。
watch(
  [
    () => token.value?.name,
    () => (shared.value ? 'shared' : studio.global.mode),
    () => token.value && studio.tokenValue(token.value),
  ],
  syncDraft,
  { immediate: true },
);
/** 色样已将基础通道和语义引用解析成完整 CSS 颜色。 */
const color = computed(() => (token.value ? swatchColor(studio, token.value) : ''));
/** 公开颜色选择器仅处理可解析的纯色，渐变仍可用 CSS 文本编辑。 */
const picker = computed(() => {
  if (!token.value || token.value.kind !== 'color' || !/^(?:#|rgba?\()/.test(color.value))
    return null;
  return ColorPicker.colorStringToValue(color.value);
});
/** 可引用项按颜色或同类别筛选，排除当前变量。 */
const references = computed(() =>
  studio.visibleTokens.value
    .filter(
      /** 跨类别颜色引用允许语义色引用基础 RGB 通道。 */
      (item) =>
        item.name !== token.value?.name &&
        (item.kind === 'color'
          ? token.value?.kind === 'color'
          : item.category === token.value?.category &&
            token.value?.kind !== 'color' &&
            (item.unit === token.value?.unit ||
              item.unit === undefined ||
              token.value?.unit === undefined)),
    )
    .map(
      /** 下拉保留完整 CSS 名称供用户判断引用目标。 */
      (item) => ({ label: item.name, value: item.name }),
    ),
);
/** 反向引用帮助用户判断本次修改的影响。 */
const dependents = computed(() => {
  if (!token.value) return [];
  // 变量名只含字母、数字、下划线和短横线，匹配时兼容空白和带回退值的引用。
  const reference = new RegExp(`var\\(\\s*${token.value.name}\\s*[,)]`);
  return studio.visibleTokens.value.filter((item) => reference.test(studio.tokenValue(item)));
});
/** WCAG 数值仅在颜色可解析时出现。 */
const ratio = computed(() => contrastRatio(color.value, contrastBackground.value === 'black'));
/** 私有适配变量明确列出实际选择器，帮助判断此次编辑影响哪些组件。 */
const impact = computed(() =>
  token.value?.bindings?.length
    ? token.value.bindings
        .map(
          /** 每个映射单独对应主题边界内的一类真实组件节点。 */
          (binding) => binding.selector,
        )
        .join('、')
    : token.value?.source === 'studio'
      ? '自定义布局变量'
      : '继承此变量的组件',
);
/** 动效示例分别使用当前时长、延迟、插值或变换，不将旋转值当成时长。 */
const motionStyle = computed(() => {
  if (!token.value) return {};
  /** 600ms 仅为插值/变换演示的播放周期，不写入主题默认值。 */
  const value = resolveToken(studio, token.value);
  return token.value.name.includes('transform')
    ? { transform: value, animation: 'none' }
    : {
        animationDuration: token.value.name.includes('duration') ? value : '600ms',
        animationDelay: token.value.name.includes('delay') ? value : '0ms',
        animationTimingFunction: token.value.name.includes('function') ? value : 'ease-in-out',
      };
});
/** 提交单项编辑，失败保留输入并显示具体原因。 */
function apply(): void {
  if (!token.value) return;
  try {
    const input = draft.value.trim();
    const value = rgbLevel.value && input.startsWith('#') ? hexToChannels(input) : input;
    studio.setToken(token.value, value, both.value);
    syncDraft();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '变量值无效。';
  }
}
/** 复原与直接编辑使用相同错误区域；失败时保留当前合法覆盖。 */
function reset(): void {
  if (!token.value) return;
  try {
    studio.resetToken(token.value, both.value);
    syncDraft();
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : '无法恢复此变量。';
  }
}
/** 选择引用后保存原表达式，而非固化解析后的色值。 */
function reference(value: unknown): void {
  if (typeof value !== 'string') return;
  /** 基础色阶是 RGB 通道，引用为颜色时必须包装成 rgba 表达式。 */
  const target = studio.findToken(value);
  draft.value = target?.channels
    ? `rgba(var(${value})${target.alphaChannel ? '' : ', 1'})`
    : `var(${value})`;
  apply();
}
/** 基础通道与普通颜色分别序列化，保持公开变量值的原始格式。 */
function pick(value: ColorValue): void {
  draft.value = token.value?.channels
    ? `${value.rgba.r}, ${value.rgba.g}, ${value.rgba.b}${token.value.alphaChannel ? `, ${value.rgba.a}` : ''}`
    : value.rgba.a < 1
      ? `rgba(${value.rgba.r}, ${value.rgba.g}, ${value.rgba.b}, ${value.rgba.a})`
      : value.hex;
  apply();
}
</script>

<template>
  <section v-if="token" class="token-inspector" aria-label="变量检查器">
    <div class="inspector-title">
      <h2>{{ token.label }}</h2>
      <span v-if="rgbLevel" class="level-source">{{ overridden ? '自定义' : levelSource }}</span>
      <Button
        size="small"
        type="tertiary"
        aria-label="恢复当前变量默认值"
        :title="
          rgbLevel
            ? `恢复${levelSource} ${channelsToHex(studio.inheritedValue(token))}`
            : '恢复当前变量默认值'
        "
        :disabled="
          !(
            overridden ||
            (both && (token.name in studio.overrides.light || token.name in studio.overrides.dark))
          )
        "
        @click="reset"
        ><template #icon><IconRefresh /></template
        ><template v-if="rgbLevel && overridden">恢复</template></Button
      >
    </div>
    <code class="selected-token-name">{{ token.name }}</code>
    <div
      v-if="token.kind === 'color' && !rgbLevel"
      class="color-sample"
      :style="{ background: color }"
    >
      <span>{{ color }}</span>
    </div>
    <div
      v-else-if="!rgbLevel && ['palette', 'color'].includes(token.category)"
      class="color-sample"
      :style="{ backgroundImage: color }"
    />
    <div v-else-if="token.category === 'radius'" class="property-preview">
      <div class="radius-example" :style="{ borderRadius: resolveToken(studio, token) }" />
    </div>
    <div v-else-if="token.category === 'shadow'" class="property-preview">
      <div class="shadow-example" :style="{ boxShadow: resolveToken(studio, token) }" />
    </div>
    <div v-else-if="token.category === 'spacing'" class="property-preview">
      <div class="spacing-example" :style="{ gap: resolveToken(studio, token) }">
        <span /><span /><span />
      </div>
    </div>
    <div v-else-if="token.category === 'motion'" class="property-preview">
      <div :key="replay" class="motion-example" :style="motionStyle" />
      <Button size="small" @click="replay++">重播动效</Button>
    </div>
    <div v-if="token.category === 'shadow'" class="shadow-options">
      <Button
        v-for="option in shadows"
        :key="option.label"
        size="small"
        :type="draft === option.value ? 'primary' : 'tertiary'"
        @click="
          draft = option.value;
          apply();
        "
        >{{ option.label }}</Button
      >
    </div>
    <label v-if="range" class="range-control">
      <input
        type="range"
        :aria-label="`调整${token.label}`"
        :min="range.min"
        :max="range.max"
        :step="range.step"
        :value="range.value"
        @pointerdown="studio.startDrag"
        @pointerup="studio.endDrag"
        @pointercancel="studio.endDrag"
        @blur="studio.endDrag"
        @input="slide"
      />
      <span>{{ range.value }}{{ range.unit }}</span>
    </label>
    <div class="inspector-field">
      <label for="inspector-value">{{
        rgbLevel ? 'HEX 或 RGB 通道' : token.alphaChannel ? 'RGBA 通道' : 'CSS 变量值'
      }}</label>
      <div class="value-input">
        <ColorPicker
          v-if="picker"
          :value="picker"
          :alpha="!token.channels || token.alphaChannel === true"
          :eye-dropper="false"
          use-popover
          :popover-props="{ trigger: 'click', position: 'bottomLeft', showArrow: false }"
          @change="pick"
          ><Button aria-label="当前变量颜色选择器" class="color-trigger"
            ><span :style="{ background: color }" /></Button></ColorPicker
        ><Input
          id="inspector-value"
          v-model="draft"
          aria-label="CSS 变量值"
          :aria-describedby="error ? 'inspector-error' : undefined"
          :validate-status="error ? 'error' : 'default'"
          @enter-press="apply"
        />
      </div>
    </div>
    <p v-if="error" id="inspector-error" class="field-error" role="alert">{{ error }}</p>
    <div class="inspector-apply">
      <Button theme="solid" @click="apply">应用变量</Button>
      <span v-if="shared">深浅色共用</span>
      <label v-else class="sync-control"
        >同步深浅色<Switch v-model="both" size="small" aria-label="同步深浅色"
      /></label>
    </div>
    <label v-if="!token.channels && references.length" class="inspector-field"
      ><span id="reference-label">引用其他变量</span
      ><Select
        :key="token.name"
        aria-labelledby="reference-label"
        placeholder="选择 CSS 变量"
        filter
        :option-list="references"
        :motion="false"
        @change="reference"
    /></label>
    <dl v-if="!rgbLevel" class="token-details">
      <div>
        <dt>默认值</dt>
        <dd>
          <code>{{
            studio.global.mode === 'dark'
              ? (token.darkValue ?? token.defaultValue)
              : token.defaultValue
          }}</code>
        </dd>
      </div>
      <div>
        <dt>影响范围</dt>
        <dd>
          {{ impact }}
        </dd>
      </div>
    </dl>
    <section v-if="rgbLevel || dependents.length" class="reference-panel">
      <h3>引用此变量 · {{ dependents.length }}</h3>
      <p v-if="!dependents.length" class="field-help">
        {{
          studio.global.fixed &&
          token.name === '--semi-brand-5' &&
          studio.tokenValue(studio.findToken('--semi-color-primary')!).includes('--semi-blue-5')
            ? '默认主色引用 blue-5，修改本级可单独调整品牌主色。'
            : '当前模式下暂无变量引用此色阶。'
        }}
      </p>
      <div v-else class="reference-list">
        <button v-for="item in dependents" :key="item.name" @click="emit('inspect', item)">
          <span>{{ item.label }}</span>
          <code>{{ item.name }}</code>
        </button>
      </div>
    </section>
    <section
      v-if="token.kind === 'color' && ratio !== null"
      class="contrast-panel"
      aria-label="颜色对比度检查"
    >
      <div class="inspector-title">
        <h3>对比度检查</h3>
        <Select
          v-model="contrastBackground"
          aria-label="对比背景"
          size="small"
          :option-list="[
            { label: '白色背景', value: 'white' },
            { label: '黑色背景', value: 'black' },
          ]"
          :motion="false"
        />
      </div>
      <div
        class="contrast-example"
        :style="{ color, background: contrastBackground === 'black' ? '#000' : '#fff' }"
      >
        Theme Studio · Aa
      </div>
      <div class="contrast-result">
        <strong>{{ ratio.toFixed(2) }} : 1</strong
        ><span :class="ratio >= 4.5 ? 'pass' : 'fail'">{{
          ratio >= 4.5 ? 'AA 正文通过' : ratio >= 3 ? '仅大字与 UI 通过' : '对比度不足'
        }}</span>
      </div>
      <p class="field-help">WCAG 2 · 正文至少 4.5:1，大字及 UI 至少 3:1。</p>
    </section>
  </section>
</template>

<style scoped>
.inspector-title h2 {
  min-width: 0;
  overflow-wrap: anywhere;
}
.level-source {
  margin-left: auto;
  color: var(--semi-color-text-2);
  font-size: var(--semi-font-size-small);
  white-space: nowrap;
}
.reference-list {
  display: grid;
  gap: 4px;
  max-height: 164px;
  overflow-y: auto;
  scrollbar-width: thin;
}
.reference-list button {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 8px;
  font-size: var(--semi-font-size-small);
}
.reference-list button:hover {
  background: var(--semi-color-fill-1);
}
.reference-list button:focus-visible {
  outline-offset: -2px;
}
.reference-list code {
  color: var(--semi-color-text-2);
  font-size: 10px;
}
</style>
