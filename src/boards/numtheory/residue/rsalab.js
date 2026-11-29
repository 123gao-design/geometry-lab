import { V } from '../../../lib/board.js';
import { NumberBoard, box, gcd, integerSlider, label } from '../number-board.js';

const PR = [5, 7, 11, 13];
const pw = (b, e, m) => { let r = 1 % m; b %= m; while (e > 0) { if (e & 1) r = r * b % m; b = b * b % m; e >>= 1; } return r; };
function inv(a, m) {
  let [r0, r1] = [a % m, m], [s0, s1] = [1, 0];
  while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; }
  return ((s0 % m) + m) % m;
}

export function createBoard(root) {
  const B = new NumberBoard(root, 520, 195), st = { pi: 0, qi: 1, e: 3, m: 7 };
  const modulus = B.sideFormula('模数与欧拉函数'), inverse = B.sideFormula('指数配对');
  const pub = B.readout('公钥 $(n,e)$', 'violet'), priv = B.readout('私钥指数 $d$', 'green');
  const judge = B.chipM('判读');
  B.setLegend([['gold', '明文'], ['violet', '密文'], ['green', '还原值']]);
  B.renderFn = () => {
    const p = PR[st.pi], q = PR[st.qi], n = p * q, m = st.m % n;
    const ph = p === q ? p * (p - 1) : (p - 1) * (q - 1);
    let e = st.e;
    while (gcd(e, ph) !== 1) e++;
    const valid = p !== q, d = valid ? inv(e, ph) : null;
    const c = valid ? pw(m, e, n) : null, back = valid ? pw(c, d, n) : null;
    for (const [i, title, v, color] of [[0, '明文 $m$', m, '#ffd166'], [1, '密文 $c$', c, '#c084fc'], [2, '解密结果', back, '#4ade80']]) {
      const x = 10 + 185 * i, y = 56, w = 130;
      box(B, x, y, w, 84, color);
      label(B, x + w / 2, y + 23, title, color, 15, w);
      label(B, x + w / 2, y + 56, v === null ? '—' : `$${v}$`, color, 25, w);
      if (i < 2) {
        B.arrow(V(x + w + 5, y + 43), V(x + 179, y + 43), { stroke: '#93a1b5', head: 6 });
        label(B, x + 157, y + 26, i ? '$c^d$' : '$m^e$', '#aebdd2', 13, 42);
      }
    }
    modulus(`$n=${p}\\cdot ${q}=${n}$，$\\varphi(n)=${ph}$`);
    inverse(valid ? `$${e}\\cdot ${d}\\equiv 1\\pmod{${ph}}$` : '请选择两个不同素数');
    pub(valid ? `$(${n},${e})$` : '—'); priv(valid ? `$${d}$` : '—');
    judge(valid ? `${e !== st.e ? `从候选 $${st.e}$ 起取首个互素指数 $${e}$，` : ''}往返还原 $${back}\\equiv ${st.m}\\pmod{${n}}$` : `当前 $p=q=${p}$，双素数模型要求 $p\\ne q$`, valid ? 'ok' : 'warn');
  };
  integerSlider(B, '素数 p', st, 'pi', 0, 3, 'p', PR);
  integerSlider(B, '素数 q', st, 'qi', 0, 3, 'q', PR);
  integerSlider(B, '候选指数 e', st, 'e', 3, 12, 'e');
  integerSlider(B, '报文 m', st, 'm', 0, 40, 'm');
  B.hintM('沿箭头做两次模幂，每一步都取模 $n$ 的最小非负余数。');
  B.render();
  return B;
}
