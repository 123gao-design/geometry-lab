// 忽略边缘场及粒子间相互作用，极板上正下负，y 的正方向取向上。
import { fmt, label, arrow } from '../gfx.js';
import { chargeGlyph, electricPalette } from './electric-display.js';
import { observationPaper, plotLegend, probe, strokePath } from './motion-display.js';

const gap=.02, drift=.025, chargeMass=1.6e-19/9.11e-31;
export function flight(voltage,length,speed,sign=-1) {
  const a=-sign*chargeMass*voltage/gap;
  const plateTime=length/speed, impactTime=Math.sqrt(gap/Math.abs(a));
  const hit=impactTime<=plateTime;
  const inside=Math.min(plateTime,impactTime), xEnd=speed*inside;
  const yEnd=.5*a*inside*inside, slope=a*inside/speed;
  const endTime=inside+(hit?0:drift/speed);
  const yAt=x=>x<=xEnd ? .5*a*(x/speed)**2 : yEnd+slope*(x-xEnd);
  const at=t=>{
    const x=speed*Math.min(t,endTime);
    return [x,yAt(x)];
  };
  return {a,sign,speed,inside,hit,xEnd,yEnd,slope,endTime,yAt,at};
}

export function flightTime(elapsed,paths) {
  const end=Math.max(...paths.map(p=>p.endTime));
  return Math.min(1,(elapsed%4.4)/3.4)*end;
}

// 标注和图例各有自己的行，装置只在两行之间等比例取景。
export function drawFlights(ctx,pal,width,height,length,paths,time) {
  const colors=electricPalette(pal);
  const ink=p=>paths.length===1?colors.marker:p.sign>0?colors.gold:colors.violet;
  const upper=Math.max(gap*.68,...paths.map(p=>p.at(p.endTime)[1]));
  const lower=Math.min(-gap*.68,...paths.map(p=>p.at(p.endTime)[1])), top=38, bottom=height-54;
  const scale=Math.min((width-80)/(length+drift),(bottom-top)/(upper-lower));
  const x0=(width-(length+drift)*scale)/2;
  const y0=(top+bottom)/2+(upper+lower)*scale/2;
  const X=x=>x0+x*scale, Y=y=>y0-y*scale;
  const up=Y(gap/2),low=Y(-gap/2);
  for(const [y,ink,sign] of [[up,colors.gold,'+'],[low,colors.violet,'−']]) {
    strokePath(ctx,[[X(0),y],[X(length),y]],ink,3);
    label(ctx,sign,X(0)+7,y+(y===up?-10:11),ink,'center',14);
  }
  ctx.save();ctx.globalAlpha=.32;
  for(let i=1;i<7;i++) {
    const x=X(length*i/7);
    arrow(ctx,x,up+4,x,low-4,pal.graphite,.8);
  }
  ctx.restore();
  strokePath(ctx,[[X(0)-8,y0],[X(length+drift),y0]],pal.graphite,.8,[3,5]);
  paths.forEach(p=>{
    const pts=Array.from({length:55},(_,j)=>{
      const x=p.xEnd*j/54;return [X(x),Y(p.yAt(x))];
    });
    strokePath(ctx,pts,ink(p),1.9);
    if (!p.hit) {
      const [x,y]=p.at(p.endTime);
      strokePath(ctx,[pts.at(-1),[X(x),Y(y)]],ink(p),1.5,[4,3]);
    }
  });
  if(paths.length>1) {
    // 标记上半幅的三条电子轨迹，下半幅是对应正电子的镜像。
    let lastLabel=y0+7;
    paths.slice(0,3).reverse().forEach((path,i)=>{
      const [x,y]=path.at(path.endTime);
      const dest=X(x), end=Y(y);
      const textY=Math.min(end,lastLabel-15);
      lastLabel=textY;
      strokePath(ctx,[[dest,end],[dest+6,textY]],colors.violet,.8);
      label(ctx,['快','中','慢'][i],dest+8,textY,colors.violet,'left',12);
    });
  }
  paths.forEach((p,i)=>{
    const [x,y]=p.at(time);
    if (paths.length===1) probe(ctx,X(x),Y(y),ink(p),3.5);
    else if (i===0 || time>0) chargeGlyph(ctx,X(x),Y(y),5.3,p.sign,pal,colors);
  });
  label(ctx,'L = '+fmt(length*100,1)+' cm',width/2,height-41,pal.ink,'center',14);
  plotLegend(ctx,0,width,height-18,paths.length===1?[['板内',colors.marker],['出板后',colors.marker,true]]:
    [['电子 e⁻',colors.violet],['正电子 e⁺',colors.gold]],14);
}

export function create(st) {
  let elapsed=2.1, previous='';
  function frame(dt,skyTime) {
    const {ctx,pal,w,h,params}=st;
    if(!w || !h) return;
    const {Ud,L,v0}=params, length=L/100;
    const key=[Ud,L,v0].join('/');
    if (previous && key!==previous) elapsed=2.1;
    previous=key;
    elapsed+=dt;
    const paths=[-1,1].flatMap(sign=>[.65,1,1.35].map(ratio=>flight(Ud,length,v0*ratio*1e7,sign)));
    const t=flightTime(elapsed,paths);
    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    label(ctx,'同一时刻  t = '+fmt(t*1e9,2)+' ns',w/2,22,pal.ink,'center',14);
    drawFlights(ctx,pal,w,h,length,paths,t);
    const desc=['慢速','基准','快速'];
    st.readout([
      ...paths.slice(0,3).map((p,i)=>[desc[i]+'入射速度',fmt(p.speed/1e6,1),'v_0','10^6\\,m/s','cyan']),
      ...paths.map((p,i)=>[(p.sign<0?'电子':'正电子')+' · '+desc[i%3]+(p.hit?'撞板':'出板'),fmt(p.yEnd*1000,2),'y','mm',p.sign<0?'purple':'orange']),
      ['轨迹判读','上板带正电。电子向上偏，正电子向下偏。同速的一对同时出板或撞板，偏移大小相等、方向相反。'],
    ]);
  }
  return {frame,reset(){elapsed=0;}};
}
