import { NumberBoard, factors, gcd, integerSlider, orbit, orbitTex, totient } from '../number-board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { m: 7, a: 3 };
  const path = B.sideFormula('从 $a^0$ 开始的余数'), theorem = B.sideFormula('定理核验');
  const order = B.readout('阶', 'blue'), power = B.readout('$a^{\\varphi(m)}\\bmod m$', 'mint');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '起点 $1$', 'point'], ['mint', '乘一次 $a$'], ['mint', '首次重复', 'dashed']]);
  B.renderFn = () => {
    const { a, m } = st, seq = orbit(B, a, m), d = gcd(a, m), phi = totient(m);
    const ord = seq.length - 1, prime = factors(m)[0][0] === m;
    path(orbitTex(seq));
    const v = a ** phi % m;
    theorem(d === 1 ? `$${a}^{${phi}}\\equiv 1\\pmod{${m}}$` : `$\\gcd(${a},${m})=${d}>1$`);
    order(d === 1 ? `$${ord}$` : '未定义'); power(`$${v}$`);
    judge(d === 1 ? `${prime ? '费马小定理' : '欧拉定理'}适用，$${ord}\\mid ${phi}$` : `轨道在余数 $${seq.at(-1)}$ 处重复，欧拉定理的互素条件未满足`, d === 1 ? 'ok' : 'warn');
  };
  integerSlider(B, '模 m', st, 'm', 3, 12, 'm');
  integerSlider(B, '底数 a', st, 'a', 2, 11, 'a');
  B.hintM('沿连线逐次乘以底数，数一数从起点首次回到 $1$ 经过了几步。');
  B.render();
  return B;
}
