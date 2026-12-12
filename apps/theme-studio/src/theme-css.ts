import {
  colorThemeToCss,
  type ColorMode,
  type ColorTheme,
} from '@aifuxi/semi-theme-default/colors';
import { glowBindings, type ControlGlow } from './control-glow';
import { baselineVariables, isSharedToken, tokenByName, tokens } from './token-catalog';

type Variables = Record<string, string>;
type Selectors = Record<ColorMode, string>;
export type TokenOverrides = Record<ColorMode | 'shared', Variables>;

export interface ExportOptions {
  scope?: 'container' | 'body';
  includeLocal?: boolean;
}

interface ThemeCssSource {
  globalTheme: ColorTheme | null;
  glow: ControlGlow;
  localTheme: ColorTheme | null;
  typography: Variables;
  localTypography: Variables;
  settings: { localEnabled: boolean };
  scaleVariables?: Record<ColorMode, Variables>;
  overrides: TokenOverrides;
}

const modes = ['light', 'dark'] as const;

/** body 未设置模式时沿用 Semi 的浅色默认值。两种选择器互斥，避免浅色组件规则渗入深色。 */
function modeSelectors(scope: string): Selectors {
  if (scope === 'body')
    return { light: 'body:not([theme-mode="dark"])', dark: 'body[theme-mode="dark"]' };
  function selector(mode: ColorMode) {
    const attribute = `[theme-mode="${mode}"]`;
    const boundary = `[data-semi-theme="${scope}"]${attribute}`;
    // 保留旧版 class 用法。默认 Portal 会镜像 data-semi-theme，不会复制业务 class。
    return scope === 'theme-studio-theme' ? `:is(.${scope}${attribute}, ${boundary})` : boundary;
  }
  return { light: selector('light'), dark: selector('dark') };
}

function rule(selector: string, values: Variables): string {
  const declarations = Object.entries(values).map(([name, value]) => `  ${name}: ${value};`);
  return `${selector} {\n${declarations.join('\n')}\n}`;
}

/** 基线的语义色需与通道在同一节点计算。独立深色容器还需重新声明深色阴影。 */
function fixedColors(mode: ColorMode): Variables {
  return Object.fromEntries(
    Object.entries(baselineVariables[mode]).filter(([name]) => {
      const token = tokenByName.get(name);
      return token && !isSharedToken(token);
    }),
  );
}

const baselineColors = { light: fixedColors('light'), dark: fixedColors('dark') };

/** 私有引用只补声明，不触发组件绑定。可选的公开排版值只在引用点回退，避免改变其他组件。 */
function withReferences(
  overrides: Variables,
  mode: ColorMode,
  colors: Variables,
  common: Variables,
): Variables {
  const values = { ...overrides };
  function include(value: string): string {
    return value.replace(
      /var\(\s*(--[\w-]+)\s*([,)])/g,
      (expression, name: string, end: string) => {
        if (name in values || name in colors || name in common || name in baselineVariables[mode])
          return expression;
        const definition = tokenByName.get(name);
        if (!definition) return expression;
        const fallback =
          mode === 'dark'
            ? (definition.darkValue ?? definition.defaultValue)
            : definition.defaultValue;
        // 固定基线不声明 brand 通道，只有实际引用时才补齐对应模式的默认 RGB。
        if (definition.source === 'public' && definition.category !== 'palette')
          return end === ',' ? expression : `var(${name}, ${fallback})`;
        values[name] = fallback;
        values[name] = include(fallback);
        return expression;
      },
    );
  }
  for (const [name, value] of Object.entries(overrides)) values[name] = include(value);
  return values;
}

/** 隔离嵌套主题，避免外层组件规则盖过局部品牌。限制条件需放在伪元素之前。 */
function descendant(scope: string, selector: string): string {
  const guard = `:where(:not([data-semi-theme], ${scope} [data-semi-theme] *))`;
  return `${scope} ${selector.replace(/(::[\w-]+)?$/, `${guard}$1`)}`;
}

function componentRules(scope: string, overrides: Variables): string[] {
  const rules: string[] = [];
  // 目录顺序保证组件单项绑定排在共享间距、排版规则之后，不依赖编辑先后。
  for (const token of tokens) {
    if (!(token.name in overrides) || !token.bindings) continue;
    for (const binding of token.bindings) {
      const selectors = binding.selector
        .split(',')
        .map((selector) => descendant(scope, selector.trim()));
      rules.push(`${selectors.join(',\n')} { ${binding.property}: var(${token.name}); }`);
    }
  }
  return rules;
}

