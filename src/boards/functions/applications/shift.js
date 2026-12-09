import { V, mk } from '../../../lib/board.js';
import { FunctionBoard } from '../function-board.js';
import { presetRow } from '../properties/preset-row.js';
import '../../info-readings.css';
import './shift.css';

const LOG = {
  name: '对数模型', formula: '$x-1-\\ln x$', c: 1,
  f: x => x - 1 - Math.log(x), left: 0.02, right: 4.5,
};
const EXP = {
  name: '指数模型', formula: '$e^x-x-1$', c: 0,
  f: x => Math.expm1(x) - x, left: -3, right: 2,
};
const SQUARE = {
  name: '抛物线', formula: '$x^2$', c: 0,
  f: x => x * x, left: -1.6, right: 1.6,
};

function makeBoard(root, height) {
  root.classList.add('fn-study-board', 'fn-wrap-legend', 'shift-board');
  const board = new FunctionBoard(root, 820, height);
  board.svg.classList.add('shift-plot');
  // 内嵌规则随 SVG 导出，KaTeX 的子元素继续使用各自的数学字族。
  const kai = getComputedStyle(root).getPropertyValue('--shift-kai');
  mk('style', {}, board.svg).textContent = '.shift-plot .bd-tex { font-family:' + kai + ' !important; }';
  return board;
}

// 从谷底沿选定分支向外，函数值严格递增；不论左右都可用同一个二分过程。
function atHeight(model, end, h) {
  if (h === 0) return model.c;
  let inner = model.c, outer = end;
  for (let i = 0; i < 52; i++) {
    const mid = (inner + outer) / 2;
    if (model.f(mid) < h) inner = mid;
    else outer = mid;
  }
  return (inner + outer) / 2;
}

function choice(board, state, models) {
  presetRow(board.ctrl, '选择函数', models, i => {
    state.model = models[i];
    board.render();
  });
}

function number(x) {
  if (Math.abs(x) < 1e-13) return '0';
  const [value, power] = x.toPrecision(3).split('e');
  return power ? value + '\\times10^{' + Number(power) + '}' : value;
}

function frame(B, st, xMin, xMax, yMax, anchors) {
  const M = B.mapFit(xMin, xMax, -0.22, yMax, [16, 16, B.w - 32, B.h - 32]);
  B.grid({ ...M, grid: st.grid, labs: st.labs, gy: 0.5, gx: 0.5 });
  const x0 = st.model === LOG ? Math.max(0.001, M.X0) : M.X0;
  B.plot(st.model.f, M, { x0, anchors, stroke: B.diagramColors.blue, 'stroke-width': 2.6 });
  return (x, y) => V(M.px(x), M.py(y));
}

const dashed = { 'stroke-dasharray': '5 5', 'stroke-width': 1.35 };

export function createChordBoard(root) {
  const B = makeBoard(root, 410);
  const st = { model: SQUARE, height: 0.8, grid: true, labs: true };
  const left = B.readout('左段 $L$'), right = B.readout('右段 $R$', 'mint');
  const shift = B.readout('中点偏移 $\\Delta$', 'gold');
  B.slider('水平弦高度', 0, 1.2, 0.02, st.height, h => { st.height = h; B.render(); },
    'h', value => '$h=' + value + '$');
  B.graphToggles(st, ['grid', 'labs']);
  choice(B, st, [SQUARE, LOG, EXP]);
  B.renderFn = () => {
    const { model, height: h } = st, { c } = model, colors = B.diagramColors;
    const a = atHeight(model, model.left, h), b = atHeight(model, model.right, h);
    const m = (a + b) / 2;
    // 固定同一模型的视野，让水平线升降时的长度变化可以直接比较。
    const xMin = atHeight(model, model.left, 1.2) - 0.22;
    const xMax = atHeight(model, model.right, 1.2) + 0.22;
    const p = frame(B, st, xMin, xMax, 1.55, [a, c, b]);
    B.seg(p(xMin, h), p(xMax, h), { stroke: colors.guide, ...dashed });
    B.seg(p(c, 0), p(c, 1.48), { stroke: colors.gold, ...dashed });
    B.seg(p(a, h), p(c, h), { stroke: colors.blue, 'stroke-width': 3.4 });
    B.seg(p(c, h), p(b, h), { stroke: colors.mint, 'stroke-width': 3.4 });
    B.glowPoints([[p(c, 0), colors.gold], [p(m, h), colors.violet],
      [p(a, h), colors.blue], [p(b, h), colors.mint]]);
    B.note('谷底 $c$', '#ffd166'); B.note('弦中点 $m$', '#c084fc');
    B.note('左根 $a$', '#5cadff'); B.note('右根 $b$', '#67e8f9');
    left('$' + number(c - a) + '$'); right('$' + number(b - c) + '$');
    shift('$' + number(m - c) + '$');
  };
  B.render();
  return B;
}

