import { experimentPanels } from './experiment-display.js';
/* 实14 螺旋测微器：螺距 0.5 mm，微分筒一周 50 格，每格 0.5/50 = 0.01 mm。
   读数 = 固定刻度露出的一半毫米数 + 微分筒与基准线对齐的格数 × 0.01 mm，
   末位再估读一位，所以写到小数点后三位。 */
import { label, arrow, clamp, fmt } from '../gfx.js';

export function create(st) {
  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);

    const L0 = clamp(fn(q.L, 2.473), 0, 5);

    const a = Math.floor(L0 / 0.5 + 1e-9) * 0.5;
    const t = Math.round((L0 - a) * 1000) / 10;
    const R = a + t * 0.01;

    const panels = experimentPanels(st, skyTime, 0.6, '固定刻度与微分筒', '螺距与分度');
    const { w, h } = panels;

    // ———— 左栏：固定刻度与微分筒 ————
    const x0 = w * 0.06, x1 = w * 0.43;
    const sx = (x1 - x0) / 5;
    const X = mm => x0 + mm * sx;
    const yS = h * 0.62;

    const yA = Math.max(36,h * .21);

    // 测砧与测微螺杆
    ctx.save();
    ctx.fillStyle = pal.mut;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.roundRect(x0 - 16, yA - 26, 16, 52, 3);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(X(R), yA - 26, 12, 52, 3);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(X(R) + 6, yA + 26);
    ctx.lineTo(X(R) + 6, yS);
    ctx.stroke();
    ctx.restore();

    if (X(R) - x0 > 18) {
      ctx.save();
      ctx.fillStyle = pal.blue;
      ctx.globalAlpha = 0.8;
      ctx.beginPath();
      ctx.roundRect(x0, yA - 12, X(R) - x0, 24, 5);
      ctx.fill();
      ctx.restore();
    }
    // 两个零件的名字放在各自下方：上方那一带让给读数说明，右侧避开基准虚线与微分筒
    label(ctx, '测砧', x0 - 10, yA + 42, pal.mut, 'center', 12);
    label(ctx, '测微螺杆', X(R) + 18, yA + 42, pal.mut, 'left', 12);

    // 固定刻度：毫米刻线在上、半毫米刻线在下
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x0 - 16, Math.round(yS) + 0.5);
    ctx.lineTo(X(R) + 2, Math.round(yS) + 0.5);
    ctx.stroke();
    for (let M = 0; M <= Math.floor(R + 1e-9); M++) {
      const px = Math.round(X(M)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, yS);
      ctx.lineTo(px, yS - 18);
      ctx.stroke();
    }
    for (let M = 0; M + 0.5 <= R + 1e-9; M++) {
      const px = Math.round(X(M + 0.5)) + 0.5;
      ctx.beginPath();
      ctx.moveTo(px, yS);
      ctx.lineTo(px, yS + 12);
      ctx.stroke();
    }
    ctx.restore();
    for (let M = 0; M <= Math.floor(R + 1e-9); M++) {
      label(ctx, String(M), X(M), yS - 30, pal.mut, 'center', 12);
    }

    // 微分筒：半高随画框收放，矮屏上不许顶到零件的名字
    const dx = X(R) + 4, dw = 49;
    const drumHalf = Math.min(104, Math.max(36, yS - yA - 64));
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(dx, yS - drumHalf, dw, drumHalf * 2, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const dy = 3.9;
    ctx.save();
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 1.2;
    for (let j = Math.floor(t) - 26; j <= t + 26; j++) {
      const idx = ((j % 50) + 50) % 50;
      const y = yS + (j - t) * dy;
      if (y < yS - drumHalf + 4 || y > yS + drumHalf - 4) continue;
      const len = idx % 5 === 0 ? 14 : 9;
      ctx.beginPath();
      ctx.moveTo(dx + dw, Math.round(y) + 0.5);
      ctx.lineTo(dx + dw - len, Math.round(y) + 0.5);
      ctx.stroke();
    }
    ctx.restore();
    for (let j = Math.floor(t) - 26; j <= t + 26; j++) {
      const idx = ((j % 50) + 50) % 50;
      const y = yS + (j - t) * dy;
      if (y < yS - drumHalf + 12 || y > yS + drumHalf - 12) continue;
      if (idx % 5 !== 0) continue;
      label(ctx, String(idx), dx + 13, y, pal.blue, 'center', 11);
    }

    // 基准线：固定刻度上的那条横线延伸到微分筒上
    ctx.save();
    ctx.strokeStyle = pal.orange;
    ctx.lineWidth = 1.8;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(dx + 24, Math.round(yS) + 0.5);
    ctx.lineTo(dx + dw + 6, Math.round(yS) + 0.5);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = pal.purple;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(Math.round(X(R) + 6) + 0.5, yA + 30);
    ctx.lineTo(Math.round(X(R) + 6) + 0.5, yS + 20);
    ctx.stroke();
    ctx.restore();

    const guideX = dx + dw + 5;
    ctx.save(); ctx.strokeStyle = pal.orange; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(guideX,yS); ctx.lineTo(guideX+3,yS);
    ctx.lineTo(guideX+3,yS+drumHalf+8); ctx.stroke(); ctx.restore();
    label(ctx, '基准线', guideX+3, yS+drumHalf+19, pal.orange, 'right', 14);

    panels.chart();
    // ———— 右栏：螺距与微分筒的分格 ————
    const cx = w * 0.78, cy = h * 0.42, rx = 38, ry = 12, Hh = 68;

    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(cx, cy - Hh, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy + Hh, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - rx, cy - Hh);
    ctx.lineTo(cx - rx, cy + Hh);
    ctx.moveTo(cx + rx, cy - Hh);
    ctx.lineTo(cx + rx, cy + Hh);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const th = u * Math.PI * 4;
      const px = cx + rx * Math.sin(th);
      const py = cy - Hh + 2 * Hh * u;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();

    // 前进量：0.5 mm
    const ax = cx + rx + 22;
    arrow(ctx, ax, cy-Hh/2, ax, cy-Hh+4, pal.orange, 1.4);
    arrow(ctx, ax, cy-Hh/2, ax, cy-4, pal.orange, 1.4);
    ctx.save();
    ctx.strokeStyle = pal.orange;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ax - 6, cy - Hh + 4);
    ctx.lineTo(ax + 6, cy - Hh + 4);
    ctx.moveTo(ax - 6, cy - 4);
    ctx.lineTo(ax + 6, cy - 4);
    ctx.stroke();
    ctx.restore();
    label(ctx, '一圈 0.5 mm', cx, cy + Hh + 25, pal.orange, 'center', 12);

    panels.close();
    st.readout([
      ["固定刻度", a.toFixed(1), "a", "mm", "indigo"],
      ["微分筒格数", t.toFixed(1), "t", "", "indigo"],
      ["微分筒读数", (t*.01).toFixed(3), "b", "mm", "orange"],
      ["合计读数", R.toFixed(3), "L", "mm", "orange"],
      ["设定长度", L0.toFixed(3), "L_0", "mm", "indigo"],
      ["测量偏差", fmt(R - L0, 3), "\\Delta L", "mm", "orange"],
      ['读法', '先看固定刻度露出几个半毫米，再看微分筒上与基准线对齐的格数，末位估读一位'],
    ]);
  }

  return { frame };
}
