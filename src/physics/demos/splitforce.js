/* 力的分解：斜面上的物块，重力按效果拆成沿斜面向下的 mg sinθ 与压向斜面的 mg cosθ。
   两支分力互相垂直，虚线围成矩形，重力正是它的对角线。
   物块沿斜面匀速下滑、两支分力跟着走：方向与大小都不随位置改变，分解只与倾角有关。
   右图画两个分力随倾角的变化：一个按 sinθ 升，一个按 cosθ 降。 */
import { pairedPlots, observationPaper, probe } from './motion-display.js';
import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

export function create(st) {
  let last = '';
  let t = 0;
  const reset = () => {
    t = 0;
  };

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, w, h, pal } = st;
    const p = st.params;
    const m = clamp(Number(p.m) || 2, 0.5, 5);
    const th = clamp(Number(p.th) || 30, 10, 80);
    const key = m + '|' + th;
    if (key !== last) {
      last = key;
      reset();
    }

    const rad = (th * Math.PI) / 180;
    const G = m * 9.8;

    /* 物块沿斜边从 u0 匀速滑到 u1，走完停 0.9 s 从头再来 */
    const SPD = 0.115;
    const u0 = 0.30;
    const u1 = 0.76;
    const tSlide = (u1 - u0) / SPD;
    const tEnd = tSlide + 0.9;
    if (dt > 0) {
      t += dt;
      if (t > tEnd) t -= tEnd;
    }
    const u = u1 - SPD * Math.min(t, tSlide);

    ctx.clearRect(0, 0, w, h);
    observationPaper(ctx, w, h, pal, true, skyTime);
    const { sceneW, sceneH, chart } = pairedPlots(ctx, w, h, pal, '重力的两个分量', '分量随倾角变化');

    /* ── 左：斜面与物块 ── */
    const yG = Math.round(sceneH * 0.66) + 0.5;
    const B0 = { x: sceneW * 0.16, y: yG };
    let L = (sceneW * 0.62) / Math.cos(rad);
    L = Math.min(L, (sceneH * 0.40) / Math.max(Math.sin(rad), 0.12));
    const T0 = { x: B0.x + L * Math.cos(rad), y: B0.y - L * Math.sin(rad) };

    ctx.beginPath();
    ctx.moveTo(B0.x, B0.y);
    ctx.lineTo(T0.x, T0.y);
    ctx.lineTo(T0.x, B0.y);
    ctx.closePath();
    ctx.fillStyle = pal.bg2;
    ctx.fill();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    arrow(ctx, sceneW * 0.07, yG, sceneW * 0.94, yG, pal.faint, 1.2);

    /* 倾角弧 */
    const ar = Math.min(L * 0.30, 46);
    ctx.beginPath();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.3;
    ctx.arc(B0.x, B0.y, ar, -rad, 0, false);
    ctx.stroke();
    label(ctx, 'θ = ' + fmt(th, 0) + '°', B0.x + ar + 10, B0.y - ar * 0.34, pal.mut, 'left', 13);

    /* 物块：贴着斜面下滑 */
    const ux = Math.cos(rad);
    const uy = -Math.sin(rad);
    const P = {
      x: B0.x + u * L * ux - Math.sin(rad) * 13,
      y: B0.y + u * L * uy - Math.cos(rad) * 13,
    };
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.rotate(-rad);
    ctx.fillStyle = pal.bg2;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.rect(-17, -13, 34, 26);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    /* 重力与两支分力 */
    const Lg = Math.min(sceneH * 0.22, 84);
    const ax = P.x + Math.sin(rad) * Lg * Math.cos(rad); // 垂直分量终点（压向斜面）
    const ay = P.y + Math.cos(rad) * Lg * Math.cos(rad);
    const bx = P.x - Math.cos(rad) * Lg * Math.sin(rad); // 沿斜面分量终点
    const by = P.y + Math.sin(rad) * Lg * Math.sin(rad);
    const gx = P.x;
    const gy = P.y + Lg;

    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(ax, ay);
    ctx.moveTo(gx, gy);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.restore();

    arrow(ctx, P.x, P.y, gx, gy, pal.orange, 2.4);
    arrow(ctx, P.x, P.y, bx, by, pal.green, 2.2);
    arrow(ctx, P.x, P.y, ax, ay, pal.blue, 2.2);

    /* 标签各自贴在自己那支箭头的外侧，互不相碰：
       mg 挂在重力箭头右腰，mg sinθ 在沿斜面箭头左上方，mg cosθ 顺着垂直分量往外带一点 */
    const sn = Math.sin(rad);
    const cs = Math.cos(rad);
    label(ctx, 'mg', P.x + 8, P.y + Lg * 0.46, pal.orange, 'left', 14);
    label(
      ctx,
      'mg sinθ',
      (P.x + bx) / 2 - sn * 20,
      (P.y + by) / 2 - cs * 20,
      pal.green,
      'center',
      13,
    );
    label(
      ctx,
      'mg cosθ',
      ax + sn * 14,
      ay + cs * 14,
      pal.blue,
      'center',
      13,
    );


    /* ── 右：两个分力随倾角的变化 ── */
    const rect = chart;
    const g = panel(ctx, rect, [0, 90], [0, G * 1.06], pal, {
      xlab: 'θ / °',
      ylab: 'F / N',
      nx: 6,
      ny: 4,
    });

    const pts1 = [];
    const pts2 = [];
    for (let i = 0; i <= 90; i++) {
      pts1.push([i, G * Math.sin((i * Math.PI) / 180)]);
      pts2.push([i, G * Math.cos((i * Math.PI) / 180)]);
    }
    poly(ctx, g.X, g.Y, pts1, pal.green, 2.2);
    poly(ctx, g.X, g.Y, pts2, pal.blue, 2.2);
    label(ctx, 'mg sinθ', g.X(74), g.Y(G * Math.sin((74 * Math.PI) / 180)) - 12, pal.green, 'center', 13);
    label(ctx, 'mg cosθ', g.X(24), g.Y(G * Math.cos((24 * Math.PI) / 180)) + 16, pal.blue, 'center', 13);

    if (Math.abs(g.Y(G*Math.sin(rad))-g.Y(G*Math.cos(rad))) > 6) probe(ctx, g.X(th), g.Y(G * Math.sin(rad)), pal.green, 3.5);
    probe(ctx, g.X(th), g.Y(G * Math.cos(rad)), pal.blue, 3.5);

    st.readout([
      ['倾角', fmt(th, 0), '\\theta', '°', 'graphite'],
      ['重力', fmt(G, 1), 'G', 'N', 'orange'],
      ['沿面分力', fmt(G*Math.sin(rad), 1), 'G_\\parallel', 'N', 'green'],
      ['法向分力', fmt(G*Math.cos(rad), 1), 'G_\\perp', 'N', 'indigo'],
      ['光滑斜面加速度', fmt(9.8*Math.sin(rad), 2), 'a', 'm/s²', 'green'],
      ['分力平方和', fmt(G*G*(Math.sin(rad)**2+Math.cos(rad)**2), 1), 'G_\\parallel^2+G_\\perp^2', 'N²', 'indigo'],
      ['重力平方', fmt(G*G, 1), 'G^2', 'N²', 'orange'],
      ['图像判读', th === 45 ? '倾角为 45°，沿面与法向两个分量等大。' : '两个分量互相垂直，平方和等于重力的平方。'],
    ]);
  }

  return { frame, reset };
}
