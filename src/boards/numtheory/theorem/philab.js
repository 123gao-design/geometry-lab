import { NumberBoard, box, cells, factors, factorTex, gcd, integerSlider, label, totient } from '../number-board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { n: 24 };
  const decompose = B.sideFormula('质因数分解'), product = B.sideFormula('按不同质因数筛选');
  const counted = B.readout('互素格数', 'green'), calculated = B.readout('$\\varphi(n)$', 'gold');
  const judge = B.chipM('判读');
  B.setLegend([['green', '与 $n$ 互素'], ['guide', '与 $n$ 有公因子']]);
  B.renderFn = () => {
    const { n } = st, fac = factors(n);
    let count = 0;
    cells(B, n, (k, x, y, w, h) => {
      const coprime = gcd(k, n) === 1, color = coprime ? '#4ade80' : '#93a1b5';
      if (coprime) count++;
      box(B, x, y, w, h, color, coprime);
      label(B, x + w / 2, y + h / 2, `$${k}$`, color, 15, w);
    });
    decompose(`$${n}=${factorTex(fac)}$`);
    product(`$${n}${fac.map(([p]) => `(1-\\tfrac{1}{${p}})`).join('')}=${totient(n)}$`);
    counted(`$${count}$`); calculated(`$${totient(n)}$`);
    judge(`删去各质因数的倍数，剩下 $${count}$ 个整数`, 'ok');
  };
  integerSlider(B, 'n', st, 'n', 6, 36, 'n');
  B.hintM('比较素数、素数幂和两个不同素数的乘积，观察数表留下哪些格子。');
  B.render();
  return B;
}
