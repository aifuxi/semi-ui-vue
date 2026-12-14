// 画布坐标以插画左上角为原点，关键帧单位为帧（30 fps）。
type Point = [number, number];
type Key = [frame: number, ...values: number[]];
const duration = 210;
const ink = '#161933';
const blue = '#3454fa';
const white = '#ffffff';

function fixed<T>(k: T) {
  return { a: 0, k };
}

function tween(...keys: Key[]) {
  return {
    a: 1,
    k: keys.map(([t, ...s]) => ({ t, s, i: { x: 0.55, y: 1 }, o: { x: 0.35, y: 0 } })),
  };
}

// Lottie 在加载时会把相对控制点改写为绝对坐标，各顶点不共享数组。
function path(v: Point[], closed = true, incoming?: Point[], outgoing?: Point[]) {
  const zeros = () => v.map(() => [0, 0]);
  return { ty: 'sh', ks: fixed({ c: closed, v, i: incoming ?? zeros(), o: outgoing ?? zeros() }) };
}

function rect(w: number, h: number, radius: number, x = 0, y = 0) {
  return { ty: 'rc', s: fixed([w, h]), p: fixed([x, y]), r: fixed(radius) };
}

function oval(x: number, y: number, w: number, h = w) {
  return { ty: 'el', s: fixed([w, h]), p: fixed([x, y]) };
}

function color(hex: string) {
  return fixed([1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1));
}

