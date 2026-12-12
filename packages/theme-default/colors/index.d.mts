import type { ColorMode, ColorPalette } from './palette.mjs';
export { generateColorScale, generateColorPalette } from './palette.mjs';
export type {
  ColorMode,
  ColorScale,
  ColorPalette,
  ColorPaletteName,
  ColorGenerationOptions,
} from './palette.mjs';

/** 可以直接序列化为 JSON 的双模式主题；RGB 色盘与语义变量保持 Semi 格式。 */
export interface ColorTheme {
  readonly version: 1;
  readonly brand: string;
  readonly palette: Readonly<{ light: ColorPalette; dark: ColorPalette }>;
  readonly variables: Readonly<{
    light: Readonly<Record<string, string>>;
    dark: Readonly<Record<string, string>>;
  }>;
}

export function createColorTheme(options: {
  /** 整盘品牌色须为非零饱和度的不透明 #RGB 或 #RRGGBB。 */
  brand: string;
  /** 指定 DSM 编辑品牌时所在模式，另一模式反转色阶。省略时仍分别生成两套色盘。 */
  sourceMode?: ColorMode;
}): ColorTheme;

/** 调用方明确选择全局或局部模式边界；返回普通 CSS，不访问 DOM 或注入样式。 */
export function colorThemeToCss(
  theme: ColorTheme,
  options: { selectors: { light: string; dark: string } },
): string;
