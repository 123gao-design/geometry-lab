import { V, add, sub, mul, dot, cross, norm, dist, mk, fmt } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';
import { lineStyle } from '../../../lib/projective/diagram.js';
import { scene, playback } from './constructions.js';
import { marks } from './proofGeometry.js';

export const O=V(0,0);
export const mid=(a,b)=>mul(add(a,b),.5);
export const perp=u=>V(-u.y,u.x);
export const dir=t=>V(Math.cos(t),Math.sin(t));
export const slope=(a,b)=>(b.y-a.y)/(b.x-a.x);
export const line=(a,b)=>({a,u:sub(b,a)});
export function meet(l,m) {
  const det=cross(l.u,m.u);
  if(Math.abs(det)<1e-9) return null;
  return add(l.a,mul(l.u,cross(sub(m.a,l.a),m.u)/det));
}
export const vertical=x=>line(V(x,0),V(x,1));
export const axis=line(O,V(1,0));

export function conic(kind) {
  const par=kind===2, hyp=kind===1, a=2, b=hyp?2.5:1.4, p=1.45;
  const B=hyp?-b*b:b*b, c=Math.sqrt(a*a-B);
  const F=V(par?p/2:c,0), direct=par?-p/2:a*a/c;
  const h=par?0:1/(a*a), j=par?1:1/B, g=par?-p:0;
  const normal=P=>V(h*P.x+g,j*P.y);
  const form=(u,v)=>h*u.x*v.x+j*u.y*v.y;
  const value=P=>form(P,P)+2*g*P.x-(par?0:1);
  function hits(L) {
    const A=form(L.u,L.u), d=dot(normal(L.a),L.u), k=value(L.a);
    const disc=d*d-A*k;
    if(Math.abs(A)<1e-9 || disc<=1e-10) return null;
    const delta=Math.sqrt(disc);
    return [(-d+delta)/A,(-d-delta)/A].map(t=>add(L.a,mul(L.u,t)));
  }
  function polar(P) {
    const n=normal(P), w=(par?0:1)-g*P.x;
    return {a:mul(n,w/dot(n,n)),u:perp(n)};
  }
  function at(t,side=1) {
    if(par) return V(t*t/(2*p),t);
    if(hyp) return V(side*a*Math.cosh(t),b*Math.sinh(t));
    return V(a*Math.cos(t),b*Math.sin(t));
  }
  return {par,hyp,a,b,B,c,p,F,direct,h,j,g,form,normal,value,hits,polar,at};
}

export function sketch() {
  const points=[],lines=[],circles=[];
  return {points,lines,circles,paths:[],holes:[], readings:{},note:'',
    point(name,p,color=ink.gold) {if(p) points.push([p,name,color]);return p;},
    segment(a,b,color=ink.teal,dash='') {if(a&&b) lines.push({a,b,color,dash});},
    straight(l,color=ink.guide,dash='4 4') {if(l) lines.push({a:l.a,b:add(l.a,l.u),color,dash,full:true});},
    circle(center,r,color=ink.violet) {circles.push({center,r,color});},
    trace(at,lo,hi,color=ink.violet,dash='4 4') {this.paths.push({at,lo,hi,color,dash});},
    probe(p,name) {this.handle=p;this.point(name,p,ink.teal);return p;},
    read(label,value) {this.readings[label]=value;},
  };
}

function drawConic(g,C) {
  const s=g.pos(O),scale=g.pos(V(1,0)).x-s.x;
  if(!C.hyp&&!C.par) {
    mk('ellipse',{cx:s.x,cy:s.y,rx:scale*C.a,ry:scale*C.b,fill:'none',...lineStyle(ink.blue,2)},g.B.dyn);
    return;
  }
  const Y=Math.max(s.y,g.B.h-s.y)/scale+.2;
  const xy=p=>{const q=g.pos(p);return q.x+' '+q.y;};
  if(C.par) {
    mk('path',{d:'M '+xy(C.at(-Y))+' Q '+xy(V(-Y*Y/(2*C.p),0))+' '+xy(C.at(Y)),fill:'none',...lineStyle(ink.blue,2)},g.B.dyn);
  } else for(const sign of [-1,1]) {
    const end=Math.asinh(Y/C.b), step=end/12;
    let path='M '+xy(C.at(-end,sign));
    const tangent=t=>V(sign*C.a*Math.sinh(t),C.b*Math.cosh(t));
    for(let i=0;i<24;i++) {
      const t=-end+i*step,z=t+step;
      path+=' C '+xy(add(C.at(t,sign),mul(tangent(t),step/3)))+' '+xy(sub(C.at(z,sign),mul(tangent(z),step/3)))+' '+xy(C.at(z,sign));
    }
    mk('path',{d:path,fill:'none',...lineStyle(ink.blue,2)},g.B.dyn);
  }
}

