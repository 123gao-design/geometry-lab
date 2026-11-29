import { AlgebraBoard, indices, table } from '../algebra-board.js';

export function createBoard(root) {
  const B = new AlgebraBoard(root, 360);
  let n = 6;
  const units = B.readout('可逆元数', 'green'), divisors = B.readout('非零零因子数', 'red');
  const rule = B.sideFormula('乘法逆元'), verdict = B.chipM('结构判定');
  B.setLegend([['green', '乘积为 $1$'], ['red', '非零元乘积为 $0$'], ['blue', '其余乘积']]);
  B.renderFn = () => {
    const els = indices(n), op = (a, b) => a * b % n;
    table(B, els, op, (a, b, v) => v === 1 ? 'green' : v === 0 && a && b ? 'red' : 'blue', '\\times');
    const invertible = els.filter(a => els.some(b => op(a, b) === 1));
    const nonunits = els.filter(a => a > 0 && !invertible.includes(a));
    const zero = nonunits.length;
    units(`$${invertible.length}$`);
    divisors(`$${zero}$`);
    rule(`$ab\\equiv1\\pmod{${n}}$`);
    const unitSet = '$\\{' + invertible.join(',') + '\\}$';
    verdict(zero ? `可逆元为 ${unitSet}，非零零因子为 $\\{${nonunits.join(',')}\\}$，此环不是域` :
      `可逆元为 ${unitSet}，即全部非零元，构成域 $\\mathbb F_{${n}}$`);
  };
  B.slider('模数 n', 4, 12, 1, n, v => { n = v; B.render(); });
  B.hintM('沿非零元素所在行寻找乘积为一的格子，比较素数模和合数模。');
  B.render();
  return B;
}
