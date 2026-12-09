import { fmt, label } from '../gfx.js';
import { chargeGlyph, electricPalette } from './electric-display.js';
import { levelSet, potentialAt } from './equipotential-geometry.js';
import { observationPaper, plotLegend, probe, stackedPanels } from './motion-display.js';
import { makeOrbit } from './orbit.js';

const tau = 2*Math.PI;
const colorOf = (v,c) => v>0 ? c.gold : v<0 ? c.violet : c.marker;
const voltageText = v => (v>0?'+':'')+v+' kV';

function projectedShell(set, project, planeSize) {
  const front = new Path2D(), back = new Path2D(), fill = new Path2D(), outline = new Path2D();
  function edge(a,b) {
    const path = a[2]+b[2]>=0 ? front : back;
    path.moveTo(a[0],a[1]); path.lineTo(b[0],b[1]);
  }
  function face(points) {
    // 两侧统一绕向，填充其投影的并集，即可得到透明外壳的轮廓。
    const [a,b,c]=points;
    if ((b[0]-a[0])*(c[1]-a[1])<(b[1]-a[1])*(c[0]-a[0])) points.reverse();
    fill.moveTo(points[0][0],points[0][1]);
    for (const p of points.slice(1)) fill.lineTo(p[0],p[1]);
    fill.closePath();
  }
  if (set.kind==='plane') {
    const s=planeSize;
    face([project(0,-s,-s),project(0,s,-s),project(0,s,s),project(0,-s,s)]);
    for(let i=-4;i<=4;i++) {
      const t=i*s/4;
      edge(project(0,-s,t),project(0,s,t));
      edge(project(0,t,-s),project(0,t,s));
    }
  }
  for (const curve of set.curves) {
    const center=(curve[0][0]+curve.at(-1)[0])/2;
    // 网格前后以本壳的中心为参照；即使一侧电荷很小，仍有清晰的前后层次。
    const zCenter=project(center,0,0)[2];
    let prev, previousFacing;
    for(let i=0;i<curve.length;i+=2) {
      const [x,r]=curve[i];
      const ring=Array.from({length:49},(_,j)=>{
        const a=tau*j/48;
        const p=project(x,r*Math.cos(a),r*Math.sin(a));
        p[2]-=zCenter;
        return p;
      });
      const facing=[];
      for(let j=0;j<48;j++) {
        if (i%10===0) edge(ring[j],ring[j+1]);
        if (!prev) continue;
        if (j%4===0) edge(ring[j],prev[j]);
        const quad=[prev[j],prev[j+1],ring[j+1],ring[j]];
        const [a,b,c,e]=quad;
        facing.push((c[0]-a[0])*(e[1]-b[1])>(c[1]-a[1])*(e[0]-b[0]));
        face(quad);
      }
      // 投影中前后两片相接的边构成外轮廓，网格转过轮廓时仍有连续的边线。
      for(let j=0;j<facing.length;j++) {
        if(facing[j]!==facing[(j+47)%48]) {
          outline.moveTo(prev[j][0],prev[j][1]); outline.lineTo(ring[j][0],ring[j][1]);
        }
        if(previousFacing?.length && facing[j]!==previousFacing[j]) {
          outline.moveTo(prev[j][0],prev[j][1]); outline.lineTo(prev[j+1][0],prev[j+1][1]);
        }
      }
      prev=ring;
      previousFacing=facing;
    }
  }
  return {front,back,fill,outline};
}

// 参考面只画少量连续经纬线，使虚线的节奏沿整条曲线保持一致。
function referenceWire(set, project, span) {
  const path = new Path2D();
  function line(points) {
    points.forEach(([x,y,z],i)=>{
      const [u,v]=project(x,y,z);
      if (i) path.lineTo(u,v); else path.moveTo(u,v);
    });
  }
  if (set.kind==='plane') {
    for (const t of [-span,0,span]) {
      line([[0,-span,t],[0,span,t]]); line([[0,t,-span],[0,t,span]]);
    }
  }
  for (const curve of set.curves) {
    for (let j=0;j<6;j++) {
      const a=tau*j/6;
      line(curve.map(([x,r])=>[x,r*Math.cos(a),r*Math.sin(a)]));
    }
    for (const f of [.25,.5,.75]) {
      const [x,r]=curve[Math.round((curve.length-1)*f)];
      line(Array.from({length:65},(_,i)=>[x,r*Math.cos(tau*i/64),r*Math.sin(tau*i/64)]));
    }
  }
  return path;
}

