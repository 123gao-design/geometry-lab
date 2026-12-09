// 长直导线沿 y 轴。各圆位于水平面内，圆上的箭头方向由右手定则确定。
import { arrow, fmt, label } from '../gfx.js';
import { mixColor } from './lathe3d.js';
import { plotLegend, probe, sceneHeading, strokePath } from './motion-display.js';

export function drawWireField(st, pal, orbit) {
  const {ctx,w,h,params}=st;
  const I=params.wireI, radius=params.wireR; // A、cm
  const ca=Math.cos(orbit.yaw()),sa=Math.sin(orbit.yaw());
  const cp=Math.cos(orbit.pitch()),sp=Math.sin(orbit.pitch());
  const cx=w/2,cy=h*.47;
  const scale=Math.min((w-58)/13,(h-80)/(9*cp+13*sp));
  function project(x,y,z) {
    return [cx+scale*(x*ca-z*sa), cy-scale*(y*cp-(x*sa+z*ca)*sp)];
  }
  function disk(radius,y,ink,fill=false) {
    ctx.beginPath();ctx.ellipse(cx,cy-y*cp*scale,radius*scale,radius*scale*sp,0,0,2*Math.PI);
    if(fill){ctx.fillStyle=ink;ctx.fill();} else {ctx.strokeStyle=ink;ctx.stroke();}
  }
  sceneHeading(ctx,16,21,'长直导线周围的磁场',pal.ink,pal.cyan);
  ctx.save();
  ctx.globalAlpha=.21;disk(5.9,-3.55,pal.blue,true);
  disk(6,-3.55,pal.cyan);disk(6,-3.72,pal.blue);
  ctx.globalAlpha=1;
  const radii=[...new Set([.75,1.15,1.7,2.5,3.6,5.2,radius])].sort((a,b)=>a-b);
  const levels = [
    { y: 2.25, radii: [1.15, 2.5, 3.6] },
    { y: 0, radii },
    { y: -2.25, radii: [1.15, 2.5, 3.6] },
  ];
  function rings(front) {
    if (I === 0) return;
    for (const level of levels) {
      for (const r of level.radii) {
        const chosen = level.y === 0 && r === radius;
        const ink = chosen ? pal.cyan : pal.blue;
        ctx.globalAlpha = chosen ? .97 : level.y === 0 ? .48 : .38;
        ctx.strokeStyle = ink;
        ctx.lineWidth = chosen ? 1.9 : 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy-level.y*cp*scale, r*scale, r*scale*sp, 0,
          front ? 0 : Math.PI, front ? Math.PI : 2*Math.PI);
        ctx.stroke();
        if (front && (level.y === 0 ? [1.7, 3.6, 5.2].includes(r) : r === 3.6)) {
          const angle = (level.y < 0 ? 2.35 : .85) - orbit.yaw();
          const at = t => project(r*Math.cos(t), level.y, r*Math.sin(t));
          arrow(ctx, ...at(angle+.16*Math.sign(I)), ...at(angle), ink, 1.4);
        }
      }
    }
    ctx.globalAlpha = 1;
  }
  rings(false);
  const [,top]=project(0,4,0),[,bottom]=project(0,-3.55,0);
  const thickness=Math.max(4,scale*.20);
  const copper=ctx.createLinearGradient(cx-thickness,0,cx+thickness,0);
  copper.addColorStop(0,mixColor(pal.paper,pal.orange,.5));
  copper.addColorStop(.37,pal.orange);copper.addColorStop(1,mixColor(pal.paper,pal.orange,.55));
  ctx.fillStyle=copper;ctx.fillRect(cx-thickness,top,thickness*2,bottom-top);
  disk(thickness/scale,4,pal.orange,true);
  rings(true);
  const p=project(radius,0,0);
  strokePath(ctx,[[cx,cy],p],pal.graphite,1,[3,4]);
  probe(ctx,...p,pal.cyan,3.6);
  label(ctx,'P',p[0]+8,p[1]+11,pal.ink,'left',14);
  if(I!==0) {
    const side=Math.sign(I);
    arrow(ctx,cx+thickness+6,top+(side>0?32:9),cx+thickness+6,top+(side>0?9:32),pal.orange,1.7);
    label(ctx,'I',cx+thickness+12,top+19,pal.orange,'left',14);
    const [u,v]=project(radius,0,-side*1.05);
    arrow(ctx,...p,u,v,pal.cyan,2.1);
    label(ctx,'B',u+5,v-8,pal.cyan,'left',14);

  }
  ctx.restore();
  plotLegend(ctx,0,w,h-17,[['导线',pal.orange],['测点 P',pal.cyan]],13);
  st.readout([
    ['电流',fmt(I,1),'I','A','orange'],['离导线距离',fmt(radius,1),'r','cm','purple'],
    ['测点磁感应强度',fmt(20*Math.abs(I)/radius,1),'B_P','\\mu T','cyan'],
    ['图像判读',I===0?'电流为零，导线在 P 点产生的磁场也为零。':'电流'+(I>0?'向上':'向下')+'。从上方向下看，磁场沿'+(I>0?'逆时针':'顺时针')+'方向。保持电流，将测点距离加倍，磁感应强度减半。'],
  ]);
}
