/* 章页演示的登记表：标题、提示、滑块与加载器都在这里，
   讲义页只写 demoOf('motion') 一句，不重复抄参数。 */

/* 振1 的四块板共用一张参数表，各自只换 mode（vib1.js 按档分画）。 */
const VIB1 = {
  title: '简谐运动：弹簧振子、参考圆与 x–t 曲线',
  intro: "改变初相，观察物块从哪里出发；经过平衡位置时比较位移和速率。",
  observation: { instrument: true, heading: "振子读数", formula: ["x=A\\cos(\\omega t+\\varphi_0)"], plain: "振子读数" },
  params: [
    { k: 'A', label: '振幅 A', name: "振幅", symbol: "A", tone: 'indigo', min: 0.2, max: 0.8, step: 0.05, value: 0.4, unit: 'm', texUnit: "m" },
    { k: 'k', label: '劲度系数 k', name: "劲度系数", symbol: "k", tone: 'orange', min: 5, max: 30, step: 1, value: 20, unit: 'N/m', texUnit: "N/m" },
    { k: 'm', label: '物块质量 m', name: "物块质量", symbol: "m", tone: 'green', min: 0.4, max: 2, step: 0.1, value: 1, unit: 'kg', texUnit: "kg" },
    { k: 'phi', label: '初相 φ₀', name: "初相", symbol: "\\varphi_0", tone: 'purple', min: 0, max: 360, step: 15, value: 0, unit: '°', texUnit: "{}^\\circ" },
  ],
  load: () => import('./vib1.js'),
};

/* 振2 的两块板同样共用一张参数表，各自只换 mode（vib2.js 按档分画）。 */
const VIB2 = {
  title: '单摆：重力的分解与 θ–t 曲线',
  intro: "改变摆长，比较摆球再次到达同侧端点所用的时间。",
  observation: { instrument: true, heading: "摆角与周期", formula: ["T\\approx2\\pi\\sqrt{L/g}"], plain: "摆角与周期" },
  params: [
    { k: 'L', label: '摆长 L', name: "摆长", symbol: "L", tone: 'indigo', min: 0.3, max: 2, step: 0.05, value: 1, unit: 'm', texUnit: "m" },
    { k: 'm', label: '摆球质量 m', name: "摆球质量", symbol: "m", tone: 'orange', min: 0.1, max: 1, step: 0.05, value: 0.2, unit: 'kg', texUnit: "kg" },
    { k: 'th0', label: '摆角振幅 θ₀', name: "摆角振幅", symbol: "\\theta_0", tone: 'green', min: 4, max: 30, step: 1, value: 12, unit: '°', texUnit: "{}^\\circ" },
    { k: 'g', label: '重力加速度 g', name: "重力加速度", symbol: "g", tone: 'purple', min: 4, max: 15, step: 0.1, value: 9.8, unit: 'm/s²', texUnit: "m/s^2" },
  ],
  load: () => import('./vib2.js'),
};

/* 波2 的三块板共用一张参数表，各自只换 mode（wave2.js 按档分画）：
   图像档两张图上下摞、要加高；叠加档与驻波档都是单幅大图，不加高。 */
const WAVE2 = {
  title: '波形图、振动图与两列波叠加',
  intro: '切换波形、叠加与驻波，比较同一质点在各时刻的位移。',
  observation: { instrument: true, heading: '波动读数', formula: [], plain: '随装置参数更新' },
  modes: [
    { k: 'graph', label: '波形图与振动图' },
    { k: 'add', label: '波的叠加' },
    { k: 'stand', label: '驻波' },
  ],
  tall: true,
  params: [
    { k: 'A', label: '振幅 A', name: '振幅', symbol: "A", tone: 'orange', min: 0.04, max: 0.12, step: 0.01, value: 0.08, unit: 'm', texUnit: "m" },
    { k: 'f', label: '频率 f', name: '频率', symbol: "f", tone: 'purple', min: 0.6, max: 1.6, step: 0.05, value: 0.8, unit: 'Hz', texUnit: "Hz", modes: ['graph', 'stand'] },
    { k: 'v', label: '波速 v', name: '波速', symbol: "v", tone: 'green', min: 0.8, max: 2.4, step: 0.1, value: 1.4, unit: 'm/s', texUnit: "m/s" },
    { k: 'xp', label: '查看点 P', name: '探针位置', symbol: "x_P", tone: 'indigo', min: 0.5, max: 5.5, step: 0.5, value: 3, unit: 'm', texUnit: "m", modes: ['graph'] },
  ],
  load: () => import('./wave2.js'),
};

/* 波3 的三块板同样共用一张参数表，各自只换 mode（wave3.js 按档分画）。
   干涉档与衍射档共用波长滑块，多普勒档只用声源速度，每档都是单幅大图。 */
const WAVE3 = {
  title: '干涉、衍射与多普勒效应',
  intro: '切换波源与挡板，观察相邻波峰的间距以及波面传播方向。',
  observation: { instrument: true, heading: '波动读数', formula: [], plain: '随装置参数更新' },
  modes: [
    { k: 'interf', label: '干涉' },
    { k: 'diff', label: '衍射' },
    { k: 'doppler', label: '多普勒效应' },
  ],
  params: [
    { k: 'lam', label: '波长 λ', name: '波长', symbol: "\\lambda", tone: 'green', min: 0.3, max: 0.9, step: 0.05, value: 0.5, unit: 'm', texUnit: "m", modes: ['interf', 'diff'] },
    { k: 'd', label: '两波源间距 d', name: '两波源间距', symbol: "d", tone: 'indigo', min: 0.8, max: 2.4, step: 0.1, value: 1.4, unit: 'm', texUnit: "m", modes: ['interf'] },
    { k: 'aw', label: '缝宽 a', name: '缝宽', symbol: "a", tone: 'indigo', min: 0.1, max: 0.9, step: 0.05, value: 0.4, unit: 'm', texUnit: "m", modes: ['diff'] },
    { k: 'vs', label: '声源速度 v', name: '声源速度', symbol: "u", tone: 'indigo', min: 0, max: 1.2, step: 0.1, value: 0.6, unit: 'm/s', texUnit: "m/s", modes: ['doppler'] },
  ],
  load: () => import('./wave3.js'),
};

/* 振3 的四块板同样共用一张参数表，各自只换 mode（vib3.js 按档分画）。
   三种阻尼那块板的三条曲线按 b_c 现算，阻尼系数那根滑块在那里收起。 */
const VIB3 = {
  title: '阻尼振动与受迫振动：振幅的衰减与共振曲线',
  intro: "增大阻尼，观察相邻峰值和振幅包络的变化。",
  observation: { instrument: true, heading: "衰减读数", formula: ["\\beta=b/(2m)"], plain: "衰减读数" },
  params: [
    { k: 'k', label: '劲度系数 k', name: "劲度系数", symbol: "k", tone: 'indigo', min: 5, max: 100, step: 5, value: 20, unit: 'N/m', texUnit: "N/m" },
    { k: 'b', label: '阻尼系数 b', name: "阻尼系数", symbol: "b", tone: 'orange', min: 0.8, max: 8, step: 0.1, value: 1.6, unit: 'N·s/m', texUnit: "N\\,s/m", modes: ['damp', 'drive', 'reson'] },
    { k: 'Ad', label: '驱动端振幅 A', name: "驱动端振幅", symbol: "A", tone: 'green', min: 0.02, max: 0.12, step: 0.005, value: 0.05, unit: 'm', texUnit: "m", modes: ['drive'] },
    { k: 'fd', label: '驱动力频率 f', name: "驱动力频率", symbol: "f", tone: 'purple', min: 0.1, max: 2.5, step: 0.05, value: 0.5, unit: 'Hz', texUnit: "Hz", modes: ['drive', 'reson'] },
  ],
  load: () => import('./vib3.js'),
};

function midpointDemo(horizontal) {
  const params = [
    {k: 't', name: '观察时刻', symbol: 't', tone: 'green', texUnit: 's', min: .5, max: 2, step: .1, value: 1.4, unit: 's'},
    {k: 'v0', name: '初速', symbol: 'v_0', tone: 'orange', texUnit: 'm/s', min: 6, max: 16, step: .2, value: 9.8, unit: 'm/s'},
  ];
  if (!horizontal) params.push({k: 'th', name: '抛角', symbol: '\\theta', tone: 'indigo', texUnit: '{}^\\circ', min: 0, max: 65, step: 1, value: 35, unit: '°'});
  return {
    tall: true,
    title: horizontal ? '平抛的反向延长线与水平位移中点' : '斜抛的速度反向延长线与相似三角形',
    intro: '拖动观察时刻，将小球 P 的速度沿虚线反向延长到 M，再按颜色对照两幅图的三条对应边。',
    observation: {instrument: true, heading: '两组三边', formula: ['OM=MA', 'MA/v_0=AP/(gt)=MP/v=t/2'], plain: 'OM = MA，三组对应边的比值均为 t/2'},
    params,
    presets: horizontal ? [
      {label: '半秒', params: {t: .5}}, {label: '一秒', params: {t: 1}}, {label: '两秒', params: {t: 2}},
    ] : [
      {label: '上升段', params: {th: 60, v0: 9.8, t: .5}},
      {label: '最高点', params: {th: 30, v0: 9.8, t: .5}},
      {label: '下降段', params: {th: 35, v0: 9.8, t: 1.4}},
    ],
    load: () => import('./projectile-midpoint.js'),
  };
}

