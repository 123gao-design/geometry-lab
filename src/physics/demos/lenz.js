import { observationPaper, stackedPanels, probe } from './motion-display.js';
/* 电11 楞次定律：条形磁铁沿线圈轴线往复，磁通量先增后减。
   线圈绕行箭头给出感应电流的方向——靠近时逆时针、远离时顺时针
   （都从磁铁这一侧看过去），磁铁旁的紫箭头是线圈对它的作用力：
   靠近时排斥、远离时吸引，永远与相对运动反向。
   右栏是 Φ–t 曲线，切线的斜率为正为负，正是感应电动势的符号来源。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';

const R_COIL = 0.05;   // 线圈半径 m
const CF = 4e-3;       // Φ = CF/(d²+R²)^{3/2}，单位 mWb·m³
const DM = 0.08;       // 最近距离 m
const FAR = 0.24;      // 最远距离 m
const PERIOD = 6;      // 往复周期 s
const RLOAD = 5;       // 回路总电阻 Ω

// 距离正向取远离线圈。单程在终点定格，保留到达时的速度和左切线。
export function magnetMotion(kind, t) {
  const span = FAR-DM, speed = span/PERIOD;
  if (kind === 'out') return { d: DM + speed*t, v: speed };
  if (kind === 'in') return { d: FAR - speed*t, v: -speed };
  if (kind === 'accelerate' || kind === 'accelerateIn') {
    const inward = kind === 'accelerateIn';
    const acceleration = (inward ? -2 : 2)*span/(PERIOD*PERIOD);
    return { d: (inward ? FAR : DM) + acceleration*t*t/2, v: acceleration*t };
  }
  const omega = 2*Math.PI/PERIOD;
  return { d: DM+span*(1-Math.cos(omega*t))/2, v: span*omega*Math.sin(omega*t)/2 };
}

const fluxOf = (d, sg) => -sg*CF/(d*d + R_COIL*R_COIL)**1.5;

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const panels = stackedPanels(st, 0.55, '磁铁与线圈', '磁通量随时间变化');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const sg = q.mode === 'S' ? -1 : 1;
    const N = Math.round(clamp(fn(q.N, 10), 1, 40));
    const kind = q.view || 'harmonic';
    const cyclic = kind === 'harmonic';
    const duration = cyclic ? 2*PERIOD : PERIOD;
    const key = [sg, N, kind].join('|');
    if (key !== last) { last = key; T = 0; }
    if (dt > 0) T = cyclic ? (T+dt)%duration : Math.min(T+dt,duration);
    const {d,v} = magnetMotion(kind,T);
    const phi = fluxOf(d,sg);
    const rate = 3*sg*CF*d*v/(d*d + R_COIL*R_COIL)**2.5;
    const near = v<0;
    const E = N * Math.abs(rate);              // mV（N·dΦ/dt，mWb/s → mV）
    const I = E / RLOAD;                       // mA
    const dirI = rate < -1e-10 ? 1 : rate > 1e-10 ? -1 : 0;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    /* ── 左栏：磁铁与线圈 ───────────────────────────── */
    const cx = w * 0.40;
    const cy = h * 0.50;
    const R = Math.min(w * 0.085, h * 0.26);
    const u = (d - DM) / (FAR - DM);            // 0 近、1 远
    const ml = R * 0.78;                        // 磁铁半长
    const mh = R * 0.20;                        // 磁铁半高
    const nearX = cx - (R * .32 + 7) - ml - 42;
    const farX = Math.max(ml + 22, nearX - w * .20);
    const mx = nearX + (farX - nearX) * u;

    // 轴线
    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(mx, cy);
    ctx.lineTo(cx - R * .32 - 7, cy);
    ctx.stroke();
    ctx.restore();

    // 磁铁的磁场方向：从 N 极出发穿过线圈
    const fx0 = sg > 0 ? mx + ml + 8 : cx - R * .32 - 7;
    const fx1 = sg > 0 ? cx - R * .32 - 7 : mx + ml + 8;
    const arrows = Math.abs(fx1 - fx0) < 55 ? 1 : 3;
    for (let i = 1; i <= arrows; i++) {
      const x = fx0 + ((fx1 - fx0) * i) / (arrows + 1);
      const a = sg > 0 ? 0 : Math.PI;
      arrow(ctx, x - Math.cos(a) * 9, cy, x + Math.cos(a) * 9, cy, pal.orange, 1.8);
    }
    label(ctx, '原磁场', (fx0 + fx1) / 2, cy - 12, pal.orange, 'center', 14);

    // 磁铁：右半靠线圈，N 极朝向线圈时右半为 N
    const rightN = sg > 0;
    ctx.save();
    ctx.fillStyle = rightN ? pal.orange : pal.blue;
    ctx.globalAlpha = 0.42;
    ctx.fillRect(mx, cy - mh, ml, 2 * mh);
    ctx.fillStyle = rightN ? pal.blue : pal.orange;
    ctx.fillRect(mx - ml, cy - mh, ml, 2 * mh);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.6;
    ctx.strokeRect(mx - ml, cy - mh, 2 * ml, 2 * mh);
    ctx.restore();
    label(ctx, rightN ? 'S' : 'N', mx - ml / 2, cy, rightN ? pal.blue : pal.orange, 'center', 16);
    label(ctx, rightN ? 'N' : 'S', mx + ml / 2, cy, rightN ? pal.orange : pal.blue, 'center', 16);
    label(ctx, '条形磁铁', mx, cy + mh + 10, pal.ink, 'center', 15);

    // 线圈对磁铁的作用力：靠近时排斥、远离时吸引
    if (dirI !== 0) {
      const fLen = Math.min(near ? mx-21 : w*.55-mx-21, clamp(30 + 60*Math.abs(rate)/8, 26, 74));
      const fx = near ? -1 : 1;
      arrow(ctx, mx + fx * 4, cy - mh - 20, mx + fx * (4 + fLen), cy - mh - 20, pal.purple, 2.2);
      label(ctx, 'F', mx + fx * (fLen + 12), cy - mh - 20, pal.purple, fx > 0 ? 'left' : 'right', 14);
    }

    // 线圈：三匝窄椭圆
    for (let i = -1; i <= 1; i++) {
      ctx.save();
      ctx.strokeStyle = pal.blue;
      ctx.lineWidth = i === 0 ? 2.6 : 2;
      ctx.beginPath();
      ctx.ellipse(cx + i * 7, cy, R * 0.32, R, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    label(ctx, '线圈', cx + 4, cy - R - 9, pal.blue, 'center', 15);

    // 感应电流：四个绕行箭头
    const rx = R * 0.32;
    for (let i = 0; i < 4 && dirI !== 0; i++) {
      const ph = (i * Math.PI) / 2 + Math.PI / 4;
      const px = cx + rx * Math.cos(ph);
      const py = cy + R * Math.sin(ph);
      let tx = rx * Math.sin(ph);
      let ty = -R * Math.cos(ph);
      const L = Math.hypot(tx, ty) || 1;
      tx = (tx / L) * dirI;
      ty = (ty / L) * dirI;
      arrow(ctx, px - tx * 9, py - ty * 9, px + tx * 9, py + ty * 9, pal.green, 2);
    }
    const dirTxt = dirI === 0 ? '电流为零' : dirI > 0 ? '逆时针' : '顺时针';
    label(ctx, dirTxt, cx, cy + R + 11, pal.green, 'center', 15);
    label(ctx, dirI === 0 ? '瞬时静止' : near ? '靠近' : '远离',
      mx, cy + mh + 29, near ? pal.orange : pal.cyan, 'center', 14);

    panels.chart();
    /* ── 右栏：Φ–t 曲线 ─────────────────────────────── */
    const rc = { x: w * 0.63, y: h * 0.17, w: w * 0.32, h: h * 0.60 };
    const hi = (CF / Math.pow(DM * DM + R_COIL * R_COIL, 1.5)) * 1.06;
    const g = panel(ctx, rc, [0, duration], [-hi, hi], pal, { outsideLabels: true, xUnitAtTip: true, xlab: 't/s', ylab: 'Φ/mWb', sx: cyclic ? 3 : 2, sy: 2 });
    const pts = [];
    for (let i=0; i<=160; i++) {
      const t = duration*i/160;
      pts.push([t,fluxOf(magnetMotion(kind,t).d,sg)]);
    }
    poly(ctx, g.X, g.Y, pts, pal.cyan, 2.2);
    // 切线：斜率就是此刻的 ΔΦ/Δt（换算成像素斜率时要带上纵向翻转的负号）
    const gx = g.X(T);
    const gy = g.Y(phi);
    const tl = 34;
    const kPix = -((rate * rc.h) / (2 * hi)) * (duration / rc.w);
    const kn = Math.hypot(1, kPix) || 1;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rc.x, rc.y, rc.w, rc.h);
    ctx.clip();
    ctx.strokeStyle = pal.purple;
    ctx.lineWidth = 1.6;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(gx - (tl / kn), gy - (tl * kPix) / kn);
    ctx.lineTo(gx + (tl / kn), gy + (tl * kPix) / kn);
    ctx.stroke();
    ctx.restore();
    probe(ctx, gx, gy, pal.orange, 5.5);
    const toLeft = gx > rc.x + rc.w / 2;
    label(ctx, !cyclic && T === duration ? '行程终点' : '切线', gx + (toLeft ? -10 : 10),
      gy + (phi > 0 ? 14 : -14), pal.purple, toLeft ? 'right' : 'left', 14);

    panels.close();
    st.readout([
      ['时间',fmt(T,2)],
      ['轴向距离',fmt(d*100,2),'d','cm','indigo'],
      ['轴向速度',fmt(v*100,2),'v','cm/s','orange'],
      ['磁铁朝向',sg>0?'N 极':'S 极'],
      ['磁通量 Φ', fmt(phi, 2), '', "mWb", 'indigo'],
      ['瞬时变化率 dΦ/dt', fmt(rate, 2), '', "mWb/s", 'orange'],
      ['电动势大小 |ε|', fmt(E, 1), '', "mV", 'green'],
      ['电流大小 |I|', fmt(I, 2), '', "mA", 'purple'],
      ['感应电流方向', dirI === 0 ? '—' : dirI > 0 ? '逆时针' : '顺时针'],
      ['图像判读', Math.abs(rate) < 1e-10 ? '磁通量瞬时变化率为零，感应电动势为零。' : near ? '磁铁靠近，感应电流产生的磁场阻碍其靠近。' : '磁铁远离，感应电流产生的磁场阻碍其远离。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