export function createMirrorBoard(root) {
  const B = makeBoard(root, 390);
  const st = { model: LOG, t: 0.7, grid: true, labs: true };
  const left = B.readout('左点高度', 'gold'), right = B.readout('右点高度', 'mint');
  const delta = B.readout('右减左 $D(t)$', 'violet');
  B.slider('离谷底的距离', 0, 0.9, 0.02, st.t, t => { st.t = t; B.render(); },
    't', value => '$t=' + value + '$');
  B.graphToggles(st, ['grid', 'labs']);
  choice(B, st, [LOG, EXP, SQUARE]);
  B.renderFn = () => {
    const { model, t } = st, { c, f } = model, colors = B.diagramColors;
    const a = c - t, b = c + t, ya = f(a), yb = f(b);
    const yMax = Math.max(f(c - 0.9), f(c + 0.9)) * 1.12;
    const p = frame(B, st, c - 1.1, c + 1.1, yMax, [a, c, b]);
    for (const [x, y, color] of [[a, ya, colors.gold], [b, yb, colors.mint]]) {
      B.seg(p(x, 0), p(x, y), { stroke: color, 'stroke-width': 2.6 });
      B.seg(p(x, y), p(c, y), { stroke: color, ...dashed });
    }
    B.glowPoints([[p(c, 0), colors.blue], [p(a, ya), colors.gold], [p(b, yb), colors.mint]]);
    B.note('左点 $c-t$', '#ffd166'); B.note('右点 $c+t$', '#67e8f9');
    left('$' + number(ya) + '$'); right('$' + number(yb) + '$');
    delta('$' + number(yb - ya) + '$');
  };
  B.render();
  return B;
}

export function createMeansBoard(root) {
  const B = makeBoard(root, 300);
  let ratio = 5;
  const st = { grid: true, labs: true };
  const geometric = B.readout('几何平均数', 'mint');
  const logarithmic = B.readout('对数平均数', 'gold');
  const arithmetic = B.readout('算术平均数', 'violet');
  B.slider('两根的比值', 1, 10, 0.1, ratio, u => { ratio = u; B.render(); },
    'u', value => '$u=' + value + '$');
  B.graphToggles(st, ['grid', 'labs']);
  B.renderFn = () => {
    const u = ratio, a = u === 1 ? 1 : Math.log1p(u - 1) / (u - 1);
    const b = u * a, g = Math.sqrt(a * b), m = (a + b) / 2;
    const colors = B.diagramColors;
    const px = x => 155 + x * 230;
    B.arrow(V(px(0), 65), V(px(2.75), 65), { stroke: colors.axis, fill: colors.axis, head: 9 });
    B.seg(V(px(a), 65), V(px(b), 65), { stroke: colors.blue, 'stroke-width': 3 });
    for (const x of [0, 0.5, 1, 1.5, 2, 2.5]) {
      B.seg(V(px(x), 66), V(px(x), 72), { stroke: colors.guide });
      if (st.grid) B.seg(V(px(x), 102), V(px(x), 265), { stroke: colors.rule, 'stroke-dasharray': '2 6' });
      if (st.labs) B.tex(V(px(x), 86), '$' + x + '$', { anchor: 'mid', size: 15, w: 40 });
    }
    if (st.labs) {
      B.tex(V(px(a), 42), u === 1 ? '$a=b$' : '$a$', { anchor: 'mid', size: 18, w: 60 });
      if (u > 1) B.tex(V(px(b), 42), '$b$', { anchor: 'mid', size: 18, w: 40 });
    }
    B.seg(V(px(1), 100), V(px(1), 265), { stroke: colors.gold, ...dashed });
    const marks = [[V(px(a), 65), colors.blue], [V(px(b), 65), colors.blue]];
    for (const [value, label, y, tone] of [[g, '$\\sqrt{ab}$', 136, 'mint'],
      [1, '对数平均数', 192, 'gold'], [m, '$(a+b)/2$', 248, 'violet']]) {
      B.tex(V(132, y), label, { size: 19, w: 120, anchor: 'end', color: colors[tone] });
      B.seg(V(px(0), y), V(px(2.7), y), { stroke: colors.rule, 'stroke-opacity': 0.65 });
      B.seg(V(px(1), y), V(px(value), y), { stroke: colors[tone], 'stroke-width': 3.2 });
      marks.push([V(px(value), y), colors[tone]]);
    }
    B.glowPoints(marks);
    geometric('$' + g.toFixed(5) + '$'); logarithmic('$1$'); arithmetic('$' + m.toFixed(5) + '$');
  };
  B.render();
  return B;
}

