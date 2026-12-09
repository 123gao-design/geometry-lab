// 固定初速的抛球轨迹族。按截面位置选择切线轨迹，所有曲线只画到回到地面。
import { observationPaper, sceneHeading, plotLegend, probe, strokePath } from './motion-display.js';
import { panel, poly } from './axes.js';
import { fmt, label } from '../gfx.js';

const g=9.8;
export function create(st) {
  function frame(dt, skyTime) {
    const {ctx,pal,w,h,params}=st;
    if (!w || !h) return;
    const v=Number(params.v0), f=Number(params.section)/100, range=v*v/g;
    const section=f*range, limit=x=>range/2*(1-(x/range)**2);
    const ymax=limit(section), angle=Math.atan2(1,f);
    ctx.clearRect(0,0,w,h); observationPaper(ctx,w,h,pal,true,skyTime);
    sceneHeading(ctx,18,24,'同一初速的抛球轨迹',pal.ink,pal.indigo);
    const rect={x:41,y:55,w:w-66,h:h-124};
    const {X,Y}=panel(ctx,rect,[0,range*1.07],[0,range*.59],pal,{ylab:'y / m',nx:5,ny:4});
    label(ctx,'x / m',rect.x+rect.w,Y(0)+30,pal.mut,'right',12);
    const outline=Array.from({length:97},(_,i)=>[range*i/96,limit(range*i/96)]);
    ctx.save();ctx.fillStyle=pal.green;ctx.globalAlpha=.07;ctx.beginPath();ctx.moveTo(X(0),Y(0));
    for (const [x,y] of outline) ctx.lineTo(X(x),Y(y));
    ctx.closePath();ctx.fill();ctx.restore();
    function trajectory(a,color,width) {
      const reach=range*Math.sin(2*a), peak=range*Math.sin(a)**2/2;
      const points=Array.from({length:73},(_,i)=>{const q=i/72;return [reach*q,4*peak*q*(1-q)];});
      poly(ctx,X,Y,points,color,width);
    }
    ctx.save();ctx.globalAlpha=.55;
    for (const a of [15,25,35,45,55,65,75,85]) trajectory(a*Math.PI/180,pal.indigo,1);
    ctx.restore();
    poly(ctx,X,Y,outline,pal.green,2.6);
    if (f===0) strokePath(ctx,[[X(0),Y(0)],[X(0),Y(ymax)]],pal.orange,2.3);
    else trajectory(angle,pal.orange,2.3);
    strokePath(ctx,[[X(section),Y(0)],[X(section),Y(ymax)]],pal.graphite,1,[4,4]);
    probe(ctx,X(section),Y(ymax),pal.green,3.5);
    plotLegend(ctx,0,w,h-19,[['轨迹族',pal.indigo],['当前轨迹',pal.orange],['包络线',pal.green]]);
    st.readout([
      ['截面位置',fmt(section,2),'x','m','indigo'],['截面最高点',fmt(ymax,2),'Y','m','green'],
      ['对应抛角',fmt(angle*180/Math.PI,1),'\\theta','°','orange'],['同高最大射程',fmt(range,2),'R_{\\max}','m','graphite'],
      ['图像判读',f===0?'原点正上方，竖直上抛到达包络线顶点。':f===1?'包络线与地面相交，45° 的轨迹在此落地。':'灰色虚线是所选截面；橙色轨迹在绿色光点处与包络线相切。'],
    ]);
  }
  return {frame};
}