export const DEMOS = {
  flatmidpoint: midpointDemo(true),
  obliquemidpoint: midpointDemo(false),
  motion: {
    title: '位移与路程：来回走一趟',
    intro: '看轨道上的光点往返一次：去程时，位移实线与路程虚线重合。折返后，实线随光点回到零，虚线继续上升，记下往返的总长度。',
    observation: { instrument: true, formula: ['\\Delta x=x-x_0', 's\\ge|\\Delta x|'], plain: 'Δx = x − x₀，s ≥ |Δx|' },
    presets: [
      { label: '看折返点', time: p => p.T },
      { label: '回到起点', time: p => 2*p.T },
    ],
    params: [
      { k: 'v', label: '速率 v', name: '速率', symbol: 'v', tone: 'green', texUnit: 'm/s', min: 0.5, max: 3, step: 0.1, value: 1.5, unit: 'm/s' },
      { k: 'T', label: '折返时刻 T', name: '折返时刻', symbol: 'T', tone: 'indigo', texUnit: 's', min: 1, max: 4, step: 0.1, value: 3, unit: 's' },
    ],
    load: () => import('./motion.js'),
  },

  vgraph: {
    title: 'x-t 图与 v-t 图：切线斜率、图线斜率与面积',
    intro: '定格转向时，对照位置图的水平切线和速度图的零点。再定格在第四秒，比较两块阴影的面积。',
    observation: {
      instrument: true, formula: ['\\Delta x=S_+ + S_-', 's=S_+ + |S_-|'],
      plain: 'Δx = S₊ + S₋，s = S₊ + |S₋|',
    },
    tall: true,
    params: [
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 0, max: 8, step: 0.1, value: 2, unit: 'm/s' },
      { k: 'a', label: '加速度 a', name: '加速度', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: -3, max: 3, step: 0.1, value: 1, unit: 'm/s²' },
    ],
    presets: [
      { label: '观察掉头', params: { v0: 2, a: -1 } },
      { label: '定格转向', params: { v0: 2, a: -1 }, time: 2 },
      { label: '定格 4 秒', params: { v0: 2, a: -1 }, time: 4 },
    ],
    load: () => import('./vgraph.js'),
  },

  accel: {
    title: '加速度的方向：与速度同号才加速',
    intro: '点「定格转向」，速度箭头缩为零，加速度仍指向左方。再点「转向之后」，两支箭头都朝左，小车向左越走越快。',
    observation: { instrument: true, formula: ['v=v_0+at', '\\Delta x=\\tfrac{1}{2}(v_0+v)t'], plain: 'v = v₀ + at，Δx = (v₀ + v)t / 2' },
    presets: [
      { label: '定格转向', params: { v0: 6, a: -2 }, time: 3 },
      { label: '转向之后', params: { v0: 6, a: -2 }, time: 4 },
      { label: '匀速对照', params: { v0: 3, a: 0 }, time: 3 },
    ],
    params: [
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: -4, max: 8, step: 0.01, value: 6, unit: 'm/s' },
      { k: 'a', label: '加速度 a', name: '加速度', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: -4, max: 4, step: 0.01, value: -2, unit: 'm/s²' },
    ],
    load: () => import('./accel.js'),
  },

  uniform: {
    title: 'x-t 图与三个基本式',
    intro: '改变初速度或加速度，沿位置曲线观察切线怎样转动。在同一时刻比较下方两个速度平方差读数。',
    observation: { instrument: true, formula: ['v=v_0+at', 'v^2-v_0^2=2a\\Delta x'], plain: 'v = v₀ + at，v² − v₀² = 2aΔx' },
    presets: [
      { label: '匀速对照', params: { v0: 2, a: 0 } },
      { label: '匀加速', params: { v0: 2, a: 1.5 } },
      { label: '减速转向', params: { v0: 4, a: -2 } },
    ],
    params: [
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 0, max: 10, step: 0.1, value: 2, unit: 'm/s' },
      { k: 'a', label: '加速度 a', name: '加速度', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: -2, max: 4, step: 0.1, value: 1.5, unit: 'm/s²' },
    ],
    load: () => import('./uniform.js'),
  },

  tape: {
    tall: true,
    title: '纸带与逐差公式',
    intro: '相邻计数点间隔相同。比较前后三段纸带的长度，再用速度图的斜率核对逐差法测得的加速度。',
    observation: { instrument: true, heading: '纸带数据', formula: ['s_{i+1}-s_i=aT_0^2'], plain: '相邻段长之差 = aT₀²' },
    presets: [
      { label: '从静止开始', params: { v0: 0, a: 1.2 } },
      { label: '增大初速', params: { v0: 2, a: 1.2 } },
      { label: '增大加速度', params: { v0: 0, a: 4 } },
    ],
    params: [
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 0, max: 2, step: 0.05, value: 0.5, unit: 'm/s' },
      { k: 'a', label: '加速度 a', name: '加速度', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: 0.5, max: 4, step: 0.1, value: 1.2, unit: 'm/s²' },
    ],
    load: () => import('./tape.js'),
  },

  freefall: {
    tall: true,
    title: '自由落体与竖直上抛',
    intro: '选「一起看」，让两球从同一高度出发。橙球在最高点的速度为零，两条速度线的斜率仍相同。',
    observation: { instrument: true, formula: ['y=H+v_0t-\\tfrac12gt^2', 'v=v_0-gt'], plain: 'y = H + v₀t − gt²/2，v = v₀ − gt' },
    modes: [
      { k: 'free', label: '自由落体' },
      { k: 'up', label: '竖直上抛' },
      { k: 'both', label: '一起看' },
    ],
    params: [
      { k: 'H', label: '初始高度 H', name: '初始高度', symbol: 'H', tone: 'indigo', texUnit: 'm', min: 0, max: 30, step: 1, value: 5, unit: 'm' },
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 0, max: 15, step: 0.5, value: 8, unit: 'm/s', modes: ['up', 'both'] },
      { k: 'g', label: '重力加速度 g', name: '重力加速度', symbol: 'g', tone: 'orange', texUnit: 'm/s^2', min: 4, max: 15, step: 0.1, value: 9.8, unit: 'm/s²' },
    ],
    load: () => import('./freefall.js'),
  },

  chase: {
    title: '追及与相遇：速度相等时距离最大',
    intro: '先比较两条位置曲线的斜率，再找交点。后车初速较小时，斜率相等标记最大间距，位置相等标记相遇。',
    observation: { instrument: true, formula: ['d=x_1-x_2'], plain: '间距 = 前车位置 − 后车位置' },
    presets: [
      { label: '后车慢起步', params: { v1: 6, v2: 0 } },
      { label: '同速起步', params: { v1: 6, v2: 6 } },
      { label: '后车快起步', params: { v1: 6, v2: 8 } },
    ],
    params: [
      { k: 'v1', label: '前车速度 v1', name: '前车速度', symbol: 'v_1', tone: 'green', texUnit: 'm/s', min: 3, max: 9, step: 0.5, value: 6, unit: 'm/s' },
      { k: 'v2', label: '后车初速 v2', name: '后车初速', symbol: 'v_2', tone: 'green', texUnit: 'm/s', min: 0, max: 8, step: 0.5, value: 0, unit: 'm/s' },
      { k: 'a', label: '后车加速度 a', name: '后车加速度', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: 1, max: 5, step: 0.1, value: 2, unit: 'm/s²' },
      { k: 'd0', label: '初始间距 d0', name: '初始间距', symbol: 'd_0', tone: 'indigo', texUnit: 'm', min: 5, max: 25, step: 1, value: 12, unit: 'm' },
    ],
    load: () => import('./chase.js'),
  },

  hooke: {
    tall: true,
    title: '挂在弹簧下的物块：弹力与重力',
    intro: '缓慢降低悬挂物块，观察弹力随伸长量增加。弹力直线与重力水平线的交点给出静止悬挂的位置。',
    observation: { instrument: true, heading: '弹簧数据', formula: ['F=kx', 'x_{\\rm eq}=mg/k'], plain: 'F = kx，平衡伸长量 = mg/k' },
    presets: [
      { label: '基准弹簧', params: { k: 60, m: 0.8 } },
      { label: '弹簧变硬', params: { k: 120, m: 0.8 } },
      { label: '质量加倍', params: { k: 60, m: 1.6 } },
    ],
    params: [
      { k: 'k', label: '劲度系数 k', name: '劲度系数', symbol: 'k', tone: 'indigo', texUnit: 'N/m', min: 20, max: 160, step: 5, value: 60, unit: 'N/m' },
      { k: 'm', label: '物块质量 m', name: '物块质量', symbol: 'm', tone: 'indigo', texUnit: 'kg', min: 0.2, max: 2, step: 0.1, value: 0.8, unit: 'kg' },
    ],
    load: () => import('./hooke.js'),
  },

  friction: {
    tall: true,
    title: '静摩擦、滑动摩擦与最大静摩擦',
    intro: '逐步增大拉力，观察摩擦力曲线何时转为水平。本图取最大静摩擦力等于滑动摩擦力，便于比较起动前后。',
    observation: { instrument: true, heading: '受力与运动', formula: ['f_{\\max}=\\mu N', 'ma=F-f'], plain: '最大静摩擦力 = μN，ma = F − f' },
    presets: [
      { label: '静止平衡', params: { F: 3, mu: 0.3, m: 2 } },
      { label: '开始滑动', params: { F: 6, mu: 0.3, m: 2 } },
      { label: '加大拉力', params: { F: 12, mu: 0.3, m: 2 } },
    ],
    params: [
      { k: 'F', label: '水平拉力 F', name: '水平拉力', symbol: 'F', tone: 'orange', texUnit: 'N', min: 0, max: 20, step: 0.5, value: 8, unit: 'N' },
      { k: 'mu', label: '动摩擦因数 μ', name: '动摩擦因数', symbol: '\\mu', tone: 'indigo', texUnit: '', min: 0.05, max: 0.6, step: 0.01, value: 0.3 },
      { k: 'm', label: '物块质量 m', name: '物块质量', symbol: 'm', tone: 'indigo', texUnit: 'kg', min: 1, max: 5, step: 0.5, value: 2, unit: 'kg' },
    ],
    load: () => import('./friction.js'),
  },

  forceadd: {
    tall: true,
    title: '两个共点力的合成与平衡',
    intro: '固定两支分力的大小，拖动夹角，观察绿色合力箭头的长度与标尺上的光点。切换同向和反向，比较合力能取到的两个端点。',
    observation: { instrument: true, heading: '受力数据', formula: ['F^2=F_1^2+F_2^2+2F_1F_2\\cos\\theta', '|F_1-F_2|\\le F\\le F_1+F_2'], plain: 'F² = F₁² + F₂² + 2F₁F₂ cos θ，|F₁ − F₂| ≤ F ≤ F₁ + F₂' },
    presets: [
      { label: '同向最大', params: { th: 0 } },
      { label: '垂直', params: { th: 90 } },
      { label: '反向最小', params: { th: 180 } },
    ],
    params: [
      { k: 'F1', label: '分力 F1', name: '分力', symbol: 'F_1', tone: 'indigo', texUnit: 'N', min: 1, max: 10, step: 0.5, value: 6, unit: 'N' },
      { k: 'F2', label: '分力 F2', name: '分力', symbol: 'F_2', tone: 'orange', texUnit: 'N', min: 1, max: 10, step: 0.5, value: 4, unit: 'N' },
      { k: 'th', label: '两力夹角 θ', name: '两力夹角', symbol: '\\theta', tone: 'orange', texUnit: '{}^\\circ', min: 0, max: 180, step: 1, value: 60, unit: '°' },
    ],
    load: () => import('./forceadd.js'),
  },

  splitforce: {
    tall: true,
    title: '斜面上重力按效果分解',
    intro: '增大斜面倾角，观察重力沿斜面与垂直斜面的分量。两条曲线相交时，两支分量恰好等长。',
    observation: { instrument: true, heading: '受力数据', formula: ['G_\\parallel=mg\\sin\\theta', 'G_\\perp=mg\\cos\\theta'], plain: '沿面分量 = mg sin θ，法向分量 = mg cos θ' },
    presets: [
      { label: '缓坡', params: { th: 15 } },
      { label: '分量相等', params: { th: 45 } },
      { label: '陡坡', params: { th: 75 } },
    ],
    params: [
      { k: 'm', label: '物块质量 m', name: '物块质量', symbol: 'm', tone: 'indigo', texUnit: 'kg', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'kg' },
      { k: 'th', label: '倾角 θ', name: '倾角', symbol: '\\theta', tone: 'orange', texUnit: '{}^\\circ', min: 10, max: 80, step: 1, value: 30, unit: '°' },
    ],
    load: () => import('./splitforce.js'),
  },

  newton1: {
    title: '伽利略斜面：维持运动不需要力',
    intro: '保持释放高度相同，依次选择陡坡、缓坡和水平面。比较小球恢复原高度需要走多远，以及放平后等时点距怎样变化。',
    observation: { instrument: true, formula: ['\\Delta E_{\\rm k}=-mg\\Delta y'], plain: '动能变化量 = −mgΔy' },
    modes: [
      { k: 'steep', label: '陡坡 45°' },
      { k: 'gentle', label: '缓坡 20°' },
      { k: 'flat', label: '水平面 0°' },
    ],
    params: [
      { k: 'H', label: '释放高度 H', name: '释放高度', symbol: 'H', tone: 'indigo', texUnit: 'm', min: 0.6, max: 3, step: 0.1, value: 1.5, unit: 'm' },
    ],
    load: () => import('./newton1.js'),
  },

  newton2: {
    tall: true,
    title: '牛顿第二定律：拉力、质量与加速度',
    intro: '先保持质量不变，把拉力加倍；再回到基准，把质量加倍。比较三次速度图的斜率和同一时刻的小车位移。',
    observation: { instrument: true, formula: ['a=F/m', '\\Delta x=\\tfrac12at^2'], plain: 'a = F/m，Δx = at²/2' },
    presets: [
      { label: '基准小车', params: { F: 4, m: 2 } },
      { label: '拉力加倍', params: { F: 8, m: 2 } },
      { label: '质量加倍', params: { F: 4, m: 4 } },
    ],
    params: [
      { k: 'F', label: '拉力 F', name: '拉力', symbol: 'F', tone: 'orange', texUnit: 'N', min: 1, max: 10, step: 0.5, value: 4, unit: 'N' },
      { k: 'm', label: '质量 m', name: '质量', symbol: 'm', tone: 'indigo', texUnit: 'kg', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'kg' },
    ],
    load: () => import('./newton2.js'),
  },

  newton3: {
    title: '牛顿第三定律：一对作用力与反作用力',
    intro: '先看接触处的两支箭头各画在哪个物块上，再比较下方的受力图。改变质量分配，观察接触力和共同加速度。',
    observation: { instrument: true, heading: '受力与运动', formula: ['a=F/(m_A+m_B)', 'N=m_Ba'], plain: 'a = F/(mA + mB)，N = mB a' },
    presets: [
      { label: '等质量', params: { mA: 2, mB: 2 } },
      { label: '前块较轻', params: { mA: 3, mB: 1 } },
      { label: '前块较重', params: { mA: 1, mB: 3 } },
    ],
    params: [
      { k: 'F', label: '推力 F', name: '推力', symbol: 'F', tone: 'orange', texUnit: 'N', min: 2, max: 20, step: 0.5, value: 8, unit: 'N' },
      { k: 'mA', label: 'A 的质量', name: 'A 的质量', symbol: 'm_A', tone: 'indigo', texUnit: 'kg', min: 0.5, max: 4, step: 0.1, value: 2, unit: 'kg' },
      { k: 'mB', label: 'B 的质量', name: 'B 的质量', symbol: 'm_B', tone: 'indigo', texUnit: 'kg', min: 0.5, max: 4, step: 0.1, value: 1, unit: 'kg' },
    ],
    load: () => import('./newton3.js'),
  },

  newton4: {
    tall: true,
    title: '超重与失重：视重 N = m(g+a)',
    intro: '观察电梯起步和制动时的秤示数。切换上行与下行，对照加速度箭头的方向，判断秤示数何时超过重力。',
    observation: { instrument: true, heading: '升降数据', formula: ['N-mg=ma'], plain: '取向上为正，N − mg = ma' },
    modes: [
      { k: 'up', label: '电梯上行' },
      { k: 'down', label: '电梯下行' },
    ],
    params: [
      { k: 'm', label: '质量 m', name: '质量', symbol: 'm', tone: 'indigo', texUnit: 'kg', min: 0.5, max: 5, step: 0.1, value: 2, unit: 'kg' },
      { k: 'a', label: '加速度大小 a', name: '加速度大小', symbol: 'a', tone: 'orange', texUnit: 'm/s^2', min: 0, max: 9.8, step: 0.2, value: 2, unit: 'm/s²' },
    ],
    load: () => import('./newton4.js'),
  },

  proj1: {
    tall: true,
    title: '小船渡河：船头方向与对地航线',
    intro: '保持船头方向和船速不变，比较静水与流水中的航迹。水流改变沿岸位移，两次到达对岸的时刻相同。',
    observation: { instrument: true, formula: ['T=D/(v_{\\rm b}\\sin\\theta)'], plain: '渡河时间 = 河宽 / 垂岸分速度' },
    presets: [
      { label: '静水对照', params: { vb: 3, vw: 0, th: 60 } },
      { label: '顺流漂移', params: { vb: 3, vw: 2, th: 60 } },
      { label: '抵达正对岸', params: { vb: 3, vw: 1.5, th: 120 } },
      { label: '船头垂岸', params: { vb: 3, vw: 2, th: 90 } },
    ],
    params: [
      { k: 'vb', label: '船速 v船', name: '船速', symbol: 'v_{b}', tone: 'orange', texUnit: 'm/s', min: 1, max: 4, step: 0.5, value: 3, unit: 'm/s' },
      { k: 'vw', label: '水速 v水', name: '水速', symbol: 'v_{w}', tone: 'indigo', texUnit: 'm/s', min: 0, max: 3, step: 0.5, value: 1.5, unit: 'm/s' },
      { k: 'th', label: '船头偏角 θ', name: '船头偏角', symbol: '\\theta', tone: 'orange', texUnit: '{}^\\circ', min: 30, max: 150, step: 5, value: 60, unit: '°' },
    ],
    load: () => import('./proj1.js'),
  },

  ropeboat: {
    tall: true,
    title: '岸上拉船：绳速与船速',
    intro: '滑轮固定，船沿水面靠岸。保持收绳速率，观察绳的倾角增大时，速度三角形的哪条边保持不变。',
    observation: {instrument: true, heading: '收绳数据', formula: ['u=v\\cos\\theta'], plain: '沿绳分速 u = v cos θ'},
    presets: [
      {label: '距岸 12 m', params: {gap: 12}},
      {label: '距岸 4 m', params: {gap: 4}},
    ],
    params: [
      {k: 'u', name: '收绳速率', symbol: 'u', tone: 'orange', texUnit: 'm/s', min: .5, max: 2, step: .1, value: 1, unit: 'm/s'},
      {k: 'H', name: '滑轮高度差', symbol: 'h', tone: 'indigo', texUnit: 'm', min: 2, max: 6, step: .5, value: 4, unit: 'm'},
      {k: 'gap', name: '初始岸距', symbol: 'x_0', tone: 'green', texUnit: 'm', min: 4, max: 12, step: .5, value: 8, unit: 'm'},
    ],
    load: () => import('./ropeboat.js'),
  },

  proj2: {
    tall: true,
    title: '平抛运动：水平匀速与竖直自由落体的合成',
    intro: '沿等时位置点看：水平间距相等，竖直间距逐渐增大。固定高度只改水平初速，比较落地时刻和水平射程。',
    observation: { instrument: true, formula: ['x=v_0t', 'y=\\tfrac12gt^2'], plain: 'x = v₀t，向下位移 y = gt²/2' },
    presets: [
      { label: '基准平抛', params: { v0: 6, h: 10 } },
      { label: '初速加倍', params: { v0: 12, h: 10 } },
      { label: '高度加倍', params: { v0: 6, h: 20 } },
    ],
    params: [
      { k: 'v0', label: '水平初速 v0', name: '水平初速', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 2, max: 15, step: 1, value: 8, unit: 'm/s' },
      { k: 'h', label: '抛出高度 h', name: '抛出高度', symbol: 'h', tone: 'indigo', texUnit: 'm', min: 1, max: 30, step: 1, value: 20, unit: 'm' },
    ],
    load: () => import('./proj2.js'),
  },

  proj3: {
    tall: true,
    title: '斜抛运动：射程随抛射角的变化',
    intro: '以相同初速比较 30° 和 60° 两条轨迹。落点重合，最高点和飞行时间不同；再选 45° 比较射程。',
    observation: { instrument: true, formula: ['R=v_0^2\\sin(2\\theta)/g'], plain: '同高度起落时，R = v₀² sin(2θ)/g' },
    presets: [
      { label: '低角 30°', params: { th: 30 } },
      { label: '最远 45°', params: { th: 45 } },
      { label: '高角 60°', params: { th: 60 } },
    ],
    params: [
      { k: 'v0', label: '初速度 v0', name: '初速度', symbol: 'v_0', tone: 'green', texUnit: 'm/s', min: 5, max: 30, step: 1, value: 15, unit: 'm/s' },
      { k: 'th', label: '抛射角 θ', name: '抛射角', symbol: '\\theta', tone: 'orange', texUnit: '{}^\\circ', min: 5, max: 85, step: 1, value: 45, unit: '°' },
    ],
    load: () => import('./proj3.js'),
  },

  oblique: {
    tall: true,
    title: '斜坡上的抛球：沿坡与竖直的斜交分解',
    intro: '小球从坡面抛出。追踪竖直虚线的长度，比较它最长的时刻和小球离开、返回坡面的时刻。',
    observation: {instrument: true, heading: '斜交分解', formula: ['s=ut', 'z=wt-gt^2/2'], plain: '沿坡位移 s = ut，竖直间距 z = wt − gt²/2'},
    presets: [
      {label: '水平地面', params: {beta: 0, delta: 45}},
      {label: '上坡抛球', params: {beta: 20, delta: 25}},
      {label: '定格最大间距', time: p => p.v0*Math.sin(p.delta*Math.PI/180)/(9.8*Math.cos(p.beta*Math.PI/180))},
      {label: '20° 坡最远', params: {beta: 20, delta: 35}},
    ],
    params: [
      {k: 'v0', name: '初速', symbol: 'v_0', tone: 'orange', texUnit: 'm/s', min: 5, max: 25, step: 1, value: 15, unit: 'm/s'},
      {k: 'beta', name: '坡角', symbol: '\\beta', tone: 'indigo', texUnit: '{}^\\circ', min: 0, max: 35, step: 1, value: 20, unit: '°'},
      {k: 'delta', name: '相对坡面抛角', symbol: '\\delta', tone: 'green', texUnit: '{}^\\circ', min: 10, max: 50, step: .5, value: 25, unit: '°'},
    ],
    load: () => import('./oblique.js'),
  },

  envelope: {
    title: '抛球轨迹族与包络线',
    intro: '移动竖直截面，绿色光点给出该处能达到的最高位置。橙色曲线是恰好经过这个点的抛球轨迹。',
    observation: {instrument: true, heading: '截面读数', formula: ['Y(x)=v_0^2/(2g)-gx^2/(2v_0^2)'], plain: '截面最高点 Y(x) = v₀²/(2g) − gx²/(2v₀²)'},
    presets: [
      {label: '正上方',params: {section: 0}}, {label: '中间截面',params: {section: 50}},
      {label: '地面边界',params: {section: 100}},
    ],
    params: [
      {k: 'v0', name: '初速', symbol: 'v_0', tone: 'orange', texUnit: 'm/s', min: 5, max: 25, step: 1, value: 15, unit: 'm/s'},
      {k: 'section', name: '截面位置', symbol: 'x/R_{\\max}', tone: 'green', texUnit: '\\%', min: 0, max: 100, step: 1, value: 60, unit: '%'},
    ],
    load: () => import('./envelope.js'),
  },

  circ1: {
    tall: true,
    title: '圆周运动：速度在变，向心加速度指向圆心',
    intro: "固定半径，比较转速改变时的切向速度和向心加速度。",
    presets: [
      { label: '慢转', params: { om: 1 } },
      { label: '角速度加倍', params: { om: 2 } },
    ],
    observation: { instrument: true, heading: "圆周运动读数", formula: ["v=\\omega r"], plain: "两根速度矢量等长，速度差沿两时刻之间的径向向内。" },
    params: [
      { k: 'r', label: '半径 r', name: '半径', symbol: "r", tone: 'indigo', min: 0.4, max: 2.2, step: 0.1, value: 1.2, unit: 'm', texUnit: "m" },
      { k: 'om', label: '角速度 ω', name: '角速度', symbol: "\\omega", tone: 'purple', min: 0.3, max: 5, step: 0.1, value: 1.5, unit: 'rad/s', texUnit: "rad/s" },
      { k: 'm', label: '质量 m', name: '质量', symbol: "m", tone: 'indigo', min: 0.1, max: 3, step: 0.1, value: 0.5, unit: 'kg', texUnit: "kg" },
    ],
    load: () => import('./circ1.js'),
  },

  cone: {
    title: '圆锥摆：重力与拉力的合力提供向心力',
    intro: "拖动摆角，转动视角观察水平圆轨道和绳张力的两个分量。",
    presets: [
      { label: '小摆角', params: { th: 15 } },
      { label: '大摆角', params: { th: 60 } },
    ],
    observation: { rowSizes: [4, 4], instrument: true, heading: "圆锥摆读数", formula: ["T\\cos\\theta=mg"], plain: "竖直分量平衡重力，水平分量提供向心力。" },
    params: [
      { k: 'L', label: '摆长 L', name: '摆长', symbol: "L", tone: 'indigo', min: 0.4, max: 2, step: 0.05, value: 1, unit: 'm', texUnit: "m" },
      { k: 'th', label: '偏角 θ', name: '偏角', symbol: "\\theta", tone: 'orange', min: 10, max: 75, step: 1, value: 36, unit: '°', texUnit: "{}^\\circ" },
      { k: 'm', label: '质量 m', name: '质量', symbol: "m", tone: 'indigo', min: 0.1, max: 3, step: 0.1, value: 0.5, unit: 'kg', texUnit: "kg" },
    ],
    load: () => import('./cone.js'),
  },

  circ2: {
    tall: true,
    title: '竖直平面内的圆周运动：轻绳与轻杆的分界',
    intro: "切换绳和杆，比较上半圆约束力的方向，以及小球能到达的高度。",
    observation: { instrument: true, heading: "竖直圆周读数", formula: ["F_r=mv^2/r"], plain: "绳张力降至零后小球可能脱离圆轨道；杆可以提供向外的支持力。" },
    modes: [
      { k: 'rope', label: '轻绳' },
      { k: 'rod', label: '轻杆' },
    ],
    params: [
      { k: 'r', label: '半径 r', name: '半径', symbol: "r", tone: 'indigo', min: 0.3, max: 1.8, step: 0.1, value: 0.8, unit: 'm', texUnit: "m" },
      { k: 'v0', label: '最低点速度 v₀', name: '最低点速度', symbol: "v_0", tone: 'indigo', min: 1, max: 14, step: 0.5, value: 8, unit: 'm/s', texUnit: "m/s" },
      { k: 'm', label: '质量 m', name: '质量', symbol: "m", tone: 'indigo', min: 0.1, max: 3, step: 0.1, value: 0.5, unit: 'kg', texUnit: "kg" },
    ],
    load: () => import('./circ2.js'),
  },

  tiltedDisc: {
    title: '倾斜圆盘上的物块',
    intro: '从上坡端释放与盘面同速的物块，比较实际轨迹与起始圆轨道。拖动可改变视角，改变参数会重新释放。',
    observation: {instrument:true, heading:'摩擦与滑移', formula:['f_{\\rm req}\\leq \\mu_s mg\\cos\\beta'], plain:'同步转动的静摩擦条件'},
    params: [
      {k:'angle',name:'盘面倾角',symbol:'\\beta',tone:'indigo',min:0,max:35,step:1,value:15,unit:'°',texUnit:'{}^\\circ'},
      {k:'omega',name:'角速度',symbol:'\\omega',tone:'orange',min:0,max:4,step:.1,value:2.4,unit:'rad/s',texUnit:'rad/s'},
      {k:'mu',name:'静摩擦因数',symbol:'\\mu_s',tone:'green',min:.1,max:.8,step:.05,value:.5},
      {k:'r',name:'起始半径',symbol:'r',tone:'purple',min:.25,max:.75,step:.05,value:.6,unit:'m',texUnit:'m'},
    ],
    presets: [
      {label:'整圈同步',params:{angle:15,omega:1.5,mu:.5,r:.6}},
      {label:'中途滑移',params:{angle:15,omega:2.4,mu:.5,r:.6}},
      {label:'静盘下滑',params:{angle:30,omega:0,mu:.3,r:.6}},
    ],
    load:()=>import('./tilted-disc.js'),
  },
  circ3: {
    tall: true,
    title: '离心现象：需要的向心力超过最大静摩擦',
    intro: "逐渐增大角速度，比较所需向心力与最大静摩擦力。",
    presets: [
      { label: '随盘转动', params: { r: 0.6, mu: 0.3, om: 1 } },
      { label: '超过临界', params: { r: 0.6, mu: 0.3, om: 4 } },
    ],
    observation: { instrument: true, heading: "转盘上的物块读数", formula: ["\\omega_c=\\sqrt{\\mu g/r}"], plain: "所需向心力越过静摩擦上限，物块开始相对转盘滑动。" },
    params: [
      { k: 'r', label: '物块半径 r', name: '物块半径', symbol: "r", tone: 'indigo', min: 0.2, max: 1.2, step: 0.05, value: 0.6, unit: 'm', texUnit: "m" },
      { k: 'om', label: '角速度 ω', name: '角速度', symbol: "\\omega", tone: 'purple', min: 0.5, max: 10, step: 0.1, value: 2, unit: 'rad/s', texUnit: "rad/s" },
      { k: 'mu', label: '动摩擦因数 μ', name: '摩擦因数', symbol: "\\mu", tone: 'indigo', min: 0.05, max: 0.9, step: 0.05, value: 0.3 },
      { k: 'm', label: '质量 m', name: '质量', symbol: "m", tone: 'indigo', min: 0.1, max: 2, step: 0.1, value: 0.5, unit: 'kg', texUnit: "kg" },
    ],
    load: () => import('./circ3.js'),
  },

  grav1: {
    tall: true,
    title: '开普勒三定律：椭圆轨道、等面积与 T²∝a³',
    intro: "增大离心率，观察相等时间内扫过的扇形，并用图点比较周期与半长轴。",
    presets: [
      { label: '圆轨道', params: { e: 0 } },
      { label: '椭圆轨道', params: { e: 0.6 } },
    ],
    observation: { instrument: true, heading: "行星轨道读数", formula: ["T^2\\propto a^3"], plain: "相等时间扫过相等面积；经过近日点时速度较大。" },
    params: [
      { k: 'a', label: '半长轴 a', name: '半长轴', symbol: "a", tone: 'indigo', min: 0.5, max: 2, step: 0.05, value: 1, unit: 'AU', texUnit: "AU" },
      { k: 'e', label: '离心率 e', name: '离心率', symbol: "e", tone: 'purple', min: 0, max: 0.7, step: 0.02, value: 0.35 },
    ],
    load: () => import('./grav1.js'),
  },

  grav1b: {
    title: '三维开普勒行星仪：等面积、近快远慢与轨道倾角',
    intro: "拖动旋转轨道平面，比较近日点、远日点与等时扇形。",
    presets: [
      { label: '共面', params: { inc: 0 } },
      { label: '倾斜轨道', params: { inc: 30 } },
    ],
    observation: { rowSizes: [4, 5], instrument: true, heading: "开普勒行星仪读数", formula: ["r_p=a(1-e)"], plain: "离心率改变近远日点的距离；固定半长轴时周期不变。" },
    params: [
      { k: 'a', label: '半长轴 a', name: '半长轴', symbol: "a", tone: 'indigo', min: 0.6, max: 1.5, step: 0.05, value: 1, unit: 'AU', texUnit: "AU" },
      { k: 'e', label: '离心率 e', name: '离心率', symbol: "e", tone: 'purple', min: 0, max: 0.6, step: 0.01, value: 0.35 },
      { k: 'inc', label: '轨道倾角 i', name: '轨道倾角', symbol: "i", tone: 'indigo', min: 0, max: 40, step: 1, value: 18, unit: '°', texUnit: "{}^\\circ" },
    ],
    load: () => import('./grav1b.js'),
  },

  grav2: {
    tall: true,
    title: '万有引力定律：F = Gm₁m₂/r²',
    intro: "保持两球质量，改变球心距，对照两支力箭头与反平方曲线。",
    presets: [
      { label: '球心距 1 m', params: { r: 1 } },
      { label: '距离加倍', params: { r: 2 } },
    ],
    observation: { instrument: true, heading: "引力测量读数", formula: ["F=Gm_1m_2/r^2"], plain: "球心距加倍，引力降为原来的四分之一。" },
    params: [
      { k: 'm1', label: '质量 m₁', name: '质量', symbol: "m_1", tone: 'indigo', min: 10, max: 100, step: 5, value: 60, unit: 'kg', texUnit: "kg" },
      { k: 'm2', label: '质量 m₂', name: '质量', symbol: "m_2", tone: 'indigo', min: 10, max: 100, step: 5, value: 40, unit: 'kg', texUnit: "kg" },
      { k: 'r', label: '球心距 r', name: '球心距', symbol: "r", tone: 'indigo', min: 1, max: 4, step: 0.05, value: 2, unit: 'm', texUnit: "m" },
    ],
    load: () => import('./grav2.js'),
  },

  grav3: {
    tall: true,
    title: '人造卫星：轨道半径决定速度与周期',
    intro: "逐渐升高轨道，观察速率、周期和向心加速度的变化。",
    presets: [
      { label: '近地', params: { r: 1.05 } },
      { label: '同步周期', params: { r: 6.6 } },
    ],
    observation: { instrument: true, heading: "圆轨道卫星读数", formula: ["T^2=4\\pi^2r^3/(GM)"], plain: "圆轨道越高，运行速率越小，绕行周期越长。" },
    params: [
      { k: 'r', label: '轨道半径 r', name: '轨道半径', symbol: "r", tone: 'indigo', min: 1.05, max: 8, step: 0.05, value: 2, unit: 'R', texUnit: "R_\\oplus" },
    ],
    load: () => import('./grav3.js'),
  },

  satellite3d: {
    title: '三维卫星轨道：轨道平面与赤道面成倾角',
    intro: "旋转地球仪，改变轨道倾角，观察星下点能够到达的纬度。",
    presets: [
      { label: '赤道轨道', params: { inc: 0 } },
      { label: '极轨道', params: { inc: 90 } },
    ],
    observation: { instrument: true, heading: "卫星轨道面读数", formula: ["vT=2\\pi r"], plain: "倾角决定纬度范围；同一半径的圆轨道有相同的速率和周期。" },
    params: [
      { k: 'r', label: '轨道半径 r', name: '轨道半径', symbol: "r", tone: 'indigo', min: 1.15, max: 8, step: 0.05, value: 2.5, unit: 'R', texUnit: "R_\\oplus" },
      { k: 'inc', label: '轨道倾角 i', name: '轨道倾角', symbol: "i", tone: 'indigo', min: 0, max: 90, step: 1, value: 45, unit: '°', texUnit: "{}^\\circ" },
    ],
    load: () => import('./satellite3d.js'),
  },

  energy1: {
    tall: true,
    title: '功与功率：W = Fs cosθ，只看沿位移的分力',
    intro: "转动拉力方向，比较沿位移的分力与功的正负。",
    presets: [
      { label: '正功', params: { th: 30 } },
      { label: '零功', params: { th: 90 } },
      { label: '负功', params: { th: 150 } },
    ],
    observation: { instrument: true, heading: "力与功读数", formula: ["W=Fs\\cos\\theta"], plain: "拉力沿位移的分量决定功的符号，垂直分量不做功。" },
    params: [
      { k: 'F', label: '拉力 F', name: '拉力', symbol: "F", tone: 'indigo', min: 2, max: 20, step: 0.5, value: 8, unit: 'N', texUnit: "N" },
      { k: 'th', label: '与位移的夹角 θ', name: '与位移的夹角', symbol: "\\theta", tone: 'orange', min: 0, max: 180, step: 5, value: 30, unit: '°', texUnit: "{}^\\circ" },
      { k: 's', label: '位移 s', name: '位移', symbol: "s", tone: 'indigo', min: 1, max: 6, step: 0.5, value: 3, unit: 'm', texUnit: "m" },
      { k: 'v', label: '速率 v', name: '速率', symbol: "v", tone: 'green', min: 0.5, max: 4, step: 0.5, value: 2, unit: 'm/s', texUnit: "m/s" },
    ],
    load: () => import('./energy1.js'),
  },

  carstart: {
    tall: true,
    title: '机车起动：恒定功率与恒定加速度两种起动方式',
    intro: "切换两种起动方式，观察牵引力、功率与速度曲线斜率的联系。",
    observation: { instrument: true, heading: "机车起动读数", formula: ["P=Fv"], plain: "牵引力与阻力相等时加速度为零。" },
    modes: [
      { k: 'p', label: '恒定功率' },
      { k: 'a', label: '恒定加速度' },
    ],
    params: [
      { k: 'P', label: '额定功率 P', name: '额定功率', symbol: "P", tone: 'indigo', min: 10, max: 80, step: 1, value: 40, unit: 'kW', texUnit: "kW" },
      { k: 'f', label: '阻力 f', name: '阻力', symbol: "f", tone: 'purple', min: 300, max: 3000, step: 100, value: 1000, unit: 'N', texUnit: "N" },
      { k: 'm', label: '质量 m', name: '质量', symbol: "m", tone: 'indigo', min: 800, max: 2500, step: 100, value: 1500, unit: 'kg', texUnit: "kg" },
      { k: 'a0', label: '加速度 a₀', name: '加速度', symbol: "a_0", tone: 'indigo', min: 0.5, max: 4, step: 0.1, value: 2, unit: 'm/s²', texUnit: "m/s^2", modes: ['a'] },
    ],
    load: () => import('./carstart.js'),
  },

  energy2: {
    tall: true,
    title: '动能定理：所有力做的总功等于动能的变化',
    intro: "调节拉力与摩擦力，沿位移比较各力做的功及动能变化。",
    presets: [
      { label: '光滑面', params: { f: 0, F: 10 } },
      { label: '粗糙面', params: { f: 3, F: 10 } },
    ],
    observation: { instrument: true, heading: "动能定理读数", formula: ["W_{\\rm net}=\\Delta E_k"], plain: "各力所做功的代数和等于动能变化量。" },
    params: [
      { k: 'F', label: '拉力 F', name: '拉力', symbol: "F", tone: 'indigo', min: 2, max: 20, step: 0.5, value: 10, unit: 'N', texUnit: "N" },
      { k: 'f', label: '摩擦力 f', name: '摩擦力', symbol: "f", tone: 'purple', min: 0, max: 8, step: 0.5, value: 3, unit: 'N', texUnit: "N" },
      { k: 'm', label: '物块质量 m', name: '物块质量', symbol: "m", tone: 'indigo', min: 0.5, max: 5, step: 0.5, value: 2, unit: 'kg', texUnit: "kg" },
      { k: 's', label: '位移 s', name: '位移', symbol: "s", tone: 'indigo', min: 1, max: 6, step: 0.5, value: 4, unit: 'm', texUnit: "m" },
    ],
    load: () => import('./energy2.js'),
  },

  energy3: {
    tall: true,
    title: '机械能守恒：动能与势能此消彼长，总和不变',
    intro: "观察摆球经过最低点和转折点时，两根能量条如何交换高度。",
    presets: [
      { label: '小摆角', params: { t0: 15 } },
      { label: '大摆角', params: { t0: 65 } },
    ],
    observation: { instrument: true, heading: "摆的机械能读数", formula: ["E_k+E_p=E"], plain: "忽略阻力时，重力势能与动能相互转化，总机械能保持不变。" },
    params: [
      { k: 'm', label: '摆球质量 m', name: '摆球质量', symbol: "m", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'kg', texUnit: "kg" },
      { k: 'L', label: '摆长 L', name: '摆长', symbol: "L", tone: 'indigo', min: 0.4, max: 1.6, step: 0.05, value: 1, unit: 'm', texUnit: "m" },
      { k: 't0', label: '初角 θ₀', name: '初角', symbol: "\\theta_0", tone: 'indigo', min: 10, max: 80, step: 1, value: 50, unit: '°', texUnit: "{}^\\circ" },
    ],
    load: () => import('./energy3.js'),
  },

  energy4: {
    tall: true,
    title: '功能关系与能量守恒：机械能减少多少，内能就增加多少',
    intro: "观察物块从滑行到停止，比较减少的动能和增加的内能。",
    presets: [
      { label: '小摩擦', params: { mu: 0.1 } },
      { label: '大摩擦', params: { mu: 0.5 } },
    ],
    observation: { instrument: true, heading: "摩擦与能量读数", formula: ["Q=fs_{\\rm rel}"], plain: "水平固定粗糙面上，损失的动能等于摩擦产生的内能。" },
    params: [
      { k: 'm', label: '物块质量 m', name: '物块质量', symbol: "m", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 2, unit: 'kg', texUnit: "kg" },
      { k: 'v0', label: '初速度 v₀', name: '初速度', symbol: "v_0", tone: 'indigo', min: 2, max: 10, step: 0.5, value: 8, unit: 'm/s', texUnit: "m/s" },
      { k: 'mu', label: '动摩擦因数 μ', name: '摩擦因数', symbol: "\\mu", tone: 'indigo', min: 0.05, max: 0.6, step: 0.01, value: 0.3 },
    ],
    load: () => import('./energy4.js'),
  },

  momentum1: {
    tall: true,
    title: '冲量与动量定理：力在时间上的累积等于动量的变化',
    intro: "比较力图中已经扫过的面积和同一时刻动量的增量。",
    presets: [
      { label: '短时强推', params: { F: 12, T: 1 } },
      { label: '长时轻推', params: { F: 6, T: 2 } },
    ],
    observation: { instrument: true, heading: "冲量与动量读数", formula: ["I=\\Delta p"], plain: "撤去推力后，累计冲量和动量均保持不变。" },
    params: [
      { k: 'm', label: '小球质量 m', name: '小球质量', symbol: "m", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'kg', texUnit: "kg" },
      { k: 'v0', label: '初速度 v₀', name: '初速度', symbol: "v_0", tone: 'indigo', min: 0, max: 4, step: 0.5, value: 0, unit: 'm/s', texUnit: "m/s" },
      { k: 'F', label: '推力 F', name: '推力', symbol: "F", tone: 'indigo', min: 2, max: 20, step: 1, value: 8, unit: 'N', texUnit: "N" },
      { k: 'T', label: '作用时间 T', name: '作用时间', symbol: "T", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 1.2, unit: 's', texUnit: "s" },
    ],
    load: () => import('./momentum1.js'),
  },

  buffering: {
    tall: true,
    title: '缓冲与平均作用力：时间拉长，力就降下来',
    intro: "把接触时间延长，比较力峰和力曲线的面积。",
    presets: [
      { label: '短接触', params: { tc: 0.02 } },
      { label: '长接触', params: { tc: 0.16 } },
    ],
    observation: { instrument: true, heading: "碰撞缓冲读数", formula: ["\\bar F=\\Delta p/\\Delta t"], plain: "碰前、碰后速度相同时，延长接触时间可减小平均力的大小。" },
    params: [
      { k: 'm', label: '球的质量 m', name: '球的质量', symbol: "m", tone: 'indigo', min: 0.1, max: 2, step: 0.1, value: 0.2, unit: 'kg', texUnit: "kg" },
      { k: 'v', label: '碰前速率 v', name: '碰前速率', symbol: "v", tone: 'green', min: 2, max: 15, step: 0.5, value: 10, unit: 'm/s', texUnit: "m/s" },
      { k: 'tc', label: '接触时间 Δt', name: '接触时间', symbol: "\\Delta t", tone: 'indigo', min: 0.01, max: 0.2, step: 0.01, value: 0.02, unit: 's', texUnit: "s" },
    ],
    load: () => import('./buffering.js'),
  },

  momentum2: {
    tall: true,
    title: '动量守恒与碰撞：两个物体各走各的，总动量钉在原地',
    intro: "切换碰撞类型，分别比较两车的总动量和动能。",
    observation: { instrument: true, heading: "碰撞前后读数", formula: ["p_1+p_2=P"], plain: "系统总动量相同，碰撞的弹性程度决定动能损失。" },
    modes: [
      { k: 'elastic', label: '弹性碰撞' },
      { k: 'inelastic', label: '完全非弹性碰撞' },
      { k: 'partial', label: '一般碰撞' },
    ],
    params: [
      { k: 'm1', label: 'A 的质量', name: 'A 的质量', symbol: "m_1", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'kg', texUnit: "kg" },
      { k: 'm2', label: 'B 的质量', name: 'B 的质量', symbol: "m_2", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 2, unit: 'kg', texUnit: "kg" },
      { k: 'v1', label: 'A 的初速度', name: 'A 的初速度', symbol: "v_1", tone: 'indigo', min: 2, max: 6, step: 0.5, value: 4, unit: 'm/s', texUnit: "m/s" },
      { k: 'v2', label: 'B 的初速度', name: 'B 的初速度', symbol: "v_2", tone: 'indigo', min: -1, max: 1, step: 0.5, value: 0, unit: 'm/s', texUnit: "m/s" },
      { k: 'e', label: '恢复系数 e', name: '恢复系数', symbol: "e", tone: 'purple', min: 0, max: 1, step: 0.05, value: 0.5, modes: ['partial'] },
    ],
    load: () => import('./momentum2.js'),
  },

  vib1: VIB1,

  momentumModels: {
    compact: true,
    title: '三种模型中的动量守恒',
    intro: '先选系统和过程，再比较各物体对地的运动。人船看质心，弹簧看同速，碰摆看碰撞前后如何分段。',
    modes: [{k:'boat',label:'人船模型'},{k:'spring',label:'弹簧双车'},{k:'pendulum',label:'黏土碰摆'}],
    observation: {instrument:true,heading:'模型读数',formula:['\\Delta P_x=I_{\\rm ext,x}'],plain:'系统水平动量的变化等于水平外力冲量'},
    params: [
      {k:'mass',name:'船质量',symbol:'M',tone:'indigo',texUnit:'kg',min:60,max:180,step:10,value:120,unit:'kg',modes:['boat']},
      {k:'walk',name:'船上路程',symbol:'L',tone:'orange',texUnit:'m',min:2,max:6,step:.5,value:3,unit:'m',modes:['boat']},
      {k:'u',name:'初速',symbol:'u',tone:'orange',texUnit:'m/s',min:1,max:6,step:.5,value:4,unit:'m/s',modes:['spring','pendulum']},
      {k:'k',name:'劲度系数',symbol:'k',tone:'green',texUnit:'N/m',min:40,max:120,step:10,value:80,unit:'N/m',modes:['spring']},
    ],
    load:()=>import('./momentum-models.js'),
  },

  vib1Spring: {
    ...VIB1,
    presets: [{label:'端点释放',params:{phi:0}}, {label:'由中点出发',params:{phi:90}}],
    title: '简谐运动：弹簧振子与平衡位置',
    intro: "改变初相，观察物块从哪里出发；经过平衡位置时比较位移和速率。",
    observation: { instrument: true, heading: "振子读数", formula: ["x=A\\cos(\\omega t+\\varphi_0)"], plain: "振子读数" },
    modes: [{ k: 'spring', label: '弹簧振子' }],
  },

  vib1Force: {
    ...VIB1,
    presets: [{label:'软弹簧',params:{k:10,phi:0},time:0}, {label:'硬弹簧',params:{k:30,phi:0},time:0}],
    title: '简谐运动：回复力与 F–x 直线',
    intro: "切换软、硬弹簧，在同一右端点比较回复力。点击继续，观察光点沿直线经过原点。",
    observation: { instrument: true, heading: "回复力与位移", formula: ["F=-kx"], plain: "回复力与位移" },
    modes: [{ k: 'force', label: '回复力' }],
  },

  vib1Xt: {
    ...VIB1,
    presets: [{label:'轻振子',params:{m:0.5}}, {label:'重振子',params:{m:2}}],
    title: '简谐运动：位移—时间曲线',
    intro: "分别改变振幅和质量，比较曲线的高度与相邻两峰的间距。",
    observation: { instrument: true, heading: "振动读数", formula: ["T=2\\pi\\sqrt{m/k}"], plain: "振动读数" },
    modes: [{ k: 'xt', label: 'x–t 曲线' }],
  },

  vib1Circ: {
    presets: [{label:'同相起点',params:{phi:0}}, {label:'相差半周',params:{phi:180}}],
    paired: true,
    ...VIB1,
    title: '简谐运动：参考圆与周期',
    intro: "跟随圆周上的点转一圈，找出它的投影两次经过平衡位置的时刻。",
    observation: { instrument: true, heading: "投影与相位", formula: ["x=A\\cos\\varphi"], plain: "投影与相位" },
    modes: [{ k: 'circ', label: '参考圆' }],
  },

  vib2: VIB2,

  vib2Force: {
    ...VIB2,
    presets: [{label:'小摆角',params:{th0:5}}, {label:'较大摆角',params:{th0:25}}],
    title: '单摆：重力沿切线的分力与沿绳的分力',
    intro: "看摆球经过最低点时切向回复力与绳拉力怎样变化。",
    observation: { instrument: true, heading: "单摆受力", formula: ["F_{\\rm tan}=-mg\\sin\\theta"], plain: "单摆受力" },
    modes: [{ k: 'force', label: '摆球受力' }],
  },

  vib2Curve: {
    presets: [{label:'短摆',params:{L:0.5}}, {label:'长摆',params:{L:2}}],
    paired: true,
    ...VIB2,
    title: '单摆：摆角—时间曲线与周期',
    intro: "改变摆长，比较摆球再次到达同侧端点所用的时间。",
    observation: { instrument: true, heading: "摆角与周期", formula: ["T\\approx2\\pi\\sqrt{L/g}"], plain: "摆角与周期" },
    modes: [{ k: 'curve', label: 'θ–t 曲线' }],
  },

  /* 振2c 单摆 + 匀速纸带。质量不参与，参数表因此整份覆盖掉 VIB2 的那一份。 */
  vib2Paper: {
    ...VIB2,
    presets: [{label:'慢纸带',params:{vp:0.25}}, {label:'快纸带',params:{vp:0.75}}],
    title: '单摆：匀速纸带上的正弦轨迹',
    intro: "改变纸带速度，比较相邻两峰的距离与单摆的周期。",
    observation: { instrument: true, heading: "纸带读数", formula: ["\\lambda_{\\rm 纸带}=vT"], plain: "纸带读数" },
    tall: true,
    params: [
      { k: 'L', label: '摆长 L', name: "摆长", symbol: "L", tone: 'indigo', min: 0.3, max: 2, step: 0.05, value: 1, unit: 'm', texUnit: "m" },
      { k: 'th0', label: '摆角振幅 θ₀', name: "摆角振幅", symbol: "\\theta_0", tone: 'orange', min: 4, max: 30, step: 1, value: 12, unit: '°', texUnit: "{}^\\circ" },
      { k: 'g', label: '重力加速度 g', name: "重力加速度", symbol: "g", tone: 'green', min: 4, max: 15, step: 0.1, value: 9.8, unit: 'm/s²', texUnit: "m/s^2" },
      { k: 'vp', label: '纸带速度 v', name: "纸带速度", symbol: "v", tone: 'purple', min: 0.15, max: 0.9, step: 0.05, value: 0.4, unit: 'm/s', texUnit: "m/s" },
    ],
    load: () => import('./pendpaper.js'),
  },

  vib3: VIB3,

  vib3Damp: {
    ...VIB3,
    presets: [{label:'弱阻尼',params:{b:0.8}}, {label:'较强阻尼',params:{b:6}}],
    title: '阻尼振动：振幅的指数衰减',
    intro: "增大阻尼，观察相邻峰值和振幅包络的变化。",
    observation: { instrument: true, heading: "衰减读数", formula: ["\\beta=b/(2m)"], plain: "衰减读数" },
    modes: [{ k: 'damp', label: '阻尼振动' }],
  },

  vib3Kinds: {
    ...VIB3,
    presets: [{label:'软弹簧',params:{k:10}}, {label:'硬弹簧',params:{k:50}}],
    title: '三种阻尼：欠阻尼、临界阻尼与过阻尼',
    intro: "从相同位置释放三个振子，观察谁会越过平衡位置。",
    observation: { instrument: true, heading: "阻尼对照", formula: ["b_c=2\\sqrt{km}"], plain: "阻尼对照" },
    modes: [{ k: 'kinds', label: '三种阻尼' }],
  },

  vib3Drive: {
    ...VIB3,
    presets: [{label:'低频驱动',params:{fd:0.2}}, {label:'接近固有频率',params:{fd:0.7,k:20}}],
    title: '受迫振动：从过渡过程到稳态',
    intro: "比较驱动端与物块的位移，等过渡过程消退后再数周期。",
    observation: { instrument: true, heading: "驱动与响应", formula: ["f_{\\rm 稳态}=f_{\\rm 驱动}"], plain: "驱动与响应" },
    modes: [{ k: 'drive', label: '受迫振动' }],
  },

  vib3Res: {
    ...VIB3,
    presets: [{label:'低阻尼',params:{b:0.8}}, {label:'高阻尼',params:{b:6}}],
    title: '共振曲线：稳态振幅随驱动频率的变化',
    intro: "固定劲度系数，改变阻尼，比较共振峰的高度和位置。",
    observation: { instrument: true, heading: "共振读数", formula: ["f_0=\\sqrt{k/m}/(2\\pi)"], plain: "共振读数" },
    modes: [{ k: 'reson', label: '共振曲线' }],
  },

  wave1: {
    title: '波的形成：绳上一点带动下一点',
    intro: "沿绳追踪波前，再观察一个固定质点的振动。",
    presets: [
      { label: '低频', params: { f: 1 } },
      { label: '频率加倍', params: { f: 2 } },
    ],
    observation: { instrument: true, heading: "绳波传播读数", formula: ["v=\\lambda f"], plain: "波形向前传播，质点在平衡位置附近振动。" },
    params: [
      { k: 'A', label: '振幅 A', name: '振幅', symbol: "A", tone: 'orange', min: 0.04, max: 0.14, step: 0.01, value: 0.08, unit: 'm', texUnit: "m" },
      { k: 'f', label: '频率 f', name: '频率', symbol: "f", tone: 'purple', min: 0.6, max: 2, step: 0.1, value: 0.8, unit: 'Hz', texUnit: "Hz" },
      { k: 'v', label: '波速 v', name: '波速', symbol: "v", tone: 'green', min: 0.8, max: 2.5, step: 0.1, value: 1.6, unit: 'm/s', texUnit: "m/s" },
    ],
    load: () => import('./wave1.js'),
  },

  wave1Kinds: {
    title: '横波与纵波：振动方向与传播方向的关系',
    intro: "对照绳上质点和弹簧密部，辨认振动方向与波传播方向。",
    presets: [
      { label: '低频', params: { f: 1 } },
      { label: '频率加倍', params: { f: 2 } },
    ],
    observation: { instrument: true, heading: "横波与纵波读数", formula: ["v=\\lambda f"], plain: "横波质点上下振动，纵波质点沿传播方向往复运动。" },
    params: [
      { k: 'A', label: '振幅 A', name: '振幅', symbol: "A", tone: 'orange', min: 0.04, max: 0.14, step: 0.01, value: 0.08, unit: 'm', texUnit: "m" },
      { k: 'f', label: '频率 f', name: '频率', symbol: "f", tone: 'purple', min: 0.6, max: 2, step: 0.1, value: 0.8, unit: 'Hz', texUnit: "Hz" },
      { k: 'v', label: '波速 v', name: '波速', symbol: "v", tone: 'green', min: 0.8, max: 2.5, step: 0.1, value: 1.6, unit: 'm/s', texUnit: "m/s" },
    ],
    load: () => import('./wave1kinds.js'),
  },

  wave2: WAVE2,

  wave2Graph: {
    ...WAVE2,
    title: '波形图与振动图：同一时刻与同一点',
    intro: "移动探针，比较同一点在空间快照与时间记录中的位移。",
    presets: [
      { label: '近处探针', params: { xp: 1 } },
      { label: '远处探针', params: { xp: 5 } },
    ],
    observation: { instrument: true, heading: "波形与振动读数", formula: ["T=1/f"], plain: "两幅图的探针表示同一质点在同一时刻的位移。" },
    modes: [{ k: 'graph', label: '波形图与振动图' }],
    tall: true,
  },

  wave2Add: {
    ...WAVE2,
    title: '波的叠加：两列脉冲的相遇与穿过',
    intro: "跟踪两列相向脉冲，观察相遇前后及重合时的合位移。",
    presets: [
      { label: '较慢传播', params: { v: 0.8 } },
      { label: '较快传播', params: { v: 2.4 } },
    ],
    observation: { instrument: true, heading: "波的叠加读数", formula: ["y=y_1+y_2"], plain: "脉冲重叠时，合位移是两列波在同一位置的位移之和。" },
    modes: [{ k: 'add', label: '波的叠加' }],
    tall: false,
  },

  wave2Stand: {
    ...WAVE2,
    title: '驻波：两列反向传播的波叠加',
    intro: "改变频率，观察波节的位置和相邻波节的距离。",
    presets: [
      { label: '疏波节', params: { f: 0.6 } },
      { label: '密波节', params: { f: 1.6 } },
    ],
    observation: { instrument: true, heading: "驻波读数", formula: ["\\Delta x_{\\rm node}=\\lambda/2"], plain: "波节始终静止，波腹的振幅是每列行波的两倍。" },
    modes: [{ k: 'stand', label: '驻波' }],
    tall: false,
  },

  wave3: WAVE3,

  wave3Interf: {
    ...WAVE3,
    title: '干涉：两列圆波相遇形成的加强线',
    intro: "比较波峰圆与加强线，改变波长或两波源间距。",
    presets: [
      { label: '近波源', params: { d: 0.8 } },
      { label: '远波源', params: { d: 2.4 } },
    ],
    observation: { instrument: true, heading: "同相双源读数", formula: ["\\Delta r=n\\lambda"], plain: "同相波源在路程差为整波长的位置产生相长干涉。" },
    modes: [{ k: 'interf', label: '干涉' }],
    tall: false,
  },

  wave3Diff: {
    ...WAVE3,
    title: '衍射：缝越窄，波绕过缝后散得越开',
    intro: "保持波长，缩小缝宽，观察缝后中央波束的张角。",
    presets: [
      { label: '宽缝', params: { aw: 0.9, lam: 0.3 } },
      { label: '窄缝', params: { aw: 0.2, lam: 0.5 } },
    ],
    observation: { instrument: true, heading: "单缝衍射读数", formula: ["a\\sin\\theta_1=\\lambda"], plain: "缝越窄，中央波束的角宽度越大。" },
    modes: [{ k: 'diff', label: '衍射' }],
    tall: false,
  },

  wave3Doppler: {
    ...WAVE3,
    title: '多普勒效应：波源运动时波面的疏密',
    intro: "逐渐加快波源，比较前后两个观察者接收波峰的频率。",
    presets: [
      { label: '静止波源', params: { vs: 0 } },
      { label: '移动波源', params: { vs: 1 } },
    ],
    observation: { instrument: true, heading: "移动波源读数", formula: ["f_{+}=v/(\\lambda_{+})"], plain: "声源前方的波峰更密，后方更疏；静止时两边频率相等。" },
    modes: [{ k: 'doppler', label: '多普勒效应' }],
    tall: false,
  },

  waterInterference: {
    title: '三维水波槽 · 双源干涉',
    intro: '拖动水面转动视角，暂停可看清峰谷。把两源从同相改为反相，观察中垂线是否振动。',
    observation: {instrument:true,heading:'干涉读数',rowSizes:[5],formula:['A_P=2A|\\cos(\\delta/2)|'],plain:'中垂线合振幅由两源的相位差决定'},
    presets: [{label:'同相',params:{phase:0}},{label:'反相',params:{phase:180}}],
    params: [
      {k:'lam',name:'波长',symbol:'\\lambda',tone:'indigo',texUnit:'m',min:.4,max:1.2,step:.05,value:.7,unit:'m'},
      {k:'d',name:'源间距',symbol:'d',tone:'orange',texUnit:'m',min:.6,max:2.4,step:.1,value:1.4,unit:'m'},
      {k:'phase',name:'源相位差',symbol:'\\delta',tone:'purple',texUnit:'{}^\\circ',min:0,max:180,step:15,value:0,unit:'°'},
    ],
    load:()=>import('./wave-surface.js'),
  },
  waterDiffraction: {
    title: '三维水波槽 · 单缝衍射',
    intro: '平面波从挡板一侧入射。转动视角，比较宽缝和窄缝后波峰展开的方向，竖直起伏放大显示。',
    observation: {instrument:true,heading:'衍射读数',formula:['a\\sin\\theta_1=\\lambda'],plain:'第一极小角使用单缝远场条件'},
    presets: [{label:'宽缝',params:{lam:.5,aw:1.8}},{label:'缝宽等于波长',params:{lam:.7,aw:.7}},{label:'窄缝',params:{lam:.7,aw:.3}}],
    params: [
      {k:'lam',name:'波长',symbol:'\\lambda',tone:'indigo',texUnit:'m',min:.4,max:1.2,step:.05,value:.7,unit:'m'},
      {k:'aw',name:'缝宽',symbol:'a',tone:'orange',texUnit:'m',min:.2,max:2,step:.1,value:1,unit:'m'},
    ],
    load:()=>import('./wave-surface.js'),
  },

  waveeq: {
    title: '波的方程：相位滞后、相位差与质点速度',
    intro: "移动探针，比较波源的历史位移与远处质点的当前位移。",
    presets: [
      { label: '近处探针', params: { x0: 0.5 } },
      { label: '远处探针', params: { x0: 3 } },
    ],
    observation: { instrument: true, rowSizes: [7, 7], heading: "行波的相位读数", formula: ["\\Delta\\varphi=kx"], plain: "右行波传播到探针需时 x/v，同一相位按此时间延迟到达。" },
    tall: true,
    params: [
      { k: 'A', label: '振幅 A', name: '振幅', symbol: "A", tone: 'orange', min: 0.04, max: 0.14, step: 0.01, value: 0.08, unit: 'm', texUnit: "m" },
      { k: 'f', label: '频率 f', name: '频率', symbol: "f", tone: 'purple', min: 0.6, max: 1.6, step: 0.05, value: 0.8, unit: 'Hz', texUnit: "Hz" },
      { k: 'v', label: '波速 v', name: '波速', symbol: "v", tone: 'green', min: 0.8, max: 2.4, step: 0.1, value: 1.6, unit: 'm/s', texUnit: "m/s" },
      { k: 'x0', label: '查看点 P 的位置', name: '查看点', symbol: "x_P", tone: 'indigo', min: 0.4, max: 3, step: 0.1, value: 1.5, unit: 'm', texUnit: "m" },
    ],
    load: () => import('./waveeq.js'),
  },

  waveeqDir: {
    title: '传播方向藏在符号里：三种写法的对照',
    intro: "切换波函数的写法，追踪同一个波峰往哪一侧移动。",
    observation: { instrument: true, heading: "波的传播方向读数", formula: ["\\omega t-kx=\\mathrm{const}"], plain: "保持相位不变即可判断波峰的移动方向。" },
    modes: [
      { k: 'minus', label: 'ωt − kx' },
      { k: 'plus', label: 'ωt + kx' },
      { k: 'neg', label: 'kx − ωt' },
    ],
    params: [
      { k: 'A', label: '振幅 A', name: '振幅', symbol: "A", tone: 'orange', min: 0.04, max: 0.14, step: 0.01, value: 0.08, unit: 'm', texUnit: "m" },
      { k: 'f', label: '频率 f', name: '频率', symbol: "f", tone: 'purple', min: 0.6, max: 1.6, step: 0.05, value: 0.8, unit: 'Hz', texUnit: "Hz" },
      { k: 'v', label: '波速 v', name: '波速', symbol: "v", tone: 'green', min: 0.8, max: 2.4, step: 0.1, value: 1.6, unit: 'm/s', texUnit: "m/s" },
    ],
    load: () => import('./waveeqdir.js'),
  },

  heat1: {
    paired: true,
    title: '分子动理论：无规则运动、速率分布与布朗运动',
    intro: "升高温度，比较速率分布峰的位置；切换布朗运动可跟踪悬浮颗粒。",
    observation: { modeFormula: {brown:[]}, instrument: true, heading: "热运动观测", formula: ["v_{\\rm rms}=\\sqrt{3k_BT/m}"], plain: "热运动观测" },
    modes: [
      { k: 'thermal', label: '分子热运动' },
      { k: 'brown', label: '布朗运动' },
    ],
    params: [{ k: 'T', label: '温度 T', name: "温度", symbol: "T", tone: 'indigo', min: 100, max: 800, step: 10, value: 300, unit: 'K', texUnit: "K" }],
    load: () => import('./heat1.js'),
  },

  molforce: {
    presets: [{label:'较小振幅',params:{amp:0.1}}, {label:'跨过平衡间距',params:{amp:0.45}}],
    paired: true,
    title: '分子间的作用力与分子势能：F–r 与 Ep–r 曲线',
    intro: "让间距经过平衡值，比较分子力的零点与势能曲线的谷底。",
    observation: { instrument: true, heading: "分子力与势能", formula: ["F=-\\mathrm dE_p/\\mathrm dr"], plain: "分子力与势能" },
    tall: true,
    params: [{ k: 'amp', label: '振动幅度 A', name: "振动幅度", symbol: "A", tone: 'indigo', min: 0.05, max: 0.45, step: 0.05, value: 0.35, unit: 'r₀', texUnit: "r_0" }],
    load: () => import('./molforce.js'),
  },

  gaslaws: {
    paired: true,
    title: '气体实验定律：等温、等压与等容',
    intro: "在同一温度下观察压缩过程，比较活塞位置、压强和两者乘积。",
    observation: { instrument: true, heading: "等温读数", formula: ["pV=\\mathrm{const}"], plain: "等温读数" },
    modes: [
      { k: 'boyle', label: '等温（玻意耳）' },
      { k: 'isobar', label: '等压（盖-吕萨克）' },
      { k: 'isochor', label: '等容（查理）' },
    ],
    params: [
      { k: 'T', label: '温度 T', name: "温度", symbol: "T", tone: 'indigo', min: 200, max: 450, step: 10, value: 300, unit: 'K', texUnit: "K", modes: ['boyle'] },
      { k: 'p', label: '压强 p', name: "压强", symbol: "p", tone: 'orange', min: 1, max: 2, step: 0.05, value: 1.2, unit: 'atm', texUnit: "atm", modes: ['isobar'] },
      { k: 'V', label: '体积 V', name: "体积", symbol: "V", tone: 'green', min: 14, max: 42, step: 1, value: 20, unit: 'L', texUnit: "L", modes: ['isochor'] },
    ],
    load: () => import('./gaslaws.js'),
  },

  idealgas: {
    paired: true,
    title: '理想气体状态方程：pV = nRT',
    intro: "改变温度或物质的量，观察同一体积对应的压强。",
    observation: { instrument: true, heading: "气体状态", formula: ["pV=nRT"], plain: "气体状态" },
    modes: [
      { k: 'state', label: '一定质量' },
      { k: 'pump', label: '打气' },
    ],
    params: [
      { k: 'n', label: '物质的量 n', name: "物质的量", symbol: "n", tone: 'indigo', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'mol', texUnit: "mol", modes: ['state'] },
      { k: 'T', label: '温度 T', name: "温度", symbol: "T", tone: 'orange', min: 200, max: 450, step: 10, value: 300, unit: 'K', texUnit: "K" },
    ],
    load: () => import('./idealgas.js'),
  },

  firstlaw: {
    paired: true,
    title: '内能与热力学第一定律：ΔU = Q + W',
    intro: "观察等压膨胀时曲线下的面积，对照吸热、做功和内能变化。",
    observation: { instrument: true, heading: "能量收支", formula: ["\\Delta U=Q+W_{\\rm 外}"], plain: "能量收支" },
    modes: [
      { k: 'iso', label: '等压加热' },
      { k: 'adi', label: '绝热压缩' },
    ],
    params: [
      { k: 'Q', label: '吸收的热量 Q', name: "吸收的热量", symbol: "Q", tone: 'indigo', min: 100, max: 400, step: 10, value: 300, unit: 'J', texUnit: "J", modes: ['iso'] },
      { k: 'k', label: '压缩比 k', name: "压缩比", symbol: "k", tone: 'orange', min: 1.3, max: 2.5, step: 0.05, value: 2, modes: ['adi'] },
    ],
    load: () => import('./firstlaw.js'),
  },

  secondlaw: {
    paired: true,
    title: '热力学第二定律：热机的效率上限与自发的扩散',
    intro: "固定一个热源的温度，观察热机效率及其上限怎样改变。",
    observation: { instrument: true, heading: "热机收支", formula: ["\\eta\\le1-T_2/T_1"], plain: "热机收支" },
    modes: [
      { k: 'eng', label: '热机与效率' },
      { k: 'mix', label: '自发扩散' },
    ],
    params: [
      { k: 'T1', label: '高温热源 T₁', name: "高温热源", symbol: "T_1", tone: 'indigo', min: 500, max: 900, step: 10, value: 600, unit: 'K', texUnit: "K", modes: ['eng'] },
      { k: 'T2', label: '低温热源 T₂', name: "低温热源", symbol: "T_2", tone: 'orange', min: 250, max: 420, step: 5, value: 300, unit: 'K', texUnit: "K", modes: ['eng'] },
      { k: 'N', label: '分子数 N', name: "分子数", symbol: "N", tone: 'green', min: 12, max: 48, step: 2, value: 24, modes: ['mix'] },
    ],
    load: () => import('./heat5.js'),
  },

  coulomb: {
    title: '库仑定律：两个点电荷之间的力',
    intro: "比较同号与异号电荷从静止释放后的受力方向，再看间距加倍时力变为多少。",
    paired: true,
    presets: [{"label": "同号相斥", "params": {"q1": 3, "q2": 2}}, {"label": "异号相吸", "params": {"q1": 3, "q2": -2}}, {"label": "中性对照", "params": {"q2": 0}}],
    observation: { rowSizes: [4, 5], instrument: true, heading: "库仑力读数", formula: ["F=k\\frac{|q_1q_2|}{r^2}"], plain: "库仑力读数" },
    params: [
      { k: 'q1', label: '电荷量 q₁', name: "电荷量", symbol: "q_1", tone: 'orange', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 3, unit: 'μC' },
      { k: 'q2', label: '电荷量 q₂', name: "电荷量", symbol: "q_2", tone: 'indigo', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: -2, unit: 'μC' },
      { k: 'r', label: '间距 r', name: "间距", symbol: "r", tone: 'green', texUnit: "m", min: 0.05, max: 0.5, step: 0.01, value: 0.2, unit: 'm' },
    ],
    load: () => import('./coulomb.js'),
  },

  efield: {
    title: '电场强度与电场线：E = kQ/r²',
    intro: "切换场源，沿箭头读场线。对比两种等量电荷，观察中点处的两个场强怎样相加。",
    paired: true,
    observation: { rowSizes: [3,3], instrument: true, heading: "电场测量", modeFormula: { single: ["E=\\frac{k|Q|}{r^2}"], like: ["\\vec E_{\\rm 中}=\\vec 0"], dipole: ["E_{\\rm 中}=\\frac{8k|Q|}{d^2}"], uniform: ["E=\\frac{U}{d}"] }, plain: "电场测量" },
    modes: [
      { k: 'single', label: '点电荷' },
      { k: 'like', label: '等量同种电荷' },
      { k: 'dipole', label: '等量异种电荷' },
      { k: 'uniform', label: '匀强电场' },
    ],
    params: [
      { k: 'Q', label: '电荷量 Q', name: "电荷量", symbol: "Q", tone: 'orange', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 3, unit: 'μC', modes: ['single', 'like', 'dipole'] },
      { k: 'r', label: '距离 r', name: "距离", symbol: "r", tone: 'green', texUnit: "m", min: 0.1, max: 0.6, step: 0.02, value: 0.2, unit: 'm', modes: ['single'] },
      { k: 'd', label: '间距 d', name: "间距", symbol: "d", tone: 'green', texUnit: "m", min: 0.2, max: 0.6, step: 0.02, value: 0.3, unit: 'm', modes: ['like', 'dipole'] },
      { k: 'Uu', label: '板间电压 U', name: "板间电压", symbol: "U", tone: 'indigo', texUnit: "V", min: 20, max: 400, step: 10, value: 200, unit: 'V', modes: ['uniform'] },
      { k: 'du', label: '板间距 d', name: "板间距", symbol: "d", tone: 'indigo', texUnit: "m", min: 0.02, max: 0.2, step: 0.01, value: 0.1, unit: 'm', modes: ['uniform'] },
    ],
    load: () => import('./efield.js'),
  },

  superforce: {
    title: '多个电荷的叠加：库仑力按平行四边形合成',
    intro: "让试探电荷变号，观察两支分力和合力如何转向。",
    paired: true,
    observation: { rowSizes: [6, 6], instrument: true, heading: "矢量叠加", modeFormula: { field: ["\\vec E=\\vec E_1+\\vec E_2"], force: ["\\vec F=q_0(\\vec E_1+\\vec E_2)"] }, plain: "矢量叠加" },
    modes: [
      { k: 'force', label: '库仑力的合成' },
      { k: 'field', label: '场强的合成' },
    ],
    params: [
      { k: 'q1', label: '场源电荷 q₁', name: "场源电荷", symbol: "q_1", tone: 'orange', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 3, unit: 'μC' },
      { k: 'q2', label: '场源电荷 q₂', name: "场源电荷", symbol: "q_2", tone: 'indigo', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 3, unit: 'μC' },
      { k: 'd', label: '两电荷间距 d', name: "两电荷间距", symbol: "d", tone: 'green', texUnit: "m", min: 0.2, max: 0.6, step: 0.02, value: 0.3, unit: 'm' },
      { k: 'hp', label: 'P 到连线高度 h', name: "P 到连线高度", symbol: "h", tone: 'indigo', texUnit: "m", min: 0.1, max: 0.4, step: 0.02, value: 0.2, unit: 'm' },
      { k: 'q0', label: '试探电荷 q₀', name: "试探电荷", symbol: "q_0", tone: 'indigo', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 1, unit: 'μC', modes: ['force'] },
    ],
    load: () => import('./superpose.js'),
  },

  fieldSpace: {
    title: '双电荷的三维电场线与中垂面测点',
    intro: '拖动画面旋转，双击空白处复原。调节测点到中点的距离，观察合场强沿电荷连线还是沿中垂面。',
    observation: { rowSizes: [3,3], instrument: true, heading: '中垂面测量',
      modeFormula: { like: ['E_x=0', 'E_r=\\frac{2kQh}{R^3}'], dipole: ['E_x=\\frac{kQd}{R^3}', 'E_r=0'] }, plain: '中垂面上的合场强' },
    modes: [{ k: 'dipole', label: '等量异种电荷' }, { k: 'like', label: '等量同种电荷' }],
    params: [
      { k: 'Q', name: '左侧电荷', symbol: 'Q', label: '左侧电荷 Q', min: -5, max: 5, step: .5, value: 3, tone: 'orange', unit: 'μC', texUnit: '\\mu C' },
      { k: 'd', name: '电荷间距', symbol: 'd', label: '电荷间距 d', min: .2, max: .6, step: .02, value: .3, tone: 'indigo', unit: 'm', texUnit: 'm' },
      { k: 'height', name: '距中点', symbol: 'h', label: '距中点 h', min: 0, max: .25, step: .01, value: .1, tone: 'green', unit: 'm', texUnit: 'm' },
    ],
    load: () => import('./efield-space.js'),
  },

  equipotential: {
    title: '等势线与等势面',
    intro: '第一电荷变号时，目标电势随之反号。也可单独调节目标电势。沿二维截线拖动 P 可核对电势，拖动三维图可旋转，双击空白处复原。',
    paired: true,
    observation: { instrument: true, rowSizes: [6], heading: '等势测量',
      modeFormula: { single: ['V_P=\\frac{kq_1}{r_1}'] }, formula: ['V_P=\\frac{kq_1}{r_1}+\\frac{kq_2}{r_2}'], plain: '沿选定的截线移动，测点电势保持不变。' },
    modes: [
      { k: 'single', label: '点电荷' }, { k: 'like', label: '等量同种' }, { k: 'unlike', label: '等量异种' },
      { k: 'unequalLike', label: '不等量同种' }, { k: 'unequalUnlike', label: '不等量异种' },
    ],
    params: [
      { k: 'V', label: '目标电势', name: '目标电势', symbol: 'V_0', tone: 'green', min: -360, max: 360, step: 10, value: 120, unit: 'kV', texUnit: 'kV' },
      { k: 'Q', label: '第一电荷', name: '第一电荷', symbol: 'q_1', tone: 'orange', min: -4, max: 4, step: 1, value: 2, unit: 'μC', texUnit: '\\mu C' },
      { k: 'ratio', label: '电荷量比', name: '电荷量比', symbol: '\\left|q_2/q_1\\right|', tone: 'indigo', min: .25, max: .9, step: .05, value: .5, modes: ['unequalLike','unequalUnlike'] },
      { k: 'd', label: '电荷间距', name: '电荷间距', symbol: 'd', tone: 'indigo', min: .2, max: .4, step: .02, value: .3, unit: 'm', texUnit: 'm', modes: ['like','unlike','unequalLike','unequalUnlike'] },
    ],
    load: () => import('./equipotential.js'),
  },

  potentialSurface: {
    title: '等量异种电荷的电势曲面',
    intro: '拖动曲面旋转视角，双击空白处复原。手动测点时，拖动 P 点或下方剖面即可比较沿线电势。',
    observation: { instrument: true, heading: '测点电势', formula: ['V_P=\\frac{kQ}{r_1}-\\frac{kQ}{r_2}'], plain: '合电势等于两个场源电势的代数和' },
    modes: [{ k: 'manual', label: '手动测点' }, { k: 'scan', label: '往返扫描' }],
    params: [
      { k: 'Q', label: '左电荷', name: '左电荷', symbol: 'Q', tone: 'orange', min: -5, max: 5, step: .5, value: 3, unit: 'μC', texUnit: '\\mu C' },
      { k: 'x', label: '测点横坐标', name: '测点横坐标', symbol: 'x_P', tone: 'green', min: -.42, max: .42, step: .01, value: 0, unit: 'm', texUnit: 'm', modes: ['manual'] },
    ],
    load: () => import('./potential-surface.js'),
  },
  potential: {
    title: '点电荷的电势与试探电荷的电势能',
    intro: "从同一位置释放正、负试探电荷，比较该点的电势和两种电荷的电势能。",
    paired: true,
    observation: { instrument: true, heading: '电势与能量', formula: ['V=\\frac{kQ}{r}', 'E_p=q_0V'], plain: '电势与能量' },
    modes: [{ k: 'point', label: '点电荷' }],
    presets: [{ label: '同号释放', params: { Q: 3, q0: 2 } }, { label: '异号释放', params: { Q: 3, q0: -2 } }],
    params: [
      { k: 'Q', label: '场源电荷 Q', name: "场源电荷", symbol: "Q", tone: 'orange', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 3, unit: 'μC', modes: ['point'] },
      { k: 'r', label: '距离 r', name: "距离", symbol: "r", tone: 'green', texUnit: "m", min: 0.1, max: 0.6, step: 0.02, value: 0.2, unit: 'm', modes: ['point'] },
      { k: 'q0', label: '试探电荷 q₀', name: "试探电荷", symbol: "q_0", tone: 'indigo', texUnit: "\\mu C", min: -5, max: 5, step: 0.5, value: 2, unit: 'μC' },
    ],
    load: () => import('./potential.js'),
  },

  capacitor: {
    title: '电容器与带电粒子的偏转：C = Q/U，y = qUL²/(2mdv₀²)',
    intro: "拖动极板转动视角，改变面积或板距，观察电容曲线。切到单电子偏转，可对照板长与出板偏移。",
    paired: true,
    observation: { rowSizes:[4,5], instrument: true, heading: "极板与测量", modeFormula: { cap: ["C=\\frac{\\varepsilon S}{d}"], deflect: ["y=\\frac{|q|U}{2md}\\left(\\frac{x}{v_0}\\right)^2"] }, plain: "极板与电荷" },
    modes: [
      { k: 'cap', label: '平行板电容器' },
      { k: 'deflect', label: '单电子偏转' },
    ],
    params: [
      { k: 'Uc', label: '电压 U', name: "电压", symbol: "U", tone: 'indigo', texUnit: "V", min: 20, max: 400, step: 10, value: 200, unit: 'V', modes: ['cap'] },
      { k: 'd', label: '板间距 d', name: "板间距", symbol: "d", tone: 'green', texUnit: "mm", min: 1, max: 10, step: 0.5, value: 5, unit: 'mm', modes: ['cap'] },
      { k: 'er', label: '相对介电常数 εr', name: "相对介电常数", symbol: "\\varepsilon_r", tone: 'indigo', texUnit: "", min: 1, max: 5, step: 0.5, value: 2, modes: ['cap'] },
      { k: 'S', label: '正对面积 S', name: "正对面积", symbol: "S", tone: 'indigo', texUnit: "cm^{2}", min: 100, max: 400, step: 20, value: 200, unit: 'cm²', modes: ['cap'] },
      { k: 'Ud', label: '偏转电压 U', name: "偏转电压", symbol: "U", tone: 'indigo', texUnit: "V", min: 50, max: 400, step: 10, value: 200, unit: 'V', modes: ['deflect'] },
      { k: 'L', label: '板长 L', name: "板长", symbol: "L", tone: 'indigo', texUnit: "cm", min: 2, max: 8, step: 0.5, value: 5, unit: 'cm', modes: ['deflect'] },
      { k: 'v0', label: '入射速度 v0', name: "入射速度", symbol: "v_0", tone: 'orange', texUnit: "\\times 10^{7} m/s", min: 1, max: 5, step: 0.2, value: 3, unit: '×10⁷ m/s', modes: ['deflect'] },
    ],
    load: () => import('./capacitor.js'),
  },

  ohm: {
    title: '单个电阻的伏安特性',
    intro: "保持电阻，改变电压，观察工作点如何沿直线移动；再改变电阻，比较直线的斜率。",
    paired: true,
    observation: { instrument: true, heading: "电路测量", modeFormula: { ohm: ["I=\\frac UR"], series: ["U=U_1+U_2"], par: ["I=I_1+I_2"] }, plain: "电路测量" },
    modes: [
      { k: 'ohm', label: '欧姆定律' },
    ],
    params: [
      { k: 'U', label: '电源电压 U', name: "电源电压", symbol: "U", tone: 'orange', texUnit: "V", min: 1, max: 12, step: 0.5, value: 6, unit: 'V' },
      { k: 'R', label: '电阻 R', name: "电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 1, max: 10, step: 0.5, value: 3, unit: 'Ω', modes: ['ohm'] },
      { k: 'R1', label: '电阻 R₁', name: "电阻", symbol: "R_1", tone: 'indigo', texUnit: "\\Omega", min: 1, max: 10, step: 0.5, value: 2, unit: 'Ω', modes: ['series', 'par'] },
      { k: 'R2', label: '电阻 R₂', name: "电阻", symbol: "R_2", tone: 'indigo', texUnit: "\\Omega", min: 1, max: 10, step: 0.5, value: 4, unit: 'Ω', modes: ['series', 'par'] },
    ],
    load: () => import('./circuit.js'),
  },

  micro: {
    title: '电流的微观表达式：I = q/t = nqSv',
    intro: "保持截面积，增大定向速率，观察单位时间内穿过截面的电荷量。",
    paired: true,
    presets: [{"label": "基准速率", "params": {"v": 0.1}}, {"label": "速率加倍", "params": {"v": 0.2}}],
    observation: { instrument: true, rowSizes: [4,5], heading: "电流测量", formula: ["I=nqSv"], plain: "电流测量" },
    params: [
      { k: 'n', label: '载流子数密度 n', name: "载流子数密度", symbol: "n", tone: 'indigo', texUnit: "\\times 10^{28} m^{-3}", min: 4, max: 12, step: 0.5, value: 8.5, unit: '×10²⁸ m⁻³' },
      { k: 'S', label: '横截面积 S', name: "横截面积", symbol: "S", tone: 'indigo', texUnit: "mm^{2}", min: 0.2, max: 2, step: 0.1, value: 1, unit: 'mm²' },
      { k: 'v', label: '定向移动速率 v', name: "定向移动速率", symbol: "v", tone: 'green', texUnit: "mm/s", min: 0.01, max: 1, step: 0.01, value: 0.1, unit: 'mm/s' },
    ],
    load: () => import('./micro.js'),
  },

  closed: {
    title: '闭合电路欧姆定律：I = ε/(R+r)，U = ε − Ir',
    intro: "改变外电阻，观察工作点沿路端电压曲线移动。",
    paired: true,
    observation: { instrument: true, heading: "电源测量", modeFormula: { vi: ["U=\\varepsilon-Ir"], eff: ["\\eta=\\frac{R}{R+r}"] }, plain: "电源测量" },
    modes: [
      { k: 'vi', label: '路端电压' },
    ],
    params: [
      { k: 'E', label: '电动势 ε', name: "电动势", symbol: "\\varepsilon", tone: 'orange', texUnit: "V", min: 1.5, max: 12, step: 0.5, value: 6, unit: 'V' },
      { k: 'r', label: '内阻 r', name: "内阻", symbol: "r", tone: 'green', texUnit: "\\Omega", min: 0.5, max: 5, step: 0.1, value: 1, unit: 'Ω' },
      { k: 'R', label: '外电阻 R', name: "外电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 1, max: 20, step: 0.5, value: 5, unit: 'Ω' },
    ],
    load: () => import('./closed.js'),
  },

  power: {
    title: '纯电阻的热量随时间怎样变化',
    intro: "保持电压和电阻，观察通电时间与发热量的关系。",
    paired: true,
    observation: { instrument: true, heading: "功率分配", formula: ["P_{\\rm 电}=UI"], plain: "功率分配" },
    modes: [
      { k: 'pure', label: '纯电阻' },
    ],
    params: [
      { k: 'U', label: '电压 U', name: "电压", symbol: "U", tone: 'orange', texUnit: "V", min: 6, max: 24, step: 1, value: 12, unit: 'V' },
      { k: 'I', label: '设定电流', name: "设定电流", symbol: "I_{\\rm set}", tone: 'orange', texUnit: "A", min: 0.5, max: 3, step: 0.1, value: 2, unit: 'A', modes: ['motor'] },
      { k: 'R', label: '电阻 R', name: "电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 0.5, max: 10, step: 0.5, value: 2, unit: 'Ω' },
      { k: 'm', label: '提升质量 m', name: "提升质量", symbol: "m", tone: 'indigo', texUnit: "kg", min: 0.5, max: 5, step: 0.5, value: 2, unit: 'kg', modes: ['motor'] },
    ],
    load: () => import('./power.js'),
  },

  magnet: {
    title: '磁感线与小磁针',
    intro: "移动小磁针观察条形磁铁的外场。切换到立体图，拖动比较磁体前后两侧的磁感线；直导线模式可另行反转电流。",
    paired: true,
    observation: { instrument: true, heading: "磁场观测", modeFormula: { bar3d: ["B_{\\rm rel}=B/B_0"], lines: ["\\vec B\\parallel\\text{磁针北极所指方向}"], wire: ["B_P=\\frac{\\mu_0 |I|}{2\\pi r}"], define: ["B=\\frac{F}{IL}"] }, plain: "磁场观测" },
    modes: [
      { k: 'lines', label: '条形磁铁 · 截面' },
      { k: 'bar3d', label: '条形磁铁 · 三维' },
      { k: 'wire', label: '通电直导线 · 三维' },
    ],
    params: [
      { k:'wireI', label:'导线电流', name:'导线电流', symbol:'I', tone:'orange', min:-8,max:8,step:.5,value:4,unit:'A',modes:['wire'] },
      { k:'wireR', label:'测点距离', name:'测点距离', symbol:'r', tone:'green', min:1,max:5,step:.5,value:2,unit:'cm',modes:['wire'] },
      { k: 'px', label: '小磁针位置', name: "小磁针位置", symbol: "", tone: 'indigo', texUnit: "", min: -1, max: 1, step: 0.05, value: 0.5, modes: ['lines','bar3d'] },
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 1.5, step: 0.1, value: 0.5, unit: 'T', modes: ['define'] },
      { k: 'I', label: '电流 I', name: "电流", symbol: "I", tone: 'orange', texUnit: "A", min: 1, max: 10, step: 0.5, value: 4, unit: 'A', modes: ['define'] },
      { k: 'L', label: '导线长度 L', name: "导线长度", symbol: "L", tone: 'indigo', texUnit: "m", min: 0.2, max: 1.2, step: 0.05, value: 0.6, unit: 'm', modes: ['define'] },
    ],
    load: () => import('./magnet.js'),
  },

  flux: {
    title: '磁通量：Φ = BS cosθ',
    intro: "拖动三维图旋转视角，改变线圈法线与磁场的夹角，比较穿过线圈的磁场与磁通量曲线。",
    paired: true,
    views: [{k:'space',label:'三维线圈'},{k:'plan',label:'俯视截面'}],
    presets: [{"label": "正向穿过", "params": {"th": 0}}, {"label": "通量为零", "params": {"th": 90}}, {"label": "反向穿过", "params": {"th": 180}}],
    observation: { instrument: true, heading: "磁通量", formula: ["\\Phi=BS\\cos\\theta"], plain: "磁通量" },
    params: [
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 1.5, step: 0.1, value: 0.5, unit: 'T' },
      { k: 'S', label: '线圈面积 S', name: "线圈面积", symbol: "S", tone: 'indigo', texUnit: "m^{2}", min: 0.01, max: 0.05, step: 0.005, value: 0.02, unit: 'm²' },
      { k: 'th', label: '法线与磁场夹角 θ', name: "法线与磁场夹角", symbol: "\\theta", tone: 'green', texUnit: "{}^\\circ", min: 0, max: 180, step: 5, value: 60, unit: '°' },
    ],
    load: () => import('./flux.js'),
  },

  ampere: {
    title: '安培力的大小与方向',
    intro: "拖动可从正面、背面和上下方观察。沿角弧从电流转向磁场，用右手拇指判断安培力方向。",
    paired: true,
    observation: { instrument: true, heading: "导线受力", formula: ["\\vec F=I\\vec L\\times\\vec B", "F=BIL\\sin\\theta"], plain: "导线受力" },
    modes: [
      { k: 'space', label: '三维受力' },
      { k: 'plane', label: '磁场在纸面内' },
      { k: 'in', label: '磁场 ⊗ 向里' },
      { k: 'out', label: '磁场 ⊙ 向外' },
    ],
    params: [
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 1.5, step: 0.1, value: 0.5, unit: 'T' },
      { k: 'I', label: '电流 I', name: "电流", symbol: "I", tone: 'orange', texUnit: "A", min: 1, max: 10, step: 0.5, value: 4, unit: 'A' },
      { k: 'L', label: '导线长度 L', name: "导线长度", symbol: "L", tone: 'indigo', texUnit: "m", min: 0.2, max: 1.2, step: 0.05, value: 0.6, unit: 'm' },
      { k: 'th', label: '导线转角 α', name: "导线转角", symbol: "\\alpha", tone: 'green', texUnit: "{}^\\circ", min: 0, max: 360, step: 5, value: 90, unit: '°', modes: ['plane', 'space'] },
      { k: 'ph', label: '导线方向角 φ', name: "导线方向角", symbol: "\\varphi", tone: 'indigo', texUnit: "{}^\\circ", min: 0, max: 180, step: 5, value: 0, unit: '°', modes: ['in', 'out'] },
    ],
    load: () => import('./ampere.js'),
  },

  lorentz2: {
    title: '洛伦兹力与带电粒子的圆周运动：r = mv/(|q|B)',
    intro: "切换电荷符号，分别观察轨迹的转向与半径。",
    paired: true,
    observation: { instrument: true, heading: "带电粒子轨道", formula: ["r=\\frac{mv}{|q|B}"], plain: "带电粒子轨道" },
    modes: [
      { k: 'pos', label: '正电荷' },
      { k: 'neg', label: '负电荷' },
    ],
    params: [
      { k: 'v', label: '速度 v', name: "速度", symbol: "v", tone: 'green', texUnit: "\\times 10^{5} m/s", min: 1, max: 10, step: 0.5, value: 3, unit: '×10⁵ m/s' },
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 2, step: 0.1, value: 0.5, unit: 'T' },
    ],
    load: () => import('./lorentz2.js'),
  },

  helix: {
    title: '速度与磁场不垂直：螺旋线的半径与螺距',
    intro: "转动视角，沿磁场看圆轨道，从侧面看一个周期的轴向位移。",
    paired: false,
    presets: [{"label": "沿场分量较大", "params": {"al": 25}}, {"label": "垂直分量较大", "params": {"al": 80}}],
    observation: { instrument: true, rowSizes: [4, 5], heading: "螺旋运动", formula: ["p=v_{\\parallel}T", "\\frac{|q|Br}{mv_{\\perp}}=1"], plain: "螺旋运动" },
    params: [
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 2.5, step: 0.1, value: 1, unit: 'T' },
      { k: 'v', label: '速度 v', name: "速度", symbol: "v", tone: 'green', texUnit: "\\times 10^{5} m/s", min: 1, max: 12, step: 0.5, value: 6, unit: '×10⁵ m/s' },
      { k: 'al', label: '与 B 的夹角 α', name: "与 B 的夹角", symbol: "\\alpha", tone: 'indigo', texUnit: "{}^\\circ", min: 25, max: 82, step: 1, value: 55, unit: '°' },
    ],
    load: () => import('./helix.js'),
  },

  lorentzwork: {
    title: '洛伦兹力不做功，安培力却做功',
    intro: "分别跟踪导体棒和载流子，辨认两个速度与各自的受力方向。",
    paired: true,
    presets: [{"label": "低速导体", "params": {"v": 0.3}}, {"label": "杆速加倍", "params": {"v": 0.6}}],
    observation: { instrument: true, rowSizes:[4,5], heading: "力与功率", formula: ["P=\\vec F\\cdot\\vec v"], plain: "力与功率" },
    params: [
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.1, max: 1.5, step: 0.1, value: 0.5, unit: 'T' },
      { k: 'I', label: '电流 I', name: "电流", symbol: "I", tone: 'orange', texUnit: "A", min: 0.5, max: 6, step: 0.5, value: 2, unit: 'A' },
      { k: 'L', label: '棒长 L', name: "棒长", symbol: "L", tone: 'indigo', texUnit: "m", min: 0.2, max: 1.0, step: 0.05, value: 0.5, unit: 'm' },
      { k: 'v', label: '棒的速率 v杆', name: "棒的速率", symbol: "v_{\\rm 杆}", tone: 'green', texUnit: "m/s", min: 0.1, max: 1.5, step: 0.05, value: 0.6, unit: 'm/s' },
    ],
    load: () => import('./lorentzwork.js'),
  },

  lenz: {
    title: '楞次定律：感应电流的磁场阻碍磁通量的变化',
    intro: "跟踪磁铁靠近、停下和远离线圈时的磁通量及感应电流。",
    paired: true,
    viewLabel: '磁铁运动',
    views: [{ k: 'harmonic', label: '简谐往返' }, { k: 'out', label: '匀速远离' },
      { k: 'in', label: '匀速靠近' }, { k: 'accelerate', label: '匀加速远离' }, { k: 'accelerateIn', label: '匀加速靠近' }],
    observation: { rowSizes: [4,4], instrument: true, heading: "感应方向", formula: ["\\mathcal E=-N\\frac{\\mathrm d\\Phi}{\\mathrm dt}"], plain: "感应方向" },
    modes: [
      { k: 'N', label: 'N 极朝向线圈' },
      { k: 'S', label: 'S 极朝向线圈' },
    ],
    params: [
      { k: 'N', label: '线圈匝数 N', name: "线圈匝数", symbol: "N", tone: 'indigo', texUnit: "", min: 1, max: 40, step: 1, value: 10 },
    ],
    load: () => import('./lenz.js'),
  },

  faraday: {
    title: '法拉第电磁感应定律：E = nΔΦ/Δt',
    intro: "比较磁通链上升与下降时的斜率及电流方向。",
    paired: true,
    presets: [{"label": "缓慢变化", "params": {"kap": 0.3}}, {"label": "变化率加倍", "params": {"kap": 0.6}}],
    observation: { instrument: true, heading: "感应电动势", formula: ["\\mathcal E=-n\\frac{\\mathrm d\\Phi}{\\mathrm dt}"], plain: "感应电动势" },
    params: [
      { k: 'kap', label: '磁场变化率 ΔB/Δt', name: "磁场变化率", symbol: "\\Delta B/\\Delta t", tone: 'indigo', texUnit: "T/s", min: 0.15, max: 1.2, step: 0.05, value: 0.4, unit: 'T/s' },
      { k: 'n', label: '线圈匝数 n', name: "线圈匝数", symbol: "n", tone: 'indigo', texUnit: "", min: 10, max: 200, step: 10, value: 100 },
      { k: 'R', label: '回路电阻 R', name: "回路电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 0.5, max: 20, step: 0.5, value: 2, unit: 'Ω' },
    ],
    load: () => import('./faraday.js'),
  },

  motionalEmf: {
    title: '滑杆回路中的动生与感生电动势',
    intro: '固定导轨，比较棒的运动和磁场的变化各自贡献多少电动势。逆时针取正，棒长 0.40 m。',
    paired: true,
    observation: { instrument: true, rowSizes: [3, 3], heading: '滑杆实验读数',
      formula: ['\\mathcal E_{\\rm 动}=BLv', '\\mathcal E_{\\rm 感}=S\\,\\mathrm dB/\\mathrm dt'] },
    modes: [
      { k: 'motion', label: '只动棒' }, { k: 'field', label: '只变场' },
      { k: 'both', label: '同时变化' }, { k: 'cancel', label: '恰好抵消' },
    ],
    params: [
      { k: 'v', name: '棒速', label: '棒速 v', symbol: 'v', tone: 'orange', min: .05, max: .25, step: .01, value: .10, unit: 'm/s', modes: ['motion','both','cancel'] },
      { k: 'k', name: '磁场变化率', label: '磁场变化率', symbol: '\\dot B', tone: 'indigo', min: -.15, max: .15, step: .01, value: .10, unit: 'T/s', modes: ['field','both'] },
    ],
    load: () => import('./motional-emf.js'),
  },

  selfind: {
    title: '自感与涡流：电流变化引起的感应',
    intro: "合闸和断开时跟踪电感电流，再用铜摆比较有无涡流阻尼的运动。",
    paired: true,
    observation: { modeRows: { rl: [4,4,3], eddy: [5,5] }, instrument: true, heading: "感应响应", modeFormula: { rl: ["\\tau_{\\rm 合}=\\frac Lr","\\tau_{\\rm 断}=\\frac L{r+R}"], eddy: ["E_{\\rm 机械}=E_k+E_p"] }, plain: "感应响应" },
    modes: [
      { k: 'rl', label: '自感现象' },
      { k: 'eddy', label: '涡流阻尼' },
    ],
    params: [
      { k: 'L', label: '自感系数 L', name: "自感系数", symbol: "L", tone: 'indigo', texUnit: "H", min: 0.5, max: 6, step: 0.1, value: 2, unit: 'H', modes: ['rl'] },
      { k: 'R', label: '回路电阻 R', name: "绕组与负载各", symbol: "r=R", tone: 'indigo', texUnit: "\\Omega", min: 1, max: 20, step: 0.5, value: 6, unit: 'Ω', modes: ['rl'] },
      { k: 'b', label: '阻尼系数 b', name: "阻尼系数", symbol: "b", tone: 'indigo', texUnit: "s^{-1}", min: 0, max: 1.5, step: 0.05, value: 0.4, unit: 's⁻¹', modes: ['eddy'] },
    ],
    load: () => import('./selfind.js'),
  },

  railrod: {
    title: '导体棒与导轨：一条完整的感应链',
    intro: "切换初速度和恒力两种条件，比较感应电流与速度的变化。",
    paired: true,
    observation: { rowSizes: [5,4,5], instrument: true, heading: "导轨测量", formula: ["I=\\frac{BLv}{R}"], plain: "导轨测量" },
    modes: [
      { k: 'given', label: '给初速度' },
      { k: 'force', label: '恒力拉动' },
    ],
    params: [
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.2, max: 2, step: 0.1, value: 1, unit: 'T' },
      { k: 'L', label: '导轨间距 L', name: "导轨间距", symbol: "L", tone: 'indigo', texUnit: "m", min: 0.5, max: 2, step: 0.1, value: 1, unit: 'm' },
      { k: 'm', label: '棒的质量 m', name: "棒的质量", symbol: "m", tone: 'indigo', texUnit: "kg", min: 0.1, max: 1, step: 0.05, value: 0.2, unit: 'kg' },
      { k: 'R', label: '回路电阻 R', name: "回路电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 0.5, max: 10, step: 0.5, value: 2, unit: 'Ω' },
      { k: 'v0', label: '初速度 v₀', name: "初速度", symbol: "v_0", tone: 'orange', texUnit: "m/s", min: 0.5, max: 5, step: 0.1, value: 3, unit: 'm/s', modes: ['given'] },
      { k: 'F', label: '拉力 F', name: "拉力", symbol: "F", tone: 'orange', texUnit: "N", min: 0.2, max: 5, step: 0.1, value: 1.5, unit: 'N', modes: ['force'] },
    ],
    load: () => import('./railrod.js'),
  },

  acgen: {
    title: '交流电的产生：线圈转动与正弦电动势',
    intro: "拖动三维线圈观察面法线，或切到俯视图判断电流方向。默认按物理时间的 1/8 慢放。",
    paired: true,
    cameras: [{ k: 'space', label: '三维' }, { k: 'plan', label: '俯视' }],
    viewLabel: '波形',
    views: [{ k: 'emf', label: '电动势与有效值' }, { k: 'phase', label: '磁通量与相位' }],
    presets: [{"label": "每秒一转", "params": {"f": 1}}, {"label": "每秒两转", "params": {"f": 2}}],
    observation: { rowSizes: [4,4,5], instrument: true, heading: "瞬时值与有效值", formula: ["e=NBS\\omega\\sin(\\omega t)"], plain: "瞬时值与有效值" },
    params: [
      { k: 'N', label: '线圈匝数 N', name: "线圈匝数", symbol: "N", tone: 'indigo', texUnit: "", min: 10, max: 200, step: 10, value: 100 },
      { k: 'B', label: '磁感应强度 B', name: "磁感应强度", symbol: "B", tone: 'indigo', texUnit: "T", min: 0.2, max: 2, step: 0.1, value: 1, unit: 'T' },
      { k: 'S', label: '线圈面积 S', name: "线圈面积", symbol: "S", tone: 'indigo', texUnit: "m^{2}", min: 0.01, max: 0.2, step: 0.01, value: 0.05, unit: 'm²' },
      { k: 'f', label: '转速 f', name: "转速", symbol: "f", tone: 'indigo', texUnit: "Hz", min: 0.5, max: 5, step: 0.1, value: 2, unit: 'Hz' },
      { k: 'R', label: '负载电阻 R', name: "负载电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 2, max: 50, step: 1, value: 10, unit: 'Ω' },
    ],
    load: () => import('./acgen.js'),
  },

  transformer: {
    title: '变压器：电压、电流与匝数',
    intro: "固定输入电压，改变副线圈匝数，比较两幅波形的高度和周期。",
    paired: true,
    presets: [{"label": "降压", "params": {"n1": 800, "n2": 200}}, {"label": "升压", "params": {"n1": 200, "n2": 800}}],
    observation: { rowSizes: [4,4,4], instrument: true, heading: "原副线圈", formula: ["\\frac{U_2}{U_1}=\\frac{n_2}{n_1}"], plain: "原副线圈" },
    params: [
      { k: 'n1', label: '原线圈匝数 n₁', name: "原线圈匝数", symbol: "n_1", tone: 'indigo', texUnit: "", min: 200, max: 2000, step: 100, value: 800 },
      { k: 'n2', label: '副线圈匝数 n₂', name: "副线圈匝数", symbol: "n_2", tone: 'indigo', texUnit: "", min: 200, max: 2000, step: 100, value: 200 },
      { k: 'U1', label: '输入电压 U₁', name: "输入电压", symbol: "U_1", tone: 'orange', texUnit: "V", min: 12, max: 220, step: 4, value: 220, unit: 'V' },
      { k: 'R', label: '负载电阻 R', name: "负载电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 10, max: 500, step: 10, value: 100, unit: 'Ω' },
    ],
    load: () => import('./transformer.js'),
  },

  transmit: {
    title: '远距离输电：损失为什么按电压平方下降',
    intro: "保持输送功率，把电压加倍，比较电流和线路上的热损失。",
    paired: false,
    presets: [{"label": "基准电压", "params": {"U": 110}}, {"label": "电压加倍", "params": {"U": 220}}],
    observation: { rowSizes: [4,4,3], instrument: true, heading: "输电损耗", formula: ["\\Delta P=I^2R"], plain: "输电损耗" },
    params: [
      { k: 'P', label: '输送功率 P', name: "输送功率", symbol: "P", tone: 'indigo', texUnit: "kW", min: 20, max: 600, step: 10, value: 200, unit: 'kW' },
      { k: 'U', label: '输送电压 U', name: "输送电压", symbol: "U", tone: 'orange', texUnit: "kV", min: 10, max: 500, step: 10, value: 110, unit: 'kV' },
      { k: 'R', label: '线路总电阻 R', name: "线路总电阻", symbol: "R", tone: 'indigo', texUnit: "\\Omega", min: 2, max: 80, step: 2, value: 20, unit: 'Ω' },
    ],
    load: () => import('./transmit.js'),
  },

  refract: {
    presets: [{label:'向法线偏折',params:{n1:1,n2:1.5,th1:40}}, {label:'全反射',params:{n1:1.5,n2:1,th1:52}}],
    paired: true,
    title: '折射定律与全反射：一条界面的两种结局',
    intro: "从法线量角；让光从光密介质射向光疏介质，观察折射光何时消失。",
    observation: { instrument: true, heading: "折射读数", formula: ["n_1\\sin\\theta_1=n_2\\sin\\theta_2"], plain: "折射读数" },
    params: [
      { k: 'n1', label: '介质 1 折射率 n₁', name: "介质一折射率", symbol: "n_1", tone: 'indigo', min: 1, max: 2.5, step: 0.05, value: 1, unit: '', texUnit: "" },
      { k: 'n2', label: '介质 2 折射率 n₂', name: "介质二折射率", symbol: "n_2", tone: 'orange', min: 1, max: 2.5, step: 0.05, value: 1.5, unit: '', texUnit: "" },
      { k: 'th1', label: '入射角 θ₁', name: "入射角", symbol: "\\theta_1", tone: 'green', min: 0, max: 89, step: 1, value: 40, unit: '°', texUnit: "{}^\\circ" },
    ],
    load: () => import('./refract.js'),
  },

  prism: {
    presets: [{label:'小顶角',params:{A:45,i1:45}}, {label:'大顶角',params:{A:65,i1:45}}],
    paired: true,
    title: '棱镜与色散：一束白光走成一条色带',
    intro: "改变入射角，依次跟踪光在两个界面的折射以及不同颜色的出射方向。",
    observation: { instrument: true, heading: "棱镜读数", formula: ["\\delta=i_1+r_2-A"], plain: "棱镜读数" },
    params: [
      { k: 'A', label: '棱镜顶角 A', name: "棱镜顶角", symbol: "A", tone: 'indigo', min: 30, max: 80, step: 1, value: 60, unit: '°', texUnit: "{}^\\circ" },
      { k: 'n', label: '折射率 n（589 nm）', name: "黄光折射率", symbol: "n", tone: 'orange', min: 1.35, max: 1.85, step: 0.01, value: 1.62, unit: '', texUnit: "" },
      { k: 'i1', label: '入射角 i₁', name: "入射角", symbol: "i_1", tone: 'green', min: 15, max: 75, step: 1, value: 45, unit: '°', texUnit: "{}^\\circ" },
    ],
    load: () => import('./prism.js'),
  },
  lens: {
    paired: true,
    title: '透镜成像：一支箭头怎样变成一支箭头',
    intro: "把物移近凸透镜的焦点，观察成像位置，再切换凹透镜作对照。",
    observation: { instrument: true, heading: "成像读数", formula: ["1/f=1/u+1/v"], plain: "成像读数" },
    modes: [
      { k: 'convex', label: '凸透镜' },
      { k: 'concave', label: '凹透镜' },
    ],
    params: [
      { k: 'f', label: '焦距 f', name: "焦距", symbol: "f", tone: 'indigo', min: 5, max: 30, step: 1, value: 15, unit: 'cm', texUnit: "cm" },
      { k: 'u', label: '物距 u', name: "物距", symbol: "u", tone: 'orange', min: 4, max: 90, step: 1, value: 30, unit: 'cm', texUnit: "cm" },
      { k: 'h', label: '物高 h', name: "物高", symbol: "h", tone: 'green', min: 1, max: 6, step: 0.1, value: 3, unit: 'cm', texUnit: "cm" },
    ],
    load: () => import('./lens.js'),
  },
  double: {
    presets: [{label:'中央亮纹',params:{y:0}}, {label:'一级暗纹',params:{lam:500,d:0.5,L:1,y:0.5}}],
    paired: true,
    title: '双缝干涉：一条亮一条暗从哪里来',
    intro: "移动观察点，比较两条光路的路程差和屏上亮暗位置。",
    observation: { instrument: true, heading: "条纹与光程差", formula: ["\\Delta x=L\\lambda/d"], plain: "条纹与光程差" },
    params: [
      { k: 'lam', label: '波长 λ', name: "波长", symbol: "\\lambda", tone: 'indigo', min: 400, max: 700, step: 5, value: 550, unit: 'nm', texUnit: "nm" },
      { k: 'd', label: '双缝间距 d', name: "双缝间距", symbol: "d", tone: 'orange', min: 0.1, max: 1, step: 0.02, value: 0.5, unit: 'mm', texUnit: "mm" },
      { k: 'L', label: '屏距 L', name: "屏距", symbol: "L", tone: 'green', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'm', texUnit: "m" },
      { k: 'y', label: '观察点位置 y', name: "观察点位置", symbol: "y", tone: 'purple', min: -6, max: 6, step: 0.05, value: 1.1, unit: 'mm', texUnit: "mm" },
    ],
    load: () => import('./double.js'),
  },
  diffract: {
    paired: true,
    title: '光的衍射：缝一窄，光就散开',
    intro: "在单缝模式改变缝宽，观察中央亮纹；在偏振模式转动检偏器，比较透射光强。",
    observation: { modeFormula: {slit:['a\\sin\\theta_1=\\lambda'],pol:['I_2=\\tfrac12 I_0\\cos^2\\theta']}, instrument: true, heading: "光强读数", formula: ["a\\sin\\theta_1=\\lambda", "I_2=\\tfrac12 I_0\\cos^2\\theta"], plain: "光强读数" },
    modes: [
      { k: 'slit', label: '单缝衍射' },
      { k: 'pol', label: '偏振' },
    ],
    params: [
      { k: 'lam', label: '波长 λ', name: "波长", symbol: "\\lambda", tone: 'indigo', min: 400, max: 700, step: 5, value: 550, unit: 'nm', texUnit: "nm" },
      { k: 'a', label: '缝宽 a', name: "缝宽", symbol: "a", tone: 'orange', min: 20, max: 200, step: 2, value: 60, unit: 'μm', texUnit: "\\mu m", modes: ['slit'] },
      { k: 'L', label: '屏距 L', name: "屏距", symbol: "L", tone: 'green', min: 0.5, max: 3, step: 0.1, value: 1, unit: 'm', texUnit: "m", modes: ['slit'] },
      { k: 'th', label: '检偏器转角 θ', name: "检偏器转角", symbol: "\\theta", tone: 'purple', min: 0, max: 180, step: 1, value: 45, unit: '°', texUnit: "{}^\\circ", modes: ['pol'] },
    ],
    load: () => import('./diffract.js'),
  },
  photo: {
    presets: [{label:'电子逸出',params:{lam:400,W:2.2}}, {label:'低于阈频',params:{lam:650,W:2.2}}],
    paired: true,
    title: '光电效应：光一照，电子就跑出来',
    intro: "分别调节光强和波长，比较饱和电流、遏止电压和电子能否逸出。",
    observation: { instrument: true, heading: "光电读数", formula: ["K_{\\max}=h\\nu-W"], plain: "光电读数" },
    params: [
      { k: 'lam', label: '波长 λ', name: "波长", symbol: "\\lambda", tone: 'indigo', min: 200, max: 700, step: 5, value: 400, unit: 'nm', texUnit: "nm" },
      { k: 'W', label: '逸出功 W', name: "逸出功", symbol: "W", tone: 'orange', min: 1.5, max: 5, step: 0.05, value: 2.2, unit: 'eV', texUnit: "eV" },
      { k: 'I0', label: '光强（相对）', name: "相对光强", symbol: "I_0", tone: 'green', min: 0.2, max: 2, step: 0.05, value: 1, unit: '', texUnit: "" },
      { k: 'U', label: '外加电压 U', name: "外加电压", symbol: "U", tone: 'purple', min: -3, max: 3, step: 0.05, value: 0, unit: 'V', texUnit: "V" },
    ],
    load: () => import('./photo.js'),
  },
  debroglie: {
    presets: [{label:'基准电压',params:{U:500}}, {label:'四倍电压',params:{U:2000}}],
    paired: true,
    title: '德布罗意波：电子越加速，它的波越短',
    intro: "将加速电压调为原来的四倍，比较电子的动量和物质波波长。",
    observation: { instrument: true, heading: "物质波读数", formula: ["\\lambda=h/p"], plain: "物质波读数" },
    params: [
      { k: 'U', label: '加速电压 U', name: "加速电压", symbol: "U", tone: 'indigo', min: 50, max: 5000, step: 50, value: 1000, unit: 'V', texUnit: "V" },
    ],
    load: () => import('./debroglie.js'),
  },
  atom: {
    paired: true,
    title: '能级跃迁：一次跳下去，发出一份光',
    intro: "选定跃迁的两个能级，在光谱条上找到对应波长。",
    observation: { instrument: true, heading: "能级与谱线", formula: ["h\\nu=E_i-E_f"], plain: "能级与谱线" },
    modes: [
      { k: 'jump', label: '一次跃迁' },
      { k: 'series', label: '一组谱线' },
    ],
    params: [
      { k: 'n1', label: '低能级 n₁', name: "低能级", symbol: "n_1", tone: 'indigo', min: 1, max: 4, step: 1, value: 2, unit: '', texUnit: "" },
      { k: 'n2', above: 'n1', label: '高能级 n₂', name: "高能级", symbol: "n_2", tone: 'orange', min: 2, max: 6, step: 1, value: 3, unit: '', texUnit: "", modes: ['jump'] },
    ],
    load: () => import('./atom.js'),
  },
  decay: {
    paired: true,
    title: '放射性衰变：哪一刻衰变，只能按概率说',
    intro: "比较每过一个半衰期时的剩余比例，观察抽样结果在理论曲线附近的涨落。",
    observation: { modeFormula: {rays:[]}, instrument: true, heading: "衰变观测", formula: ["N=N_0\\,2^{-t/T_{1/2}}"], plain: "衰变观测" },
    modes: [
      { k: 'decay', label: '半衰期' },
      { k: 'rays', label: '三种射线' },
    ],
    params: [
      { k: 'Th', label: '半衰期 T', name: "半衰期", symbol: "T_{1/2}", tone: 'indigo', min: 2, max: 20, step: 0.5, value: 6, unit: 's', texUnit: "s", modes: ['decay'] },
    ],
    load: () => import('./decay.js'),
  },
  nuclear: {
    title: '核反应与核能：裂变与聚变都朝铁峰爬升',
    intro: "沿比结合能曲线移动观察点，比较轻核、中等质量核和重核。",
    observation: { modeFormula: {chain:[]}, instrument: true, heading: "核物理读数", formula: ["E_b=\\Delta m c^2"], plain: "核物理读数" },
    modes: [
      { k: 'curve', label: '比结合能曲线' },
      { k: 'chain', label: '链式反应' },
    ],
    params: [
      { k: 'A', label: '质量数 A', name: "质量数", symbol: "A", tone: 'indigo', min: 2, max: 240, step: 1, value: 56, unit: '', texUnit: "", modes: ['curve'] },
      { k: 'k', label: '增殖系数 k', name: "增殖系数", symbol: "k", tone: 'orange', min: 0.6, max: 3, step: 0.1, value: 2.5, unit: '', texUnit: "", modes: ['chain'] },
    ],
    load: () => import('./nuclear.js'),
  },

  /* —— 实验与测量（实1–实6）—— */
  tapeexp: {
    compact: true,
    paired: true,
    intro: '先比较相同时间内的六段点距，再用速度图的斜率核对逐差结果。',
    observation: { instrument: true, responsiveRows: true, heading: '纸带读数', rowSizes: [4, 5], formula: ["a=\\frac{(s_4+s_5+s_6)-(s_1+s_2+s_3)}{9T_0^2}"] },
    title: '打点计时器：位移差恒为 aT₀²，逐差法求加速度',
    hint: '纸带每 0.02 s 打一个点，每五个点取一个计数点，间隔 T₀ = 0.10 s。相邻两段的位移差恒等于 aT₀²，把六段分成前后两半相减就用上了全部数据。速度图的纵截距为初速度，斜率为 a，与逐差法算出的值对上，就说明这套数据自洽。',
    params: [
      { k: 'a', label: '加速度 a', name: '加速度', symbol: "a", tone: 'indigo', texUnit: "m/s^2", min: 0.2, max: 2, step: 0.05, value: 1, unit: 'm/s²' },
      { k: 'v0', label: '初速度 v₀', name: '初速度', symbol: "v_0", tone: 'orange', texUnit: "m/s", min: 0.1, max: 1, step: 0.05, value: 0.3, unit: 'm/s' },
    ],
    load: async () => ({ create: (await import('./tape.js')).createExperiment }),
  },
  newton2exp: {
    compact: true,
    paired: true,
    intro: '观察小车从静止加速、砂桶同步下移。改变拉力后，再比较加速度工作点。',
    observation: { instrument: true, responsiveRows: true, heading: '力与加速度', rowSizes: [3, 4], formula: ["a=\\frac{F}{m}"] },
    title: '验证牛顿第二定律：a 正比于 F、反比于 m',
    hint: '砂桶的重力当作小车受到的拉力，前提是砂桶质量远小于小车。右栏画 a–F 图，是一条过原点的直线，斜率就是 1/m：把 m 拖大，直线变平；把 F 拖大，工作点沿直线往右上走。同一次释放中加速度恒定，速度与位移随时间增长。',
    params: [
      { k: 'F', label: '拉力 F', name: '拉力', symbol: "F", tone: 'indigo', texUnit: "N", min: 0.1, max: 1, step: 0.05, value: 0.4, unit: 'N' },
      { k: 'm', label: '小车质量 m', name: '小车质量', symbol: "m", tone: 'orange', texUnit: "kg", min: 0.2, max: 1, step: 0.05, value: 0.5, unit: 'kg' },
    ],
    load: () => import('./newton2exp.js'),
  },
  mechenergy: {
    compact: true,
    paired: true,
    intro: '设定下落终点，慢放观察等时点迹和重物的即时能量。',
    observation: { instrument: true, responsiveRows: true, heading: '能量读数', rowSizes: [3, 3], formula: ["\\frac{v^2}{2}=gh"] },
    title: '验证机械能守恒：½v² 与 gh 两条线重合',
    hint: '重物自由下落，纸带上的点距越来越疏。取重物为研究对象，忽略阻力时有 v² = 2gh，即 ½v² 与 gh 处处相等。右栏橙点是实测的 ½v²、绿虚线是理论上的 gh，两者贴在一起就说明重力势能转化成了动能。',
    params: [
      { k: 'h', label: '下落高度 h', name: '下落高度', symbol: "h", tone: 'indigo', texUnit: "m", min: 0.1, max: 1.2, step: 0.05, value: 0.6, unit: 'm' },
    ],
    load: () => import('./mechenergy.js'),
  },
  projectileexp: {
    compact: true,
    paired: true,
    intro: '慢放钢球从槽口到落地的过程，同色探针同步记录水平位移平方和下落距离。',
    observation: { instrument: true, responsiveRows: true, heading: '轨迹读数', rowSizes: [3, 4], formula: ["y=\\frac{g}{2v_0^2}x^2"] },
    title: '研究平抛运动：y 与 x² 成正比',
    hint: '钢球从斜槽末端水平飞出，水平方向匀速、竖直方向自由落体，消去 t 得 y = gx²/(2v₀²)。以 x² 为横轴作图，散点落在一条过原点的直线上，斜率是 g/(2v₀²)。把 v₀ 拖大，轨迹更平、图线斜率变小，由斜率能反过来算出 v₀。',
    params: [
      { k: 'H', label: '抛出高度 H', name: '抛出高度', symbol: "H", tone: 'indigo', texUnit: "m", min: 0.2, max: 1.2, step: 0.05, value: 0.8, unit: 'm' },
      { k: 'v0', label: '初速度 v₀', name: '初速度', symbol: "v_0", tone: 'orange', texUnit: "m/s", min: 0.5, max: 3, step: 0.1, value: 1.5, unit: 'm/s' },
    ],
    load: () => import('./projectileexp.js'),
  },
  momentumexp: {
    compact: true,
    paired: true,
    intro: '比较碰前、碰后两滑块的有向动量，再核对总量。',
    observation: { instrument: true, responsiveRows: true, heading: '碰撞数据', rowSizes: [4, 5], formula: ["m_1v_1+m_2v_2=m_1u_1+m_2u_2"] },
    title: '验证动量守恒：碰前碰后总动量对齐',
    hint: '气垫导轨上两滑块相碰，光电门测出碰前碰后的速度。弹性碰撞时动能也不损失，完全非弹性碰撞时两滑块粘在一起同速前进、动能的一部分转成内能。四个分动量和两行总动量共用零线；条向左表示反向，两行合计的端点应当对齐。',
    modes: [
      { k: 'elastic', label: '弹性碰撞' },
      { k: 'inelastic', label: '完全非弹性' },
    ],
    params: [
      { k: 'm1', label: 'A 的质量 m₁', name: '甲车质量', symbol: "m_1", tone: 'green', texUnit: "kg", min: 0.1, max: 0.6, step: 0.05, value: 0.2, unit: 'kg' },
      { k: 'm2', label: 'B 的质量 m₂', name: '乙车质量', symbol: "m_2", tone: 'indigo', texUnit: "kg", min: 0.1, max: 0.6, step: 0.05, value: 0.3, unit: 'kg' },
      { k: 'v1', label: '碰前 A 的速度', name: '甲车初速度', symbol: "v_1", tone: 'orange', texUnit: "m/s", min: 0.2, max: 1.2, step: 0.05, value: 0.6, unit: 'm/s' },
    ],
    load: () => import('./momentumexp.js'),
  },
  pendulumexp: {
    compact: true,
    paired: true,
    intro: '从悬点量到球心，用多次全振动的总时间估计一个周期。',
    observation: { instrument: true, responsiveRows: true, heading: '摆长与周期', rowSizes: [4, 4], formula: ["T^2=\\frac{4\\pi^2}{g}L"] },
    title: '用单摆测重力加速度：T² 与摆长成正比',
    hint: '摆长用米尺量、周期用 30 次全振动计时求平均，这样能压住起停表带来的误差。由 T = 2π√(L/g) 得 T² = (4π²/g)·L，右栏以 T² 为纵轴、L 为横轴，散点落在过原点的直线上，斜率是 4π²/g，反推就得到 g。',
    params: [
      { k: 'L', label: '摆长 L', name: '摆长', symbol: "L", tone: 'indigo', texUnit: "m", min: 0.3, max: 2, step: 0.05, value: 1, unit: 'm' },
    ],
    load: () => import('./pendulumexp.js'),
  },

  /* —— 实验与测量（实7–实12）—— */
  ohmexp: {
    compact: true,
    paired: true,
    intro: '切换内接与外接，观察哪只电表的读数包含了另一只表的影响。',
    observation: { instrument: true, responsiveRows: true, heading: '伏安测量', rowSizes: [3, 4], formula: ["R_{\\mathrm{测}}=\\frac{U}{I}"] },
    title: '伏安法测电阻：内接与外接的系统误差',
    hint: '内接时电压表跨在电流表与 Rₓ 上，测得的电阻多了电流表内阻；外接时电压表只跨在 Rₓ 上，电流表多读了一路表分流。右栏两条相对误差曲线一升一降，交点给出临界电阻，其常用近似为 √(R_A·R_V)：Rₓ 比它大用内接，比它小用外接。',
    modes: [
      { k: 'inner', label: '电流表内接' },
      { k: 'outer', label: '电流表外接' },
    ],
    params: [
      { k: 'Rx', label: '待测电阻 Rₓ', name: '待测电阻', symbol: "R_x", tone: 'green', texUnit: "\\Omega", min: 5, max: 500, step: 5, value: 50, unit: 'Ω' },
      { k: 'RA', label: '电流表内阻 R_A', name: '电流表内阻', symbol: "R_A", tone: 'indigo', texUnit: "\\Omega", min: 0.2, max: 5, step: 0.1, value: 1, unit: 'Ω' },
      { k: 'RV', label: '电压表内阻 R_V', name: '电压表内阻', symbol: "R_V", tone: 'orange', texUnit: "\\mathrm{k}\\Omega", min: 1, max: 20, step: 0.5, value: 5, unit: 'kΩ' },
    ],
    load: () => import('./ohmexp.js'),
  },
  emfexp: {
    compact: true,
    paired: true,
    intro: '改变外电阻，沿伏安直线读出电动势和内阻。',
    observation: { instrument: true, responsiveRows: true, heading: '电源读数', rowSizes: [3, 4], formula: ["U=\\varepsilon-Ir"] },
    title: '测电源电动势与内阻：U–I 直线的截距与斜率',
    hint: '电压表跨在电源两端读路端电压，电流表读干路电流。改变外电阻取若干组 U 与 I，右栏的点落在一条直线上：纵截距是电动势 ε，斜率的绝对值是内阻 r，横截距是短路电流 ε/r。',
    params: [
      { k: 'emf', label: '电动势 ε', name: '电动势', symbol: "\\varepsilon", tone: 'indigo', texUnit: "V", min: 1.5, max: 12, step: 0.5, value: 3, unit: 'V' },
      { k: 'r', label: '内阻 r', name: '内阻', symbol: "r", tone: 'orange', texUnit: "\\Omega", min: 0.5, max: 5, step: 0.1, value: 1.5, unit: 'Ω' },
      { k: 'R', label: '外电阻 R', name: '外电阻', symbol: "R", tone: 'green', texUnit: "\\Omega", min: 1, max: 20, step: 0.5, value: 4, unit: 'Ω' },
    ],
    load: () => import('./emfexp.js'),
  },
  multimeter: {
    compact: true,
    paired: true,
    intro: '先认表盘的示数和倍率，再切换热敏电阻观察温度的影响。',
    observation: { instrument: true, responsiveRows: true, heading: '电表读数', modeRows: { ohm: [3,3], sensor: [2,3] } },
    title: '多用电表：欧姆挡的刻度与热敏电阻',
    hint: '欧姆挡靠表内电池供电，指针的偏转由 I/I_max = R中/(R中+Rₓ) 决定，所以刻度左密右疏、0 在右端，读数 = 指针示数 × 倍率，指针落在中值附近最准。热敏电阻是 NTC，温度一升阻值就掉，串进电路后电流随之上升。',
    modes: [
      { k: 'ohm', label: '欧姆挡测电阻' },
      { k: 'sensor', label: '热敏电阻' },
    ],
    params: [
      { k: 'Rx', label: '待测电阻 Rₓ', name: '待测电阻', symbol: "R_x", tone: 'green', texUnit: "\\Omega", min: 5, max: 5000, step: 5, value: 1500, unit: 'Ω', modes: ['ohm'] },
      { k: 'mul', label: '倍率指数 n（×10ⁿ）', name: '倍率指数', symbol: "n", tone: 'indigo', min: 0, max: 3, step: 1, value: 2, modes: ['ohm'] },
      { k: 'T', label: '温度 t', name: '温度', symbol: "t", tone: 'orange', texUnit: "{}^\\circ C", min: 0, max: 100, step: 1, value: 25, unit: '℃', modes: ['sensor'] },
      { k: 'B', label: '材料常数 B', name: '材料常数', symbol: "B", tone: 'green', texUnit: "K", min: 1500, max: 5000, step: 100, value: 3500, unit: 'K', modes: ['sensor'] },
    ],
    load: () => import('./multimeter.js'),
  },
  refraction: {
    compact: true,
    paired: true,
    intro: '沿大头针连线找出入射点和出射点，再比较两角的正弦值。',
    observation: { instrument: true, responsiveRows: true, heading: '光路测量', rowSizes: [3, 4], formula: ["n=\\frac{\\sin i}{\\sin r}"] },
    title: '测玻璃的折射率：插针法与 sin i–sin r 直线',
    hint: '两根大头针定出入射光线，另两根定出射光线，进出玻璃砖的两点连起来就是玻璃里的光路。玻璃砖两面平行，出射光线与入射光线平行、只错开一段距离；sin i 与 sin r 之比恒等于 n，右栏各点落在一条过原点的直线上，斜率就是折射率。',
    params: [
      { k: 'i', label: '入射角 i', name: '入射角', symbol: "i", tone: 'indigo', texUnit: "{}^\\circ", min: 5, max: 80, step: 1, value: 45, unit: '°' },
      { k: 'n', label: '玻璃的折射率 n', name: '玻璃的折射率', symbol: "n", tone: 'orange', min: 1.2, max: 1.9, step: 0.01, value: 1.5 },
    ],
    load: () => import('./refraction.js'),
  },
  doubleslit: {
    compact: true,
    paired: true,
    intro: '沿观察屏比较相邻亮纹的位置，再在光强图中找对应的两个峰。',
    observation: { instrument: true, responsiveRows: true, heading: '条纹测量', rowSizes: [3, 4], formula: ["\\Delta x=\\frac{\\lambda L}{d}"] },
    title: '用双缝干涉测波长：条纹间距 Δx = λL/d',
    hint: '单色光经两条缝分成两束相干光，在屏上叠出一排等间距的明暗条纹。左栏是俯视的光路与屏上的条纹，右栏是屏上光强随位置的变化：亮纹等间距，间距正比于波长与屏距、反比于双缝间距。量出 Δx、d、L 三个量就能反求波长。',
    params: [
      { k: 'lam', label: '光的波长 λ', name: '光的波长', symbol: "\\lambda", tone: 'indigo', texUnit: "nm", min: 400, max: 700, step: 10, value: 550, unit: 'nm' },
      { k: 'd', label: '双缝间距 d', name: '双缝间距', symbol: "d", tone: 'orange', texUnit: "mm", min: 0.1, max: 0.6, step: 0.01, value: 0.2, unit: 'mm' },
      { k: 'L', label: '屏到双缝的距离 L', name: '屏到双缝的距离', symbol: "L", tone: 'green', texUnit: "m", min: 0.5, max: 2, step: 0.1, value: 1, unit: 'm' },
    ],
    load: () => import('./doubleslit.js'),
  },
  sigfig: {
    compact: true,
    paired: true,
    intro: '分别读出铅笔两端的位置，再观察多次测量的平均值与不确定度。',
    observation: { instrument: true, responsiveRows: true, heading: '重复测量', rowSizes: [4, 5], formula: ["u=\\frac{s}{\\sqrt{n}}"] },
    title: '误差与有效数字：读数末位是估读出来的',
    hint: '左栏一把最小分度为 1 mm 的刻度尺，铅笔两端各读一个数，估读到分度值的下一位，末位因此是估出来的。右栏把同一根铅笔反复量若干次，各次读数围着真值散开：平均值逐次稳定下来，平均值的标准不确定度按 σ/√n 收窄，结果该留几位就由它定。',
    params: [
      { k: 'len', label: '铅笔的长度 L', name: '铅笔的长度', symbol: "L", tone: 'indigo', texUnit: "cm", min: 1.5, max: 3, step: 0.01, value: 2.55, unit: 'cm' },
      { k: 'pos', label: '铅笔左端的位置', name: '左端位置', symbol: "a", tone: 'orange', texUnit: "cm", min: 0.4, max: 1.4, step: 0.01, value: 0.87, unit: 'cm' },
      { k: 'n', label: '测量次数 n', name: '测量次数', symbol: "n", tone: 'green', min: 5, max: 40, step: 1, value: 20 },
    ],
    load: () => import('./sigfig.js'),
  },

  /* —— 测量工具的使用（实13–实15）—— */
  vernier: {
    compact: true,
    paired: true,
    intro: '先找游标零线左侧的整毫米，再从放大图确定重合格数。',
    observation: { instrument: true, responsiveRows: true, heading: '卡尺读数', rowSizes: [3, 3], formula: ["L=m+k\\cdot\\Delta"] },
    title: '游标卡尺：主尺整毫米 + 游标对齐格数 × 精度',
    hint: '主尺的零线与固定量爪对齐，游标随活动量爪滑动。读数分两步：先看游标零线左边的整毫米，再在游标上找与主尺刻线重合的那一格，格数乘以精度（10 分度 0.1 mm、20 分度 0.05 mm、50 分度 0.02 mm）就是小数部分。右栏把重合处放大，游标卡尺不估读。',
    modes: [
      { k: 'd20', label: '20 分度' },
      { k: 'd10', label: '10 分度' },
      { k: 'd50', label: '50 分度' },
    ],
    params: [
      { k: 'L', label: '被测长度 L', name: '被测长度', symbol: "L", tone: 'indigo', texUnit: "mm", min: 1, max: 45, step: 0.01, value: 12.46, unit: 'mm' },
    ],
    load: () => import('./vernier.js'),
  },
  micrometer: {
    compact: true,
    paired: true,
    intro: '先读露出的半毫米，再沿基准线估读微分筒的小数部分。',
    observation: { instrument: true, responsiveRows: true, heading: '测微器读数', rowSizes: [3, 3], formula: ["L=a+t\\times 0.01\\,\\mathrm{mm}"] },
    title: '螺旋测微器：固定刻度读到半毫米，微分筒每格 0.01 mm',
    hint: '螺距 0.5 mm，微分筒转一圈、测微螺杆前进 0.5 mm；一周分 50 格，所以每格 0.01 mm。读数先看固定刻度露出几个半毫米，再看微分筒上与基准线对齐的格数，两者相加，末位再估读一位，结果写成三位小数。',
    params: [
      { k: 'L', label: '被测长度 L', name: '被测长度', symbol: "L", tone: 'indigo', texUnit: "mm", min: 0, max: 5, step: 0.001, value: 2.473, unit: 'mm' },
    ],
    load: () => import('./micrometer.js'),
  },
  gauges: {
    compact: true,
    paired: false,
    intro: '切换刻度尺、天平和电流表，先辨认分度，再读端点、游码或指针。',
    observation: { instrument: true, responsiveRows: true, heading: '仪器读数', rowSizes: [4] },
    title: '刻度尺、天平与电表：先认清分度值，再读到它的下一位',
    hint: '刻度尺的分度是 1 mm，读数估读到 0.1 mm；天平的游码每小格 0.2 g，砝码与游码相加就是被测质量；电流表 0.6 A 档分度 0.02 A，读数写到 0.01 A。三种量具的规矩是同一条：分度值决定读到哪一位，再往后那位靠估读。',
    modes: [
      { k: 'ruler', label: '刻度尺' },
      { k: 'balance', label: '托盘天平' },
      { k: 'meter', label: '电流表' },
    ],
    params: [
      { k: 'x', label: '被测物端点位置', name: '端点位置', symbol: "x", tone: 'indigo', texUnit: "cm", min: 0.2, max: 9.6, step: 0.001, value: 4.87, unit: 'cm', modes: ['ruler'] },
      { k: 'm', label: '被测质量 m', name: '被测质量', symbol: "m", tone: 'orange', texUnit: "g", min: 0, max: 200, step: 0.2, value: 63.4, unit: 'g', modes: ['balance'] },
      { k: 'I', label: '指针所指电流 I', name: '指针所指电流', symbol: "I", tone: 'green', texUnit: "A", min: 0, max: 0.6, step: 0.001, value: 0.372, unit: 'A', modes: ['meter'] },
    ],
    load: () => import('./gauges.js'),
  },
};

DEMOS.potentialU = {
  title: '匀强电场中的电势差与做功',
  intro: '保持板间场强，改变两点间距，比较电势差与电场力做功。',
  paired: true,
  observation: { instrument: true, heading: '电势差与功', formula: ['U_{AB}=Ed', 'W=q_0(V_{\\rm 起}-V_{\\rm 末})'], plain: '匀强电场的电势差与功' },
  modes: [{ k: 'uniform', label: '平行极板' }],
  presets: [{ label: '正电荷从 A 出发', params: { q0: 2 } }, { label: '负电荷从 B 出发', params: { q0: -2 } }],
  params: [
    { k: 'E', label: '场强 E', name: '场强', symbol: 'E', tone: 'orange', texUnit: 'V/m', min: 500, max: 5000, step: 100, value: 2000, unit: 'V/m' },
    { k: 'd', label: '沿场线距离 d', name: '沿场线距离', symbol: 'd', tone: 'green', texUnit: 'm', min: .02, max: .2, step: .01, value: .1, unit: 'm' },
    { k: 'q0', label: '试探电荷 q₀', name: '试探电荷', symbol: 'q_0', tone: 'indigo', texUnit: '\\mu C', min: -5, max: 5, step: .5, value: 2, unit: 'μC' },
  ],
  load: () => import('./potential.js'),
};

DEMOS.capacitorD = {
  title: '电子与正电子同时进入偏转板',
  intro: '每种速度各放一对电子和正电子，分别以基准速度的 0.65、1 和 1.35 倍同时入射。暂停后，比较同速粒子在中线两侧的位置。',
  observation: { instrument:true, rowSizes:[3,3,3], heading:'速度与有向偏移', formula:['|y_{\\rm 出}|=\\frac{eUL^2}{2mdv_0^2}'], plain:'顺利穿出时，偏移与入射速度的平方成反比。' },
  presets:[{label:'全部穿出',params:{Ud:200,L:5,v0:3}},{label:'慢速粒子撞板',params:{Ud:200,L:5,v0:2.2}}],
  params: DEMOS.capacitor.params.filter(p=>p.modes.includes('deflect')).map(({modes,...parameter})=>parameter),
  load:()=>import('./plate-deflection.js'),
};

DEMOS.ohmSeries = {
  ...DEMOS.ohm,
  modes: [{ k:'series', label:'串联分压' }],
  title: '串联电路：电流处处相等，电压按电阻正比分配',
  intro: "改变一个串联电阻，对照两段电压与总电压。",
};

DEMOS.ohmPar = {
  ...DEMOS.ohm,
  modes: [{ k:'par', label:'并联分流' }],
  title: '并联电路：电压相同，电流按电阻反比分配',
  intro: "增大一条支路的电阻，比较两条支路电流与干路电流。",
};

DEMOS.closedEff = {
  ...DEMOS.closed,
  modes: [{ k:'eff', label:'功率与效率' }],
  presets: [{label:'内外阻相等',params:{r:2,R:2}}, {label:'外阻加倍',params:{r:2,R:4}}],
  title: '电源的功率与效率：P出 与 η = R/(R+r)',
  intro: "将外电阻从小调大，分别观察输出功率与效率。",
};

DEMOS.powerMotor = {
  ...DEMOS.power,
  modes: [{ k:'motor', label:'电动机提升' }],
  observation: {...DEMOS.power.observation, rowSizes:[4,5], formula:['P_{\\rm 机}=UI-I^2R=mgv']},
  title: '电动机：电功率分成机械功率与热功率',
  intro: "逐步增大线圈电阻，观察热功率占比和重物提升速度。",
};

DEMOS.magnetDefine = {
  ...DEMOS.magnet,
  modes: [{ k:'define', label:'测量磁感应强度' }],
  presets: [{label:'基准导线',params:{I:4,L:.6}}, {label:'电流加倍',params:{I:8,L:.6}}, {label:'长度加倍',params:{I:4,L:1.2}}],
  title: '磁感应强度：B = F/(IL)，比值只由磁场决定',
  intro: "在导线垂直于磁场时比较三组电流和长度，核对测出的磁感应强度。",
};


/* 三条气体定律各给一块板：每块只开自己那一档，活塞走一遍看的正是那条定律 */
DEMOS.gaslawsBoyle = {
  ...DEMOS.gaslaws,
    presets: [{label:'低温',params:{T:220}}, {label:'高温',params:{T:420}}],
  modes: [DEMOS.gaslaws.modes[0]],
  title: '等温变化：pV 的乘积不变',
  intro: "在同一温度下观察压缩过程，比较活塞位置、压强和两者乘积。",
  observation: { instrument: true, heading: "等温读数", formula: ["pV=\\mathrm{const}"], plain: "等温读数" },
};

DEMOS.gaslawsIsobar = {
  ...DEMOS.gaslaws,
    presets: [{label:'低压',params:{p:1}}, {label:'高压',params:{p:2}}],
  modes: [DEMOS.gaslaws.modes[1]],
  title: '等压变化：V 与 T 成正比',
  intro: "保持压强，观察升温时活塞的位置和体积曲线的斜率。",
  observation: { instrument: true, heading: "等压读数", formula: ["V/T=\\mathrm{const}"], plain: "等压读数" },
};

DEMOS.gaslawsIsochor = {
  ...DEMOS.gaslaws,
    presets: [{label:'小容积',params:{V:15}}, {label:'大容积',params:{V:30}}],
  modes: [DEMOS.gaslaws.modes[2]],
  title: '等容变化：p 与 T 成正比',
  intro: "锁定体积，比较不同温度下的压强，再改变容器体积。",
  observation: { instrument: true, heading: "等容读数", formula: ["p/T=\\mathrm{const}"], plain: "等容读数" },
};

DEMOS.idealgasState = {
  ...DEMOS.idealgas,
    presets: [{label:'一摩尔',params:{n:1}}, {label:'两摩尔',params:{n:2}}],
  modes: [DEMOS.idealgas.modes[0]],
  title: '一定质量：点沿同一条双曲线走',
  intro: "改变温度或物质的量，观察同一体积对应的压强。",
  observation: { instrument: true, heading: "气体状态", formula: ["pV=nRT"], plain: "气体状态" },
};

DEMOS.idealgasPump = {
  ...DEMOS.idealgas,
    presets: [{label:'低温储气',params:{T:220}}, {label:'高温储气',params:{T:420}}],
  modes: [DEMOS.idealgas.modes[1]],
  title: '打气：质量变化时把 n 写成显式的量',
  intro: "跟随打气筒完成一次行程，比较相邻两次打气后的压强增量。",
  observation: { instrument: true, heading: "储气罐读数", formula: ["p=nRT/V"], plain: "储气罐读数" },
};

DEMOS.firstlawIso = {
  ...DEMOS.firstlaw,
    presets: [{label:'少量吸热',params:{Q:120}}, {label:'较多吸热',params:{Q:360}}],
  modes: [DEMOS.firstlaw.modes[0]],
  title: '等压加热：矩形面积就是气体对外做的功',
  intro: "观察等压膨胀时曲线下的面积，对照吸热、做功和内能变化。",
  observation: { instrument: true, heading: "能量收支", formula: ["\\Delta U=Q+W_{\\rm 外}"], plain: "能量收支" },
};

DEMOS.firstlawAdi = {
  ...DEMOS.firstlaw,
    presets: [{label:'轻度压缩',params:{k:1.3}}, {label:'深度压缩',params:{k:2.5}}],
  modes: [DEMOS.firstlaw.modes[1]],
  title: '绝热压缩：曲线下的面积全部进入内能',
  intro: "压缩隔热气缸，比较外界做功与内能增量。",
  observation: { instrument: true, heading: "能量收支", formula: ["Q=0,\\quad\\Delta U=W_{\\rm 外}"], plain: "能量收支" },
};

DEMOS.secondlawEngine = {
  ...DEMOS.secondlaw,
    presets: [{label:'小温差',params:{T1:500,T2:400}}, {label:'大温差',params:{T1:800,T2:300}}],
  modes: [DEMOS.secondlaw.modes[0]],
  title: '热机与效率：实际效率压在卡诺上限下方',
  intro: "固定一个热源的温度，观察热机效率及其上限怎样改变。",
  observation: { instrument: true, heading: "热机收支", formula: ["\\eta\\le1-T_2/T_1"], plain: "热机收支" },
};

DEMOS.secondlawMix = {
  ...DEMOS.secondlaw,
    presets: [{label:'少量分子',params:{N:12}}, {label:'较多分子',params:{N:48}}],
  modes: [DEMOS.secondlaw.modes[1]],
  title: '自发扩散：反向过程不是被禁止，而是等不到',
  intro: "观察抽走隔板后的粒子计数，再增大粒子数，比较相对涨落。",
  observation: { instrument: true, heading: "扩散观测", formula: ["P_{\\rm 全左}=2^{-N}"], plain: "扩散观测" },
};

/* 带回 id：外壳按它认「这台演示的标签位置」（gl-plbl 的键），标题日后改了也不会串档 */
export const demoOf = id => (DEMOS[id] ? { ...DEMOS[id], id } : undefined);