function paint(
  shape: ReturnType<typeof path | typeof oval | typeof rect>,
  fill?: string,
  stroke?: string,
  width = 4,
) {
  return {
    ty: 'gr',
    it: [
      shape,
      ...(stroke
        ? [{ ty: 'st', c: color(stroke), w: fixed(width), lc: 2, lj: 2, o: fixed(100) }]
        : []),
      ...(fill ? [{ ty: 'fl', c: color(fill), o: fixed(100) }] : []),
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

function layer(
  name: string,
  x: number,
  y: number,
  shapes: ReturnType<typeof paint>[],
  motion: {
    parent?: string;
    r?: number | ReturnType<typeof tween>;
    p?: ReturnType<typeof tween>;
    s?: ReturnType<typeof tween>;
    o?: ReturnType<typeof tween>;
  } = {},
) {
  const { r = 0, p = fixed([x, y, 0]), s = fixed([100, 100, 100]), o = fixed(100) } = motion;
  return {
    ty: 4,
    nm: name,
    sr: 1,
    ip: 0,
    op: duration,
    st: 0,
    ks: { o, r: typeof r === 'number' ? fixed(r) : r, p, a: fixed([0, 0, 0]), s },
    parent: motion.parent,
    shapes,
  };
}

// 每段三次贝塞尔曲线连接相邻的两个谷点，构成一个花瓣。
function blossom() {
  const polar = (angle: number, radius: number): Point => [
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
  ];
  const angles = Array.from({ length: 12 }, (_, i) => ((i + 0.5) * Math.PI) / 6);
  return path(
    angles.map((a) => polar(a, 106)),
    true,
    angles.map((a) => polar(a - 0.56, 38)),
    angles.map((a) => polar(a + 0.56, 38)),
  );
}

function star(points: number, outer: number, inner: number) {
  return path(
    Array.from({ length: points * 2 }, (_, i): Point => {
      const a = (Math.PI * i) / points;
      const radius = i % 2 ? inner : outer;
      return [Math.cos(a) * radius, Math.sin(a) * radius];
    }),
  );
}

function character() {
  const box = 139;
  const handles = [-box, box].flatMap((x) =>
    [-box, box].map((y) => paint(rect(14, 14, 0, x, y), white, blue, 3)),
  );
  const smile = path(
    [
      [-34, 36],
      [34, 36],
    ],
    false,
    [
      [0, 0],
      [-12, 34],
    ],
    [
      [12, 34],
      [0, 0],
    ],
  );
  return [
    ...handles,
    paint(rect(box * 2, box * 2, 0), undefined, blue, 2),
    paint(smile, undefined, white, 9),
    paint(blossom(), blue),
  ];
}

function eyes() {
  const blink = tween(
    ...[0, 43, 47, 51, 148, 152, 156, 210].map((t): Key => [
      t,
      100,
      t === 47 || t === 152 ? 5 : 100,
      100,
    ]),
  );
  const look = tween(
    [0, 9, 6, 0],
    [72, 9, 6, 0],
    [88, -10, 6, 0],
    [160, -10, 6, 0],
    [178, 9, 6, 0],
    [210, 9, 6, 0],
  );
  return [
    layer(
      '视线',
      0,
      0,
      [-29, 29].map((x) => paint(oval(x, 0, 24, 39), ink)),
      { p: look, parent: '眼睛' },
    ),
    layer(
      '眼睛',
      0,
      -15,
      [-29, 29].map((x) => paint(oval(x, 0, 54, 76), white)),
      { s: blink, parent: '选框' },
    ),
  ];
}

export function createHomeMotion() {
  // 光标按住右下角缩小选框，松开后回弹，再移到开关处切换状态。
  const pointer = path([
    [0, 0],
    [4, 72],
    [23, 54],
    [41, 85],
    [58, 75],
    [39, 45],
    [66, 41],
  ]);
  const cursor = tween(
    [0, 470, 330, 0],
    [16, 460, 330, 0],
    [42, 407, 292, 0],
    [62, 472, 339, 0],
    [78, 472, 339, 0],
    [110, 152, 311, 0],
    [120, 152, 311, 0],
    [141, 88, 324, 0],
    [150, 88, 324, 0],
    [162, 140, 336, 0],
    [198, 470, 330, 0],
    [210, 470, 330, 0],
  );
  const scale = tween(
    [0, 100, 100, 100],
    [16, 100, 100, 100],
    [42, 83, 83, 100],
    [56, 104, 104, 100],
    [68, 100, 100, 100],
    [210, 100, 100, 100],
  );
  const track = tween([0, 100], [111, 100], [120, 0], [149, 0], [158, 100], [210, 100]);
  const knob = tween(
    [0, 33, 0, 0],
    [111, 33, 0, 0],
    [123, -33, 0, 0],
    [149, -33, 0, 0],
    [161, 33, 0, 0],
    [210, 33, 0, 0],
  );
  const loop = path(
    [
      [46, 228],
      [121, 169],
      [76, 156],
      [188, 224],
      [494, 275],
      [588, 198],
    ],
    false,
    [
      [0, 0],
      [-8, 56],
      [25, -45],
      [-70, -26],
      [-74, 14],
      [-10, 43],
    ],
    [
      [36, 4],
      [9, -56],
      [-25, 45],
      [82, 30],
      [46, -9],
      [0, 0],
    ],
  );
  // Lottie 从前往后绘制，子图层用父级的局部坐标跟随选框和开关运动。
  const layers = [
    layer('指针', 0, 0, [paint(pointer, ink, white, 5)], { p: cursor, r: -8 }),
    layer('开关滑块', 0, 0, [paint(oval(0, 0, 49), white, ink, 3.5)], { p: knob, parent: '开关' }),
    layer('选中', 0, 0, [paint(rect(140, 73, 36), '#55e4ad', ink)], { o: track, parent: '开关' }),
    layer(
      '开关',
      118,
      314,
      [paint(rect(140, 73, 36), '#c6cbda', ink), paint(rect(140, 73, 36, 0, 6), ink)],
      { r: -12 },
    ),
    layer(
      '代码',
      475,
      122,
      [
        paint(
          path(
            [
              [-24, -15],
              [-42, 0],
              [-24, 15],
            ],
            false,
          ),
          undefined,
          ink,
          7,
        ),
        paint(
          path(
            [
              [24, -15],
              [42, 0],
              [24, 15],
            ],
            false,
          ),
          undefined,
          ink,
          7,
        ),
        paint(
          path(
            [
              [7, -21],
              [-7, 21],
            ],
            false,
          ),
          undefined,
          ink,
          7,
        ),
        paint(rect(128, 88, 16), '#ffda57', ink),
        paint(rect(128, 88, 16, 0, 6), ink),
      ],
      { r: tween([0, 13], [50, 6], [112, 13], [152, 17], [210, 13]) },
    ),
    ...eyes(),
    layer('选框', 300, 213, character(), {
      r: -9,
      s: scale,
      p: tween(
        [0, 300, 213, 0],
        [16, 300, 213, 0],
        [42, 273, 193, 0],
        [56, 306, 218, 0],
        [68, 300, 213, 0],
        [210, 300, 213, 0],
      ),
    }),
    layer('花火', 85, 67, [paint(star(8, 39, 17), '#ff6543')], {
      r: tween([0, 0], [105, 90], [210, 180]),
    }),
    layer('蓝星', 577, 163, [paint(star(4, 23, 6), blue)]),
    layer('橙星', 310, 399, [paint(star(4, 18, 5), '#ff794f')]),
    layer('轨迹', 0, 0, [paint(loop, undefined, '#838fc4', 2.5)]),
  ];
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: duration,
    w: 620,
    h: 450,
    assets: [],
    layers: layers.map((item, index) => ({
      ...item,
      ind: index + 1,
      parent: item.parent ? layers.findIndex((entry) => entry.nm === item.parent) + 1 : undefined,
    })),
  };
}
