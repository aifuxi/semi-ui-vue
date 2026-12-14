export const themes = [
  { value: 'solid', label: '填充' },
  { value: 'light', label: '浅色' },
  { value: 'outline', label: '描边' },
] as const;

export type Theme = (typeof themes)[number]['value'];
export const width = 560;
export const height = 408;
export const viewBox = `0 0 ${width} ${height}`;

// 组件、选框与光标共用设计坐标，缩放画布时仍能命中同一个控件。
export const boxes = {
  Rating: { x: 162, y: 60, w: 236, h: 56 },
  Switch: { x: 412, y: 60, w: 150, h: 56 },
  Slider: { x: 280, y: 158, w: 386, h: 54 },
  Button: { x: 426, y: 256, w: 152, h: 52 },
};
export type ComponentName = keyof typeof boxes;
export interface Sample {
  active: ComponentName;
  rating: number;
  checked: boolean;
  volume: number;
  theme: Theme;
}
export const initial: Sample = {
  active: 'Button',
  rating: 4,
  checked: true,
  volume: 60,
  theme: 'solid',
};
export const cursor = [
  [0, 0],
  [4, 43],
  [15, 32],
  [25, 51],
  [35, 46],
  [25, 27],
  [41, 25],
];
export const origin = [484, 269] as const;

type Step = {
  frame: number;
  x: number;
  y: number;
  change: Partial<Sample> & Pick<Sample, 'active'>;
  dragTo?: number;
};
const trackLeft = 151;
const trackWidth = 234;
const sliderX = (value: number) => trackLeft + (trackWidth * value) / 100;
export const trackStyle = {
  left: ((trackLeft - boxes.Slider.x + boxes.Slider.w / 2) / boxes.Slider.w) * 100 + '%',
  width: (trackWidth / boxes.Slider.w) * 100 + '%',
};
const dragFrames = 28;
const steps: Step[] = [
  { frame: 48, x: 238, y: 65, change: { active: 'Rating', rating: 5 } },
  { frame: 98, x: 438, y: 64, change: { active: 'Switch', checked: false } },
  { frame: 144, x: sliderX(60), y: 161, change: { active: 'Slider' }, dragTo: 86 },
  { frame: 218, x: 182, y: 263, change: { active: 'Button', theme: 'light' } },
  { frame: 265, x: 276, y: 263, change: { active: 'Button', theme: 'outline' } },
  { frame: 315, x: sliderX(86), y: 161, change: { active: 'Slider' }, dragTo: 60 },
  { frame: 389, x: 438, y: 64, change: { active: 'Switch', checked: true } },
  { frame: 439, x: 200, y: 65, change: { active: 'Rating', rating: 4 } },
  { frame: 489, x: 88, y: 263, change: { active: 'Button', theme: 'solid' } },
];
const duration = 540;

// 与 Lottie 的三次贝塞尔缓动一致，横向控制点为 1/3 和 2/3。
export function sampleAt(frame: number): Sample {
  const state = { ...initial };
  for (const step of steps) {
    // 选框先跟随光标移到目标，按下时才修改组件值。
    if (step.frame > frame) {
      if (frame >= step.frame - 10) state.active = step.change.active;
      break;
    }
    Object.assign(state, step.change);
    if (step.dragTo !== undefined) {
      const t = Math.min(1, (frame - step.frame) / dragFrames);
      state.volume = Math.round(state.volume + (step.dragTo - state.volume) * t * t * (3 - 2 * t));
    }
  }
  return state;
}

function fixed<T>(k: T) {
  return { a: 0, k };
}
function key(t: number, ...s: number[]) {
  return { t, s, i: { x: 2 / 3, y: 1 }, o: { x: 1 / 3, y: 0 } };
}
export function createHomeMotion() {
  // 移动至下一个控件时略带弧度，拖动滑块时保持水平。
  const depart = (frame: number, x: number, y: number) => ({
    ...key(frame, x, y, 0),
    to: [12, -24, 0],
    ti: [-12, -12, 0],
  });
  const positions = [key(0, ...origin, 0), depart(18, ...origin)];
  const scales = [key(0, 100, 100, 100)];
  const ripple = [];
  const opacity = [];
  const centers = [];
  for (const { frame, x, y, dragTo } of steps) {
    const end = frame + (dragTo === undefined ? 0 : dragFrames);
    const target = dragTo === undefined ? x : sliderX(dragTo);
    positions.push(key(frame - 5, x, y, 0), key(frame, x, y, 0));
    if (dragTo !== undefined) positions.push(key(end, target, y, 0));
    positions.push(depart(end + 16, target, y));
    scales.push(
      key(frame - 5, 100, 100, 100),
      key(frame, 78, 78, 100),
      key(end + 6, 100, 100, 100),
    );
    centers.push(key(frame, x, y, 0), key(frame + 14, x, y, 0));
    ripple.push(key(frame, 10, 10, 100), key(frame + 14, 140, 140, 100));
    opacity.push(key(frame - 1, 0), key(frame, 45), key(frame + 14, 0));
  }
  positions.push(key(duration, ...origin, 0));
  const zeros = () => cursor.map(() => [0, 0]);
  // SVG 实际着色交给 Semi 主题，保留 Lottie 格式需要的颜色占位。
  const paint = { c: fixed([0, 0, 0, 0]), o: fixed(100) };
  const layer = { ty: 4, sr: 1, ip: 0, op: duration, st: 0 };
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: duration,
    w: width,
    h: height,
    assets: [],
    layers: [
      {
        ...layer,
        ind: 1,
        ks: {
          p: { a: 1, k: positions },
          s: { a: 1, k: scales },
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
      {
        ...layer,
        ind: 2,
        ks: {
          p: { a: 1, k: centers },
          s: { a: 1, k: ripple },
          r: fixed(0),
          a: fixed([0, 0, 0]),
          o: { a: 1, k: opacity },
        },
        shapes: [
          { ty: 'el', s: fixed([38, 38]), p: fixed([0, 0]) },
          { ty: 'st', cl: 'click-ring', w: fixed(2), ...paint },
        ],
      },
    ],
  };
}
