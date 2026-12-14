import { generateColorScale, type ColorMode } from '@aifuxi/semi-theme-default/colors';
import { baselineVariables, globalTokens, type TokenDefinition } from './token-catalog';

export const scaleLabels: Record<string, string> = {
  brand: '品牌色',
  amber: '琥珀',
  blue: '蓝',
  cyan: '青',
  green: '绿',
  grey: '灰',
  indigo: '靛蓝',
  'light-blue': '浅蓝',
  'light-green': '浅绿',
  lime: '青柠',
  orange: '橙',
  pink: '粉',
  purple: '紫',
  red: '红',
  teal: '青绿',
  violet: '紫罗兰',
  yellow: '黄',
  'ai-purple': 'AI 紫',
};
export type ScaleBases = Record<string, string>;
type Channels = Record<ColorMode, Record<string, string>>;
const builtin = new Set(Object.keys(scaleLabels));
const customName = /^custom-[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

export function scaleName(name: string): string | undefined {
  const group = /^--semi-(.+)-\d$/.exec(name)?.[1];
  return group && (builtin.has(group) || customName.test(group)) ? group : undefined;
}

export function scaleLabel(name: string): string {
  return scaleLabels[name] ?? name.replace(/^custom-/, '');
}

export function channelsToHex(value: string): string {
  return (
    '#' +
    value
      .split(',')
      .slice(0, 3)
      .map((part) => Math.round(Number(part)).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function hexToChannels(value: string): string {
  if (!/^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(value))
    throw new Error('请输入 #RGB 或 #RRGGBB 格式的颜色。');
  const hex = value.length === 4 ? value.slice(1).replace(/./g, (c) => c + c) : value.slice(1);
  return [0, 2, 4].map((index) => Number.parseInt(hex.slice(index, index + 2), 16)).join(', ');
}

/** 只接收内置色组或隔离命名的自定义色组，不能通过导入创建任意 CSS 声明。 */
export function parseScaleBases(value: unknown): ScaleBases {
  if (value === undefined) return {};
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('色阶配置无效。');
  const bases: ScaleBases = {};
  for (const [name, hex] of Object.entries(value)) {
    if (
      name === 'brand' ||
      (!builtin.has(name) && (!customName.test(name) || name.length > 39)) ||
      typeof hex !== 'string'
    )
      throw new Error('色阶名称或基准色无效。');
    bases[name] = channelsToHex(hexToChannels(hex));
  }
  return bases;
}

export function generateScales(bases: ScaleBases) {
  const variables: Channels = { light: {}, dark: {} };
  const custom = new Map<string, TokenDefinition>();
  for (const [name, base] of Object.entries(bases)) {
    for (const mode of ['light', 'dark'] as const) {
      generateColorScale(base, { mode, preserveBase: true }).forEach((hex, index) => {
        variables[mode][`--semi-${name}-${index}`] = hexToChannels(hex);
      });
    }
    if (name.startsWith('custom-')) {
      for (let level = 0; level < 10; level++) {
        const key = `--semi-${name}-${level}`;
        custom.set(key, {
          name: key,
          label: `${scaleLabel(name)} · ${level}`,
          category: 'palette',
          kind: 'color',
          channels: true,
          source: 'studio',
          defaultValue: variables.light[key]!,
          darkValue: variables.dark[key]!,
        });
      }
    }
  }
  return { variables, custom };
}

// 固定主题只定义 blue。单独编辑 brand 某一级时，仅将使用该级的品牌角色接到 brand，信息色继续用 blue。
const brandRoles = globalTokens.filter((token) =>
  /^--semi-color-(?:primary(?:-|$)|link(?:-|$)|focus-border$)/.test(token.name),
);
export function linkBrandLevels(
  mode: ColorMode,
  overrides: Record<string, string>,
): Record<string, string> {
  const links: Record<string, string> = {};
  for (const token of brandRoles) {
    const value = baselineVariables[mode][token.name];
    if (!value) continue;
    const linked = value.replace(/var\(--semi-blue-(\d)\)/g, (match, level) =>
      `--semi-brand-${level}` in overrides ? `var(--semi-brand-${level})` : match,
    );
    if (value !== linked) links[token.name] = linked;
  }
  return links;
}
