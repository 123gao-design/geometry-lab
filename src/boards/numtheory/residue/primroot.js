import { NumberBoard, integerSlider, orbit, orbitTex, totient } from '../number-board.js';

const primes = [7, 11, 13, 17];
export function createBoard(root) {
  const B = new NumberBoard(root), st = { pi: 0, g: 3 };
  const path = B.sideFormula('指数递增时的余数'), check = B.sideFormula('回到起点');
  const order = B.readout('阶', 'mint'), count = B.readout('原根个数', 'gold');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '起点 $g^0$', 'point'], ['mint', '幂的轨道'], ['mint', '回到 $1$', 'dashed']]);
  integerSlider(B, '素数 p', st, 'pi', 0, primes.length - 1, 'p', primes);
  const slider = integerSlider(B, '底数 g', st, 'g', 2, 16, 'g');
  B.renderFn = () => {
    const p = primes[st.pi];
    slider.max = p - 1;
    st.g = Math.min(p - 1, st.g);
    slider.sync(st.g);
    const seq = orbit(B, st.g, p), ord = seq.length - 1, full = ord === p - 1;
    path(orbitTex(seq));
    check(`$${st.g}^{${ord}}\\equiv 1\\pmod{${p}}$`);
    order(`$${ord}$`); count(`$\\varphi(${p - 1})=${totient(p - 1)}$`);
    judge(full ? `走遍全部 $${ord}$ 个非零余数，$${st.g}$ 是原根` : `只走过 $${ord}$ 个非零余数，$${st.g}$ 不是原根`, full ? 'ok' : '');
  };
  B.hintM('右侧从指数 $0$ 开始依次列出余数，最后一步返回起点。');
  B.render();
  return B;
}
