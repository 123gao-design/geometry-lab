import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, probe } from './motion-display.js';
/* 电5 欧姆定律与串并联。
   三档：① 欧姆定律——一只电阻接在电源上，电流 I = U/R，右栏是 I–U 直线（斜率 1/R），
        读数栏的 U/I 拖电压时不变；② 串联——两只电阻首尾相接，电流处处相同，
        R = R₁ + R₂，电压按电阻正比分配；③ 并联——两只电阻并排接在同一对节点上，
        电压相同，1/R = 1/R₁ + 1/R₂，总电阻比任一条支路都小，电流按电阻反比分配。
   导线上的小圆点按电流大小成比例地流动：串联时整条回路一个速率，
   并联时两条支路的快慢不同——这正是「电流处处相等」与「分流」的实物对照。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';

function topOf(v) {
  if (!(v > 0) || !Number.isFinite(v)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const m = v / p;
  return p * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10);
}

/** 折线导线 */
function wire(ctx, pts, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
  ctx.restore();
}

/** 电源：长板（正）在上、短板（负）在下，两极各标一个符号 */
function battery(ctx, x, yc, pal) {
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 17, yc - 15);
  ctx.lineTo(x + 17, yc - 15);
  ctx.stroke();
  ctx.strokeStyle = pal.blue;
  ctx.beginPath();
  ctx.moveTo(x - 9, yc + 15);
  ctx.lineTo(x + 9, yc + 15);
  ctx.stroke();
  ctx.restore();
  label(ctx, '+', x - 26, yc - 15, pal.orange, 'right', 16);
  label(ctx, '−', x - 20, yc + 15, pal.blue, 'right', 16);
}

