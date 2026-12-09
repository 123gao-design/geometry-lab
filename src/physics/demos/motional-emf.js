// 单匝滑杆，逆时针为回路正向，B 表示垂直纸面向里的磁场大小。
import { arrow, fmt, label } from '../gfx.js';
import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, strokePath } from './motion-display.js';

const rodLength = .4; // m
const initialWidth = .3; // m
const initialField = .5; // T
const duration = 2; // s，一次向右的行程

export function rodState(mode, speed, ramp, t) {
  const v = mode === 'field' ? 0 : speed;
  const x = initialWidth + v*t;
  let rate = mode === 'motion' ? 0 : ramp;
  let B = initialField + rate*t;
  if (mode === 'cancel') {
    B = initialField*initialWidth/x;
    rate = -B*v/x;
  }
  const area = rodLength*x;
  const motion = B*rodLength*v;
  const induced = area*rate;
  return { x, v, B, rate, area, flux: -B*area, motion, induced, total: motion+induced };
}

function apparatus(ctx, width, h, state, pal) {
  const { x, v, B, rate, total } = state;
  const left = 29, right = width-21;
  const top = h*.31, bottom = h*.72;
  const rod = left+(right-left)*x/.82;
  const middle = (top+bottom)/2;
  ctx.save();
  ctx.globalAlpha=.13;
  ctx.fillStyle=pal.cyan;
  ctx.fillRect(left,top,rod-left,bottom-top);
  ctx.globalAlpha=.3+.52*B;
  for (let px=left+10; px<right; px+=25) {
    for (let py=top-16; py<bottom+16; py+=25) {
      strokePath(ctx,[[px-2.5,py-2.5],[px+2.5,py+2.5]],pal.blue,1);
      strokePath(ctx,[[px-2.5,py+2.5],[px+2.5,py-2.5]],pal.blue,1);
    }
  }
  ctx.restore();
  const gap=12;
  strokePath(ctx,[[right,top],[left,top],[left,middle-gap]],pal.graphite,2);
  strokePath(ctx,[[left,middle+gap],[left,bottom],[right,bottom]],pal.graphite,2);
  ctx.strokeStyle=pal.purple;ctx.lineWidth=2;
  ctx.strokeRect(left-4,middle-gap,8,2*gap);
  strokePath(ctx,[[rod,top-6],[rod,bottom+6]],pal.orange,4);
  if (v>0) {
    arrow(ctx,rod-8,top-16,rod+16,top-16,pal.orange,1.8);
    arrow(ctx,rod+9,middle+13,rod+9,middle-13,pal.purple,1.9);
    label(ctx,'qv × B',rod-8,middle,pal.purple,'right',13);
  }
  if (Math.abs(total)>1e-9) {
    const dir=Math.sign(total), center=(left+rod)/2;
    arrow(ctx,center+dir*11,top,center-dir*11,top,pal.cyan,2);
  }
  const fieldText = Math.abs(rate)<1e-9 ? '恒定' : rate>0 ? '增强' : '减弱';
  label(ctx,'磁场向里 ⊗ · '+fieldText,(left+right)/2,top-32,pal.blue,'center',15);
  label(ctx,'x = '+fmt(x,3)+' m',(left+rod)/2,bottom+12,pal.graphite,'center',14);
  label(ctx,'总电流：'+(Math.abs(total)<1e-9?'为零':total>0?'逆时针':'顺时针'),(left+rod)/2,bottom+32,pal.cyan,'center',14);
}

function contributions(ctx, left, width, h, state, pal) {
  const zero=left+width/2, half=width/2-20;
  const rows=[['动生',state.motion,pal.orange],['感生',state.induced,pal.purple],['合计',state.total,pal.cyan]];
  const limit=.15; // 固定的双向标尺，覆盖全部滑块范围，单位 V
  const first=h*.25, gap=h*.25;
  strokePath(ctx,[[zero,first-6],[zero,first+2*gap+8]],pal.graphite,1,[3,3]);
  rows.forEach(([name,value,ink],i)=>{
    const y=first+i*gap;
    const end=zero+half*value/limit;
    strokePath(ctx,[[zero-half,y],[zero+half,y]],pal.line,1);
    strokePath(ctx,[[zero,y],[end,y]],ink,4);
    ctx.beginPath();ctx.arc(end,y,3,0,2*Math.PI);ctx.fillStyle=ink;ctx.fill();
    const signed=Math.abs(value)<5e-7?'0.0':(value>0?'+':'−')+fmt(Math.abs(value)*1000,1);
    label(ctx,name,zero-half,y-13,ink,'left',14);
    label(ctx,signed+' mV',zero+half,y-13,ink,'right',14);
  });
  label(ctx,'← 顺时针　　逆时针 →',zero,first+2*gap+16,pal.graphite,'center',14);
}

export function create(st) {
  let t=0, last='';
  return {
    reset() {t=0;},
    frame(dt, skyTime) {
      if (!st.w || !st.h) return;
      const {ctx,params}=st;
      const key=[params.mode,params.v,params.k].join('|');
      if (key!==last) { t=0;last=key; }
      t=(t+dt)%duration;
      const state=rodState(params.mode,params.v,params.k,t);
      const p=instrumentPalette(st.pal);
      const plots=stackedPanels(st,.53,'导轨、滑杆与磁场','回路电动势分解');
      ctx.clearRect(0,0,st.w,st.h);
      observationPaper(ctx,st.w,st.h,p,true,skyTime);
      plots.scene();
      apparatus(ctx,.53*plots.w,plots.h,state,p);
      plots.chart();
      contributions(ctx,.53*plots.w,.47*plots.w,plots.h,state,p);
      plots.close();
      st.readout([
        ['时间',fmt(t,2)],
        ['棒速',fmt(state.v,2),'v','m/s','orange'],
        ['磁场',fmt(state.B,3),'B','T','indigo'],
        ['磁场变化率',fmt(state.rate,3),'','T/s','purple'],
        ['回路面积',fmt(state.area,3),'S','m^2','green'],
        ['有向磁通量',fmt(state.flux*1000,2),'','mWb','indigo'],
        ['总电动势',fmt(Math.abs(state.total)<1e-9?0:state.total*1000,2),'','mV','orange'],
        ['图像判读','正值对应逆时针。每次行程为 2 s，忽略回路自感。'],
      ]);
    },
  };
}
