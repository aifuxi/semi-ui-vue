import type { ColorMode } from '@aifuxi/semi-theme-default/colors';
import type { TypographySettings } from '../studio';
import type { TokenDefinition } from '../token-catalog';
import { dieluBrandTokens, dieluPreset } from './dielu-preset';
import {
  dieluForegroundTokens,
  dieluForegroundVariables,
  dieluTypography,
  dieluUiFont,
} from './dielu-foreground-preset';
import {
  dieluTypeRoles,
  dieluTypographyTokens,
  dieluTypographyVariables,
} from './dielu-typography-preset';
import { dieluEffectsTokens, dieluEffectsVariables } from './dielu-effects-preset';

/** 模板是普通主题的增量，未声明的设置继续沿用当前设计。 */
export interface ThemePreset {
  id: string;
  label: string;
  description: string;
  message: string;
  brand?: string;
  fixed?: boolean;
  typography?: TypographySettings;
  variables: Record<ColorMode, Record<string, string>>;
}

/** 保留旧主题文件的变量和组件映射，普通主题无需启用它们。 */
export const presetTokens: TokenDefinition[] = [
  ...dieluBrandTokens,
  ...dieluForegroundTokens,
  ...dieluTypographyTokens,
  ...dieluEffectsTokens,
];

export const presetFonts = [{ label: 'Space Grotesk', value: dieluUiFont }];
export const presetTypeRoles = dieluTypeRoles.map((role) => ({
  ...role,
  className: `dielu-type-${role.name}`,
  tokenName: `--studio-dielu-type-${role.name}`,
}));

const rounded = {
  '--semi-border-radius-small': '9px',
  '--semi-border-radius-medium': '14px',
  '--semi-border-radius-large': '20px',
};
const angular = {
  '--semi-border-radius-small': '2px',
  '--semi-border-radius-medium': '4px',
  '--semi-border-radius-large': '6px',
};
const foreground = {
  light: dieluForegroundVariables('light'),
  dark: dieluForegroundVariables('dark'),
};

export const themePresets: ThemePreset[] = [
  {
    id: 'jade',
    label: '松石',
    description: '青绿色主色，薄荷色背景和宽圆角。',
    message: '已应用松石主题',
    brand: '#087e74',
    fixed: false,
    variables: {
      light: {
        ...rounded,
        '--semi-color-bg-0': '#fbfefd',
        '--semi-color-bg-1': '#eff8f5',
        '--semi-color-text-0': '#142f2c',
        '--semi-color-border': '#d5e7e2',
      },
      dark: {
        ...rounded,
        '--semi-color-bg-0': '#101e1d',
        '--semi-color-bg-1': '#182a28',
        '--semi-color-text-0': '#e5f6f3',
        '--semi-color-border': '#304842',
      },
    },
  },
  {
    id: 'clay',
    label: '赤陶',
    description: '陶红色主色，暖纸色背景和小圆角。',
    message: '已应用赤陶主题',
    brand: '#b24d31',
    fixed: false,
    variables: {
      light: {
        ...angular,
        '--semi-color-bg-0': '#fffdf8',
        '--semi-color-bg-1': '#f8f3ea',
        '--semi-color-text-0': '#37241e',
        '--semi-color-border': '#e8dacb',
      },
      dark: {
        ...angular,
        '--semi-color-bg-0': '#211b18',
        '--semi-color-bg-1': '#302723',
        '--semi-color-text-0': '#fff1e4',
        '--semi-color-border': '#4f413b',
      },
    },
  },
  {
    id: 'dielu-brand',
    label: '应用迭鹿预设',
    description: '替换品牌色、链接、实心按钮和圆角。',
    message: '已应用迭鹿品牌色与圆角',
    fixed: true,
    ...dieluPreset,
  },
  {
    id: 'dielu-typography',
    label: '应用排版与前景',
    description: '采用迭鹿的字体、文字层级、描边和键盘轮廓。',
    message: '已应用迭鹿排版、前景与键盘轮廓，背景保持不变',
    typography: dieluTypography,
    variables: {
      light: { ...foreground.light, ...dieluTypographyVariables() },
      dark: { ...foreground.dark, ...dieluTypographyVariables() },
    },
  },
  {
    id: 'dielu-effects',
    label: '应用阴影与交互',
    description: '采用迭鹿的浮层阴影、控件光晕和过渡，保留背景与填充。',
    message: '已适配阴影、光晕与交互，保留当前背景和填充',
    variables: {
      light: dieluEffectsVariables('light'),
      dark: dieluEffectsVariables('dark'),
    },
  },
];

/** 仅撤回旧模板中未被手工修改的主色映射，后续品牌编辑交给公开色盘生成器。 */
export function releasePresetBrand(overrides: ThemePreset['variables']): void {
  for (const mode of ['light', 'dark'] as const) {
    const values = overrides[mode];
    for (const [name, value] of Object.entries(dieluPreset.variables[mode])) {
      if (
        /^(--semi-color-(primary|link|focus-border)|--studio-color-button-primary-)/.test(name) &&
        values[name] === value
      )
        delete values[name];
    }
    const focus = '--studio-dielu-focus-border-color';
    if (values[focus] === foreground[mode][focus]) delete values[focus];
  }
}
