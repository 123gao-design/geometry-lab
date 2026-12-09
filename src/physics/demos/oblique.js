// 斜交基底取沿斜坡向上和竖直向上，两个坐标的单位均为米。
import { observationPaper, pairedPlots, plotLegend, probe, strokePath } from './motion-display.js';
import { panel, poly } from './axes.js';
import { arrow, fmt, label } from '../gfx.js';

const g=9.8, rad=Math.PI/180;

export function create(st) {
  let t=0, previous='', seekTime=null;
  const reset=()=>{t=0; seekTime=null;};
  const seek=time=>{seekTime=time;};
  function frame(dt, skyTime) {
    const {ctx,pal,w,h,params}=st;
    if (!w || !h) return;
    const speed=Number(params.v0), beta=Number(params.beta)*rad;
    const delta=Number(params.delta)*rad, theta=beta+delta;
    const key=[speed,beta,delta].join(',');
    if (key!==previous) { previous=key; t=0; }
    const along=speed*Math.cos(theta)/Math.cos(beta);
    const up=speed*Math.sin(delta)/Math.cos(beta);
    const T=2*up/g, S=along*T, peak=up*up/(2*g);
    t=((seekTime ?? t)+dt)%(T+1);
    seekTime=null;
    const time=Math.min(t,T), s=along*time;
    const zAt=q=>.5*g*q*(T-q);
    const z=zAt(time);
    ctx.clearRect(0,0,w,h); observationPaper(ctx,w,h,pal,true,skyTime);
    const {sceneW,sceneH,chart}=pairedPlots(ctx,w,h,pal,'沿坡与竖直的位移','距坡面的竖直高度');
    const span=S*Math.cos(beta);
    const highTime=Math.min(T,speed*Math.sin(theta)/g);
    const height=along*highTime*Math.sin(beta)+zAt(highTime);
    const scale=Math.min((sceneW-58)/span,(sceneH-110)/height);
    const start=(sceneW-span*scale)/2;
    const base=(sceneH+height*scale)/2-2;
    const X=x=>start+x*scale, Y=y=>base-y*scale;
    const end=[X(span),Y(S*Math.sin(beta))];
    ctx.save();ctx.fillStyle=pal.indigo;ctx.globalAlpha=.11;
    ctx.beginPath();ctx.moveTo(start,base);ctx.lineTo(...end);ctx.lineTo(end[0],base);ctx.closePath();ctx.fill();ctx.restore();
    strokePath(ctx,[[start,base],[end[0]+9,base]],pal.faint,1,[4,4]);
    strokePath(ctx,[[start,base],end],pal.graphite,1.8);
    if (beta>0) {
      const r=Math.min(34,span*scale*.38);
      ctx.save();ctx.strokeStyle=pal.graphite;ctx.beginPath();
      ctx.arc(start,base,r,-beta,0);ctx.stroke();ctx.restore();
      if (r*Math.sin(beta)>7) label(ctx,'β',start+r+7,base+10,pal.mut,'center',12);
    }
    const tipLength=Math.min(46,(sceneH-60)*.18);
    arrow(ctx,start,base,start+tipLength*Math.cos(theta),base-tipLength*Math.sin(theta),pal.orange,1.6);
    const heightSamples=Array.from({length:65},(_,i)=>[T*i/64,zAt(T*i/64)]);
    const path=heightSamples.map(([q,z])=>[along*q*Math.cos(beta),along*q*Math.sin(beta)+z]);
    poly(ctx,X,Y,path,pal.orange,2.3);
    const foot=[X(s*Math.cos(beta)),Y(s*Math.sin(beta))];
    const ball=[foot[0],Y(s*Math.sin(beta)+z)];
    // 沿坡和竖直作邻边，补齐平行四边形；对角线才是球的实际位移。
    const origin=[start,base], vertical=[start,Y(z)];
    if (z*scale>1) {
      ctx.save();ctx.fillStyle=pal.green;ctx.globalAlpha=.07;
      ctx.beginPath();ctx.moveTo(...origin);ctx.lineTo(...foot);ctx.lineTo(...ball);
      ctx.lineTo(...vertical);ctx.closePath();ctx.fill();ctx.restore();
      strokePath(ctx,[origin,vertical],pal.green,1.6);
      strokePath(ctx,[vertical,ball],pal.indigo,1.1,[4,4]);
      strokePath(ctx,[origin,ball],pal.purple,1.8);
    }
    strokePath(ctx,[origin,foot],pal.indigo,3);
    strokePath(ctx,[foot,ball],pal.green,1.4,[4,3]);
    if (z*scale>23) label(ctx,'z',foot[0]+6,(foot[1]+ball[1])/2,pal.green,'left',13);
    probe(ctx,...ball,pal.orange,3);
    plotLegend(ctx,0,sceneW,Math.min(sceneH-13,base+37),[['沿坡 s',pal.indigo],['竖直 z',pal.green],['位移',pal.purple],['轨迹',pal.orange]]);
    const chartMap=panel(ctx,chart,[0,T*1.06],[0,peak*1.22],pal,{xlab:'t / s',ylab:'z / m',nx:4,ny:3});
    poly(ctx,chartMap.X,chartMap.Y,heightSamples,pal.green,2.3);
    strokePath(ctx,[[chartMap.X(T/2),chartMap.Y(0)],[chartMap.X(T/2),chartMap.Y(peak)]],pal.graphite,1,[3,4]);
    probe(ctx,chartMap.X(time),chartMap.Y(z),pal.green,3);
    st.readout([
      ['时间',fmt(time,2),'t','s','graphite'],
      ['沿坡分速',fmt(along,2),'u','m/s','indigo'],['竖直初分速',fmt(up,2),'w','m/s','green'],
      ['竖直间距',fmt(z,2),'z','m','green'],['飞行时间',fmt(T,2),'T','s','graphite'],
      ['沿坡落点距离',fmt(S,2),'S','m','indigo'],['最大竖直间距',fmt(peak,2),'z_{\\max}','m','green'],
      ['图像判读','沿坡坐标随时间均匀增加；竖直间距先增后减，再次为零时小球落回坡面。'],
    ]);
  }
  return {frame,reset,seek};
}
