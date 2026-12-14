export const themes = [
  { value: 'solid', label: '填充' },
  { value: 'light', label: '浅色' },
  { value: 'outline', label: '描边' },
] as const;

export type Theme = (typeof themes)[number]['value'];
export const viewBox = '0 0 560 390';
export const cursor = [
  [0, 0],
  [4, 43],
  [15, 32],
  [25, 51],
  [35, 46],
  [25, 27],
  [41, 25],
];
export const origin = [382, 225];

// 每段从按钮移向下一个选项，按下后返回。Vue 示例和指针共用同一条时间轴。
const period = 96;
const click = 62;
const duration = period * themes.length;
export function themeAt(frame: number): Theme {
  const index = Math.floor((frame + period - click) / period) % themes.length;
  return themes[index]?.value ?? 'solid';
}

function fixed<T>(k: T) {
  return { a: 0, k };
}

function key(t: number, s: number[]) {
  return { t, s, i: { x: 0.6, y: 1 }, o: { x: 0.4, y: 0 } };
}

export function createHomeMotion() {
  const positions = themes.flatMap((_, i) => {
    const t = period * i;
    const target = [168 + ((i + 1) % themes.length) * 112, 61, 0];
    return [
      key(t + 32, [...origin, 0]),
      key(t + click - 4, target),
      key(t + click + 6, target),
      key(t + period, [...origin, 0]),
    ];
  });
  const scales = themes.flatMap((_, i) => {
    const t = period * i + click;
    return [key(t - 4, [100, 100, 100]), key(t, [78, 78, 100]), key(t + 5, [100, 100, 100])];
  });
  const zeros = () => cursor.map(() => [0, 0]);
  // SVG 的填充和描边用类名绑定主题变量，色值仅作 Lottie 格式占位。
  const paint = { c: fixed([0, 0, 0, 0]), o: fixed(100) };
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: duration,
    w: 560,
    h: 390,
    assets: [],
    layers: [
      {
        ty: 4,
        ind: 1,
        sr: 1,
        ip: 0,
        op: duration,
        st: 0,
        ks: {
          p: { a: 1, k: [key(0, [...origin, 0]), ...positions] },
          s: { a: 1, k: [key(0, [100, 100, 100]), ...scales, key(duration, [100, 100, 100])] },
          r: fixed(-9),
          a: fixed([0, 0, 0]),
          o: fixed(100),
        },
        shapes: [
          {
            ty: 'sh',
            ks: fixed({ c: true, v: cursor.map((point) => [...point]), i: zeros(), o: zeros() }),
          },
          { ty: 'st', cl: 'cursor-edge', w: fixed(3), lj: 2, ...paint },
          { ty: 'fl', cl: 'cursor-fill', ...paint },
        ],
      },
    ],
  };
}
