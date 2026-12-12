import type { ColorMode } from '@aifuxi/semi-theme-default/colors';

export interface ControlGlow {
  enabled: boolean;
  trigger: 'both' | 'hover' | 'focus';
  width: number;
  light: number;
  dark: number;
}

// 迭鹿控件使用单层、无模糊的外扩光晕。默认关闭，保持 Semi 的初始外观。
export const defaultGlow: ControlGlow = {
  enabled: false,
  trigger: 'both',
  width: 4,
  light: 10,
  dark: 18,
};

export function readGlow(value: unknown): ControlGlow {
  if (value === undefined) return { ...defaultGlow };
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('控件光晕设置无效。');
  const { enabled, trigger, width, light, dark } = value as Partial<ControlGlow>;
  if (
    typeof enabled !== 'boolean' ||
    (trigger !== 'both' && trigger !== 'hover' && trigger !== 'focus') ||
    !inRange(width, 12) ||
    !inRange(light, 100) ||
    !inRange(dark, 100)
  )
    throw new Error('控件光晕设置无效。');
  return { enabled, trigger, width, light, dark };
}

function inRange(value: unknown, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= max;
}

export function glowShadow(glow: ControlGlow, mode: ColorMode, color: string): string {
  return `0 0 0 ${glow.width}px color-mix(in srgb, ${color} ${glow[mode]}%, transparent)`;
}

// 组合选择器及其独立弹层中的搜索框不重复绘制光晕。只读控件保留反馈。
const controls = [
  '.semi-input-wrapper:not(.semi-input-borderless, .semi-input-wrapper-disabled, .semi-select *, .semi-tree-select *, .semi-cascader *, .semi-select-dropdown-search-wrapper *, .semi-tree-select-popover .semi-tree-search-wrapper *)',
  '.semi-select:not(.semi-select-borderless, .semi-select-disabled)',
  '.semi-input-textarea-wrapper:not(.semi-input-textarea-borderless, .semi-input-textarea-wrapper-disabled)',
];
const triggers = {
  both: ':is(:hover, :focus-within, .semi-select-open)',
  hover: ':hover:not(:focus-within, .semi-select-open)',
  focus: ':is(:focus-within, .semi-select-open)',
};

export function glowBindings(glow: ControlGlow, mode: ColorMode) {
  const target = `:is(${controls.join(', ')})${triggers[glow.trigger]}`;
  const bindings = [
    { selector: target, shadow: glowShadow(glow, mode, 'var(--semi-color-focus-border)') },
  ];
  for (const state of ['error', 'warning'] as const) {
    const role = state === 'error' ? 'danger' : 'warning';
    const shade = state === 'error' ? 'light-default' : 'light-hover';
    bindings.push(
      {
        selector: `${target}:is(.semi-input-wrapper-${state}, .semi-select-${state})`,
        shadow: glowShadow(glow, mode, `var(--semi-color-${role})`),
      },
      // 多行输入校验沿用迭鹿的语义浅色，直接跟随主题里的错误和警告色阶。
      {
        selector: `${target}.semi-input-textarea-wrapper-${state}`,
        shadow: `0 0 0 ${glow.width}px var(--semi-color-${role}-${shade})`,
      },
    );
  }
  return bindings;
}
