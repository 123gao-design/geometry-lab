import { arrow, fmt, label } from '../gfx.js';
import { observationPaper, sceneHeading, probe, strokePath } from './motion-display.js';

const g=9.8;
function block(ctx,x,y,w,h,color) {
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,3);ctx.fill();
}
function ruler(ctx,left,right,y,text,pal) {
  strokePath(ctx,[[left,y-3],[left,y],[right,y],[right,y-3]],pal.graphite,1);
  label(ctx,text,(left+right)/2,y+17,pal.mut,'center',13);
}
function cart(ctx, x, y, half, name, color, pal) {
  const shell = ctx.createLinearGradient(x,y-17,x,y+9);
  shell.addColorStop(0,pal.paper);
  shell.addColorStop(.28,color);
  shell.addColorStop(1,pal.graphite);
  block(ctx,x-half,y-17,2*half,23,shell);
  block(ctx,x-half+2,y+5,2*half-4,4,pal.graphite);
  for (const side of [-1,1]) {
    const hub = x + side * (half-7);
    ctx.beginPath(); ctx.arc(hub,y+12,6,0,2*Math.PI);
    ctx.fillStyle=pal.graphite; ctx.fill();
    ctx.beginPath(); ctx.arc(hub,y+12,2.5,0,2*Math.PI);
    ctx.fillStyle=pal.paper; ctx.fill();
  }
  label(ctx,name,x,y+36,color,'center',15);
}

function springBetween(ctx, left, right, y, pal) {
  const end = Math.min(12,(right-left)*.09);
  strokePath(ctx,[[left,y],[left+end,y]],pal.graphite,2.5);
  strokePath(ctx,[[right-end,y],[right,y]],pal.graphite,2.5);
  const span=right-left-2*end;
  const turns=Math.max(9,Math.round(ctx.canvas.clientWidth/50));
  const pitch=span/turns, depth=Math.min(9,pitch*.62);
  // 一圈的远半圈先画，近半圈压在上面。端部随座一起移动。
  ctx.save(); ctx.lineCap='round'; ctx.lineJoin='round';
  for (const near of [false,true]) {
    ctx.strokeStyle=near ? pal.green : pal.graphite;
    ctx.lineWidth=near ? 2.6 : 1.5;
    ctx.beginPath();
    for (let j=0;j<turns;j++) {
      for (let k=0;k<=16;k++) {
        const phase=(near ? .5 : 0)+k/32, a=phase*2*Math.PI;
        const x=left+end+pitch*(j+phase)+depth*Math.sin(a);
        const yy=y+9*Math.sin(a+Math.PI/2);
        if (k===0) ctx.moveTo(x,yy); else ctx.lineTo(x,yy);
      }
    }
    ctx.stroke();
  }
  strokePath(ctx,[[left+end,y],[left+end,y+9]],pal.graphite,2);
  strokePath(ctx,[[right-end,y+9],[right-end,y]],pal.graphite,2);
  ctx.restore();
}

