import { AlgebraBoard, indices, math, presets, table } from '../algebra-board.js';

/* 二元运算表：集合 {0,…,n−1} 上的模 n 加法 / 乘法 / 减法。
   逐条核验封闭、结合、幺元、逆元，把「半群」「幺半群」「群」的差别摆在同一张表上。 */
const MODES = ['模 n 加法', '模 n 乘法', '模 n 减法'];

export function createBoard(root) {
  const B = new AlgebraBoard(root);
  const st = { n: 4, m: 0 };
  const select = presets(B, MODES, i => { st.m = i; });
  const identity = B.readout('幺元', 'gold'), inverses = B.readout('可逆性', 'mint');
  const check = B.sideFormula('结合律核验'), verdict = B.chipM('代数结构');
  const op = (a, b) => st.m === 0 ? (a + b) % st.n : st.m === 1 ? (a * b) % st.n : ((a - b) % st.n + st.n) % st.n;

  const analyse = () => {
    const n = st.n, els = [...Array(n).keys()];
    let e = null;
    for (const x of els) if (els.every(y => op(x, y) === y && op(y, x) === y)) { e = x; break; }
    let wit = null;
    outer: for (const a of els) for (const b of els) for (const c of els)
      if (op(op(a, b), c) !== op(a, op(b, c))) { wit = [a, b, c]; break outer; }
    const inv = e === null ? false : els.every(x => els.some(y => op(x, y) === e && op(y, x) === e));
    return { e, wit, inv };
  };

  B.renderFn = () => {
    const { n, m } = st, { e, wit, inv } = analyse();
    const symbol = ['+', '\\times', '-'][m];
    table(B, indices(n), op, (i, j, value) => wit && i === wit[0] && j === wit[1] ? 'orange' : value === e ? 'gold' : 'blue', symbol);
    select(m);
    B.setLegend([['blue', '模 $n$ 的运算结果'], ...(e !== null ? [['gold', '结果为幺元']] : []),
      ...(wit ? [['orange', '反例的前两个输入']] : [])]);
    identity(e === null ? '无' : math(e));
    inverses(e === null ? '无幺元' : inv ? '全体可逆' : '部分可逆');
    if (wit) {
      const [a, b, c] = wit;
      check(`$(${a}-${b})-${c}\\equiv ${op(op(a, b), c)}$；$${a}-(${b}-${c})\\equiv ${op(a, op(b, c))}$`);
    } else check('$(a*b)*c=a*(b*c)$');
    verdict(wit ? '封闭，但反例使结合律失效，不能构成半群' : inv ? '封闭、结合，有幺元且每个元素都有逆元，构成群' : '封闭、结合且有幺元，构成幺半群');
  };
  B.slider('元素个数 n', 3, 6, 1, st.n, v => { st.n = v; B.render(); });
  B.hint('换一种运算或换一个 n，逐条看哪个条件先断');
  B.render();
  return B;
}
