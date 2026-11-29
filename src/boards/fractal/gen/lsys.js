import { FractalBoard, presets } from '../fractal-board.js';
import { V, mk } from '../../../lib/board.js';

/* L 系统：把初始串按规则反复替换，再把结果当指令交给「龟」走一遍。
   F 前进并画线，+ 左转，- 右转，[ 存下当前位置与朝向，] 取回 —— 方括号让枝条能分叉后各走各的。 */
const PRESETS = [
  { name: '雪花曲线', axiom: 'F--F--F', rules: { F: 'F+F--F+F' }, ang: 60 },
  { name: '分形草', axiom: 'F', rules: { F: 'F[+F]F[-F]F' }, ang: 25 },
  { name: '递归分枝', axiom: 'X', rules: { X: 'F[+X]F[-X]+X', F: 'FF' }, ang: 20 },
];

export function createBoard(root) {
  const W = 470, H = 308;
  const B = new FractalBoard(root, W, H);
  const st = { kind: 1, n: 3 };
  const cN = B.readout('层数 $n$', 'gold');
  const cP = B.readout('线段数', 'mint');
  const cA = B.readout('转角', 'blue');

  const rules = B.sideFormula('重写规则'), seed = B.sideFormula('初始串'), judge = B.chipM('判读');
  function rewrite(n) {
    const pr = PRESETS[st.kind];
    let s = pr.axiom;
    for (let l = 0; l < n; l++) {
      let t = '';
      for (const ch of s) t += pr.rules[ch] ?? ch;
      s = t;
    }
    return s;
  }
  function turtle(s, angDeg) {
    const segs = [];
    let x = 0, y = 0, a = Math.PI / 2;
    const stack = [];
    const da = angDeg * Math.PI / 180;
    for (const ch of s) {
      if (ch === 'F') {
        const nx = x + Math.cos(a), ny = y + Math.sin(a);
        segs.push([V(x, y), V(nx, ny), stack.length]);
        x = nx;
        y = ny;
      } else if (ch === 'f') {
        x += Math.cos(a);
        y += Math.sin(a);
      } else if (ch === '+') a += da;
      else if (ch === '-') a -= da;
      else if (ch === '[') stack.push([x, y, a]);
      else if (ch === ']') { const p = stack.pop(); if (p) { x = p[0]; y = p[1]; a = p[2]; } }
    }
    return segs;
  }

  B.renderFn = () => {
    const pr = PRESETS[st.kind];
    const segs = turtle(rewrite(st.n), pr.ang);
    let xm = Infinity, xM = -Infinity, ym = Infinity, yM = -Infinity;
    for (const [a, b] of segs) {
      xm = Math.min(xm, a.x, b.x);
      xM = Math.max(xM, a.x, b.x);
      ym = Math.min(ym, a.y, b.y);
      yM = Math.max(yM, a.y, b.y);
    }
    if (!segs.length) { xm = 0; xM = 1; ym = 0; yM = 1; }
    const m = B.isoFit(xm, xM, ym, yM, [0, 0, W, H], 16);
    const groups = [[], [], []], tones = ['blue', 'mint', 'gold'];
    for (const [a, b, depth] of segs) {
      groups[Math.min(depth, 2)].push(`M${m.px(a.x).toFixed(2)},${m.py(a.y).toFixed(2)}L${m.px(b.x).toFixed(2)},${m.py(b.y).toFixed(2)}`);
    }
    groups.forEach((path, i) => {
      if (path.length) mk('path', { d: path.join(''), fill: 'none', stroke: B.diagramColors[tones[i]],
        'stroke-width': segs.length > 600 ? .85 : 1.75, 'stroke-linecap': 'round' }, B.dyn);
    });
    if (!segs.length) B.dot(V(W / 2, H / 2), 5, { fill: '#ffd166' });
    B.setLegend(st.kind === 0 ? [['blue', '龟行轨迹']] : [['blue', '主路径'], ['mint', '一级分枝'], ['gold', '更深分枝']]);
    seed(`$\\mathtt{${pr.axiom}}$`);
    rules(Object.entries(pr.rules).map(([a, b]) => `$\\mathtt{${a}}\\to\\mathtt{${b}}$`).join('　'));
    judge(segs.length ? '每个 $F$ 画一段；方括号保存和恢复分枝起点及方向' : '初始符号 $X$ 只参与替换，第零层尚未画线');
    mark(st.kind);
    cN(`${st.n}`);
    cP(`${segs.length}`);
    cA(`$${pr.ang}^\\circ$`);
  };

  const nS = B.slider('层数 n', 0, 5, 1, st.n, v => { st.n = v; B.render(); });
  const mark = presets(B, PRESETS.map(p => p.name), i => { st.kind = i; st.n = 3; nS.sync(3); });
  B.hintM('一串字符长成植物 —— 重写规则就是它的基因');
  B.render();
  return B;
}