export function create(st) {
  let t=0,previous='';
  const reset=()=>{t=0;};
  function frame(dt,skyTime) {
    const {ctx,w,h,pal,params:p}=st;
    if (!w || !h) return;
    const mode=p.mode, key=[mode,p.mass,p.walk,p.u,p.k].join(',');
    if (key!==previous) {previous=key;reset();}
    t+=dt;ctx.clearRect(0,0,w,h);observationPaper(ctx,w,h,pal,true,skyTime);
    const left=24,right=w-24,y=h*.57;
    if (mode==='boat') {
      const m=60,M=Number(p.mass),L=Number(p.walk);
      const q=Math.min(1,(t%5)/4);
      const dist=L*(1-Math.cos(Math.PI*q))/2;
      const boat=-m*dist/(m+M),person=boat+dist;
      const scale=(right-left-20)/(L*(1+m/(m+M)));
      const start=left+10-scale*(-m*L/(m+M)), stern=start+boat*scale,man=start+person*scale;
      const centre=start+M*(L/2)*scale/(M+m);
      sceneHeading(ctx,18,24,'人在船上行走',pal.ink,pal.indigo);
      ctx.save();ctx.fillStyle=pal.cyan;ctx.globalAlpha=.12;ctx.fillRect(left,y+16,right-left,24);ctx.restore();
      strokePath(ctx,[[left,y+16],[right,y+16]],pal.cyan,1.5);
      ctx.fillStyle=pal.indigo;ctx.beginPath();ctx.moveTo(stern-7,y);ctx.lineTo(stern+L*scale+7,y);
      ctx.lineTo(stern+L*scale-2,y+14);ctx.lineTo(stern+2,y+14);ctx.closePath();ctx.fill();
      block(ctx,man-5,y-22,10,22,pal.orange);probe(ctx,man,y-29,pal.orange,4);
      strokePath(ctx,[[centre,y-65],[centre,y+45]],pal.green,1.4,[4,4]);
      label(ctx,'系统质心',centre,y-80,pal.green,'center',13);
      ruler(ctx,stern,stern+scale*L,y+49,'船上路程  '+fmt(L,1)+' m',pal);
      st.readout([['相对船位移',fmt(dist,2),'s','m','orange'],['人对岸位移',fmt(person,2),'x_p','m','orange'],
        ['船对岸位移',fmt(boat,2),'x_b','m','indigo'],['质心位移',fmt((m*person+M*boat)/(m+M),2),'\\Delta x_C','m','green'],
        ['图像判读','人向右走，船向左退，两者的对岸位移之差等于已走的船上距离。']]);
    } else if (mode==='spring') {
      const m=1,M=2,u=Number(p.u),k=Number(p.k);
      const mu=m*M/(m+M),omega=Math.sqrt(k/mu),T=Math.PI/omega;
      // 压缩最短处定格片刻，让同速条件可以直接读出。
      const pause=.18, phase=(t*.30)%(T+pause+.35);
      const atMaximum=phase>=T/2 && phase<=T/2+pause;
      const time=atMaximum ? T/2 : Math.min(T,phase<T/2 ? phase : phase-pause);
      const a=omega*time;
      const vc=m*u/(m+M),compression=u*Math.sin(a)/omega;
      const va=vc+M/(m+M)*u*Math.cos(a),vb=vc-m/(m+M)*u*Math.cos(a);
      const travel=vc*time,xa=travel+M/(m+M)*compression,xb=1.5+travel-m/(m+M)*compression;
      const half=Math.min(30,w*.057), railY=y+18;
      const scale=(right-left-4*half-24)/(1.5+vc*T);
      const A=left+half+10+scale*xa,B=left+3*half+10+scale*xb;
      sceneHeading(ctx,18,24,'弹簧缓冲 · 从接触到分离',pal.ink,pal.green);
      strokePath(ctx,[[left,railY],[right,railY]],pal.graphite,2);
      strokePath(ctx,[[left,railY+4],[right,railY+4]],pal.faint,1);
      cart(ctx,A,y,half,'甲车',pal.indigo,pal);
      cart(ctx,B,y,half,'乙车',pal.orange,pal);
      const mountA=A+half, mountB=B-half;
      springBetween(ctx,mountA,mountB,y-4,pal);
      const mid=(mountA+mountB)/2;
      ruler(ctx,mountA,mountB,y+47,'弹簧长度  '+fmt(1.5-compression,3)+' m',pal);
      label(ctx,atMaximum?'最大压缩 · 两车同速':time>=T?'恢复原长':time<T/2?'压缩':'回弹',
        mid,y-42,pal.green,'center',16);
      const kv=Math.min(40,(right-left)*.14)/u;
      for (const [x,v,color] of [[A,va,pal.indigo],[B,vb,pal.orange]]) {
        if (Math.abs(v)>.01) arrow(ctx,x,y-31,x+kv*v,y-31,color,2.3);
      }
      st.readout([['甲车速度',fmt(va,2),'v_1','m/s','indigo'],['乙车速度',fmt(vb,2),'v_2','m/s','orange'],
        ['压缩量',fmt(compression,3),'x','m','green'],['弹性势能',fmt(k*compression**2/2,2),'E_p','J','green'],
        ['总动量',fmt(m*va+M*vb,2),'P','kg·m/s','purple'],['最大压缩量',fmt(u/omega,3),'x_m','m','green'],
        ['图像判读',atMaximum?'压缩量达到最大，两车此刻同速，系统动量仍保持不变。':time<T/2?'两车速度差逐渐减小，弹簧被压缩。':'经过同速时刻，弹簧伸长，弹性势能转回两车的动能。']]);
    } else {
      // 水平接触在摆的最低点发生；摆升阶段用能量给出各高度的速率。
      const m=.5,M=1.5,u=Number(p.u),v=m*u/(m+M),height=v*v/(2*g),length=1;
      const angle=Math.acos(1-height/length), q=(t%4.5);
      // 前后两阶段是示意慢放，进度只选择摆升位置，不作为物理时间读数。
      const progress=q<1?0:Math.min(1,(q-1)/2.5);
      const phi=angle*Math.sin(progress*Math.PI/2),rise=length*(1-Math.cos(phi));
      const len=Math.min(h*.55,(w-78)/1.35),ox=w*.48,oy=h*.18;
      const bx=ox+len*Math.sin(phi),by=oy+len*Math.cos(phi);
      sceneHeading(ctx,18,24,'黏土碰摆 · 碰撞与摆升',pal.ink,pal.orange);
      strokePath(ctx,[[ox-22,oy],[ox+22,oy]],pal.graphite,3);
      strokePath(ctx,[[ox,oy],[ox,oy+len]],pal.faint,1,[3,4]);
      strokePath(ctx,[[ox,oy],[bx,by]],pal.graphite,2);probe(ctx,ox,oy,pal.graphite,2.5);
      block(ctx,bx-10,by-10,20,20,pal.indigo);
      probe(ctx,q<1?left+(ox-10-left)*q:bx-9,by,pal.orange,4);
      const highY=oy+len*Math.cos(angle), highX=ox+len*Math.sin(angle);
      strokePath(ctx,[[ox+12,highY],[highX+20,highY]],pal.green,1.2,[4,4]);
      label(ctx,'最高位置',highX,highY-19,pal.green,'center',13);
      st.readout([['碰前黏土速率',fmt(u,2),'u','m/s','orange'],['碰后共同速率',fmt(v,2),'V','m/s','indigo'],
        ['最大升高',fmt(height,3),'H','m','green'],['当前升高',fmt(rise,3),'h','m','green'],
        ['碰撞损失',fmt((m*u*u-(m+M)*v*v)/2,2),'Q','J','purple'],
        ['摆升速率',q<1?'—':fmt(Math.sqrt(Math.max(0,v*v-2*g*rise)),2),'v','m/s','indigo'],
        ['图像判读',q<1?'黏土接近静止摆块，观察最低点处的短时碰撞。':'黏合后一起摆升，碰后的动能逐渐转为重力势能。']]);
    }
  }
  return {frame,reset};
}
