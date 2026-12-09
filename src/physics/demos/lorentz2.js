import { instrumentPalette, chargeGlyph, scientificTex } from './electric-display.js';
import { observationPaper, stackedPanels, probe, strokePath } from './motion-display.js';
/* 电10 洛伦兹力与带电粒子的圆周运动。
   匀强磁场垂直纸面向里，质子以速度 v 垂直射入，洛伦兹力始终指向圆心，
   所以轨迹是一个圆。半径 r = mv/(qB)、周期 T = 2πm/(|q|B)、频率 f = 1/T。
   正电荷档逆着看、负电荷档反过来：电荷变号，受力与转向都反过来，半径与周期不变。
   右栏画 r 随 B 的双曲线，读数栏的 r·B 拖 B 时不变（它等于 mv/q）。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly, niceStep } from './axes.js';

const QE = 1.6e-19;
const MP = 1.67e-27;


// v 用 m/s，B 用 T，返回以 m 计的几何半径。正、负档仅翻转电荷符号。
export const orbitRadius=(speed,field)=>MP*speed/(QE*field);

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.55, '粒子的圆轨道', '半径与磁感应强度');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'neg' ? 'neg' : 'pos';
    const v5 = clamp(fn(q.v, 3), 1, 10);
    const B = clamp(fn(q.B, 0.5), 0.1, 2);
    const v = v5 * 1e5;
    const sgn = mode === 'neg' ? -1 : 1;

    const key = [mode, v5, B].join('|');
    if (key !== last) {
      last = key;
      T = 0;
    }
    if (dt > 0) T += dt;

    const r = orbitRadius(v,B);
    const TT = (2 * Math.PI * MP) / (QE * B);
    const f = 1 / TT;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    const x0 = w * 0.07;
    const x1 = w * 0.55;
    const y0 = h * 0.16;
    const y1 = h * 0.79;

    // 匀强磁场：垂直纸面向里
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.55;
    for (let gx = x0 + 12; gx < x1 - 8; gx += 32) {
      for (let gy = y0 + 12; gy < y1 - 8; gy += 32) {
        ctx.beginPath();
        ctx.moveTo(gx - 4, gy - 4);
        ctx.lineTo(gx + 4, gy + 4);
        ctx.moveTo(gx + 4, gy - 4);
        ctx.lineTo(gx - 4, gy + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
    label(ctx, `B = ${fmt(B, 2)} T（垂直纸面向里）`, x0, y0 - 6, pal.mut, 'left', 14);

    const cx=(x0+x1)/2, cy=(y0+y1)/2;
    // 保持毫米刻度；仅在轨道超出视野或小到难辨时成倍缩放，同时更新比例尺。
    const maxR=Math.min((x1-x0)*.37,(y1-y0)*.40);
    const baseRadius=9.6*r*1000;
    let zoom=1;
    while(baseRadius*zoom>maxR) zoom/=2;
    while(baseRadius*zoom<Math.min(16,maxR/3)) zoom*=2;
    const pxPerMm=9.6*zoom, R=r*1000*pxPerMm;
    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 粒子在轨道上匀速转：正电荷按 ω < 0 走，负电荷反向
    // （画布 y 朝下，极角递增在屏幕上是顺时针；磁场向里时正电荷应当逆时针，所以取负号）
    const om = -3.2 * B * sgn;
    const ph = om * T;
    ctx.save();
    ctx.strokeStyle=pal.cyan;ctx.lineWidth=2;ctx.globalAlpha=.82;
    ctx.beginPath();ctx.arc(cx,cy,R,ph-Math.sign(om)*.85,ph,om<0);ctx.stroke();
    ctx.restore();
    const px = cx + Math.cos(ph) * R;
    const py = cy + Math.sin(ph) * R;
    ctx.save();ctx.setLineDash([3,4]);ctx.strokeStyle=pal.purple;ctx.globalAlpha=.64;
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(cx,cy);ctx.stroke();ctx.restore();
    probe(ctx,cx,cy,pal.purple,2.3);
    const tx = -Math.sin(ph) * Math.sign(om);
    const ty = Math.cos(ph) * Math.sign(om);

    // 速度（切线，绿）与洛伦兹力（指向圆心，紫）：箭头长度随轨道半径收放，小圆里不会戳过圆心
    const aV = Math.min(50, Math.max(18, R * 0.8));
    const aF = Math.min(44, Math.max(14, R * 0.75));
    arrow(ctx, px, py, px + tx * aV, py + ty * aV, pal.green, 2.4);
    label(ctx, 'v', px + tx * (aV + 8), py + ty * (aV + 8), pal.green, 'center', 15);
    arrow(ctx, px, py, px - Math.cos(ph) * aF, py - Math.sin(ph) * aF, pal.purple, 2.4);
    label(ctx, 'F', px - Math.cos(ph) * (aF + 8), py - Math.sin(ph) * (aF + 8), pal.purple, 'center', 15);

    chargeGlyph(ctx, px, py, 8, sgn, pal);

    const bar=niceStep(48/pxPerMm,1)/2, barEnd=x0+bar*pxPerMm, barY=h*.87;
    strokePath(ctx,[[x0,barY-3],[x0,barY],[barEnd,barY],[barEnd,barY-3]],pal.graphite,1.2);
    label(ctx,fmt(bar,bar<1?2:1)+' mm',barEnd+6,barY,pal.mut,'left',12);
    label(ctx,sgn>0?'正电荷 · 逆时针':'负电荷 · 顺时针',x0,h*.95,pal.ink,'left',13);

    panels.chart();
    const rc={x:w*.62,y:h*.16,w:w*.33,h:h*.56};
    const maxMm=orbitRadius(v,.1)*1000;
    const tick=niceStep(maxMm,4);
    const hi=tick*Math.ceil(maxMm*1.04/tick);
    const g=panel(ctx,rc,[0,2.12],[0,hi],pal,{xlab:'B / T',ylab:'r / mm',sx:.5,sy:tick});
    const points=Array.from({length:191},(_,i)=>{
      const field=(10+i)/100;
      return [field,orbitRadius(v,field)*1000];
    });
    poly(ctx,g.X,g.Y,points,pal.cyan,2);
    const rMm=1000*r;
    strokePath(ctx,[[g.X(0),g.Y(rMm)],[g.X(B),g.Y(rMm)],[g.X(B),g.Y(0)]],pal.orange,1,[3,4]);
    probe(ctx,g.X(B),g.Y(rMm),pal.orange,4);
    label(ctx,'B = '+fmt(B,2)+' T    r = '+fmt(rMm,2)+' mm',rc.x+rc.w/2,h*.85,pal.orange,'center',14);
    label(ctx,'固定速率，rB 为常量',rc.x+rc.w/2,h*.94,pal.mut,'center',13);
    panels.close();
    st.readout([
      ['速度 v', fmt(v5, 1), '', "\\times 10^{5} m/s", 'indigo'],
      ['磁感应强度 B', fmt(B, 2), '', "T", 'orange'],
      ['轨道半径 r = mv/(|q|B)', fmt(r * 1000, 2), '', "mm", 'green'],
      ['周期 T = 2πm/(|q|B)', scientificTex(TT * 1e9), '', "ns", 'purple'],
      ['频率 f = 1/T', scientificTex(f / 1e6), '', "MHz", 'indigo'],
      ['r·B', scientificTex(r * B), '', "T\\,m", 'orange'],
      ['mv/|q|（与 B 无关）', scientificTex((MP * v) / QE), '', "T\\,m", 'green'],
      ['图像判读', '变更电荷符号会改变转向，轨道半径由电荷量的绝对值决定。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