export function create(st) {
  const orbit=makeOrbit({yaw:-.47,pitch:.32,ylim:2*Math.PI,pmin:-1.4,pmax:1.4});
  let previousSign=Math.sign(st.params.Q), previousTarget=st.params.V;
  let key='',viewKey='',levels,selected,primary,secondary,project;
  let targetIndex=0,points=[],hitPoints=[],hitBox;
  let mid=0, halfWidth=0, halfHeight=0, references=[];
  function frame(dt,skyTime) {
    const {ctx,pal,params}=st;
    if(!st.w || !st.h) return;
    const sign=Math.sign(params.Q);
    // 所有场源随 q₁ 一起反号，此时 V(x) 也逐点反号。
    if (sign && previousSign && sign!==previousSign && params.V===previousTarget) params.V=-params.V || 0;
    if (sign) previousSign=sign;
    previousTarget=params.V;
    const {mode='single',Q=2,d=.30,ratio=.5,V=120}=params;
    const single=mode==='single';
    const negative=mode==='unlike' || mode==='unequalUnlike';
    const unequal=mode==='unequalLike' || mode==='unequalUnlike';
    const q2=single ? 0 : Q*(negative?-1:1)*(unequal?ratio:1);
    const sources=single ? [[0,Q]] : [[-d/2,Q],[d/2,q2]];
    const step=Math.max(5,5*Math.round(4.5*Math.abs(Q)/(5*d)));
    const planeSize=d*.78;
    const nextKey=[mode,Q,d,q2,V].join('/');
    if(key!==nextKey) {
      key=nextKey; viewKey='';
      selected=levelSet(Q,q2,d,V);
      points=selected.kind==='plane'
        ? Array.from({length:151},(_,i)=>[0,d*.78*(i/75-1)])
        : selected.curves.flatMap(curve=>[...curve,...curve.map(([x,r])=>[x,-r])]);
      targetIndex=Math.floor(.72*(selected.curves[0]?.length ?? points.length));
      const values=[];
      for (let i=1;i<=12;i++) {
        if (!negative && i<(single ? 2 : 3)) continue;
        values.push(i*step,-i*step);
      }
      if (negative) values.push(0,-V);
      levels=[...new Set(values)].filter(value=>value!==V)
        .map(value=>({value,set:levelSet(Q,q2,d,value)}))
        .filter(({set,value})=>(set.curves.length || set.kind==='plane')
          && (value!==0 || !unequal || set.curves.every(curve=>curve.every(([x,r])=>Math.hypot(x,r)<3*d))));
      // 同时纳入两侧所有参照线。中垂面是无限平面，仅为它取一个有限窗口。
      const geometry=[selected,...levels.map(item=>item.set)];
      const bounds=geometry.flatMap(set=>set.curves.flat());
      bounds.push(...sources.map(([x])=>[x,0]));
      if (geometry.some(set=>set.kind==='plane')) bounds.push([0,planeSize*Math.SQRT2]);
      const xs=bounds.map(([x])=>x);
      mid=(Math.max(...xs)+Math.min(...xs))/2;
      halfWidth=Math.max(d*.35,...xs.map(x=>Math.abs(x-mid)));
      halfHeight=Math.max(d*.35,...bounds.map(([,r])=>r));
      const marks=negative ? [2,5,10] : [3,5,8,12];
      references=levels.filter(({value})=>marks.includes(Math.abs(value)/step) || (negative && value===-V && V!==0));
    }
    const c=electricPalette(pal), ink=colorOf(V,c);
    const panels=stackedPanels(st,.5,'过电荷的二维截面','三维等势面');
    const width=panels.w/2,h=panels.h,cy=(h-26)/2;
    const scale=Math.min((width-32)/(2*halfWidth),(h-62)/(2*halfHeight));
    const X=x=>width/2+(x-mid)*scale;
    const Y=y=>cy-y*scale;
    hitBox={right:width,top:30,bottom:h+4};
    const yaw=orbit.yaw(), pitch=orbit.pitch();
    const ca=Math.cos(yaw),sa=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
    const branch=selected.curves.length ? Math.floor(targetIndex/(2*selected.curves[0].length)) : 0;
    const split=selected.curves.length>1;
    const activeSet=split ? {...selected,curves:[selected.curves[branch]]} : selected;
    const companion=split ? {...selected,curves:selected.curves.filter((_,i)=>i!==branch)} : null;
    const newView=[key,branch,width,h,yaw,pitch].join('/');
    if(viewKey!==newView) {
      viewKey=newView;
      // 将每个绕轴圆的完整投影纳入边界；旋转后仍能见到最外层的虚线壳。
      const rings=[...sources.map(([x])=>[x,0])];
      for(const set of [selected,...references.map(item=>item.set)]) {
        for(const curve of set.curves) rings.push(...curve);
        if(set.kind==='plane') rings.push([0,planeSize*Math.SQRT2]);
      }
      const wide=Math.max(d*.33,...rings.map(([x,r])=>Math.abs((x-mid)*ca)+r*Math.abs(sa)));
      const tall=Math.max(d*.33,...rings.map(([x,r])=>Math.abs((x-mid)*sa*sp)+r*Math.hypot(cp,ca*sp)));
      const spatialScale=Math.min((width-32)/(2*wide),(h-62)/(2*tall));
      project=(x,y,z)=>{
        x-=mid;
        return [width*1.5+spatialScale*(x*ca-z*sa),cy-spatialScale*(x*sa*sp+y*cp+z*ca*sp),-x*sa*cp+y*sp-z*ca*cp];
      };
      primary=projectedShell(activeSet,project,planeSize);
      secondary=references.map(({value,set})=>({value,path:referenceWire(set,project,planeSize)}));
      if(companion) secondary.push({value:V,path:referenceWire(companion,project,planeSize)});
    }
    ctx.clearRect(0,0,st.w,st.h);
    observationPaper(ctx,st.w,st.h,pal,true,skyTime);
    panels.scene();
    ctx.save();ctx.beginPath();ctx.rect(8,3,width-16,h-35);ctx.clip();
    function section(set,color,focus) {
      ctx.setLineDash(focus?[]:[3,3]);ctx.strokeStyle=color;ctx.lineWidth=focus?2:.95;ctx.globalAlpha=focus?1:.60;
      ctx.beginPath();
      if(set.kind==='plane') {ctx.moveTo(X(0),3);ctx.lineTo(X(0),h-32);}
      for(const curve of set.curves) {
        ctx.moveTo(X(curve[0][0]),Y(0));
        for (const [x,r] of curve) ctx.lineTo(X(x),Y(r));
        for(let i=curve.length-1;i>=0;i--) ctx.lineTo(X(curve[i][0]),Y(-curve[i][1]));
        ctx.closePath();
      }
      ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
    }
    for(const {value,set} of levels) section(set,colorOf(value,c),false);
    if(companion) section(companion,ink,false);
    section(activeSet,ink,true);
    for(const [x,q] of sources) chargeGlyph(ctx,X(x),Y(0),7,q,pal,c);
    const P=points[targetIndex];
    hitPoints=points.map(([x,r])=>[X(x),Y(r)+30]);
    if(P) {
      probe(ctx,X(P[0]),Y(P[1]),c.marker,3.7);
      label(ctx,'P',X(P[0])+8,Y(P[1])-12,c.marker,'left',14);
    }
    ctx.restore();
    plotLegend(ctx,0,width,h-16,[[voltageText(V),ink],[negative && V%step ? '参照等势线' : '参照间隔 '+step+' kV',pal.graphite,true]],14);
    panels.chart();
    ctx.save();ctx.beginPath();ctx.rect(width+8,3,width-16,h-35);ctx.clip();
    ctx.setLineDash([3,4]); ctx.lineWidth=.85; ctx.globalAlpha=.46;
    for (const {value,path} of secondary) {
      ctx.strokeStyle=colorOf(value,c);ctx.stroke(path);
    }
    ctx.setLineDash([]);
    ctx.fillStyle=ink;ctx.strokeStyle=ink;
    ctx.globalAlpha=.12;ctx.fill(primary.fill);
    ctx.globalAlpha=.30;ctx.lineWidth=.8;ctx.stroke(primary.back);
    ctx.globalAlpha=.93;ctx.lineWidth=1.25;ctx.stroke(primary.front);ctx.stroke(primary.outline);
    ctx.globalAlpha=1;
    const charges=sources.map(([x,q])=>({p:project(x,0,0),q})).sort((a,b)=>a.p[2]-b.p[2]);
    for(const {p,q} of charges) chargeGlyph(ctx,p[0],p[1],7,q,pal,c);
    if(P) {
      const [u,v]=project(P[0],P[1],0);
      probe(ctx,u,v,c.marker,3.7);label(ctx,'P',u+8,v-12,c.marker,'left',14);
    }
    if(!P) label(ctx,selected.kind==='all'?'全空间均为零电势':'有限位置无此等势面',width*1.5,cy+30,pal.ink,'center',14);
    ctx.restore();
    const legend=[[voltageText(V),ink]];
    if(secondary.length) legend.push(['参照面',pal.graphite,true]);
    plotLegend(ctx,width,width,h-16,legend,14);
    panels.close();

    const r1=P?Math.hypot(P[0]-sources[0][0],P[1]):0;
    const r2=P && !single?Math.hypot(P[0]-d/2,P[1]):0;
    let note;
    if (selected.kind==='all') note='所有场源均为零，空间中每一点都满足零电势条件。';
    else if (!P) note=Q ? '有限位置没有这个电势值。可将目标电势调为与场源同号的非零值。' : '所有场源均为零，无法取得非零电势。将目标电势调到零可查看此情形。';
    else if (V===0) note=selected.kind==='plane'?'两电荷的贡献等大反号，零势面是连线的中垂面。':'零势面是包围较小电荷的球面，球面上两段距离的比值恒等于两电荷量绝对值之比。';
    else if (single) note='截线是同心圆，空间中是同心球。沿亮线拖动 P，距离和电势都保持不变。';
    else if (negative) note='靠近正电荷时电势较高，靠近负电荷时电势较低。把目标电势调为零，可观察两者的分界。';
    else note='靠近场源的等势面分别围绕两电荷，远处的等势面包住两者。改变目标电势的绝对值，观察截线的分合。';
    st.readout([
      ['第一电荷',fmt(Q,1),'q_1','\\mu C',Q<0?'purple':'orange'],
      ['第二电荷',single?'—':fmt(q2,2),'q_2','\\mu C',q2<0?'purple':'orange'],
      ['目标电势',fmt(V,0),'V_0','kV','green'],
      ['至第一电荷',P?fmt(r1*100,1):'—','r_1','cm','orange'],
      ['至第二电荷',P&&!single?fmt(r2*100,1):'—','r_2','cm','purple'],
      ['测点电势',P?String(Number(potentialAt(...P,Q,q2,d).toFixed(1))):'—','V_P','kV','cyan'],
      ['图像判读',note],
    ]);
  }
  function beginDrag({x,y}) {
    if(!hitBox || x>hitBox.right || y<hitBox.top || y>hitBox.bottom || !hitPoints.length) return;
    function nearest(x,y) {
      let best=Infinity,index=0;
      hitPoints.forEach(([u,v],i)=>{const dist=(u-x)**2+(v-y)**2;if(dist<best){best=dist;index=i;}});
      return {best,index};
    }
    const hit=nearest(x,y);
    if(hit.best>18**2) return;
    targetIndex=hit.index;
    return p=>{targetIndex=nearest(p.x,p.y).index;};
  }
  return {frame,orbit,beginDrag};
}
