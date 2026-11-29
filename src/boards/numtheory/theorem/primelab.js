import { NumberBoard, box, cells, factors, factorTex, integerSlider, label } from '../number-board.js';

export function createBoard(root) {
  const B = new NumberBoard(root), st = { n: 60 };
  const decomposition = B.sideFormula('质因数分解');
  const count = B.readout('素数个数', 'gold'), last = B.readout('最后一个素数', 'mint');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '素数'], ['guide', '合数'], ['violet', '单位 $1$']]);
  B.renderFn = () => {
    const { n } = st, primes = [];
    cells(B, n, (k, x, y, w, h) => {
      const prime = factors(k)[0]?.[0] === k;
      if (prime) primes.push(k);
      const color = prime ? '#ffd166' : k === 1 ? '#c084fc' : '#93a1b5';
      box(B, x, y, w, h, color, prime || k === 1);
      label(B, x + w / 2, y + h / 2, `$${k}$`, color, 15, w);
    });
    const fac = factors(n), prime = primes.at(-1) === n;
    decomposition(prime ? `$${n}=${n}^{1}$` : `$${n}=${factorTex(fac)}$`);
    count(`$\\pi(${n})=${primes.length}$`); last(`$${primes.at(-1)}$`);
    judge(prime ? `$${n}$ 的正因数只有 $1$ 和它本身` : `$${n}$ 的最小质因数是 $${fac[0][0]}$`);
  };
  integerSlider(B, '上界 n', st, 'n', 10, 60, 'n');
  B.hintM('逐步增大上界，观察素数个数在哪些位置增加。');
  B.render();
  return B;
}
