import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, probe, strokePath } from './motion-display.js';
/* 电10b 洛伦兹力不做功，安培力却做功。
   导体棒横放在两根竖直导轨之间，电流由左向右，磁场垂直纸面向里，
   安培力 F = BIL 沿导轨向上，棒以速率 v杆 匀速上移。
   棒里的载流子（取正电荷）一边沿棒向右漂移、一边被棒带着向上走，
   真实速度是对角线方向的 v = v漂 + v杆。
   洛伦兹力 F洛 = qv×B 始终与 v 垂直：沿导线的分量逆着电流（qv杆B），
   垂直导线的分量顺着运动方向（qv漂B）。前者的功率 −qv杆B·v漂 由电源补上，
   后者的功率 +qv漂B·v杆 正是安培力做的功，两者逐项相等、符号相反，
   总功恒为零——机械能与电能经由这两支互相转移，洛伦兹力本身不改变总能量。 */
import { label, clamp, fmt, arrow } from '../gfx.js';

const chargePerLength=4; // 示例棒的 n q S，单位 C/m，正载流子。
const tau=2*Math.PI;

function enlargedCarrier(ctx,pal,x,width,h,drift,rod) {
  // 用 F/(qB) 作图，两个分量在数值上等于速度分量转过 90° 的结果。
  const scale=Math.min((width-58)/(drift+rod),(h-92)/Math.max(drift,rod));
  const dx=scale*drift, dy=scale*rod;
  const ox=x+(width-dx-dy)/2+dy, oy=(h+Math.max(dx,dy))/2-2;
  const V=[ox+dx,oy-dy], F=[ox-dy,oy-dx];
  const C=[ox,oy], driftEnd=[V[0],oy], alongEnd=[F[0],oy];
  ctx.save();ctx.globalAlpha=.08;
  for(const [end,corner,ink] of [[V,driftEnd,pal.orange],[F,alongEnd,pal.purple]]) {
    ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(...C);ctx.lineTo(...corner);ctx.lineTo(...end);ctx.closePath();ctx.fill();
  }
  ctx.restore();
  arrow(ctx,...C,...driftEnd,pal.orange,1.7);
  arrow(ctx,...driftEnd,...V,pal.blue,1.7);
  arrow(ctx,...C,...alongEnd,pal.orange,1.7);
  arrow(ctx,...alongEnd,...F,pal.blue,1.7);
  arrow(ctx,...C,...V,pal.cyan,2.8);
  arrow(ctx,...C,...F,pal.purple,2.8);
  const norm=Math.hypot(dx,dy), k=11/norm;
  strokePath(ctx,[[ox+k*dx,oy-k*dy],[ox+k*(dx-dy),oy-k*(dx+dy)],[ox-k*dy,oy-k*dx]],pal.graphite,1);
  probe(ctx,...C,pal.orange,4);
  label(ctx,'P',ox,oy+14,pal.orange,'center',14);
  label(ctx,'v',V[0],V[1]-12,pal.cyan,'center',16);
  label(ctx,'F洛',F[0],F[1]-12,pal.purple,'center',15);
  label(ctx,'v漂',driftEnd[0],oy+14,pal.orange,'center',12);
  label(ctx,'F∥',alongEnd[0],oy+14,pal.orange,'center',12);
  label(ctx,'v杆',V[0]+5,(oy+V[1])/2,pal.blue,'left',12);
  label(ctx,'F⊥',F[0]-4,(oy+F[1])/2,pal.blue,'right',12);
  label(ctx,'磁力按 F/(qB) 缩放，两支合矢量垂直',x+width/2,h-12,pal.mut,'center',13);
}

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.48, '运动导体与载流子 P', 'P 点放大 · 速度与磁力');
    const { w, h } = panels;
    const p = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const B = clamp(fn(p.B, 0.5), 0.1, 1.5);
    const I = clamp(fn(p.I, 2), 0.5, 6);
    const L = clamp(fn(p.L, 0.5), 0.2, 1.0);
    const vw = clamp(fn(p.v, 0.6), 0.1, 1.5);

    const key = [B, I, L, vw].join('|');
    if (key !== last) {
      last = key;
      T = 0;
    }
    if (dt > 0) T += dt;

    const F = B * I * L; // 安培力 F = BIL
    const emf = B * L * vw; // 感应电动势 ε = BLv杆

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    const width=w*.48;
    const drift=I/chargePerLength;
    // 两个方向使用同一长度和慢动作时间标尺，P 的运动方向与放大图一致。
    const metre=(width-58)/1.05;
    const length=L*metre, xa=(width-length)/2, xb=xa+length;
    const top=56, bottom=h-46, travel=bottom-top;
    const time=.32*T;
    const y=bottom-(time*vw*metre)%travel;
    const px=xa+((.45*length+time*drift*metre)%length);
    ctx.save();ctx.strokeStyle=pal.graphite;ctx.globalAlpha=.28;ctx.lineWidth=1;
    for(let gx=16;gx<width-14;gx+=27) for(let gy=top;gy<bottom;gy+=27) {
      ctx.beginPath();ctx.moveTo(gx-2.6,gy-2.6);ctx.lineTo(gx+2.6,gy+2.6);
      ctx.moveTo(gx+2.6,gy-2.6);ctx.lineTo(gx-2.6,gy+2.6);ctx.stroke();
    }
    ctx.restore();
    for(const rail of [xa,xb]) strokePath(ctx,[[rail,top-5],[rail,bottom+6]],pal.graphite,2.4);
    strokePath(ctx,[[xa-7,y],[xb+7,y]],pal.ink,4.2);
    // 把整根棒的两个方向标在导轨外侧，P 附近只保留微观速度箭头。
    arrow(ctx,xa-12,y,xa-12,y-24,pal.purple,1.8);
    label(ctx,'F安',xa-14,y-28,pal.purple,'center',12);
    arrow(ctx,xb+12,y,xb+12,y-24,pal.blue,1.8);
    label(ctx,'v杆',xb+13,y-28,pal.blue,'center',12);
    const spacing=length/5;
    for(let i=1;i<5;i++) {
      const x=xa+((px-xa+i*spacing)%length);
      ctx.beginPath();ctx.arc(x,y,2.2,0,tau);ctx.fillStyle=pal.orange;ctx.fill();
    }
    probe(ctx,px,y,pal.orange,4);
    ctx.save();ctx.strokeStyle=pal.orange;ctx.setLineDash([2,3]);
    ctx.beginPath();ctx.arc(px,y,11,0,tau);ctx.stroke();ctx.restore();
    label(ctx,'P',px+12,y+13,pal.orange,'left',14);
    const l=.65*Math.min(46,length*.56)/Math.hypot(drift,vw);
    arrow(ctx,px,y,px+l*drift,y-l*vw,pal.cyan,2.2);
    label(ctx,'B ⊗',15,15,pal.graphite,'left',14);
    label(ctx,'I →',width-18,15,pal.orange,'right',14);
    label(ctx,'v漂 = '+fmt(drift,2)+' m/s    v杆 = '+fmt(vw,2)+' m/s',width/2,h-11,pal.mut,'center',13);

    panels.chart();
    enlargedCarrier(ctx,pal,width,w-width,h,drift,vw);

    panels.close();
    st.readout([
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['电流 I', fmt(I, 1), '', "A", 'orange'],
      ['棒长 L', fmt(L, 2), '', "m", 'green'],
      ['棒速 v杆', fmt(vw, 2), '', "m/s", 'purple'],
      ['安培力 F = BIL', fmt(F, 2), '', "N", 'indigo'],
      ['安培力功率', fmt(F * vw, 2), '', "W", 'orange'],
      ['反电动势 ε', fmt(emf, 2), '', "V", 'green'],
      ['电源补给 εI', fmt(emf * I, 2), '', "W", 'purple'],
      ['单粒磁力功', '0', '', 'J', 'purple'],
      ['图像判读', '沿棒的磁力分量与漂移反向，垂直棒的分量与棒速同向。两项功率等大反号，单粒磁力的总功率为零。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
