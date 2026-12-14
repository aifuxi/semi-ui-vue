// 在同一坐标系生成 Lottie 路径，让各层玻璃的轮廓和高光始终贴合。
type Point = [number, number];
type Paint = string | string[];
const duration = 144;
const origin: Point = [0, 0];

function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

// Lottie 会就地把相对控制点转为绝对坐标，每个顶点需要独立的数组。
function path(vertices: Point[], tangents: Point[] = vertices.map(() => [0, 0])) {
  return {
    ty: 'sh',
    ks: { a: 0, k: { c: true, v: vertices, i: tangents.map(([x, y]) => [-x, -y]), o: tangents } },
  };
}

function surface(shape: ReturnType<typeof path>, paint: Paint, opacity = 100, width = 0) {
  const fill =
    typeof paint === 'string'
      ? {
          ty: width ? 'st' : 'fl',
          c: { a: 0, k: [...rgb(paint), 1] },
          w: { a: 0, k: width },
          lj: 2,
        }
      : {
          ty: 'gf',
          t: 1,
          s: { a: 0, k: [-194, -20] },
          e: { a: 0, k: [194, 20] },
          g: {
            p: paint.length,
            k: { a: 0, k: paint.flatMap((color, i) => [i / (paint.length - 1), ...rgb(color)]) },
          },
        };
  return {
    ty: 'gr',
    it: [
      shape,
      { ...fill, o: { a: 0, k: opacity } },
      {
        ty: 'tr',
        p: { a: 0, k: origin },
        a: { a: 0, k: origin },
        s: { a: 0, k: [100, 100] },
        r: { a: 0, k: 0 },
        o: { a: 0, k: 100 },
      },
    ],
  };
}

// 以切点构造等轴测圆角矩形，侧面在两端的竖直切线处收口。
function plate(y: number, depth = 0, scale = 1) {
  const vertices: Point[] = [
    [-194, 0],
    [-179, -14],
    [-26, -100],
    [26, -100],
    [179, -14],
    [194, 0],
    [194, depth],
    [179, 14 + depth],
    [26, 100 + depth],
    [-26, 100 + depth],
    [-179, 14 + depth],
    [-194, depth],
  ];
  const tangents: Point[] = [
    [0, -6],
    [10, -5.62],
    [16, -9],
    [16, 9],
    [10, 5.62],
    [0, 6],
    [0, 6],
    [-10, 5.62],
    [-16, 9],
    [-16, -9],
    [-10, -5.62],
    [0, -6],
  ];
  return path(
    vertices.map(([x, h]) => [x * scale, h * scale + y]),
    tangents.map(([x, h]) => [x * scale, h * scale]),
  );
}

function glass(face: Paint, edge: Paint) {
  return [
    surface(plate(0), '#ffffff', 94, 2),
    surface(plate(0), face, 96),
    surface(plate(3), '#ffffff', 46, 1),
    surface(plate(16), '#ffffff', 40, 1),
    surface(plate(0, 19), edge, 95),
    surface(plate(0, 21), '#4977df', 30),
  ];
}

function layer(
  name: string,
  x: number,
  y: number,
  lift: number,
  shapes: ReturnType<typeof surface>[],
) {
  const move = [y, y - lift, y].map((height, index) => ({
    t: (index * duration) / 2,
    s: [x, height, 0],
    i: { x: 0.58, y: 1 },
    o: { x: 0.42, y: 0 },
  }));
  return {
    ty: 4,
    nm: name,
    sr: 1,
    ip: 0,
    op: duration,
    st: 0,
    ks: {
      o: { a: 0, k: 100 },
      r: { a: 0, k: 0 },
      p: lift ? { a: 1, k: move } : { a: 0, k: [x, y, 0] },
      a: { a: 0, k: [0, 0, 0] },
      s: { a: 0, k: [100, 100, 100] },
    },
    shapes,
  };
}

function mark(y: number) {
  return path([
    [-99, y],
    [-39, y],
    [0, 39 + y],
    [39, y],
    [99, y],
    [0, 102 + y],
  ]);
}

export function createHomeMotion() {
  const layers = [
    layer('Vue', 310, 172, 19, [
      surface(
        path([
          [-69, -46],
          [-34, -46],
          [0, -10],
          [34, -46],
          [69, -46],
          [0, 26],
        ]),
        '#203654',
      ),
      surface(mark(-46), ['#048b9a', '#10b594', '#36e6ae', '#0dcfaf', '#069480']),
      surface(
        path([
          [-99, -46],
          [-99, -37],
          [0, 66],
          [0, 56],
        ]),
        '#159b91',
      ),
      surface(
        path([
          [0, 56],
          [0, 66],
          [99, -37],
          [99, -46],
        ]),
        '#00867c',
      ),
      surface(mark(-32), '#276dcc', 13),
      ...glass(
        ['#b7e4ff', '#f6ffff', '#f8ffff', '#daf5ff', '#95d7ff'],
        [
          '#479bff',
          '#bbeaff',
          '#e6ffff',
          '#8ed0ff',
          '#f6ffff',
          '#55bdff',
          '#68caff',
          '#419bef',
          '#a3e6ff',
        ],
      ),
    ]),
    layer('交互层', 310, 246, 4, [
      surface(plate(-26, 0, 0.8), '#205bd5', 24),
      ...glass(
        ['#39dacf', '#65f3ef', '#38daff', '#388aff'],
        ['#1688fc', '#42efff', '#6bffff', '#2de0ff', '#89faff', '#1375f7', '#31d2ff'],
      ),
    ]),
    layer('基础层', 310, 318, -9, [
      surface(plate(-24, 0, 0.8), '#221bc9', 32),
      ...glass(
        ['#889dff', '#5685ff', '#4535fb', '#6750fe'],
        ['#2538ee', '#5f80ff', '#6594ff', '#9eabff', '#3d2ade', '#4c49f7', '#746cff'],
      ),
    ]),
    layer('定位线', 310, 354, 0, [
      surface(plate(0, 0, 1.17), '#709ffb', 55, 1.2),
      surface(plate(0, 0, 1.06), '#96afff', 25),
    ]),
  ];
  return {
    v: '5.7.4',
    fr: 30,
    ip: 0,
    op: duration,
    w: 620,
    h: 500,
    assets: [],
    layers: layers.map((item, index) => ({ ...item, ind: index + 1 })),
  };
}
