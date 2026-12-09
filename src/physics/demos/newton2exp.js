import { experimentClock, experimentPanels, experimentPlot, experimentLegend } from './experiment-display.js';
/* 实2 验证牛顿第二定律：小车在轨道上被砂桶拉着加速。
   拉力取砂桶的重力（前提是砂桶质量远小于小车），纸带测出加速度 a；
   右栏画 a 随 F 的直线，斜率就是 1/m，拖 m 斜率跟着变。 */
import { label, arrow, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';

export function create(st) {
  const clock = experimentClock();

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const F = clamp(fn(q.F, 0.4), 0.1, 1);
    const m = clamp(fn(q.m, 0.5), 0.2, 1);
    const a = F / m;
    const g0 = 9.8;

    const key = F + ',' + m;


    const panels = experimentPanels(st, skyTime, 0.57, '小车与砂桶', '加速度与拉力');
    const { w, h } = panels;

    // 轨道
    const railY = h * .42;
    const travel = .45;
    const finish = Math.sqrt(2*travel/a);
    const time = clock.time(dt, key, finish, .4);
    const displacement = .5*a*time*time;
    const pixels = Math.min(w*.27, h*.30);
    const shift = pixels*displacement/travel;
    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.06, railY);
    ctx.lineTo(w * 0.51, railY);
    ctx.stroke();
    ctx.restore();
    label(ctx, '光滑轨道', w * 0.08, railY + 34, pal.mut, 'left', 12);

    // 小车
    const cw = w * 0.10, ch = Math.max(26, h * 0.075);
    const cx = w*.12 + shift;
    ctx.save();
    ctx.fillStyle = pal.card;
    ctx.strokeStyle = pal.blue;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - cw / 2, railY - ch, cw, ch, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    label(ctx, 'm', cx, railY - ch / 2, pal.blue, 'center', 14);

    // 滑轮
    const radius = ch/2;
    const px = w*.51, py = railY;
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(px-radius, py, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 绳
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + cw / 2, railY - ch / 2);
    ctx.lineTo(px-radius,py-radius);
    ctx.arc(px-radius,py,radius,-Math.PI/2,0);
    ctx.lineTo(px, railY+12+shift);
    ctx.stroke();
    ctx.restore();

    // 砂桶
    const by = railY+12+shift;
    ctx.save();
    ctx.fillStyle = pal.orange;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.roundRect(px - 18, by, 36, 26, 4);
    ctx.fill();
    ctx.restore();
    label(ctx, '砂桶', px - 23, by + 13, pal.orange, 'right', 12);
    arrow(ctx, px, by + 30, px, by + 47, pal.orange, 2);
    label(ctx, '砂桶重力', px - 8, by + 41, pal.orange, 'right', 12);

    // 车上的拉力与加速度
    const tip = cx + Math.min(54, w*.08);
    arrow(ctx,cx,railY-ch-13,tip,railY-ch-13,pal.orange,2);
    label(ctx,'F',tip-6,railY-ch-24,pal.orange,'center',14);
    arrow(ctx,cx,railY+10,tip,railY+10,pal.green,2);
    label(ctx,'a',tip+7,railY+16,pal.green,'left',14);
    for (const x of [cx-cw*.28,cx+cw*.28]) {
      ctx.beginPath(); ctx.arc(x,railY-2,4,0,Math.PI*2);
      ctx.fillStyle=pal.graphite; ctx.fill();
    }

    panels.chart();
    // 右栏 a–F 图
    const rect = experimentPlot(ctx, h);
    const g = panel(ctx, rect, [0, 1.2], [0, 5.5], pal, { outsideLabels: true, xlab: 'F/N', ylab: 'a/(m·s⁻²)', nx: 3, ny: 5 });

    const line = [[0, 0], [Math.min(1.2, 5.5*m), Math.min(1.2/m,5.5)]];
    poly(ctx, g.X, g.Y, line, pal.purple, 2, [6, 4]);
    ctx.save();
    ctx.fillStyle = pal.orange;
    ctx.beginPath();
    ctx.arc(g.X(F), g.Y(a), 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    experimentLegend(ctx,h,[['理论直线',pal.purple,true],['当前条件',pal.orange]]);

    panels.close();
    st.readout([
      ["时间", fmt(time,2)],
      ["拉力", fmt(F, 2), "F", "N", "indigo"],
      ["砂桶质量", fmt(F / g0, 3), "m_b", "kg", "indigo"],
      ["小车质量", fmt(m, 2), "m", "kg", "indigo"],
      ["加速度", fmt(a, 2), "a", "m/s²", "orange"],
      ["位移", fmt(displacement,3), "x", "m", "green"],
      ["当前速度", fmt(a*time,2), "v", "m/s", "orange"],
      ["图线斜率", fmt(1 / m, 2), "k", "kg^{-1}", "indigo"],
      ['判读', 'a 与 F 成正比、与 m 成反比'],
    ]);
  }

  return { frame, reset: clock.reset };
}
