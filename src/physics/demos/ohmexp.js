import { experimentPanels, experimentPlot, experimentLegend } from './experiment-display.js';
/* 实7 伏安法测电阻：待测电阻与两个电表的内阻都定下来，两种接法各有系统误差的去处。
   内接时电压表跨在电流表与 Rₓ 上，测得的 R = Rₓ + R_A（偏大）；
   外接时电压表只跨在 Rₓ 上，电流表多读了一路表分流，R = RₓR_V/(Rₓ + R_V)（偏小）。
   右栏把两条相对误差曲线画在一起，交点就是临界电阻 √(R_A·R_V)。 */
import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

const RMAX = 500;
const EMAX = 0.3;

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const Rx = clamp(fn(q.Rx, 50), 5, RMAX);
    const RA = clamp(fn(q.RA, 1), 0.2, 5);
    const RV = clamp(fn(q.RV, 5), 1, 20) * 1000;
    const mode = q.mode === 'outer' ? 'outer' : 'inner';

    const key = [Rx, RA, RV, mode].join(',');
    if (key !== last) { last = key; T = 0; }
    T = dt > 0 ? T + dt : T;

    const panels = experimentPanels(st, skyTime, 0.55, '电流表与电压表接法', '两种接法的误差');
    const { w, h } = panels;

    const rMeas = mode === 'inner' ? Rx + RA : (Rx * RV) / (RV + Rx);
    const eps = (rMeas - Rx) / Rx;
    const Rxc = (RA + Math.sqrt(RA*RA + 4*RA*RV))/2;

    // ———— 左栏：电路 ————
    const xL = w * 0.13, xR = w * 0.40;
    const yT = h * 0.20, yB = h * 0.60, yM = h * 0.40;
    const yBat = yM;
    const rA = clamp(w * 0.016, 11, 15);

    // 回路导线
    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(xL, yBat - 6);
    ctx.lineTo(xL, yT);
    ctx.lineTo(xR, yT);
    ctx.lineTo(xR, yB);
    ctx.lineTo(xL, yB);
    ctx.lineTo(xL, yBat + 6);
    ctx.stroke();
    ctx.restore();

    // 电源（左竖线上，长板为正、在上）
    ctx.save();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(xL - 13, yBat - 6);
    ctx.lineTo(xL + 13, yBat - 6);
    ctx.stroke();
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(xL - 7, yBat + 6);
    ctx.lineTo(xL + 7, yBat + 6);
    ctx.stroke();
    ctx.restore();
    label(ctx, '＋', xL - 19, yBat - 6, pal.mut, 'right', 11);
    label(ctx, '电源', xL - 6, yBat + 30, pal.mut, 'right', 12);

    // 电流表（顶导线）
    const xA = xL + 0.42 * (xR - xL);
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(xA, yT, rA, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, 'A', xA, yT, pal.ink, 'center', 13);

    // 待测电阻（右竖线上，yT 与 yM 之间）
    const yRx = (yT + yM) / 2;
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(xR - 11, yRx - 16, 22, 32, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, 'Rₓ', xR + 17, yRx - 2, pal.ink, 'left', 13);
    label(ctx, `${fmt(Rx, 0)} Ω`, xR + 17, yRx + 16, pal.mut, 'left', 12);

    // 电压表的两个接点：内接取在 A 左侧，外接取在 A 右侧
    const xTap = mode === 'inner' ? xL + 0.20 * (xR - xL) : xL + 0.62 * (xR - xL);
    const xVm = (xTap + xR) / 2;

    ctx.save();
    ctx.strokeStyle = pal.cyan;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(xTap, yT);
    ctx.lineTo(xTap, yM);
    ctx.lineTo(xVm - rA, yM);
    ctx.moveTo(xVm + rA, yM);
    ctx.lineTo(xR, yM);
    ctx.stroke();
    ctx.restore();
    for (const p of [[xTap, yT], [xR, yM]]) {
      ctx.save();
      ctx.fillStyle = pal.cyan;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(xVm, yM, rA, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, 'V', xVm, yM, pal.cyan, 'center', 13);

    // 电流方向（底导线上）
    arrow(ctx, xR - 34, yB, xR - 76, yB, pal.orange, 2);
    label(ctx, 'I', xR - 55, yB - 12, pal.orange, 'center', 12);

    // 接法说明
    label(ctx, mode === 'inner' ? '电压表跨在 A 与 Rₓ 上' : '电压表只跨在 Rₓ 上', xL, yB + 36, pal.mut, 'left', 12);

    panels.chart();
    // ———— 右栏：两条相对误差曲线 ————
    const rect = experimentPlot(ctx, h);
    const g = panel(ctx, rect, [0, RMAX], [0, EMAX], pal, { outsideLabels: true, xlab: 'Rₓ / Ω', ylab: '相对误差', nx: 5, ny: 6 });

    const x0 = Math.max(2, RA / EMAX);
    const pin = [], pout = [];
    const N = 140;
    for (let i = 0; i <= N; i++) {
      const x = x0 + ((RMAX - x0) * i) / N;
      if (x > RMAX) break;
      pin.push([x, RA / x]);
    }
    for (let i = 0; i <= N; i++) {
      const x = (RMAX * i) / N;
      pout.push([x, x / (RV + x)]);
    }
    poly(ctx, g.X, g.Y, pin, pal.orange, 1.8);
    poly(ctx, g.X, g.Y, pout, pal.blue, 1.8, [6, 4]);


    // 临界电阻
    if (Rxc > 6 && Rxc < RMAX - 6) {
      const cx = g.X(Rxc);
      ctx.save();
      ctx.strokeStyle = pal.purple;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, g.Y(0));
      ctx.lineTo(cx, g.Y(Math.min(RA / Rxc, EMAX)));
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = pal.purple;
      ctx.beginPath();
      ctx.arc(cx, g.Y(RA / Rxc), 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 当前 Rₓ
    const mx = g.X(Rx);
    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(mx, g.Y(0));
    ctx.lineTo(mx, g.Y(EMAX));
    ctx.stroke();
    ctx.restore();
    const yIn = RA / Rx;
    if (yIn <= EMAX) {
      ctx.save();
      ctx.fillStyle = pal.orange;
      ctx.beginPath();
      ctx.arc(mx, g.Y(yIn), 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = pal.blue;
    ctx.beginPath();
    ctx.arc(mx, g.Y(Rx / (RV + Rx)), 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const bias = mode === 'inner' ? '内接示值偏大' : '外接示值偏小';
    const judge = Math.abs(Rx-Rxc)<1e-6 ? '两种接法的相对误差大小相等。'
      : bias + '；在当前阻值下，' + (Rx>Rxc ? '内接' : '外接') + '的相对误差更小。';

    experimentLegend(ctx,h,[['内接',pal.orange],['外接',pal.blue,true],['临界值',pal.purple]]);
    panels.close();
    st.readout([
      ["待测电阻", fmt(Rx, 0), "R_x", "\\Omega", "indigo"],
      ["电流表内阻", fmt(RA, 1), "R_A", "\\Omega", "indigo"],
      ["电压表内阻", fmt(RV / 1000, 1), "R_V", "k\\Omega", "indigo"],
      ["当前接法", mode === 'inner' ? '电流表内接' : '电流表外接'],
      ["测量电阻", fmt(rMeas, 2), "U/I", "\\Omega", "orange"],
      ["相对误差", (eps >= 0 ? '+' : '') + fmt(eps * 100, 2), "\\delta", "\\%", "indigo"],
      ["临界电阻", fmt(Rxc, 0), "R_c", "\\Omega", "indigo"],
      ['判读', judge],
    ]);
  }

  return { frame };
}
