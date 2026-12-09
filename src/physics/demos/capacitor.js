import { arrow, fmt, label } from '../gfx.js';
import { electricPalette } from './electric-display.js';
import { niceStep, panel, poly } from './axes.js';
import { drawFlights, flight, flightTime } from './plate-deflection.js';
import { observationPaper, plotLegend, probe, stackedPanels, strokePath } from './motion-display.js';
import { makeOrbit } from './orbit.js';

// 正对面积决定方板边长，板距单独放大；两项的真实量值显示在固定标注区。
function plates(ctx,pal,colors,orbit,width,h,{S,d},fraction) {
  const side=Math.sqrt(S)/20, halfGap=.13+.022*d;
  const horizontal=Math.abs(Math.cos(orbit.yaw()))+Math.abs(Math.sin(orbit.yaw()));
  // 按最大面积、最大板距预留投影范围；同一视角下改变面积能直接比较板长。
  const vertical=horizontal*Math.sin(orbit.pitch())+.35*Math.cos(orbit.pitch());
  const scale=Math.min((width-42)/(2*horizontal),(h-80)/(2*vertical));
  const cx=width/2,cy=(h-7)/2;
  const project=(x,y,z)=>{
    const [u,v]=orbit.proj(x,y,z);
    return [cx+scale*u,cy-scale*v];
  };
  function plate(y,ink,sign) {
    const pts=[[-side,-side],[side,-side],[side,side],[-side,side]].map(([x,z])=>project(x,y,z));
    ctx.save();ctx.beginPath();pts.forEach(([x,v],i)=>i?ctx.lineTo(x,v):ctx.moveTo(x,v));
    ctx.closePath();ctx.fillStyle=ink;ctx.globalAlpha=.17;ctx.fill();
    ctx.globalAlpha=.9;ctx.strokeStyle=ink;ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
    const sites=[[-.65,-.65],[0,0],[.65,.65],[-.65,.65],[.65,-.65],[.65,0],[-.65,0],[0,.65],[0,-.65]];
    const count=Math.round(fraction*sites.length);
    for(const [u,v] of sites.slice(0,count)) {
      const [x,z]=project(side*u*.76,y,side*v*.76);
      const clearance=scale*side*.48*Math.sin(orbit.pitch());
      if (clearance>=1.8) label(ctx,sign,x,z,ink,'center',Math.min(12,clearance*2),{fixed:true});
    }
  }
  plate(-halfGap,colors.violet,'−');
  ctx.save();ctx.globalAlpha=.18+.56*fraction;
  for(const u of [-.7,0,.7]) for(const v of [-.65,.65]) {
    arrow(ctx,...project(side*u,halfGap,side*v),...project(side*u,-halfGap,side*v),colors.marker,1.1);
  }
  ctx.restore();
  plate(halfGap,colors.gold,'+');
  label(ctx,'q / Q = '+fmt(fraction*100,0)+'%',cx,18,pal.ink,'center',14);
  plotLegend(ctx,0,width,h-18,[['正极板',colors.gold],['负极板',colors.violet]],14);
}