// 所有构图共享参数、播放与拖动；反查同一条探针轨迹，避免拖点脱离曲线。
export function mountAnalytic(root,id,kind,construct) {
  const C=conic(kind), g=scene(root,380,50,false), {B}=g;
  function model(t) {
    const s=sketch();
    s.point('O',O,ink.ink);
    construct(s,C,t,id);
    return s;
  }
  let t=id===2 ? .08 : .46, state=model(t);
  const values=new Map();
  let status;
  function set(v) {
    t=Math.max(0,Math.min(1,Math.round(v*1000)/1000));
    state=model(t);input.sync(t);
  }
  const input=B.slider('构图参数',0,1,.001,t,v=>{set(v);B.render();},'t',(_,v)=>'$t='+v.toFixed(2)+'$');
  let direction=1;
  const stop=playback(B,()=>{if(t>=1||t<=0)direction=t>=1?-1:1;set(t+.006*direction);});
  const samples=Array.from({length:101},(_,i)=>model(i/100).handle);
  g.drag(()=>state.handle,q=>{
    stop();
    let nearest=0;
    for(let i=1;i<samples.length;i++) if(dist(q,samples[i])<dist(q,samples[nearest])) nearest=i;
    set(nearest/100);
  },'动点',ink.teal);
  return g.render(()=>{
    drawConic(g,C);
    for(const {at,lo,hi,color,dash} of state.paths) {
      let path='',previous=null;
      for(let i=0;i<=320;i++) {
        const point=at(lo+(hi-lo)*i/320);
        if(!point){previous=null;continue;}
        const q=g.pos(point);
        if(Math.abs(q.x)>2*B.w||Math.abs(q.y)>2*B.h){previous=null;continue;}
        path+=(previous&&dist(q,previous)<80?' L ':' M ')+q.x+' '+q.y;
        previous=q;
      }
      if(path)mk('path',{d:path,fill:'none',...lineStyle(color,1.8,dash)},B.dyn);
    }
    for(const {a,b,color,dash,full} of state.lines) {
      if(dist(a,b)>1e-8) (full?g.through:g.seg)(a,b,color,dash);
    }
    for(const {center,r,color} of state.circles) {
      const p=g.pos(center);
      mk('circle',{cx:p.x,cy:p.y,r:r*(g.pos(V(1,0)).x-g.pos(O).x),fill:'none',...lineStyle(color,1.6,'4 4')},B.dyn);
    }
    marks(g,state.points);
    for(const hole of state.holes) {
      const q=g.pos(hole);
      mk('circle',{cx:q.x,cy:q.y,r:3.8,fill:ink.paper,...lineStyle(ink.violet,1.4)},B.dyn);
    }
    for(const key of Object.keys(state.readings)) if(!values.has(key))values.set(key,B.readout(key));
    for(const [key,update] of values) {
      const v=state.readings[key];
      update(Number.isFinite(v)?'$'+fmt(v,3)+'$':typeof v==='string'?v:'—');
    }
    if(state.note) {
      status ??= B.chip('构图判读');
      status(state.note);
      status.el.style.display='';
    } else if(status) status.el.style.display='none';
  },()=>{
    const pts=state.points.map(([p])=>p);
    for(const {center,r} of state.circles) pts.push(add(center,V(r,r)),sub(center,V(r,r)));
    return [Math.min(-2.4,...pts.map(p=>p.x)),Math.max(2.4,...pts.map(p=>p.x)),
      Math.min(-1.65,...pts.map(p=>p.y)),Math.max(1.65,...pts.map(p=>p.y))];
  });
}
