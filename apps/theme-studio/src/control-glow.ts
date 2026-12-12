import type { ColorMode } from '@aifuxi/semi-theme-default/colors';

export interface ControlGlow {
  enabled: boolean;
  trigger: 'both' | 'hover' | 'focus';
  width: number;
  light: number;
  dark: number;
}

// 默认关闭，保持 Semi 的初始外观。宽度包含紧贴控件的 1px 轮廓。
export const defaultGlow: ControlGlow = {
  enabled: false,
  trigger: 'both',
  width: 3,
  light: 26,
  dark: 36,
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
  // 前层在悬浮时勾出轮廓，聚焦时与控件原有边框相邻。外圈从下层透出，宽度为 1px 时强度仍可调。
  const edge = `0 0 0 1px color-mix(in srgb, ${color} 68%, transparent)`;
  const ring = `0 0 0 ${glow.width}px color-mix(in srgb, ${color} ${glow[mode]}%, transparent)`;
  return `${edge}, ${ring}`;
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
    bindings.push({
      selector: `${target}:is(.semi-input-wrapper-${state}, .semi-select-${state}, .semi-input-textarea-wrapper-${state})`,
      shadow: glowShadow(glow, mode, `var(--semi-color-${role})`),
    });
  }
  return bindings;
}