export function create(st) {
  const orbit=makeOrbit({yaw:-.58,pitch:.43,ylim:2*Math.PI,pmin:.12,pmax:1.28});
  orbit.active=()=>st.params.mode!=='deflect';
  let elapsed=0,last='';
  function frame(dt,skyTime) {
    const {w,h,ctx,pal,params:q}=st;
    if(!w || !h) return;
    const deflect=q.mode==='deflect';
    const key=(deflect?[q.mode,q.Ud,q.L,q.v0]:[q.mode,q.Uc,q.S,q.d,q.er]).join('/');
    if(last!==key){last=key;elapsed=0;}
    elapsed+=dt;
    const colors=electricPalette(pal);
    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    const panels=stackedPanels(st,.5,deflect?'单电子与偏转板':'平行板电容器',deflect?'偏移与板长':'电容与板距');
    const width=panels.w/2, height=panels.h;
    const rc={x:width+44,y:22,w:width-65,h:height-78};
    panels.scene();
    if (deflect) {
      const length=q.L/100, p=flight(q.Ud,length,q.v0*1e7);
      drawFlights(ctx,pal,width,height,length,[p],flightTime(elapsed,[p]));
      label(ctx,p.hit?'撞板偏移  10 mm':'出板偏移  '+fmt(p.yEnd*1000,2)+' mm',width/2,16,pal.ink,'center',14);
      panels.chart();
      const g=panel(ctx,rc,[2,8],[0,12],pal,{xlab:'L / cm',ylab:'y / mm',ny:4});
      const limit=p.speed*Math.sqrt(.02/p.a)*100;
      const end=Math.min(limit,8);
      if(end>=2) {
        const pts=Array.from({length:81},(_,i)=>{
          const L=2+(end-2)*i/80;
          return [L,.5*p.a*(L/(100*p.speed))**2*1000];
        });
        poly(ctx,g.X,g.Y,pts,colors.marker,2);
      }
      strokePath(ctx,[[g.X(2),g.Y(10)],[g.X(8),g.Y(10)]],colors.gold,1,[4,4]);
      probe(ctx,g.X(q.L),g.Y(p.yEnd*1000),colors.marker);
      plotLegend(ctx,width,width,height-18,[['出板偏移',colors.marker],['板面',colors.gold,true]],14);
      st.readout([
        ['偏转电压',fmt(q.Ud,0),'U','V','orange'],['板长',fmt(q.L,1),'L','cm','green'],['入射速度',fmt(p.speed/1e6,1),'v_0','10^6\\,m/s','cyan'],
        ['加速度',fmt(p.a/1e15,2),'a','10^{15}\\,m/s^2','orange'],
        ['板内时间',fmt(p.inside*1e9,2),'t','ns','purple'],[p.hit?'撞板偏移':'出板偏移',fmt(p.yEnd*1000,2),'y','mm','cyan'],
        ['出射方向',p.hit?'—':fmt(Math.atan(p.slope)*180/Math.PI,2),'\\theta','°','green'],
        ['板间距','2.0','d','cm','purple'],['偏移核验',p.hit?'—':fmt(p.yEnd*.02*p.speed**2/(q.Ud*length**2)/1e9,1),'','GC/kg','green'],
        ['图像判读',p.hit?'电子碰到上极板，轨迹在碰撞处终止。':'电子在板内沿抛物线偏转，出板后沿切线匀速运动。'],
      ]);
    } else {
      const {Uc,d,er,S}=q;
      const capAt=gap=>.8854*er*S/gap; // pF：面积用 cm²，板距用 mm。
      const C=capAt(d), Q=C*Uc/1000; // nC
      const t=elapsed%6;
      const fraction=t<3.2?(1-Math.exp(-t/.8))/(1-Math.exp(-4)):t<4.2?1:
        (Math.exp(-(t-4.2)/.5)-Math.exp(-3.6))/(1-Math.exp(-3.6));
      plates(ctx,pal,colors,orbit,width,height,q,fraction);
      panels.chart();
      const step=niceStep(capAt(1),4);
      const g=panel(ctx,rc,[1,10],[0,step*Math.ceil(capAt(1)/step)],pal,{xlab:'d / mm',ylab:'C / pF',ny:4});
      const pts=Array.from({length:91},(_,i)=>[1+i/10,capAt(1+i/10)]);
      poly(ctx,g.X,g.Y,pts,colors.gold,2);
      strokePath(ctx,[[g.X(1),g.Y(C)],[g.X(d),g.Y(C)],[g.X(d),g.Y(0)]],colors.marker,1,[3,4]);
      probe(ctx,g.X(d),g.Y(C),colors.marker);
      plotLegend(ctx,width,width,height-18,[['电容曲线',colors.gold],['当前电容',colors.marker]],14);
      st.readout([
        ['正对面积',fmt(S,0),'S','cm^2','orange'],['板间距',fmt(d,1),'d','mm','green'],['相对介电常数',fmt(er,1),'ε_r','','purple'],
        ['电源电压',fmt(Uc,0),'U','V','indigo'],
        ['电容',fmt(C,1),'C','pF','cyan'],['充满后电荷量',fmt(Q,2),'Q','nC','orange'],['当前电荷量',fmt(Q*fraction,2),'q','nC','cyan'],
        ['当前板间场强',fmt(Uc*fraction/d,2),'E','kV/m','cyan'],['电容乘板距',fmt(C*d,1),'Cd','pF\\,mm','purple'],
        ['图像判读','方板边长随正对面积的平方根变化，板距在图中放大显示。固定面积和介质，板距加倍，电容减半。'],
      ]);
    }
    panels.close();
  }
  return {frame,orbit,reset(){elapsed=0;}};
}
