import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, probe } from './motion-display.js';
/* 电7 电功、电功率与焦耳定律。
   两档：① 纯电阻——电阻丝通电发热，电能全部变成内能，W = Q = UIt = I²Rt，
        P电 = P热 = UI = I²R，读数栏里两者相减恒为零；
        ② 电动机——电能分成机械能与内能两部分，P电 = UI，P热 = I²R，
        P机 = UI − I²R，效率 η = P机/P电，提升速度 v = P机/(mg)。
   纯电阻绘制热量随时间的变化，电动机按两项功率所占的比例绘制圆环。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';
import { flowPath, shareDial } from './circuit.js';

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

/** 电阻丝上方的热气流（三条波动的细线，波形随时间往上走） */
function heatLines(ctx, x, y, pal, T) {
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 1.6;
  for (let k = 0; k < 3; k++) {
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    for (let t = 0; t <= 1.001; t += 0.08) {
      const px = x + (k - 1) * 15 + Math.sin(t * 7 - T * 4 + k) * 4;
      const py = y - 12 - t * 34;
      if (t === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawHeater(ctx,pal,w,h,U,Ip,Rn,T) {
  const x0 = w * 0.10;
  const x1 = w * 0.40;
  const yT = h * 0.30;
  const yB = h * 0.74;
  const cyB = (yT + yB) / 2;
  const spd = clamp(28 + Ip * 26, 22, 140);

  const pts = [[x0, cyB - 15], [x0, yT], [x1, yT], [x1, yB], [x0, yB], [x0, cyB + 15]];
  wire(ctx, pts, pal.ink);
  flowPath(ctx, pts, pal.cyan, spd, T);

  // 电源
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 - 17, cyB - 15);
  ctx.lineTo(x0 + 17, cyB - 15);
  ctx.stroke();
  ctx.strokeStyle = pal.blue;
  ctx.beginPath();
  ctx.moveTo(x0 - 9, cyB + 15);
  ctx.lineTo(x0 + 9, cyB + 15);
  ctx.stroke();
  ctx.restore();
  label(ctx, '+', x0 - 26, cyB - 15, pal.orange, 'right', 16);
  label(ctx, '−', x0 - 20, cyB + 15, pal.blue, 'right', 16);
  label(ctx, `U = ${fmt(U, 1)} V`, x0 + 24, cyB, pal.mut, 'left', 14);
  arrow(ctx, x0 + 34, yT, x0 + 92, yT, pal.orange, 2.4);
  label(ctx, `I = ${fmt(Ip, 2)} A`, x0 + 63, yT - 17, pal.orange, 'center', 14);

  // 电阻丝：发光的小方框 + 往上飘的热气流
  const rw = 22;
  const rh = 52;
  ctx.save();
  const glow = 0.22 + 0.10 * Math.sin(T * 4);
  ctx.fillStyle = pal.orange;
  ctx.globalAlpha = glow;
  ctx.beginPath();
  ctx.arc(x1, cyB, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = pal.bg2;
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(x1 - rw / 2, cyB - rh / 2, rw, rh);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  heatLines(ctx, x1, cyB - rh / 2, pal, T);
  label(ctx, '电阻丝', x1 + 26, cyB - 16, pal.ink, 'left', 15);
  label(ctx, `R = ${fmt(Rn, 1)} Ω`, x1 + 26, cyB + 8, pal.mut, 'left', 14);
  label(ctx, '电能全部转化为热', x0, h*.89, pal.orange, 'left', 13);
}

function drawWinch(ctx,pal,width,h,mass,speed,time) {
  const x=width*.48, y=h*.26;
  const r=Math.min(width*.09,h*.11);
  const high=y+r+12, low=h*.74;
  const scale=(low-high)/2; // 图中每段行程为 2 m，以慢动作循环演示。
  const distance=(speed*time*.2)%2;
  const weightY=low-distance*scale, ropeX=x+r;
  const angle=-speed*time*.2*scale/r;
  ctx.save();
  ctx.lineCap='round';
  const ink=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
  ink.addColorStop(0,pal.blue);ink.addColorStop(.55,pal.paper);ink.addColorStop(1,pal.cyan);
  ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
  ctx.strokeStyle=pal.graphite;ctx.lineWidth=1.6;ctx.stroke();
  ctx.strokeStyle=pal.cyan;ctx.lineWidth=2;
  for(let i=0;i<3;i++) {
    const a=angle+i*2*Math.PI/3;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+.76*r*Math.cos(a),y+.76*r*Math.sin(a));ctx.stroke();
  }
  probe(ctx,x,y,pal.cyan,3);
  ctx.strokeStyle=pal.orange;ctx.lineWidth=1.7;
  ctx.beginPath();ctx.moveTo(ropeX,y);ctx.lineTo(ropeX,weightY);ctx.stroke();
  const blockW=Math.min(52,width*.21),blockH=28;
  ctx.beginPath();ctx.roundRect(ropeX-blockW/2,weightY,blockW,blockH,4);
  ctx.fillStyle=pal.paper;ctx.fill();ctx.stroke();
  label(ctx,fmt(mass,1)+' kg',ropeX,weightY+blockH/2,pal.ink,'center',13);
  const rulerX=width*.23;
  ctx.strokeStyle=pal.graphite;ctx.lineWidth=.9;
  ctx.beginPath();ctx.moveTo(rulerX,high);ctx.lineTo(rulerX,low);
  for(let i=0;i<=4;i++) {
    const tick=low-(low-high)*i/4;
    ctx.moveTo(rulerX-4,tick);ctx.lineTo(rulerX+4,tick);
  }
  ctx.stroke();
  for(const [name,pos] of [['2 m',high],['0',low]]) label(ctx,name,rulerX-8,pos,pal.mut,'right',12);
  label(ctx,'卷筒',x-r-8,y,pal.ink,'right',14);
  label(ctx,speed>0?'提升速度  '+fmt(speed,2)+' m/s':'堵转 · 重物静止',width/2,h*.94,pal.cyan,'center',14);
  ctx.restore();
}

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.56, st.params.mode==='motor'?'卷筒提升重物':'电阻丝与回路', st.params.mode==='motor'?'电功率分配':'热量随时间变化');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'motor' ? 'motor' : 'pure';
    const U = clamp(fn(q.U, 12), 6, 24);
    const Rn = clamp(fn(q.R, 2), 0.5, 10);
    const m = clamp(fn(q.m, 2), 0.5, 5);
    const requested=clamp(fn(q.I,2),.5,3);
    const Ip=mode==='pure' ? U/Rn : Math.min(requested,U/Rn);

    const key = [mode, U, Rn, m, Ip].join('|');
    if (key !== last) {
      last = key;
      T = 0;
    }
    if (dt > 0) T += dt;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    const Pt = U * Ip;
    const Ph = Ip * Ip * Rn;
    const Pm = mode === 'pure' || requested>=U/Rn ? 0 : Math.max(0, Pt - Ph);
    const eta = Pt > 0 ? Pm / Pt : 0;
    const v = mode === 'motor' && Pm > 0 ? Pm / (m * 9.8) : 0;

    if (mode==='pure') drawHeater(ctx,pal,w,h,U,Ip,Rn,T);
    else drawWinch(ctx,pal,w*.56,h,m,v,T);

    panels.chart();
    if(mode==='pure') {
      const rc={x:w*.63,y:h*.15,w:w*.31,h:h*.56};
      const g=panel(ctx,rc,[0,10],[0,10.8*Ph],pal,{xlab:'t / s',ylab:'Q / J'});
      poly(ctx,g.X,g.Y,[[0,0],[10,Ph*10]],pal.orange,2);
      const t=T%10;
      probe(ctx,g.X(t),g.Y(t*Ph),pal.orange,4);
      label(ctx,'Q = I²Rt = UIt',rc.x,h*.84,pal.orange,'left',15);
      label(ctx,'斜率就是发热功率',rc.x,h*.92,pal.mut,'left',13);
    } else {
      shareDial(ctx,pal,{x:w*.59,y:h*.05,w:w*.38,h:h*.88},[
        {name:'提升重物',value:Pm,ink:pal.green},{name:'线圈发热',value:Ph,ink:pal.orange},
      ],Pt,'W','机械效率 η = '+fmt(100*eta,1)+'%');
    }

    if (mode === 'pure') {
      panels.close();
      st.readout([
        ['电压 U', fmt(U, 1), '', "V", 'indigo'],
        ['电流 I = U/R', fmt(Ip, 2), '', "A", 'orange'],
        ['电阻 R', fmt(Rn, 1), '', "\\Omega", 'green'],
        ['电功率 P = UI', fmt(Pt, 2), '', "W", 'purple'],
        ['热功率 P热 = I²R', fmt(Ph, 2), '', "W", 'indigo'],
        ['P − I²R', fmt(Pt - Ph, 2), '', "W", 'orange'],
        ['10 s 内电功 W', fmt(Pt * 10, 0), '', "J", 'green'],
        ['10 s 内电热 Q', fmt(Ph * 10, 0), '', "J", 'purple'],
        ['图像判读', '纯电阻消耗的电功率全部转化为热功率。'],
      ]);
      return;
    }

    panels.close();
    st.readout([
      ['电压 U', fmt(U, 1), '', "V", 'indigo'],
      ['电流 I', fmt(Ip, 2), '', "A", 'orange'],
      ['线圈电阻 R', fmt(Rn, 1), '', "\\Omega", 'green'],
      ['输入功率', fmt(Pt, 2), '', "W", 'purple'],
      ['线圈热功率', fmt(Ph, 2), '', "W", 'indigo'],
      ['机械功率', fmt(Pm, 2), '', "W", 'orange'],
      ['机械效率', fmt(eta * 100, 1), '', "\\%", 'green'],
      ['反电动势', fmt(U - Ip * Rn, 2), '', "V", 'purple'],
      ['提升速度', fmt(v, 2), '', "m/s", 'indigo'],
      ['图像判读', requested>=U/Rn ? '电流达到堵转上限 U/R，实际电流按此上限取值。此时输入功率全部转为线圈发热。' : Pm > 0 ? '输入功率扣除线圈的热功率，剩余部分用于提升重物。' : '当前参数下没有可用于提升的功率。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