/** 电阻：水平或竖直的小方框 */
function resBox(ctx, x, y, pal, vertical) {
  const bw = vertical ? 18 : 46;
  const bh = vertical ? 46 : 18;
  ctx.save();
  ctx.fillStyle = pal.bg2;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.rect(x - bw / 2, y - bh / 2, bw, bh);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** 沿一条折线均匀落流动的小点；spd 是像素速率 */
export function flowPath(ctx, pts, color, spd, T, sp = 36, r = 2.6) {
  let total = 0;
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push({ a: pts[i - 1], b: pts[i], l, s0: total });
    total += l;
  }
  if (total < 2) return;
  const ph = ((T * spd) % sp + sp) % sp;
  ctx.save();
  ctx.fillStyle = color;
  for (let s = ph; s < total; s += sp) {
    for (const g of segs) {
      if (s >= g.s0 && s <= g.s0 + g.l) {
        const t = (s - g.s0) / (g.l || 1);
        ctx.beginPath();
        ctx.arc(g.a[0] + (g.b[0] - g.a[0]) * t, g.a[1] + (g.b[1] - g.a[1]) * t, r, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }
  ctx.restore();
}

/** 一段直线上的流动小点（并联的分支各走各的） */
function flowSeg(ctx, x1, y1, x2, y2, color, spd, T, sp = 36, r = 2.6) {
  const l = Math.hypot(x2 - x1, y2 - y1);
  if (l < 2) return;
  const ph = ((T * spd) % sp + sp) % sp;
  const ux = (x2 - x1) / l;
  const uy = (y2 - y1) / l;
  ctx.save();
  ctx.fillStyle = color;
  for (let s = ph; s < l; s += sp) {
    ctx.beginPath();
    ctx.arc(x1 + ux * s, y1 + uy * s, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// 环内标总量，两个分量固定在环下方，即使一支只占很小的比例也能读数。
export function shareDial(ctx, pal, rect, parts, total, unit, relation) {
  const cx=rect.x+rect.w/2, cy=rect.y+rect.h*.37;
  const radius=Math.min(rect.w*.29,rect.h*.27);
  let start=-Math.PI/2;
  ctx.save();
  for(const part of parts) {
    const end=start+Math.PI*2*part.value/total;
    if(end>start) {
      ctx.strokeStyle=part.ink;
      ctx.lineWidth=6;
      ctx.beginPath();ctx.arc(cx,cy,radius,start,end);ctx.stroke();
    }
    start=end;
  }
  ctx.restore();
  label(ctx,'合计',cx,cy-10,pal.mut,'center',13);
  label(ctx,fmt(total,2)+' '+unit,cx,cy+11,pal.ink,'center',17);
  parts.forEach((part,i)=>{
    const x=rect.x+rect.w*(.24+i*.52), y=rect.y+rect.h*.75;
    label(ctx,part.name,x,y,part.ink,'center',14);
    label(ctx,fmt(part.value,2)+' '+unit,x,y+22,part.ink,'center',16);
  });
  label(ctx,relation,cx,rect.y+rect.h*.97,pal.mut,'center',14);
}

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.55, '电路与电流方向', '电压、电流与电阻');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'series' ? 'series' : q.mode === 'par' ? 'par' : 'ohm';
    const U = clamp(fn(q.U, 6), 1, 12);
    const R = clamp(fn(q.R, 3), 1, 10);
    const R1 = clamp(fn(q.R1, 2), 1, 10);
    const R2 = clamp(fn(q.R2, 4), 1, 10);

    const key = [mode, U, R, R1, R2].join('|');
    if (key !== last) {
      last = key;
      T = 0;
    }
    if (dt > 0) T += dt;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    /* ── ① 欧姆定律：一只电阻的 U–I 关系 ─────────────── */
    if (mode === 'ohm') {
      const x0 = w * 0.16;
      const x1 = w * 0.505;
      const yT = h * 0.26;
      const yB = h * 0.72;
      const cyB = (yT + yB) / 2;
      const I = U / R;
      const P = U * I;
      const spd = clamp(30 + I * 22, 24, 130);

      const pts = [
        [x0, cyB - 15], [x0, yT], [x1, yT], [x1, yB], [x0, yB], [x0, cyB + 15],
      ];
      wire(ctx, pts, pal.ink);
      flowPath(ctx, pts, pal.cyan, spd, T);

      battery(ctx, x0, cyB, pal);
      label(ctx, `U = ${fmt(U, 1)} V`, x0 + 24, cyB, pal.mut, 'left', 14);

      const rx = (x0 + x1) / 2;
      resBox(ctx, rx, yT, pal, false);
      label(ctx, 'R', rx, yT - 24, pal.ink, 'center', 15);
      label(ctx, `${fmt(R, 1)} Ω`, rx, yT + 26, pal.ink, 'center', 14);

      arrow(ctx, x0 + 26, yT, x0 + 82, yT, pal.orange, 2.4);
      label(ctx, `I = ${fmt(I, 2)} A`, x0 + 54, yT - 17, pal.orange, 'center', 14);
      label(ctx, '电流方向：从电源正极出发', x0 + 8, yB + 22, pal.faint, 'left', 13);

      panels.chart();
      /* 右栏：I 随 U 的直线，斜率就是 1/R */
      const rc = { x: w * 0.62, y: h * 0.18, w: w * 0.33, h: h * 0.58 };
      const g = panel(ctx, rc, [0, 12], [0, topOf(12 / R)], pal, { xlab: 'U/V', ylab: 'I/A', nx: 6, ny: 4 });
      poly(ctx, g.X, g.Y, [[0, 0], [12, 12 / R]], pal.cyan, 2.2);
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(g.X(U), g.Y(I));
      ctx.lineTo(g.X(U), g.Y(0));
      ctx.moveTo(g.X(U), g.Y(I));
      ctx.lineTo(g.X(0), g.Y(I));
      ctx.stroke();
      ctx.restore();
      probe(ctx, g.X(U), g.Y(I), pal.orange, 5);
      // 图例写在纵轴名下面一格起，别压在 'I/A' 上（panel 把纵轴名放在框内左上角）
      label(ctx, 'I = U/R', rc.x + 8, h*.90, pal.cyan, 'left', 14);

      panels.close();
      st.readout([
        ['电阻两端电压 U', fmt(U, 1), '', "V", 'indigo'],
        ['电阻 R', fmt(R, 1), '', "\\Omega", 'orange'],
        ['电流 I = U/R', fmt(I, 2), '', "A", 'green'],
        ['U/I', fmt(U / I, 2), '', "\\Omega", 'purple'],
        ['电功率 P = UI', fmt(P, 2), '', "W", 'indigo'],
        ['P 也等于 I²R', fmt(I * I * R, 2), '', "W", 'orange'],
        ['图像判读', '直线斜率等于电阻的倒数。'],
      ]);
      return;
    }

    /* ── ② 串联：电流处处相同，电压按电阻分配 ─────────── */
    if (mode === 'series') {
      const x0 = w * 0.14;
      const x1 = w * 0.505;
      const yT = h * 0.28;
      const yB = h * 0.72;
      const cyB = (yT + yB) / 2;
      const Rt = R1 + R2;
      const I = U / Rt;
      const U1 = I * R1;
      const U2 = I * R2;
      const spd = clamp(30 + I * 22, 24, 130);
      const r1x = x0 + (x1 - x0) * 0.34;
      const r2x = x0 + (x1 - x0) * 0.76;

      const pts = [
        [x0, cyB - 15], [x0, yT], [x1, yT], [x1, yB], [x0, yB], [x0, cyB + 15],
      ];
      wire(ctx, pts, pal.ink);
      flowPath(ctx, pts, pal.cyan, spd, T);

      battery(ctx, x0, cyB, pal);
      label(ctx, `U = ${fmt(U, 1)} V`, x0 + 24, cyB, pal.mut, 'left', 14);

      resBox(ctx, r1x, yT, pal, false);
      resBox(ctx, r2x, yT, pal, false);
      label(ctx, 'R₁', r1x, yT - 24, pal.ink, 'center', 15);
      label(ctx, 'R₂', r2x, yT - 24, pal.ink, 'center', 15);
      label(ctx, `U₁ = ${fmt(U1, 2)} V`, r1x, yT + 26, pal.orange, 'center', 14);
      label(ctx, `U₂ = ${fmt(U2, 2)} V`, r2x, yT + 26, pal.blue, 'center', 14);

      const ax1 = r1x + 34;
      const ax2 = r2x - 34;
      arrow(ctx, ax1, yT, ax2, yT, pal.orange, 2.4);
      label(ctx, `I = ${fmt(I, 2)} A`, (ax1 + ax2) / 2, yT - 17, pal.orange, 'center', 14);
      label(ctx, '同一时刻导线里各处电流相同', x0 + 8, yB + 22, pal.faint, 'left', 13);

      panels.chart();
      shareDial(ctx,pal,{x:w*.59,y:h*.05,w:w*.38,h:h*.88},[
        {name:'R₁ 分压',value:U1,ink:pal.orange},{name:'R₂ 分压',value:U2,ink:pal.blue},
      ],U,'V','U₁ / U₂ = R₁ / R₂');

      panels.close();
      st.readout([
        ['R₁', fmt(R1, 1), '', "\\Omega", 'indigo'],
        ['R₂', fmt(R2, 1), '', "\\Omega", 'orange'],
        ['R = R₁ + R₂', fmt(Rt, 2), '', "\\Omega", 'green'],
        ['I = U/R', fmt(I, 2), '', "A", 'purple'],
        ['U₁ = IR₁', fmt(U1, 2), '', "V", 'indigo'],
        ['U₂ = IR₂', fmt(U2, 2), '', "V", 'orange'],
        ['U₁ + U₂', fmt(U1 + U2, 2), '', "V", 'green'],
        ['图像判读', '各处电流相等，电阻越大，分得的电压越大。'],
      ]);
      return;
    }

    /* ── ③ 并联：电压相同，电流按电阻反比分配 ─────────── */
    const x0 = w * 0.14;
    const xa = w * 0.32;
    const xb = w * 0.473;
    const yT = h * 0.28;
    const yB = h * 0.72;
    const cyB = (yT + yB) / 2;
    const Rp = (R1 * R2) / (R1 + R2);
    const I = U / Rp;
    const I1 = U / R1;
    const I2 = U / R2;
    const spd = clamp(30 + I * 16, 24, 120);
    const branchSpeed=current=>spd*current/I;

    wire(ctx, [[x0, cyB - 15], [x0, yT], [xb, yT]], pal.ink);
    wire(ctx, [[x0, cyB + 15], [x0, yB], [xb, yB]], pal.ink);
    wire(ctx, [[xa, yT], [xa, yB]], pal.ink);
    wire(ctx, [[xb, yT], [xb, yB]], pal.ink);

    // 主路（电池 → 第一个节点）与两条支路各按自己的电流定速率；
    // 上轨向右、下轨向左，两条支路向下，方向都要跟电流的实际方向对上
    flowSeg(ctx, x0, cyB - 15, x0, yT, pal.cyan, spd, T);
    flowSeg(ctx, x0, yT, xa, yT, pal.cyan, spd, T);
    flowSeg(ctx, xa, yT, xb, yT, pal.cyan, branchSpeed(I2), T);
    flowSeg(ctx, xa, yT, xa, yB, pal.cyan, branchSpeed(I1), T);
    flowSeg(ctx, xb, yT, xb, yB, pal.cyan, branchSpeed(I2), T);
    flowSeg(ctx, xb, yB, xa, yB, pal.cyan, branchSpeed(I2), T);
    flowSeg(ctx, xa, yB, x0, yB, pal.cyan, spd, T);
    flowSeg(ctx, x0, yB, x0, cyB + 15, pal.cyan, spd, T);

    battery(ctx, x0, cyB, pal);
    label(ctx, `U = ${fmt(U, 1)} V`, x0 + 24, cyB, pal.mut, 'left', 14);

    resBox(ctx, xa, cyB, pal, true);
    resBox(ctx, xb, cyB, pal, true);
    for(const [x,name,resistance,current,ink] of [
      [xa,'R₁',R1,I1,pal.orange],[xb,'R₂',R2,I2,pal.blue],
    ]) {
      // 支路量值固定在上下导轨外侧，导线和方向箭头单独占中间一层。
      label(ctx,name+' = '+fmt(resistance,1)+' Ω',x,yB+17,ink,'center',13);
      label(ctx,fmt(current,2)+' A',x,yT-16,ink,'center',13);
      arrow(ctx,x,yT+3,x,cyB-25,ink,1.7);
    }
    arrow(ctx,x0+12,yT,xa-18,yT,pal.cyan,1.8);
    label(ctx,'I = '+fmt(I,2)+' A',x0-8,yT-16,pal.cyan,'left',13);
    label(ctx,'I = I₁ + I₂',x0,h*.92,pal.ink,'left',14);

    panels.chart();
    shareDial(ctx,pal,{x:w*.59,y:h*.05,w:w*.38,h:h*.88},[
      {name:'支路 I₁',value:I1,ink:pal.orange},{name:'支路 I₂',value:I2,ink:pal.blue},
    ],I,'A','I₁ / I₂ = R₂ / R₁');

    panels.close();
    st.readout([
      ['R₁', fmt(R1, 1), '', "\\Omega", 'indigo'],
      ['R₂', fmt(R2, 1), '', "\\Omega", 'orange'],
      ['R = R₁R₂/(R₁+R₂)', fmt(Rp, 2), '', "\\Omega", 'green'],
      ['I = U/R', fmt(I, 2), '', "A", 'purple'],
      ['I₁ = U/R₁', fmt(I1, 2), '', "A", 'indigo'],
      ['I₂ = U/R₂', fmt(I2, 2), '', "A", 'orange'],
      ['I₁ + I₂', fmt(I1 + I2, 2), '', "A", 'green'],
      ['图像判读', '两支路电压相等，电阻越小，分得的电流越大。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
