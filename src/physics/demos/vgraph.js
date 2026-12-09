/* 演示：匀变速直线运动的 x-t 与 v-t 图像。
   两张图上下摞着、共用同一条时间轴（摆法与力4 的 freefall 相同）：
   x-t 图线上切线的斜率是瞬时速度，v-t 图线的斜率是加速度，
   图线与时间轴围出的有向面积是位移。一条竖虚线上下贯穿，
   同一时刻的两个动点对得起来，读数栏里的数也就是那两个点的坐标。 */

import { KAI_FONT, label, clamp, fmt } from '../gfx.js';
import { panel, poly } from './axes.js';
import { legend, observationPaper, probe, sceneHeading } from './motion-display.js';

const TEND = 5;    // 走完一遍演示用的时间（秒）
const XMAX = 5.4;  // 时间轴画到这里，右端给箭头留一点余量
const INTERVAL = 1; // 斜率三角形取一秒，便于对照加速度的读数。

export function create(st) {
  let t = 0;
  let last = '';
  let pendingTime;

  const reset = () => { t = 0; pendingTime = undefined; };
  const seek = time => { pendingTime = clamp(time, 0, TEND); };

  function frame(dt, skyTime) {
    const p = st.params;
    const v0 = clamp(Number(p.v0) || 0, -8, 8);
    const a = clamp(Number(p.a) || 0, -6, 6);
    const key = v0 + '|' + a;
    if (key !== last) { last = key; t = 0; }

    if (pendingTime !== undefined) {
      t = pendingTime;
      pendingTime = undefined;
    } else if (dt > 0) {
      t += dt;
      if (t > TEND) t = 0;
    }

    const w = st.w;
    const h = st.h;
    const ctx = st.ctx;
    const pal = st.pal;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);

    observationPaper(ctx, w, h, pal, true, skyTime);

    const velocity = u => v0 + a * u;
    const position = u => (v0 + 0.5 * a * u) * u;
    const v = velocity(t), x = position(t);
    const turn = a === 0 ? 0 : -v0 / a;
    const returns = 2 * turn;
    const turnInView = turn > 0 && turn <= TEND;
    const split = turn > 0 && turn < t ? turn : t;
    const distance = Math.abs(position(split)) + Math.abs(x - position(split));

    /* ── 两块面板：上 x-t、下 v-t，横轴共用同一段 [0, XMAX] ── */
    const padL = w < 455 ? 41 : 53;
    const padR = w < 455 ? 21 : 31;
    const gap = 54;
    const pw = w - padL - padR;
    const top = 59;
    const ph = (h - top - 42 - gap) / 2;
    const rA = { x: padL, y: top, w: pw, h: ph };
    const rB = { x: padL, y: top + ph + gap, w: pw, h: ph };
    const xr = [0, XMAX];

    /* 取景：抛物线的两端与顶点都留在框里，a 变号也不会画到框外 */
    const xCand = [0, position(TEND)];
    if (turnInView) xCand.push(position(turn));
    let xlo = Math.min(...xCand);
    let xhi = Math.max(...xCand);
    const xpad = Math.max((xhi - xlo) * 0.14, 0.4);
    xlo -= xpad;
    xhi += xpad;

    const vEnd = velocity(TEND);
    let vlo = Math.min(0, v0, vEnd);
    let vhi = Math.max(0, v0, vEnd);
    const vpad = Math.max((vhi - vlo) * 0.16, 0.4);
    vlo -= vpad;
    vhi += vpad;

    const gA = panel(ctx, rA, xr, [xlo, xhi], pal, { xlab: 't / s', ylab: 'x / m', nx: 6, ny: 4 });
    const gB = panel(ctx, rB, xr, [vlo, vhi], pal, { xlab: 't / s', ylab: 'v / (m/s)', nx: 6, ny: 4 });
    sceneHeading(ctx, padL, top - 22, '位置与切线', pal.ink, pal.indigo);
    sceneHeading(ctx, padL, rB.y - 22, '速度与有向面积', pal.ink, pal.green);
    const primary = pal.indigo;
    const negative = pal.purple;
    const returnInView = turnInView && returns <= TEND;
    const labelStyle = { chineseFont: KAI_FONT };
    if (turnInView) label(ctx, '转向 ' + fmt(turn, 2) + ' s', w-padR, top-22, pal.green, 'right', 12, labelStyle);
    if (returnInView) label(ctx, '回到起点 ' + fmt(returns, 2) + ' s', w-padR, rB.y-22, pal.purple, 'right', 12, labelStyle);

    /* ── 上图：x-t 曲线，切线斜率 = 瞬时速度 ── */
    const curve = [];
    for (let i = 0; i <= 120; i++) {
      const u = (i / 120) * TEND;
      curve.push([u, position(u)]);
    }
    poly(ctx, gA.X, gA.Y, curve, primary, 3);

    /* 切线：两端按视野上下沿收住，速度大时不会冲出面板 */
    const vAbs = Math.abs(v);
    const room = vAbs > 1e-6 ? Math.min((xhi - x) / vAbs, (x - xlo) / vAbs) : 0.62;
    const du = clamp(Math.min(0.62, room), 0.06, 0.62);
    const u0 = clamp(t - du, 0, TEND);
    const u1 = clamp(t + du, 0, TEND);
    if (u1 - u0 > 0.12) {
      poly(ctx, gA.X, gA.Y, [[u0, x + v * (u0 - t)], [u1, x + v * (u1 - t)]], pal.green, 1.6, [5, 4]);
    }

    /* ── 下图：v-t 图线，0..t 的有向面积 = 位移 ── */
    fillArea(ctx, gB, 0, split, v0, velocity(split), primary, negative);
    fillArea(ctx, gB, split, t, velocity(split), v, primary, negative);

    /* 整条 v-t 直线：右端用 v = v0 + at 的准确值，
       与阴影的上沿同一条线，不会再各走各的 */
    poly(ctx, gB.X, gB.Y, [[0, v0], [TEND, vEnd]], pal.green, 2.5);

    /* 两条直角边分别表示时间间隔与速度增量。 */
    const t1 = Math.max(0, t - INTERVAL);
    const t2 = t1 + INTERVAL;
    const v1 = velocity(t1), v2 = velocity(t2);
    const slope = (v2 - v1) / INTERVAL;
    poly(ctx, gB.X, gB.Y, [[t1,v1],[t2,v1],[t2,v2]], pal.orange, 1.8, [4, 2]);
    const labelAbove = a < 0;
    label(ctx, 'Δt', gB.X((t1+t2)/2), clamp(gB.Y(v1) + (labelAbove ? -12 : 13), rB.y+9, rB.y+ph-8), pal.orange, 'center', 12);
    if (a !== 0) label(ctx, 'Δv', gB.X(t2)+6, gB.Y((v1+v2)/2), pal.orange, 'left', 12);

    // 两段游标共用横坐标，中间留出标题带。
    for (const r of [rA, rB]) {
      const px = gA.X(t);
      poly(ctx, u => u, y => y, [[px,r.y],[px,r.y+ph]], pal.graphite, 1.2, [2, 5]);
    }
    const separated = u => Math.abs(gA.X(t) - gA.X(u)) > 8;
    if (turnInView && separated(turn)) {
      probe(ctx, gA.X(turn), gA.Y(position(turn)), pal.green);
      probe(ctx, gB.X(turn), gB.Y(0), pal.green);
    }
    if (returnInView && separated(returns)) probe(ctx, gA.X(returns), gA.Y(0), negative);
    probe(ctx, gA.X(t), gA.Y(x), primary);
    probe(ctx, gB.X(t), gB.Y(v), pal.green);
    legend(ctx,w,h-17,[['切线',pal.green,[5,4]],['斜率',pal.orange,[4,2]],['正面积',primary],['负面积',negative]],KAI_FONT);

    let status;
    if (v0 === 0 && a === 0) status = '位置始终为零，速度图与时间轴重合。';
    else if (t === 0) status = '从起点开始计时，累计位移与路程均为零。';
    else if (turn > 0 && Math.abs(t-turn) < 1e-9) status = '位置图的切线水平，速度恰好过零，物体在此转向。';
    else if (turn > 0 && Math.abs(t-returns) < 1e-9) status = '回到起点，正负面积恰好相抵，路程等于两块面积大小之和。';
    else if (turn > 0 && t > turn) status = '转向后速度为负，轴下的面积使位移减小，路程继续增加。';
    else if (a === 0) status = '速度图为水平线，矩形面积给出这段时间的位移。';
    else status = v < 0 ? '切线向下倾斜，轴下的面积对应负位移。' : '切线向上倾斜，轴上的面积对应正位移。';
    st.readout([
      ['时间', fmt(t,2), 't', 's', 'graphite'],
      ['位移', fmt(x,2), '\\Delta x', 'm', 'indigo'],
      ['路程', fmt(distance,2), 's', 'm', 'purple'],
      ['瞬时速度', fmt(v,2), 'v', 'm/s', 'green'],
      ['平均速度', t > 0 ? fmt(x/t,2) : '—', '\\bar v', 'm/s', 'green'],
      ['加速度', fmt(a,2), 'a', 'm/s²', 'orange'],
      ['速度图斜率', fmt(slope,2), '\\Delta v/\\Delta t', 'm/s²', 'orange'],
      ['图像判读', status],
    ]);
  }

  function fillArea(ctx, g, start, end, vStart, vEnd, positive, negative) {
    const meanVelocity = (vStart + vEnd) / 2;
    if (end - start < 0.004 || Math.abs(meanVelocity) < 1e-9) return;
    const color = meanVelocity < 0 ? negative : positive;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(g.X(start), g.Y(0));
    ctx.lineTo(g.X(start), g.Y(vStart));
    ctx.lineTo(g.X(end), g.Y(vEnd));
    ctx.lineTo(g.X(end), g.Y(0));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (g.X(end) - g.X(start) > 32 && Math.abs(g.Y(meanVelocity) - g.Y(0)) > 19) {
      // 在窄图上把符号放在阴影较厚处，给斜率三角形的标注留出空间。
      const fraction = Math.abs(vStart) > Math.abs(vEnd) ? .2 : .8;
      const center = start + (end-start) * fraction;
      const velocityAtCenter = vStart + (vEnd-vStart) * fraction;
      label(ctx, meanVelocity < 0 ? '−' : '+', g.X(center),
        g.Y(velocityAtCenter / 2), color, 'center', 15);
    }
  }

  return { frame, reset, seek };
}
