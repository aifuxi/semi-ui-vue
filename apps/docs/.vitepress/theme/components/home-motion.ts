// 每隔 30 个单位取一个点。首帧与服务端的静态曲线使用同一组数据。
const series = [
  [106, 92, 95, 68, 62, 79, 72, 48, 53, 41, 21, 35, 43, 22, 10],
  [98, 108, 83, 89, 57, 65, 55, 32, 45, 68, 61, 30, 48, 22, 14],
  [105, 87, 76, 92, 68, 44, 67, 51, 63, 35, 19, 38, 32, 42, 25],
] as const;
const step = 30;
const height = 128;
const width = (series[0].length - 1) * step;
const duration = 240;
export const viewBox = `0 0 ${width} ${height}`;

// SVG 首帧和 Lottie 使用相同的切线，挂载时曲线不会跳动。
function spline(values: readonly number[]) {
  return values.map((y, i) => ({
    x: i * step,
    y,
    dy: ((values[i + 1] ?? y) - (values[i - 1] ?? y)) / 6,
  }));
}

function curve(values: readonly number[]) {
  return spline(values)
    .map(({ x, y, dy }, i, points) => {
      const previous = points[i - 1];
      if (!previous) return `M0 ${y}`;
      return `C${previous.x + step / 3} ${previous.y + previous.dy} ${x - step / 3} ${y - dy} ${x} ${y}`;
    })
    .join(' ');
}

export const firstLine = curve(series[0]);
export const firstArea = `${firstLine} L${width} ${height} H0 Z`;
export const comparison = curve([118, 104, 109, 94, 102, 91, 78, 89, 67, 81, 88, 64, 71, 52, 61]);

function fixed<T>(k: T) {
  return { a: 0, k };
}

function shape(values: readonly number[], area: boolean) {
  const points = spline(values);
  const v = points.map(({ x, y }) => [x, y]);
  const incoming = points.map(({ dy }, i) => (i === 0 ? [0, 0] : [-step / 3, -dy]));
  const outgoing = points.map(({ dy }, i) => (i === points.length - 1 ? [0, 0] : [step / 3, dy]));
  if (area) {
    v.push([width, height], [0, height]);
    incoming.push([0, 0], [0, 0]);
    outgoing.push([0, 0], [0, 0]);
  }
  return { v, c: area, i: incoming, o: outgoing };
}

function plot(area: boolean) {
  const frames = [...series, series[0]].map((values, index) => ({
    t: (index * duration) / series.length,
    s: [shape(values, area)],
    i: { x: 0.5, y: 1 },
    o: { x: 0.5, y: 0 },
  }));
  return {
    ty: 'gr',
    it: [
      { ty: 'sh', ks: { a: 1, k: frames } },
      // SVG 渲染器要求颜色占位值，实际填色和描边通过 cl 指定的类直接继承 Semi 主题。
      {
        ty: area ? 'fl' : 'st',
        cl: area ? 'trend-area' : 'trend-line',
        c: fixed([0, 0, 0, 0]),
        o: fixed(100),
        w: fixed(3),
        lj: 2,
        lc: 2,
      },
      {
        ty: 'tr',
        p: fixed([0, 0]),
        a: fixed([0, 0]),
        s: fixed([100, 100]),
        r: fixed(0),
        o: fixed(100),
      },
    ],
  };
}

export function createHomeMotion() {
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
        ty: 4,
        ind: 1,
        sr: 1,
        ip: 0,
        op: duration,
        st: 0,
        ks: {
          o: fixed(100),
          r: fixed(0),
          p: fixed([0, 0, 0]),
          a: fixed([0, 0, 0]),
          s: fixed([100, 100, 100]),
        },
        shapes: [plot(false), plot(true)],
      },
    ],
  };
}