const RATIONAL = {
  label: '形状参数', symbol: '\\lambda', key: 'lambda', min: -1, max: 2.5, initial: 0.5,
  center: () => 1,
  f(x, k) {
    const z = x - 1, denominator = 1 + k * z;
    return denominator > 0 ? z * z / denominator : NaN;
  },
  roots(k, h) {
    const halfSum = k * h / 2, radius = Math.sqrt(h + halfSum * halfSum);
    return [1 + halfSum - radius, 1 + halfSum + radius];
  },
};
const LOG_SQUARE = {
  label: '尺度参数', symbol: 's', key: 's', min: 0.5, max: 4, initial: 2,
  center: s => s,
  f: (x, s) => x > 0 ? Math.log(x / s) ** 2 : NaN,
  roots(s, h) {
    const t = Math.sqrt(h);
    return [s * Math.exp(-t), s * Math.exp(t)];
  },
};

function pairBoard(root, model) {
  const B = makeBoard(root, 400);
  const st = { parameter: model.initial, height: 0.5, grid: true, labs: true };
  const aValue = B.readout('左根 $a$'), bValue = B.readout('右根 $b$', 'mint');
  const shift = B.readout('中点偏移 $m-c$', 'violet');
  B.groupReadings('根的组合');
  if (model === RATIONAL) B.readingGroup.classList.add('shift-root-combinations');
  const sum = B.readout('根和 $S$'), product = B.readout('根积 $P$', 'mint');
  const difference = B.readout('和减积 $S-P$', 'gold');
  const reciprocal = model === RATIONAL ? B.readout('倒数和', 'violet') : null;
  B.chipRow.dataset.readingStyle = 'info';
  const count = B.chipM('交点判读');
  B.slider(model.label, model.min, model.max, 0.1, st.parameter, k => { st.parameter = k; B.render(); },
    model.key, value => '$' + model.symbol + '=' + value + '$');
  B.slider('水平线高度', -0.3, 1, 0.05, st.height, h => { st.height = h; B.render(); },
    'h', value => '$h=' + value + '$');
  B.graphToggles(st, ['grid', 'labs']);
  B.renderFn = () => {
    const { parameter: k, height: h } = st, c = model.center(k), colors = B.diagramColors;
    const [lo, hi] = model.roots(k, 1);
    const pad = (hi - lo) * 0.09;
    const M = B.mapFit(lo - pad, hi + pad, -0.4, 1.3, [16, 16, B.w - 32, B.h - 32]);
    const p = (x, y) => V(M.px(x), M.py(y));
    const roots = h < 0 ? [] : model.roots(k, h);
    B.grid({ ...M, grid: st.grid, labs: st.labs, gx: hi - lo > 6 ? 1 : 0.5, gy: 0.5 });
    B.plot(x => model.f(x, k), M, { anchors: [c, ...roots], stroke: colors.blue, 'stroke-width': 2.6 });
    B.seg(p(c, -0.32), p(c, 1.2), { stroke: colors.gold, ...dashed });
    B.seg(p(lo - pad, h), p(hi + pad, h), { stroke: colors.guide, ...dashed });
    const marks = [[p(c, 0), colors.gold]];
    B.note('极小值点 $c$', '#ffd166');
    if (roots.length) {
      const [a, b] = roots, m = (a + b) / 2;
      B.seg(p(a, h), p(b, h), { stroke: colors.mint, 'stroke-width': 2.5 });
      marks.push([p(m, h), colors.violet], [p(a, h), colors.blue], [p(b, h), colors.mint]);
      B.note('弦中点 $m$', '#c084fc');
      const values = [a, b, m - c, a + b, a * b, a + b - a * b];
      [aValue, bValue, shift, sum, product, difference].forEach((set, i) =>
        set('$' + Number(values[i].toFixed(5)) + '$'));
      if (reciprocal) reciprocal(Math.abs(a * b) < 1e-12 ? '无定义' : '$' + Number((1 / a + 1 / b).toFixed(5)) + '$');
      count(h === 0 ? '两根合并，按重根计' : '两个不同的实根');
    } else {
      for (const set of [aValue, bValue, shift, sum, product, difference]) set('—');
      reciprocal?.('—');
      count('水平线低于谷底，无实根');
    }
    B.glowPoints(marks);
  };
  B.render();
  return B;
}

export const createParameterBoard = root => pairBoard(root, RATIONAL);
export const createScaleBoard = root => pairBoard(root, LOG_SQUARE);
