<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button, Modal, Switch } from '@aifuxi/semi-ui-vue';
import { IconCopy, IconDownload, IconUpload, IconSave } from '@aifuxi/semi-icons-vue';
import { useStudio } from '../studio';

const studio = useStudio();
const showExport = ref(false);
function closeExport(): void {
  showExport.value = false;
}
const fileInput = ref<HTMLInputElement>();
const scope = ref<'container' | 'body'>('container');
const includeLocal = ref(false);
const local = computed(() => includeLocal.value && studio.settings.localEnabled);
const css = computed(() => studio.exportCss({ scope: scope.value, includeLocal: local.value }));
const preview = ref<HTMLTextAreaElement>();
const usage = computed(() => {
  const lines = ["import '@aifuxi/semi-theme-default/index.css';", "import './theme-studio.css';"];
  if (scope.value === 'body')
    lines.push(`document.body.setAttribute('theme-mode', '${studio.global.mode}');`);
  return lines.join('\n');
});
const markup = computed(() => {
  const nested = `<div data-semi-theme="theme-studio-local" theme-mode="${studio.local.mode}">…</div>`;
  if (scope.value === 'body') return local.value ? nested : '';
  const content = local.value ? `…\n  ${nested}\n` : '…';
  return `<div data-semi-theme="theme-studio-theme" theme-mode="${studio.global.mode}">${content}</div>`;
});
async function importFile(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;
  try {
    studio.importJson(await file.text());
  } catch {
    studio.message.value = '无法读取文件，请重新选择 JSON。';
  }
  input.value = '';
}

async function copyCss(): Promise<void> {
  try {
    await navigator.clipboard.writeText(css.value);
    studio.message.value = '已复制 CSS';
  } catch {
    preview.value?.focus();
    preview.value?.select();
    studio.message.value = '已选中全部 CSS，请按 ⌘C 或 Ctrl+C 复制';
  }
}
</script>

<template>
  <Button
    type="tertiary"
    title="导入主题 JSON"
    aria-label="导入主题 JSON"
    @click="fileInput?.click()"
  >
    <template #icon><IconUpload /></template>
  </Button>
  <Button type="tertiary" title="保存草稿到此浏览器" aria-label="保存草稿" @click="studio.save">
    <template #icon><IconSave class="file-action-icon" /></template>保存草稿
  </Button>
  <Button theme="solid" aria-label="导出" @click="showExport = true">
    <template #icon><IconDownload class="file-action-icon" /></template>导出
  </Button>
  <input
    ref="fileInput"
    type="file"
    accept=".json,application/json"
    class="file-input"
    aria-label="导入主题文件"
    @change="importFile"
  />
  <Modal
    :visible="showExport"
    title="导出主题"
    :motion="false"
    :footer="null"
    width="min(620px, calc(100vw - 32px))"
    @cancel="closeExport"
  >
    <div v-if="showExport" class="export-options">
      <div class="panel-heading">
        <h3>CSS 作用范围</h3>
        <div class="scope-options">
          <Button
            size="small"
            :aria-pressed="scope === 'container'"
            :type="scope === 'container' ? 'primary' : 'tertiary'"
            @click="scope = 'container'"
            >指定容器</Button
          >
          <Button
            size="small"
            :aria-pressed="scope === 'body'"
            :type="scope === 'body' ? 'primary' : 'tertiary'"
            @click="scope = 'body'"
            >整个页面</Button
          >
        </div>
      </div>
      <label v-if="studio.settings.localEnabled" class="setting-row"
        >包含局部主题<Switch v-model="includeLocal" size="small" aria-label="包含局部主题"
      /></label>
      <p class="field-help">
        {{
          scope === 'body'
            ? '加载后默认使用浅色。通过 body 的 theme-mode 切换模式。'
            : '在组件外层标记主题容器，默认弹层也能跟随。'
        }}
        两种模式都会导出。
      </p>
      <pre class="usage-code" aria-label="入口文件">{{ usage }}</pre>
      <pre v-if="markup" class="usage-code" aria-label="Vue 模板">{{ markup }}</pre>
      <textarea
        ref="preview"
        :value="css"
        readonly
        aria-label="导出 CSS 预览"
        spellcheck="false"
        wrap="off"
      />
      <div class="file-actions">
        <Button @click="copyCss"
          ><template #icon><IconCopy /></template>复制 CSS</Button
        >
        <Button theme="solid" @click="studio.download('css', css)">下载 CSS</Button>
      </div>
      <section class="panel-heading">
        <div>
          <h3>可编辑的主题文件</h3>
          <p class="field-help">保留两种模式和局部设置，可重新导入继续编辑。</p>
        </div>
        <Button @click="studio.download('json', studio.exportJson())">下载 JSON</Button>
      </section>
    </div>
  </Modal>
</template>
