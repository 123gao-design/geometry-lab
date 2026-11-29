import { NumberBoard, box, cells, integerSlider, label } from '../number-board.js';

const primes = [7, 11, 13, 17, 19, 23];
export function createBoard(root) {
  const B = new NumberBoard(root, 450, 264), st = { pi: 0, a: 2 };
  const roots = B.sideFormula('平方根'), criterion = B.sideFormula('欧拉判别准则');
  const count = B.readout('二次剩余个数', 'mint'), test = B.readout('判别值（模 $p$）', 'gold');
  const judge = B.chipM('判读');
  B.setLegend([['mint', '有平方根'], ['guide', '无平方根'], ['gold', '当前 $a$', 'point']]);
  integerSlider(B, '素数 p', st, 'pi', 0, primes.length - 1, 'p', primes);
  const slider = integerSlider(B, 'a', st, 'a', 1, 22, 'a');
  B.renderFn = () => {
    const p = primes[st.pi], a = st.a = Math.min(st.a, p - 1);
    slider.max = p - 1;
    slider.sync(a);
    const table = Array.from({ length: p }, () => []);
    for (let x = 1; x < p; x++) table[x * x % p].push(x);
    cells(B, p - 1, (v, x, y, w, h) => {
      const pair = table[v], color = pair.length ? '#67e8f9' : '#93a1b5';
      box(B, x, y, w, h, color, !!pair.length);
      if (v === a) B.dot({ x: x + 8, y: y + 8 }, 5, { fill: '#ffd166' });
      label(B, x + w / 2, y + h * .35, `$${v}$`, color, 17, w);
      label(B, x + w / 2, y + h * .73, pair.length ? `$${pair.join(',\\,')}$` : '无根', color, 12, w);
    });
    const solutions = table[a], exponent = (p - 1) / 2;
    let residue = 1;
    for (let k = 0; k < exponent; k++) residue = residue * a % p;
    roots(solutions.length ? `$x\\equiv ${solutions.join(',\\,')}\\pmod{${p}}$` : `$x^2\\equiv ${a}\\pmod{${p}}$ 无解`);
    criterion(`$${a}^{${exponent}}\\equiv ${residue === 1 ? '1' : '-1'}\\pmod{${p}}$`);
    count(`$${exponent}$`); test(`$${residue}$`);
    judge(solutions.length ? `两根互为相反数，平方都与 $${a}$ 同余` : `$${a}$ 是模 $${p}$ 的非二次剩余`, solutions.length ? 'ok' : '');
  };
  B.hintM('格子上方是非零余数，下方是平方后落在这个格子的根。');
  B.render();
  return B;
}
