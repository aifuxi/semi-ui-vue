import type { ColorMode } from '@aifuxi/semi-theme-default/colors';

export interface ControlGlow {
  enabled: boolean;
  trigger: 'both' | 'hover' | 'focus';
  // 原有三个字段继续控制聚焦，旧主题的聚焦参数可原样载入。
  width: number;
  light: number;
  dark: number;
  hoverWidth: number;
  hoverLight: number;
  hoverDark: number;
}

// 两种状态默认共用相同的外圈，点击时只加深已有边框。编辑后各自独立。
const focusGlow = { width: 4, light: 10, dark: 18 };
export const defaultGlow: ControlGlow = {
  enabled: false,
  trigger: 'both',
  ...focusGlow,
  hoverWidth: focusGlow.width,
  hoverLight: focusGlow.light,
  hoverDark: focusGlow.dark,
};

export const glowFields = {
  hover: { width: 'hoverWidth', light: 'hoverLight', dark: 'hoverDark' },
  focus: { width: 'width', light: 'light', dark: 'dark' },
} as const;
type GlowState = keyof typeof glowFields;

export function readGlow(value: unknown): ControlGlow {
  if (value === undefined) return { ...defaultGlow };
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('控件光晕设置无效。');
  const {
    enabled,
    trigger,
    width,
    light,
    dark,
    hoverWidth = width,
    hoverLight = light,
    hoverDark = dark,
  } = value as Partial<ControlGlow>;
  if (
    typeof enabled !== 'boolean' ||
    (trigger !== 'both' && trigger !== 'hover' && trigger !== 'focus') ||
    !inRange(width, 12) ||
    !inRange(light, 100) ||
    !inRange(dark, 100) ||
    !inRange(hoverWidth, 12) ||
    !inRange(hoverLight, 100) ||
    !inRange(hoverDark, 100)
  )
    throw new Error('控件光晕设置无效。');
  return { enabled, trigger, width, light, dark, hoverWidth, hoverLight, hoverDark };
}

function inRange(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max;
}

export function glowShadow(
  glow: ControlGlow,
  mode: ColorMode,
  color: string,
  state: GlowState,
): string {
  const keys = glowFields[state];
  return `0 0 0 ${glow[keys.width]}px color-mix(in srgb, ${color} ${glow[keys[mode]]}%, transparent)`;
}

// 在控件已有边框上预示聚焦位置。取光晕透明度的平方根，让边缘比外圈清晰、比聚焦描边轻。
export function hoverBorderColor(glow: ControlGlow, mode: ColorMode, color: string): string {
  const opacity = glow[glowFields.hover[mode]] / 100;
  return `color-mix(in srgb, ${color} ${Math.round(Math.sqrt(opacity) * 100)}%, transparent)`;
}

// 组合选择器及其独立弹层中的搜索框不重复绘制光晕。只读控件保留反馈。
const controls = [
  '.semi-input-wrapper:not(.semi-input-borderless, .semi-input-wrapper-disabled, .semi-select *, .semi-tree-select *, .semi-cascader *, .semi-select-dropdown-search-wrapper *, .semi-tree-select-popover .semi-tree-search-wrapper *)',
  '.semi-select:not(.semi-select-borderless, .semi-select-disabled)',
  '.semi-input-textarea-wrapper:not(.semi-input-textarea-borderless, .semi-input-textarea-wrapper-disabled)',
];
const triggers = {
  hover: ':hover:not(:focus-within, .semi-select-open)',
  focus: ':is(:focus-within, .semi-select-open)',
};

export function glowBindings(glow: ControlGlow, mode: ColorMode) {
  // 鼠标仍停在已聚焦或已展开的控件上时，只让聚焦规则生效。
  const states: GlowState[] = glow.trigger === 'both' ? ['hover', 'focus'] : [glow.trigger];
  return states.flatMap((state) => {
    const target = `:is(${controls.join(', ')})${triggers[state]}`;
    function appearance(role: string) {
      const color = `var(--semi-color-${role})`;
      return {
        shadow: glowShadow(glow, mode, color, state),
        ...(state === 'hover' && { borderColor: hoverBorderColor(glow, mode, color) }),
      };
    }
    const bindings = [{ selector: target, ...appearance('focus-border') }];
    for (const status of ['error', 'warning'] as const) {
      const role = status === 'error' ? 'danger' : 'warning';
      const textarea = `.semi-input-textarea-wrapper-${status}`;
      bindings.push({
        selector: `${target}:is(.semi-input-wrapper-${status}, .semi-select-${status}${state === 'hover' ? ', ' + textarea : ''})`,
        ...appearance(role),
      });
      // 聚焦时多行输入保留原有的校验浅色，悬浮则和其他控件共用语义色。
      if (state === 'focus') {
        const shade = status === 'error' ? 'light-default' : 'light-hover';
        bindings.push({
          selector: `${target}${textarea}`,
          shadow: `0 0 0 ${glow.width}px var(--semi-color-${role}-${shade})`,
        });
      }
    }
    return bindings;
  });
}