function boundaryCss(
  scope: string,
  theme: ColorTheme | null,
  common: Variables,
  overrides: TokenOverrides = { shared: {}, light: {}, dark: {} },
  scaleVariables?: Record<ColorMode, Variables>,
  glow?: ControlGlow,
): string {
  const selectors = modeSelectors(scope);
  const both = `:is(${selectors.light}, ${selectors.dark})`;
  const palette = theme?.variables ?? baselineColors;
  const colors = {
    light: { ...palette.light, ...scaleVariables?.light },
    dark: { ...palette.dark, ...scaleVariables?.dark },
  };
  // 共用属性在两个模式的基线一致，引用的私有变量也只需补齐一次。
  const shared = { ...common, ...withReferences(overrides.shared, 'light', colors.light, common) };
  const rules = [rule(both, { ...shared, 'font-family': 'var(--semi-font-family-regular)' })];
  // Semi 会在强制模式节点重新声明圆角，让这些节点沿用所属主题的自定义值。
  const radii = Object.keys(shared).filter((name) => name.startsWith('--semi-border-radius-'));
  if (radii.length) {
    const forced = descendant(both, ':is(.semi-always-light, .semi-always-dark)');
    rules.push(rule(forced, Object.fromEntries(radii.map((name) => [name, 'inherit']))));
  }
  rules.push(...componentRules(both, overrides.shared));
  for (const mode of modes) {
    const values = withReferences(overrides[mode], mode, colors[mode], shared);
    for (const [name, value] of Object.entries(values)) {
      if (name in colors[mode] || tokenByName.get(name)?.category === 'palette') {
        colors[mode][name] = value;
        delete values[name];
      }
    }
    if (Object.keys(values).length) rules.push(rule(selectors[mode], values));
    if (glow?.enabled) {
      for (const { selector, shadow, borderColor } of glowBindings(glow, mode)) {
        rules.push(rule(descendant(selectors[mode], selector), { 'box-shadow': shadow }));
        if (borderColor) {
          // 带前后附加项的输入框由内部元素描边，组合控件保留自身的分隔线。
          const field =
            selector +
            ':not(.semi-input-wrapper__with-prepend, .semi-input-wrapper__with-append, .semi-input-group *)';
          rules.push(rule(descendant(selectors[mode], field), { 'border-color': borderColor }));
        }
      }
    }
    rules.push(...componentRules(selectors[mode], overrides[mode]));
  }
  // 公开序列化器只重定向内置色阶引用。自定义通道与语义色需在强制模式节点一起计算。
  const usesCustomScale = modes.some((mode) =>
    Object.values(colors[mode]).some((value) => value.includes('--semi-custom-')),
  );
  if (theme && !usesCustomScale) {
    // 单项颜色覆盖也进入公开序列化器，让强制深浅模式和默认 Portal 使用最终色盘。
    rules.push(colorThemeToCss({ ...theme, variables: colors }, { selectors }));
  } else {
    for (const mode of modes) {
      const forced = descendant(both, `.semi-always-${mode}`);
      rules.push(rule(`${selectors[mode]},\n${forced}`, colors[mode]));
    }
  }
  return rules.join('\n\n');
}

/** 预览与文件仅替换主题边界，组件选择器和变量优先级使用同一份规则。 */
export function compileThemeCss(
  source: ThemeCssSource,
  target: 'preview' | ExportOptions = {},
): string {
  const { globalTheme, localTheme, typography, localTypography, settings, overrides } = source;
  const scope =
    target === 'preview'
      ? 'studio-global'
      : target.scope === 'body'
        ? 'body'
        : 'theme-studio-theme';
  const sections: string[] = [];
  if (target !== 'preview') {
    const usage =
      scope === 'body'
        ? '默认浅色，在 body 设置 theme-mode="dark" 启用深色。'
        : '容器设置 data-semi-theme="theme-studio-theme" 和 theme-mode="light" 或 "dark"。';
    sections.push(`/* 先加载 @aifuxi/semi-theme-default/index.css。${usage} */`);
  }
  sections.push(
    boundaryCss(scope, globalTheme, typography, overrides, source.scaleVariables, source.glow),
  );
  if (settings.localEnabled && (target === 'preview' || target.includeLocal)) {
    const localScope = target === 'preview' ? 'studio-local' : 'theme-studio-local';
    if (target !== 'preview')
      sections.push(
        `/* 局部容器设置 data-semi-theme="${localScope}" 和 theme-mode="light" 或 "dark"。 */`,
      );
    sections.push(boundaryCss(localScope, localTheme, localTypography));
  }
  return `${sections.join('\n\n')}\n`;
}
