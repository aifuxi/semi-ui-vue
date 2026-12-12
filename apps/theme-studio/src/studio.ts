import { computed, inject, reactive, ref, watch, type InjectionKey } from 'vue';
import {
  baselineVariables,
  isSharedToken,
  tokenByName,
  globalTokens,
  componentTokens,
  type TokenDefinition,
} from './token-catalog';
import {
  channelsToHex,
  generateScales,
  linkBrandLevels,
  parseScaleBases,
  scaleName,
  type ScaleBases,
} from './palette';
import { defaultGlow, readGlow } from './control-glow';
import { compileThemeCss, type ExportOptions, type TokenOverrides } from './theme-css';
import { createColorTheme, type ColorMode } from '@aifuxi/semi-theme-default/colors';

const modes = ['light', 'dark'] as const;
export const baselineBrand =
  '#' +
  baselineVariables.light['--semi-blue-5']!.split(',')
    .map((channel) => Number(channel).toString(16).padStart(2, '0'))
    .join('');
/** 固定 Semi v2.105.2 的公开字体栈，不从颜色生成器推导默认主题。 */
export const baselineFont =
  '"Inter", -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", "Helvetica Neue", Helvetica, Arial, sans-serif';
/** 可编辑排版统一使用 px；字重使用 CSS 数值。 */
export interface TypographySettings {
  family: string;
  size: number;
  lineHeight: number;
  weight: number;
  strong: number;
  titleSize: number;
  titleLineHeight: number;
}
/** 每个边界显式管理模式；fixed 为真时仅使用编译后的固定基线色盘。 */
export interface ThemeSettings {
  brand: string;
  /** 记录调色时的模式，切换预览不能重算色轮。旧版 JSON 缺省时仍按旧算法载入。 */
  sourceMode?: ColorMode | undefined;
  fixed: boolean;
  mode: ColorMode;
  typography: TypographySettings;
}
/** 新建一份独立的固定排版，避免全局和局部共享可变对象。
 * 14/20、400/600、四级标题 20/28 均来自主题包公开的 Semi v2.105.2 默认值。
 */
