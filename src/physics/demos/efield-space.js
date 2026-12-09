import { arrow, fmt, label } from '../gfx.js';
import { pairDrawing } from './charge-pair-lines.js';
import { electricPalette } from './electric-display.js';
import { observationPaper, plotLegend, probe, strokePath } from './motion-display.js';
import { makeOrbit } from './orbit.js';

export function create(st) {
  const orbit=makeOrbit({yaw:-.42,pitch:.30,ylim:2*Math.PI,pmin:-1.35,pmax:1.35});
  const draw=pairDrawing();
  let time=0;
  function frame(dt,skyTime) {
    const {ctx,pal,w,h,params} = st;
    if (!w || !h) return;
    const {Q=3,d=.3,height=.1,mode='dipole'}=params;
    const like=mode==='like', a=d/2, rho=height/a;
    const R=Math.hypot(a,height);
    // 中垂面上的两电荷等距，库仑场在连线与径向的分量分别相加。
    // Q 用 μC，距离用 m，结果为 kN/C。
    const factor=18*Q/R**3;
    const axial=like ? 0 : factor*a, radial=like ? factor*height : 0;
    const magnitude=Math.hypot(axial,radial);
    const colors=electricPalette(pal), cx=w/2, cy=(h-30)/2;
    const scale=Math.min(Math.min((w-42)/5.2,(h-68)/3.6)*(.68+.64*d/.6),(h-85)/(2*(rho+.5)));
    time+=dt;
    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    if (height>0) {
      // 中垂面内与 O 等距的测点构成圆，转动后它的投影是椭圆。
      const ring=Array.from({length:81},(_,i)=>{
        const angle=i*Math.PI/40;
        const [x,y]=orbit.proj(0,rho*Math.cos(angle),rho*Math.sin(angle));
        return [cx+x*scale,cy-y*scale];
      });
      ctx.save();
      ctx.globalAlpha=.55;
      strokePath(ctx,ring,pal.graphite,.85,[3,4]);
      ctx.restore();
    }
    const project=draw(ctx,pal,colors,{cx,cy,scale,like,Q,orbit,time,clip:[12,10,w-24,h-54]});
    const o=project([0,0,0]).slice(0,2), p=project([0,rho,0]).slice(0,2);
    if (height>0) {
      strokePath(ctx,[o,p],pal.graphite,1,[3,4]);
      probe(ctx,...o,pal.graphite,2);
    }
    if (magnitude) {
      const end=project([.57*axial/magnitude,rho+.57*radial/magnitude,0]);
      arrow(ctx,...p,end[0],end[1],colors.marker,2.7);
    }
    probe(ctx,...p,colors.marker,4);
    label(ctx,height?'P':'P = O',p[0]+10,p[1]-11,pal.ink,'left',14);
    if (Math.hypot(p[0]-o[0],p[1]-o[1])>28) label(ctx,'O',o[0]+6,o[1]+12,pal.mut,'left',13);
    plotLegend(ctx,0,w,h-21,[['测点场强方向',colors.marker],['中垂面等距圆',pal.graphite,true]],14);
    st.readout([
      ['左侧电荷',fmt(Q,1),'Q','\\mu C','orange'],
      ['电荷间距',fmt(100*d,1),'d','cm','indigo'],
      ['距中点',fmt(height*100,1),'h','cm','green'],
      ['沿连线分量',fmt(axial,1),'E_x','kN/C','orange'],
      ['沿径向分量',fmt(radial,1),'E_r','kN/C','purple'],
      ['合场强大小',fmt(magnitude,1),'E','kN/C','cyan'],
      ['图像判读',!Q?'场源电荷为零，空间各点的场强均为零。':like
        ? height===0?'中点处两分场强等大反向，合场强为零。':Q>0?'沿连线的分量抵消，合场强在中垂面内背离中点。':'沿连线的分量抵消，合场强在中垂面内指向中点。'
        :'径向分量抵消，合场强垂直于中垂面，沿连线从正电荷一侧指向负电荷一侧。'],
    ]);
  }
  return {frame,orbit,reset(){time=0;}};
}
