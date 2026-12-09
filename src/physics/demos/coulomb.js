import { chargeGlyph, electricPalette } from './electric-display.js';
import { observationPaper, stackedPanels, probe, strokePath, plotLegend } from './motion-display.js';
/* 电1 电荷与库仑定律。
   两个点电荷并排摆在一条水平线上，同号相斥、异号相吸。
   滑块给的是释放时的间距 r₀：松手后两电荷沿连线受库仑力运动，同号相互远离、
   异号相互靠近，距离一变，力与加速度跟着变，右栏青点沿 F–r 曲线滑动。
   演示里两个电荷各取 MASS = 20 kg，质量取得大，运动才放慢到看得清；加速度在力发散时截一截。
   单位：电荷取 μC、距离取 m，k 取 9×10⁹，读数栏的 F·r² 无论滑到哪都不变。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { niceStep, panel, poly } from './axes.js';

const K = 9e9; // 静电力常量
const QMIN = -5; // 电荷量范围（μC）
const QMAX = 5;
const RMIN = 0.05; // 距离范围（m）
const RMAX = 0.5;
const MASS = 20; // 每个电荷的质量（kg）：取得大一些，运动放慢到看得清
const ACC_MAX = 6; // 单个电荷的加速度上限（m/s²），只在参数取到极端时起作用
const HOLD = 0.9; // 到达边界后停顿再重放（s）

export function create(st) {
  let T = 0; // 释放后经过的时间
  let r = 0; // 当前间距
  let vr = 0; // 间距的变化率
  let hold = 0; // 到边界后的停顿
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const panels = stackedPanels(st, 0.5, '点电荷的相互作用', '力与间距');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const q1 = clamp(fn(q.q1, 3), QMIN, QMAX);
    const q2 = clamp(fn(q.q2, -2), QMIN, QMAX);
    const r0 = clamp(fn(q.r, 0.2), RMIN, RMAX);

    // 参数一动就从释放位置重新开始
    const key = [q1, q2, r0].join('|');
    if (key !== last) {
      last = key;
      T = 0;
      r = r0;
      vr = 0;
      hold = 0;
    }

    if (dt > 0) {
      if (hold > 0) {
        hold -= dt;
        if (hold <= 0) {
          r = r0;
          vr = 0;
          T = 0;
        }
      } else {
        T += dt;
        const N = 8;
        const hh = dt / N;
        for (let i = 0; i < N; i++) {
          const F = (K * Math.abs(q1 * q2) * 1e-12) / (r * r);
          const sgn = q1 * q2 > 0 ? 1 : -1; // 相斥时间距增大
          const aEach = Math.min(ACC_MAX, F / MASS); // 每个电荷各自的加速度
          const acc = sgn * 2 * aEach; // 两者同时动，间距的变化率是它的两倍
          vr += acc * hh;
          r += vr * hh;
          if (r >= RMAX) {
            r = RMAX;
            vr = 0;
            hold = HOLD;
            break;
          }
          if (r <= RMIN) {
            r = RMIN;
            vr = 0;
            hold = HOLD;
            break;
          }
        }
      }
    }

    const C = K * Math.abs(q1 * q2) * 1e-12; // 力 F = C/r²
    const F = C / (r * r);
    const rep = q1 * q2 > 0; // 同号相斥
    const moving = Math.abs(vr) > 0.004;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    /* ── 左栏：两个点电荷与沿连线的力 ───────────────────── */
    const colors = electricPalette(pal);
    const width = w/2, cx = width/2, cy = h*.48;
    const half = (width/2-52)*r/RMAX;
    const x1 = cx-half, x2 = cx+half;
    const radius = Math.min(14,half*.77);
    const fy = cy-31, vy = cy+26, rulerY = cy+55;
    strokePath(ctx,[[21,cy],[width-21,cy]],pal.graphite,.8,[2,5]);
    const forceLength = rep ? 32 : Math.min(32,half-2);
    for (const [i,charge] of [q1,q2].entries()) {
      const x = i ? x2 : x1, side = i ? 1 : -1;
      const ink = charge > 0 ? colors.gold : charge < 0 ? colors.violet : pal.graphite;
      chargeGlyph(ctx,x,cy,radius,charge,pal,colors);
      // 名称向外错开，最小间距时两个电荷仍可分辨。
      const labelX = clamp(x+side*30, 50, width-50);
      label(ctx,(i ? 'q₂' : 'q₁')+' = '+fmt(charge,1)+' μC',labelX,fy-20,ink,'center',13);
      if (F > 0) {
        strokePath(ctx,[[x,cy-radius-2],[x,fy]],pal.graphite,.8,[2,3]);
        arrow(ctx,x,fy,x+(rep ? side : -side)*forceLength,fy,colors.marker,2.2);
      }
      if (moving) {
        strokePath(ctx,[[x,cy+radius+2],[x,vy]],pal.graphite,.8,[2,3]);
        const len = Math.min(33,Math.abs(vr)*80,vr<0 ? half-1 : Infinity);
        arrow(ctx,x,vy,x+Math.sign(vr)*side*len,vy,pal.graphite,1.4);
      }
      strokePath(ctx,[[x,rulerY-4],[x,rulerY+4]],pal.graphite,1);
    }
    strokePath(ctx,[[x1,rulerY],[x2,rulerY]],pal.graphite,.9);
    label(ctx,'r = '+fmt(r*100,1)+' cm',cx,rulerY+15,pal.mut,'center',13);
    plotLegend(ctx,0,width,h-19,[['受力方向',colors.marker],['速度',pal.graphite]],14);

    panels.chart();
    const rc = { x: width+35, y: 32, w: width-56, h: h-90 };
    const peak = C / (RMIN * RMIN);
    const step = niceStep(peak, 5);
    const yTop = Math.max(step, Math.ceil(peak/step)*step);
    const g = panel(ctx, rc, [0, RMAX], [0, yTop], pal, { xlab: 'r / m', ylab: 'F / N', nx: 5, ny: 4 });
    const pts = Array.from({length:181},(_,i)=>{
      const rr = RMIN+(RMAX-RMIN)*i/180;
      return [rr,C/(rr*rr)];
    });
    poly(ctx,g.X,g.Y,pts,colors.gold,2);
    const px = g.X(r), py = g.Y(F);
    strokePath(ctx,[[g.X(0),py],[px,py],[px,g.Y(0)]],colors.marker,.95,[3,4]);
    probe(ctx,px,py,colors.marker,3.7);
    plotLegend(ctx,width,width,h-19,[['平方反比曲线',colors.gold],['当前读数',colors.marker]],14);
    panels.close();
    st.readout([
      ['电荷量 q₁', fmt(q1, 1), '', "\\mu C", q1 > 0 ? 'orange' : q1 < 0 ? 'purple' : 'graphite'],
      ['电荷量 q₂', fmt(q2, 1), '', "\\mu C", q2 > 0 ? 'orange' : q2 < 0 ? 'purple' : 'graphite'],
      ['当前间距 r', fmt(r * 100, 1), '', "cm", 'green'],
      ['库仑力 F', fmt(F, 2), '', "N", 'cyan'],
      ['方向', q1 * q2 === 0 ? '无' : rep ? '同号相斥' : '异号相吸'],
      ['间距变化率 v', fmt(vr, 2), '', "m/s", 'indigo'],
      ['加速度 a = F/m', fmt(Math.min(ACC_MAX, F / MASS), 2), '', "m/s^{2}", 'orange'],
      ['F·r²', fmt(F * r * r, 3), '', "N\\,m^{2}", 'green'],
      ['k', '9\\times10^9', '', 'N\\,m^2/C^2', 'graphite'],
      ['图像判读', q1*q2 === 0 ? '有电荷为零，双方受力均为零。' : rep ? '两电荷相斥，间距增大时，力的大小减小。' : '两电荷相吸，间距减小时，力的大小增大。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