function defaultTypography(): TypographySettings {
  return {
    family: baselineFont,
    size: 14,
    lineHeight: 20,
    weight: 400,
    strong: 600,
    titleSize: 20,
    titleLineHeight: 28,
  };
}
/** 将编辑值映射到公开 CSS 变量，组件尺寸继续由原 API 控制。 */
export function typographyVariables(value: TypographySettings): Record<string, string> {
  return {
    '--semi-font-family-regular': value.family,
    '--semi-font-size-regular': `${value.size}px`,
    '--semi-line-height-regular': `${value.lineHeight}px`,
    '--semi-font-weight-regular': String(value.weight),
    '--semi-typography-font-weight': String(value.weight),
    '--semi-font-weight-strong': String(value.strong),
    '--semi-font-size-header-4': `${value.titleSize}px`,
    '--semi-line-height-header-4': `${value.titleLineHeight}px`,
    // 编译组件的公开排版覆盖变量默认带固定回退，这里将其接回全局角色。
    '--semi-checkbox-label-line-height': 'var(--semi-line-height-regular)',
    '--semi-card-default-line-height': 'var(--semi-line-height-regular)',
  };
}
/** 初始加载和复原共用 Semi 基线，局部预览默认展示深色。 */
function defaultTheme(mode: ColorMode): ThemeSettings {
  return {
    brand: baselineBrand,
    sourceMode: undefined,
    fixed: true,
    mode,
    typography: defaultTypography(),
  };
}
function themeColors({ brand, sourceMode, fixed }: ThemeSettings) {
  if (fixed) return null;
  return createColorTheme(sourceMode ? { brand, sourceMode } : { brand });
}
/** 创建应用自身编辑会话；只有显式保存/恢复才访问本地草稿。 */
export function createStudio() {
  const global = reactive(defaultTheme('light'));
  const local = reactive(defaultTheme('dark'));
  const glow = reactive({ ...defaultGlow });
  /** 关闭时同时移除边界、颜色、排版和模式，恢复自然继承。 */
  const settings = reactive({
    localEnabled: true,
    category: 'palette',
    component: 'button',
    componentEnabled: false,
    buttonSize: 14,
    buttonWeight: 600,
    buttonLineHeight: 20,
    revision: 0,
  });
  /** 仅自定义品牌调用生成器；默认色盘始终来自已编译 CSS。 */
  const globalTheme = computed(() => themeColors(global));
  /** 局部品牌拥有自己的双模式色盘，启停由预览的主题边界控制。 */
  const localTheme = computed(() => themeColors(local));
  const overrides = reactive<TokenOverrides>({ shared: {}, light: {}, dark: {} });
  const scaleBases = ref<ScaleBases>({});
  const scales = computed(() => generateScales(scaleBases.value));
  function findToken(name: string): TokenDefinition | undefined {
    return tokenByName.get(name) ?? scales.value.custom.get(name);
  }
  const scaleVariables = computed(() => {
    const { variables } = scales.value;
    if (!global.fixed) return variables;
    return {
      light: { ...variables.light, ...linkBrandLevels('light', overrides.light) },
      dark: { ...variables.dark, ...linkBrandLevels('dark', overrides.dark) },
    };
  });
  /** 当前检查的变量和检索条件属于编辑导航，不进入主题文件。 */
  const selection = reactive({ name: '--semi-brand-5', search: '', modifiedOnly: false });
  const selectedToken = computed(() => findToken(selection.name));
  const visibleGlobals = computed(() => [...scales.value.custom.values(), ...globalTokens]);
  const visibleTokens = computed(() => [...visibleGlobals.value, ...componentTokens]);
  const currentOverrides = computed(() => ({ ...overrides.shared, ...overrides[global.mode] }));
  /** 本地保存与文件操作的反馈，不参与撤销历史。 */
  const message = ref('');
  /** JSON 文件中的设置只保留实际主题能力，不包含面板导航。 */
  function documentValue() {
    return {
      version: 1,
      glow: { ...glow },
      ...(Object.keys(scaleBases.value).length && { scaleBases: { ...scaleBases.value } }),
      global: { ...global, typography: { ...global.typography } },
      local: { ...local, typography: { ...local.typography } },
      settings: {
        localEnabled: settings.localEnabled,
        componentEnabled: settings.componentEnabled,
        buttonSize: settings.buttonSize,
        buttonWeight: settings.buttonWeight,
        buttonLineHeight: settings.buttonLineHeight,
      },
      overrides: {
        shared: { ...overrides.shared },
        light: { ...overrides.light },
        dark: { ...overrides.dark },
      },
    };
  }
  /** 便捷设置和逐项编辑共享同一组真实变量。 */
  const buttonStyle = computed<Record<string, string>>(() => {
    const values: Record<string, string> = {};
    if (settings.componentEnabled) {
      values['--semi-button-font-size'] = `${settings.buttonSize}px`;
      values['--semi-button-font-weight'] = String(settings.buttonWeight);
      values['--semi-button-line-height'] = `${settings.buttonLineHeight}px`;
    }
    return values;
  });
  /** 已确认文档结构供导入、草稿和历史共用。 */
  type StudioDocument = ReturnType<typeof documentValue>;
  /** 历史保存完整文档，避免撤销后遗留另一种模式的变量。 */
  const history = ref([JSON.stringify(documentValue())]);
  /** 游标指向当前文档，分支编辑会截去后面的重做记录。 */
  const cursor = ref(0);
  /** 恢复标识防止历史应用本身产生新的历史记录。 */
  let restoring = '';
  // 持续拖动时仍逐帧预览，但松开后只需撤销一次。
  let dragStart: number | undefined;
  function startDrag(): void {
    dragStart = cursor.value;
  }
  function endDrag(): void {
    dragStart = undefined;
  }
  /** 单一存储键仅保存此工具的显式草稿。 */
  const storageKey = 'theme-studio-draft-v1';
  // 同一 Vue 更新周期的多字段编辑合并为一个可撤销操作。
  watch(
    /** 只跟踪主题文档，不将分类切换计为样式修改。 */
    () => JSON.stringify(documentValue()),
    /** 完整快照让重置、导入与跨模式覆盖都能原子撤销。 */
    (value) => {
      if (value === restoring) {
        restoring = '';
        return;
      }
      if (value === history.value[cursor.value]) return;
      history.value = [...history.value.slice(0, (dragStart ?? cursor.value) + 1), value];
      cursor.value = history.value.length - 1;
    },
  );
  /** 应用已校验的完整主题，同时丢弃编辑器未提交的草稿。 */
  function applyDocument(value: StudioDocument): void {
    endDrag();
    message.value = '';
    scaleBases.value = { ...value.scaleBases };
    Object.assign(global, { sourceMode: undefined }, value.global);
    Object.assign(local, { sourceMode: undefined }, value.local);
    Object.assign(settings, value.settings);
    Object.assign(glow, value.glow);
    overrides.shared = { ...value.overrides.shared };
    overrides.light = { ...value.overrides.light };
    overrides.dark = { ...value.overrides.dark };
    settings.revision += 1;
  }
  /** 移动历史游标并恢复该位置的完整主题。 */
  function moveHistory(direction: number): void {
    /** UI 禁用边界外的操作；函数同时防止键盘越界。 */
    const next = cursor.value + direction;
    if (next < 0 || next >= history.value.length) return;
    cursor.value = next;
    restoring = history.value[next]!;
    applyDocument(JSON.parse(restoring) as StudioDocument);
  }
  const typeValues = computed(() => typographyVariables(global.typography));
  function tokenValue(token: TokenDefinition, mode: ColorMode = global.mode): string {
    return (
      overrides.shared[token.name] ?? overrides[mode][token.name] ?? inheritedValue(token, mode)
    );
  }
  /** 单级复原只退回当前基准色算出的值，保留整组设置。 */
  function inheritedValue(token: TokenDefinition, mode: ColorMode = global.mode): string {
    return (
      buttonStyle.value[token.name] ??
      typeValues.value[token.name] ??
      scaleVariables.value[mode][token.name] ??
      globalTheme.value?.variables[mode][token.name] ??
      (mode === 'dark' ? (token.darkValue ?? token.defaultValue) : token.defaultValue)
    );
  }
  function isGenerated(token: TokenDefinition): boolean {
    const group = scaleName(token.name);
    return (
      !!group &&
      (group in scaleBases.value ||
        (!!globalTheme.value && group in globalTheme.value.palette.light))
    );
  }
  function scaleBase(name: string): string {
    if (name === 'brand') return globalTheme.value?.palette.light.brand[5] ?? global.brand;
    if (name.startsWith('custom-')) return scaleBases.value[name] ?? baselineBrand;
    return (
      scaleBases.value[name] ??
      channelsToHex(
        globalTheme.value?.variables.light[`--semi-${name}-5`] ??
          baselineVariables.light[`--semi-${name}-5`]!,
      )
    );
  }
  function setScaleBase(name: string, hex: string): void {
    if (name === 'brand') {
      const { brand } = createColorTheme({ brand: hex, sourceMode: global.mode });
      updateGlobalTheme({ brand, fixed: false, sourceMode: global.mode });
      return;
    }
    const next = parseScaleBases({ [name]: hex });
    scaleBases.value = { ...scaleBases.value, ...next };
    message.value = '';
  }
  /** 删除自建色阶时不允许悬空引用；内置色阶复原基准色时保留单级覆盖。 */
  function resetScaleBase(name: string): void {
    const next = { ...scaleBases.value };
    delete next[name];
    if (name.startsWith('custom-')) {
      const prefix = `--semi-${name}-`;
      const keys = Array.from({ length: 10 }, (_, i) => prefix + i);
      for (const mode of modes) {
        for (const [token, value] of Object.entries(overrides[mode])) {
          if (
            Array.from(value.matchAll(/var\(\s*(--[\w-]+)/g)).some((match) =>
              keys.includes(match[1]!),
            )
          )
            throw new Error(
              `${mode === 'light' ? '浅色' : '深色'}的 ${token} 仍在引用此色阶，请先解除引用。`,
            );
        }
      }
      for (const mode of modes) for (const key of keys) delete overrides[mode][key];
    }
    scaleBases.value = next;
    message.value = '';
  }
  /** 校验 CSS 值，拒绝声明注入和外部资源；变量引用必须来自本目录。 */
  function validateToken(
    token: TokenDefinition,
    value: string,
    custom: Map<string, TokenDefinition>,
  ): void {
    if (!value.trim() || /[;{}@\\]|url\s*\(|!\s*important|\/\*/i.test(value))
      throw new Error('请输入有效的 CSS 变量值。');
    /** 复合值也用目标 CSS 属性验证，避免保存后被浏览器静默忽略。 */
    const property =
      token.bindings?.[0]?.property ??
      (token.category === 'shadow'
        ? 'box-shadow'
        : token.category === 'radius'
          ? 'border-radius'
          : token.category === 'spacing'
            ? 'gap'
            : token.name.includes('font-family')
              ? 'font-family'
              : token.name.includes('function')
                ? 'transition-timing-function'
                : token.name.includes('transform')
                  ? 'transform'
                  : token.defaultValue.includes('gradient(')
                    ? 'background-image'
                    : undefined);
    if (property && !CSS.supports(property, value)) throw new Error('该值不能用于此样式属性。');
    for (const match of value.matchAll(/var\(\s*(--[\w-]+)/g)) {
      const target = tokenByName.get(match[1]!) ?? custom.get(match[1]!);
      if (!target) throw new Error(`找不到引用变量 ${match[1]}。`);
      if (isSharedToken(token) && !isSharedToken(target))
        throw new Error('深浅色共用的样式只能引用共用变量。');
      if (match[1] === token.name) throw new Error('变量不能引用自身。');
    }
    /** RGB 通道 token 需要三个 0–255 通道，不能当作完整 HEX 写入。 */
    const channels = token.channels;
    if (channels) {
      /** 三个 RGB 通道取 0–255；AI 色阶的第四个 alpha 通道取 0–1。 */
      const parts = value.split(',').map(
        /** 严格数值格式在下面整体校验，不让空通道变成隐式 0。 */
        (channel) => Number(channel.trim()),
      );
      if (
        !/^\s*\d+(?:\.\d+)?(?:\s*,\s*\d+(?:\.\d+)?){2,3}\s*$/.test(value) ||
        parts.length !== (token.alphaChannel ? 4 : 3) ||
        parts.some(
          /** alpha 与 RGB 分别检查实际有效范围。 */
          (channel, index) => channel < 0 || channel > (index === 3 ? 1 : 255),
        )
      )
        throw new Error(
          token.alphaChannel
            ? '请输入 0–255 的 RGB 与 0–1 的透明度，例如 0, 100, 250, 1。'
            : '请输入 0–255 的 RGB 通道，例如 0, 100, 250。',
        );
    } else if (token.kind === 'color' && !CSS.supports('color', value))
      throw new Error('请输入 CSS 颜色或变量引用。');
    else if (token.kind === 'number' && !/^var\(/.test(value)) {
      /** 按目录给出的单位与范围验证数值，不接受浏览器会忽略的字符串。 */
      const numeric = Number.parseFloat(value);
      if (
        !Number.isFinite(numeric) ||
        !/^-?\d+(?:\.\d+)?(?:px|ms|s|%|em|rem)?$/.test(value) ||
        (token.min !== undefined && numeric < token.min) ||
        (token.max !== undefined && numeric > token.max)
      )
        throw new Error('数值超出允许范围或单位无效。');
      if (token.unit !== undefined) {
        /** 空单位明确表示字重等纯数值；仅无单位的零保留原有长度/时间兼容。 */
        const unit = value.match(/[a-z%]+$/)?.[0] ?? '';
        if (unit !== token.unit && !(numeric === 0 && unit === ''))
          throw new Error(token.unit ? `请使用 ${token.unit} 单位。` : '请输入不带单位的数值。');
      }
    }
  }
  /** 修改或复原共用变量都只写一份，先校验两边的引用链再一起提交。 */
  function setToken(token: TokenDefinition, value: string | undefined, both = false): void {
    const shared = isSharedToken(token);
    const targets = shared || both ? modes : [global.mode];
    const next = { ...overrides };
    for (const scope of shared ? (['shared'] as const) : targets) {
      const items = { ...overrides[scope] };
      if (value === undefined) delete items[token.name];
      else items[token.name] = value.trim();
      next[scope] = items;
    }
    for (const mode of targets) validateReferences({ ...next.shared, ...next[mode] }, mode);
    Object.assign(overrides, next);
    message.value = '';
  }
  /** CSS 变量循环会让整个引用链失效，因此在文档进入预览之前检查依赖图。 */
  function validateReferences(
    values: Record<string, string>,
    mode: ColorMode,
    theme = globalTheme.value,
    typography = global.typography,
    palette = scales.value,
  ): void {
    /** 导入时使用候选文档自身的字体与色盘。 */
    const typeValues = typographyVariables(typography);
    /** 已解析结果供兄弟分支复用，也用于验证引用后的属性类型。 */
    const resolved = new Map<string, string>();
    /** 深度优先跟随每个变量的显式引用，并保留模式独立性。 */
    function visit(name: string, path = new Set<string>()): string {
      if (path.has(name)) throw new Error('变量引用形成循环，请选择其他变量。');
      if (resolved.has(name)) return resolved.get(name)!;
      /** 目录保证每个进入此函数的变量都已存在。 */
      const definition = tokenByName.get(name) ?? palette.custom.get(name);
      if (!definition) throw new Error(`找不到引用变量 ${name}。`);
      /** 当前文档覆盖优先于品牌生成结果和固定默认值。 */
      const current =
        values[name] ??
        typeValues[name] ??
        palette.variables[mode][name] ??
        theme?.variables[mode][name] ??
        (mode === 'dark'
          ? (definition.darkValue ?? definition.defaultValue)
          : definition.defaultValue);
      validateToken(definition, current, palette.custom);
      /** 路径分别复制，兄弟分支共享同一引用不算循环。 */
      const nextPath = new Set(path).add(name);
      for (const match of current.matchAll(/var\(\s*(--[\w-]+)/g)) visit(match[1]!, nextPath);
      /** 将无 fallback 的标准引用展开后再验证，阻止字号引用颜色等无效设计值。 */
      const output = current.replace(
        /var\(\s*(--[\w-]+)\s*\)/g,
        /** 子路径已完成循环检测，返回同模式的解析结果。 */
        (_match, target: string) => resolved.get(target)!,
      );
      if (output !== current) validateToken(definition, output, palette.custom);
      resolved.set(name, output);
      return output;
    }
    for (const name of Object.keys(values)) visit(name);
  }
  function resetToken(token: TokenDefinition, both = false): void {
    setToken(token, undefined, both);
  }
  function updateGlobalTheme(value: Partial<ThemeSettings>): void {
    Object.assign(global, value);
    message.value = '';
  }
  function compile(options: 'preview' | ExportOptions): string {
    return compileThemeCss(
      {
        globalTheme: globalTheme.value,
        glow,
        scaleVariables: scaleVariables.value,
        localTheme: localTheme.value,
        typography: { ...typeValues.value, ...buttonStyle.value },
        localTypography: typographyVariables(local.typography),
        settings,
        overrides,
      },
      options,
    );
  }
  const css = computed(() => compile('preview'));
  function exportCss(options: ExportOptions = {}): string {
    return compile(options);
  }
  function exportJson(): string {
    return JSON.stringify(documentValue(), null, 2);
  }
  /** 通过浏览器下载本地文件，不上传主题或发起远端发布。 */
  function download(kind: 'json' | 'css', content: string): void {
    /** Blob URL 只在本次下载期间存在。 */
    const url = URL.createObjectURL(
      new Blob([content], {
        type: kind === 'json' ? 'application/json' : 'text/css',
      }),
    );
    /** 临时链接由浏览器处理下载，随后撤回 URL。 */
    const link = document.createElement('a');
    link.href = url;
    link.download = `theme-studio.${kind}`;
    link.click();
    URL.revokeObjectURL(url);
    message.value = `已导出 ${kind.toUpperCase()}`;
  }
  /** 外部 JSON 必须为受支持版本，所有主题值均在边界重新验证。 */
  function parseDocument(text: string) {
    /** JSON.parse 的结果在完成下列检查之前始终是不可信输入。 */
    const value: unknown = JSON.parse(text);
    if (!isRecord(value) || value.version !== 1)
      throw new Error('请选择 Theme Studio 导出的版本 1 JSON 文件。');
    for (const name of ['global', 'local']) {
      /** 两个主题边界使用相同文件契约。 */
      const theme = value[name];
      if (
        !isRecord(theme) ||
        typeof theme.brand !== 'string' ||
        typeof theme.fixed !== 'boolean' ||
        (theme.sourceMode !== undefined &&
          theme.sourceMode !== 'dark' &&
          theme.sourceMode !== 'light') ||
        (theme.mode !== 'light' && theme.mode !== 'dark') ||
        !isRecord(theme.typography)
      )
        throw new Error('主题配置不完整。');
      createColorTheme({ brand: theme.brand });
      /** 排版字段的界限与原编辑器一致。 */
      const typography = theme.typography;
      if (
        typeof typography.family !== 'string' ||
        /[;{}@\\]|url\s*\(|\/\*|!\s*important|var\s*\(/i.test(typography.family) ||
        !CSS.supports('font-family', typography.family)
      )
        throw new Error('字体配置无效。');
      for (const [key, [min, max]] of Object.entries({
        size: [10, 32],
        lineHeight: [12, 64],
        weight: [100, 900],
        strong: [100, 900],
        titleSize: [12, 48],
        titleLineHeight: [16, 72],
      } as const)) {
        if (
          typeof typography[key] !== 'number' ||
          !Number.isFinite(typography[key]) ||
          Number(typography[key]) < min ||
          Number(typography[key]) > max
        )
          throw new Error('排版数值超出编辑范围。');
      }
    }
    if (
      !isRecord(value.settings) ||
      typeof value.settings.localEnabled !== 'boolean' ||
      typeof value.settings.componentEnabled !== 'boolean'
    )
      throw new Error('组件设置不完整。');
    for (const [key, [min, max]] of Object.entries({
      buttonSize: [10, 32],
      buttonWeight: [100, 900],
      buttonLineHeight: [12, 48],
    } as const)) {
      if (
        typeof value.settings[key] !== 'number' ||
        !Number.isFinite(value.settings[key]) ||
        Number(value.settings[key]) < min ||
        Number(value.settings[key]) > max
      )
        throw new Error('按钮数值超出编辑范围。');
    }
    if (!isRecord(value.overrides)) throw new Error('缺少模式变量配置。');
    const importedGlow = readGlow(value.glow);
    const validated = value as unknown as StudioDocument;
    let migrated = false;
    // 旧模板把品牌记作固定基线，实际颜色来自私有色阶。转为普通品牌色后仍可继续调色。
    const light = value.overrides.light;
    if (isRecord(light) && typeof light['--dielu-brand-primary'] === 'string') {
      if (validated.global.fixed && validated.global.brand === light['--dielu-brand-primary']) {
        validated.global.fixed = false;
        validated.global.sourceMode = 'light';
      }
      for (const mode of modes) {
        const items = value.overrides[mode];
        if (!isRecord(items)) continue;
        for (const [state, level] of Object.entries({ default: 5, hover: 6, active: 7 })) {
          const key = `--studio-color-button-primary-bg-${state}`;
          if (items[key] === light[`--dielu-color-primary-${level}`]) delete items[key];
        }
      }
    }
    const bases = parseScaleBases(value.scaleBases);
    const palette = generateScales(bases);
    const theme = themeColors(validated.global);
    const imported: TokenOverrides = { shared: {}, light: {}, dark: {} };
    let conflict = false;
    for (const scope of ['shared', ...modes] as const) {
      /** 覆盖仅能写目录中的变量，防止任意选择器或声明进入样式。 */
      const items = value.overrides[scope];
      if (scope === 'shared' && items === undefined) continue;
      if (!isRecord(items)) throw new Error('模式变量配置无效。');
      for (const [name, cssValue] of Object.entries(items)) {
        if (typeof cssValue !== 'string') throw new Error(`不支持的变量 ${name}。`);
        // 旧草稿把各状态光晕和其他样式一起写进覆盖。只识别原有开关，不执行旧模板的声明。
        if (/^--(?:studio-)?dielu-/.test(name) || /var\(\s*--(?:studio-)?dielu-/.test(cssValue)) {
          if (value.glow === undefined && /^--studio-dielu-effect-.*-glow$/.test(name))
            importedGlow.enabled = true;
          migrated = true;
          continue;
        }
        /** 文件只能包含本工具实际支持的变量。 */
        const token = tokenByName.get(name) ?? palette.custom.get(name);
        if (!token) throw new Error(`不支持的变量 ${name}。`);
        if (!isSharedToken(token)) {
          if (scope === 'shared') throw new Error(`变量 ${name} 需要按深浅模式保存。`);
          imported[scope][name] = cssValue;
          continue;
        }
        // 旧文件可能只在一侧改过圆角等变量。两侧冲突时沿用文件保存时的预览模式。
        const previous = imported.shared[name];
        if (previous !== undefined && previous !== cssValue) {
          if (validated.overrides.shared?.[name] !== undefined)
            throw new Error(`共用变量 ${name} 的配置重复且不一致。`);
          // 合并后只会校验保留的值，另一侧的非法输入也要在导入时拦截。
          validateToken(
            token,
            scope === validated.global.mode ? previous : cssValue,
            palette.custom,
          );
          conflict = true;
          if (scope !== validated.global.mode) continue;
        }
        imported.shared[name] = cssValue;
      }
    }
    for (const mode of modes) {
      validateReferences(
        { ...imported.shared, ...imported[mode] },
        mode,
        theme,
        validated.global.typography,
        palette,
      );
    }
    /** 按已校验字段建立干净主题，字体栈不会附带对象原型或额外配置。 */
    function cleanTheme(theme: ThemeSettings): ThemeSettings {
      return {
        // 旧版默认主题记录的是生成器起始色，实际使用的仍是 Semi 基线。
        brand: theme.fixed && theme.brand === '#0077fa' ? baselineBrand : theme.brand,
        sourceMode: theme.sourceMode,
        fixed: theme.fixed,
        mode: theme.mode,
        typography: {
          family: theme.typography.family,
          size: theme.typography.size,
          lineHeight: theme.typography.lineHeight,
          weight: theme.typography.weight,
          strong: theme.typography.strong,
          titleSize: theme.typography.titleSize,
          titleLineHeight: theme.typography.titleLineHeight,
        },
      };
    }
    const document: StudioDocument = {
      version: 1,
      glow: importedGlow,
      ...(Object.keys(bases).length && { scaleBases: bases }),
      global: cleanTheme(validated.global),
      local: cleanTheme(validated.local),
      settings: {
        localEnabled: validated.settings.localEnabled,
        componentEnabled: validated.settings.componentEnabled,
        buttonSize: validated.settings.buttonSize,
        buttonWeight: validated.settings.buttonWeight,
        buttonLineHeight: validated.settings.buttonLineHeight,
      },
      overrides: imported,
    };
    return { document, migrated, conflict };
  }
  /** 导入失败不修改当前主题，错误反馈给文件操作区域。 */
  function importJson(text: string): void {
    try {
      const { document, migrated, conflict } = parseDocument(text);
      applyDocument(document);
      const notices = ['已导入主题'];
      if (migrated) notices.push('已跳过旧版迭鹿模板专属样式');
      if (conflict)
        notices.push(
          `共用样式有差异，已采用保存时的${document.global.mode === 'dark' ? '深色' : '浅色'}值`,
        );
      message.value = notices.join('，');
    } catch (cause) {
      message.value =
        cause instanceof SyntaxError
          ? 'JSON 格式无效，请选择 Theme Studio 导出的 JSON 文件。'
          : cause instanceof Error
            ? cause.message
            : '无法导入主题。';
    }
  }
  /** 显式保存草稿，不自动覆盖用户已有的本地主题。 */
  function save(): void {
    try {
      localStorage.setItem(storageKey, JSON.stringify(documentValue()));
      message.value = '草稿已保存到此浏览器';
    } catch {
      message.value = '浏览器存储不可用，请导出 JSON 保存。';
    }
  }
  /** 读取草稿同样经过文件校验，不信任浏览器存储。 */
  function load(): void {
    try {
      /** 本工具不读取其他应用的存储。 */
      const saved = localStorage.getItem(storageKey);
      if (!saved) {
        message.value = '此浏览器还没有保存的草稿';
        return;
      }
      importJson(saved);
    } catch {
      message.value = '无法读取草稿，请使用 JSON 导入。';
    }
  }
  /** 复原本次会话，不改变浏览器或其他应用主题。 */
  function reset(): void {
    endDrag();
    message.value = '';
    Object.assign(global, defaultTheme('light'));
    Object.assign(local, defaultTheme('dark'));
    Object.assign(settings, {
      localEnabled: true,
      componentEnabled: false,
      buttonSize: 14,
      buttonWeight: 600,
      buttonLineHeight: 20,
    });
    Object.assign(glow, defaultGlow);
    scaleBases.value = {};
    overrides.shared = {};
    overrides.light = {};
    overrides.dark = {};
    // 即使合法主题值未变，也丢弃编辑器尚未提交的无效草稿。
    settings.revision += 1;
  }
  /** 撤销与重做按钮根据游标更新禁用状态。 */
  const canUndo = computed(() => cursor.value > 0);
  /** 最后一项之后没有可以重做的编辑。 */
  const canRedo = computed(() => cursor.value < history.value.length - 1);
  return {
    global,
    local,
    settings,
    globalTheme,
    localTheme,
    css,
    selectedToken,
    visibleGlobals,
    visibleTokens,
    currentOverrides,
    reset,
    overrides,
    selection,
    tokenValue,
    findToken,
    inheritedValue,
    isGenerated,
    scaleBase,
    scaleBases,
    setScaleBase,
    resetScaleBase,
    setToken,
    resetToken,
    updateGlobalTheme,
    glow,
    exportJson,
    startDrag,
    endDrag,
    canUndo,
    canRedo,
    moveHistory,
    save,
    load,
    download,
    importJson,
    message,
    exportCss,
  };
}
/** 跨面板共享当前应用的会话，不依赖 docs 或全局单例。 */
export type Studio = ReturnType<typeof createStudio>;
/** 热更新模块后保持注入标识稳定，避免旧组件丢失当前工作台会话。 */
export const studioKey: InjectionKey<Studio> = Symbol.for('theme-studio');
/** 子面板获取 App 创建的会话；缺少 Provider 是应用编程错误。 */
export function useStudio(): Studio {
  /** 每个工作台实例独立提供状态。 */
  const studio = inject(studioKey);
  if (!studio) throw new Error('Theme Studio provider is missing');
  return studio;
}

/** 区分 JSON 对象与数组/null，供外部文件的单一边界校验使用。 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
