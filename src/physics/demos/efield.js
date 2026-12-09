import { arrow, fmt, label } from '../gfx.js';
import { niceStep, panel, poly } from './axes.js';
import { chargeGlyph, electricPalette } from './electric-display.js';
import { pairDrawing } from './charge-pair-lines.js';
import { observationPaper, plotLegend, probe, stackedPanels, strokePath } from './motion-display.js';

export function create(st) {
  const pair = pairDrawing();
  let time = 0;
  function frame(dt,skyTime) {
    const {ctx,pal,params:q} = st;
    if (!st.w || !st.h) return;
    time += dt;
    const {Q=3,r=.2,d=.3,Uu=200,du=.1,mode='single'} = q;
    const single = mode==='single', uniform = mode==='uniform', like = mode==='like';
    const two = !single && !uniform;
    const colors = electricPalette(pal);
    const panels = stackedPanels(st,.5,'电场线与方向',two ? '中点场强与电荷间距' : '场强与距离');
    const {w,h} = panels, width=w/2, cx=width/2, cy=(h-18)/2;
    const clip=[10,7,width-20,h-46];
    const signColor=Q<0 ? colors.violet : colors.gold;
    ctx.clearRect(0,0,st.w,st.h);
    observationPaper(ctx,st.w,st.h,pal,true,skyTime);
    panels.scene();
    const s = single?r:uniform?du:d;
    // 场强图用 kN/C，长度用 m；k × 1 μC = 9 kN·m²/C。
    const individual = x=>36*Math.abs(Q)/(x*x);
    const strength = x=>single ? 9*Math.abs(Q)/(x*x) : uniform ? Uu/(1000*x) : like ? 0 : 2*individual(x);
    const E = strength(s);
    if (two) {
      const scale = Math.min(width*.24,h*.30)*(.43+.57*d/.6);
      pair(ctx,pal,colors,{cx,cy,scale,like,Q,time,clip});
      probe(ctx,cx,cy,colors.marker,3);
      if (E) arrow(ctx,cx,cy,cx+Math.sign(Q)*scale*.66,cy,colors.marker,2.3);
      label(ctx,'O',cx,cy+14,pal.ink,'center',14);
    } else if (single) {
      const x0 = width*.43, size = Math.min(width*.32,(h-66)*.46);
      for (let i=0;Q && i<16;i++) {
        const a=i*Math.PI/8, dx=Math.cos(a), dy=Math.sin(a);
        const at = t=>[x0+t*size*dx,cy+t*size*dy];
        strokePath(ctx,[at(.04),at(1)],signColor,1.2);
        arrow(ctx,...at(.61),...at(Q > 0 ? .74 : .48),signColor,1.3);
        const u=(time*.32+i*.137)%1;
        const [x,y]=at(.15+.85*(Q>0?u:1-u));
        ctx.fillStyle=colors.marker;ctx.beginPath();ctx.arc(x,y,1.6,0,2*Math.PI);ctx.fill();
      }
      chargeGlyph(ctx,x0,cy,10,Q,pal,colors);
      const px=x0+Math.min(width*.52,width-x0-39)*r/.6;
      if (Q) arrow(ctx,px,cy,px+Math.sign(Q)*Math.min(28,Math.abs(px-x0)-10),cy,colors.marker,2.2);
      probe(ctx,px,cy,colors.marker,3.3);
      label(ctx,'P',px,cy+16,pal.ink,'center',14);
    } else {
      const half=width*(.14+.22*(du-.02)/.18);
      const left=cx-half,right=cx+half,top=h*.17,bottom=h*.72;
      for (let i=0;i<7;i++) {
        const y=top+(bottom-top)*(i+.5)/7;
        strokePath(ctx,[[left,y],[right,y]],pal.graphite,1);
        arrow(ctx,cx-7,y,cx+7,y,pal.graphite,1.15);
        const x=left+(right-left)*((time*.32+i*.16)%1);
        ctx.fillStyle=colors.marker;ctx.beginPath();ctx.arc(x,y,1.8,0,2*Math.PI);ctx.fill();
      }
      for (const [x,text,color] of [[left,'+',colors.gold],[right,'−',colors.violet]]) {
        strokePath(ctx,[[x,top],[x,bottom]],color,3);
        label(ctx,text,x,top-12,color,'center',16);
      }
      const y=(top+bottom)/2;
      arrow(ctx,cx,y,cx+Math.min(36,half-6),y,colors.marker,2.2);
      probe(ctx,cx,y,colors.marker,3);
      label(ctx,'P',cx,y-12,pal.ink,'center',14);
    }
    const legend=single?'点电荷场线':uniform?'平行场线':like?'同号场线':'异号场线';
    plotLegend(ctx,0,width,h-18,[[legend,uniform?pal.graphite:signColor],[two?'中点场强':'测点场强',colors.marker]],14);

    panels.chart();
    const [lo,hi] = single ? [.1,.6] : uniform ? [.02,.2] : [.2,.6];
    const peak=Math.max(strength(lo),two?individual(lo):0,.1);
    const step=niceStep(peak,4), ceiling=Math.ceil(peak/step)*step;
    const rc={x:width+43,y:22,w:width-65,h:h-76};
    const g=panel(ctx,rc,[lo,hi],[0,ceiling],pal,{xlab:single?'r / m':'d / m',ylab:'|E| / (kN/C)',ny:4});
    const samples=Array.from({length:101},(_,i)=>lo+(hi-lo)*i/100);
    if (two) poly(ctx,g.X,g.Y,samples.map(x=>[x,individual(x)]),colors.gold,1.5,[4,4]);
    poly(ctx,g.X,g.Y,samples.map(x=>[x,strength(x)]),colors.marker,2);
    probe(ctx,g.X(s),g.Y(E),colors.marker,3.6);
    const curves=two?[['单个场源的大小',colors.gold,true],['合场强',colors.marker]]:[['测点场强',colors.marker]];
    plotLegend(ctx,width,width,h-18,curves,14);
    panels.close();

    const tone = charge => charge > 0 ? 'orange' : charge < 0 ? 'purple' : 'graphite';
    const source=['场源电荷',fmt(Q,1),'Q','\\mu C',tone(Q)];
    const distance=[single?'测点距离':'间距',fmt(s*100,1),single?'r':'d','cm','indigo'];
    const reading=[two?'中点场强 E':'测点场强 E',fmt(E,2),'','kN/C','cyan'];
    let rows;
    if (two) {
      rows=[source,distance,reading,['右侧电荷',fmt(like?Q:-Q,1),'','\\mu C',tone(like ? Q : -Q)],
        ['单个场源贡献',fmt(individual(d),2),'','kN/C','orange'],
        ['E·d²',fmt(E*d*d,2),'','kN\\,m^2/C','green'],
        ['图像判读',!Q?'两个场源均为零。':like?'两场源在中点产生的场强等大反向，改变间距仍相消。':'中点处两个场强同向，由正电荷指向负电荷；间距加倍，合场强减为四分之一。']];
    } else if (single) {
      rows=[source,distance,reading,['场强方向',Q>0?'径向向外':Q<0?'径向向内':'无'],
        ['E·r²',fmt(E*r*r,2),'','kN\\,m^2/C','green'],['距离加倍后的场强',fmt(E/4,2),'','kN/C','cyan'],
        ['图像判读',Q?'沿半径远离电荷，距离加倍，场强大小减为四分之一。':'场源电荷为零，测点处场强为零。']];
    } else {
      rows=[['板间电压',fmt(Uu,0),'U','V','orange'],distance,reading,['场强方向','由正板指向负板'],
        ['E·d',fmt(E*1000*du,0),'','V','green'],['板距加倍后的场强',fmt(E/2,2),'','kN/C','cyan'],
        ['图像判读','忽略边缘效应时，板间各点场强相同。固定电压并增大板距，场强减小。']];
    }
    st.readout(rows);
  }
  return {frame,reset(){time=0;}};
}
