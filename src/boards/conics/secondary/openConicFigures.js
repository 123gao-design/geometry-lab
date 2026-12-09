import { V, add, sub, mul, norm, dot, dist, fmt, mk } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';
import { lineStyle } from '../../../lib/projective/diagram.js';
import { scene, playback } from './constructions.js';
import { marks, tangentImages, tangentFrame } from './proofGeometry.js';

const a=1.5, b=1.2, c=Math.hypot(a,b), p=1.6;
const origin=V(0,0), left=V(-c,0), right=V(c,0), focus=V(p/2,0);
const mid=(u,v)=>mul(add(u,v),.5);
const hyp=(y,side)=>V(side*a*Math.hypot(1,y/b),y);
const para=y=>V(y*y/(2*p),y);
const val=x=>'$'+fmt(x,3)+'$';
const foot=(f,n,w)=>add(f,mul(n,(w-dot(n,f))/dot(n,n)));
const angle=(u,v)=>Math.acos(Math.min(1,Math.abs(dot(norm(u),norm(v)))))*180/Math.PI;

function circle(g,center,r,color,dash='') {
  const at=g.pos(center), edge=g.pos(add(center,V(r,0)));
  mk('circle',{cx:at.x,cy:at.y,r:edge.x-at.x,fill:'none',...lineStyle(color,1.6,dash)},g.B.dyn);
}

// 以纵坐标为参数，共用端点处的解析切向；抛物线的二次多项式在每段上精确重现。
function curve(g,at,slope,color,dash='') {
  const screen=q=>{const s=g.pos(q);return s.x+' '+s.y;};
  const step=.4, extent=6;
  let start=at(-extent), path='M '+screen(start);
  for(let i=1;i<=30;i++) {
    const y=-extent+i*step, end=at(y);
    const u=add(start,V(step*slope(y-step)/3,step/3));
    const v=sub(end,V(step*slope(y)/3,step/3));
    path+=' C '+screen(u)+' '+screen(v)+' '+screen(end);
    start=end;
  }
  mk('path',{d:path,fill:'none',...lineStyle(color,2,dash)},g.B.dyn);
}

function openBoard(root,hyper,{label='P',limit=2.4,scale=53,at,draw,readings}) {
  const g=scene(root,hyper?380:268,scale,false), {B}=g;
  let y=.85, side=1, direction=1;
  const point=()=>at?at(y,side):hyper?hyp(y,side):para(y);
  const read=readings.map(name=>B.readout(name));
  const slider=B.slider(label+' 的纵坐标',-limit,limit,.01,y,v=>{ y=v; B.render(); },'y',(_,v)=>'$y_{'+label+'}='+fmt(v,2)+'$');
  const set=v=>{y=Math.round(100*Math.max(-limit,Math.min(limit,v)))/100;slider.sync(y);};
  const stop=playback(B,()=>{
    if(y>=limit || y<=-limit) direction=y>=limit?-1:1;
    set(y+direction*.03);
  });
  if(hyper) {
    const buttons=[1,-1].map(sign=>B.btn(sign===1?'① 右支':'② 左支',()=>{
      stop();side=sign;
      buttons.forEach((button,i)=>{const on=(i===0)===(side===1);button.classList.toggle('on',on);button.setAttribute('aria-pressed',String(on));});
      B.render();
    },{on:sign===1}));
    buttons.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===0)));
  }
  g.drag(point,q=>{stop();set(q.y);},label,ink.teal);
  return g.render(()=>{
    if(hyper) {
      for(const s of [-1,1]) curve(g,t=>hyp(t,s),t=>s*a*t/(b*b*Math.hypot(1,t/b)),ink.blue);
    } else curve(g,para,t=>t/p,ink.blue);
    draw(g,point(),side,read);
  });
}

function fold(root,hyper) {
  return openBoard(root,hyper,{label:'X',scale:hyper?39:58,readings:['距离 $|XF|$','距离 $|XU|$',hyper?'焦半径差的绝对值':'到准线的距离'],
    draw(g,x,side,[xf,xu,check]){
      const f=hyper?right:focus;
      // 右支 XO-XF=2a 时沿 OX 取 U；左支反向，才能重现原来同一条中垂线构造。
      const u=hyper?add(left,mul(norm(sub(x,left)),side*2*a)):V(-p/2,x.y);
      if(hyper) {circle(g,left,2*a,ink.guide,'5 4');g.through(left,u,ink.teal); }
      else {g.line(V(1,0),-p/2,ink.guide,'5 4');g.through(x,u,ink.teal);}
      const normal=sub(u,f);
      g.line(normal,dot(normal,mid(f,u)),ink.violet);
      g.seg(f,x,ink.gold);g.seg(f,u,ink.guide,'3 4');
      marks(g,[[u,'U',ink.teal],[f,'F',ink.gold],[x,'X',ink.violet],[hyper?left:origin,'O',ink.ink]]);
      xf(val(dist(x,f)));xu(val(dist(x,u)));check(val(hyper?Math.abs(dist(x,left)-dist(x,f)):x.x+p/2));
    }});
}

function tangentSection(root,hyper,product) {
  const f=hyper?left:focus;
  return openBoard(root,hyper,{readings: product
    ? (hyper?['垂距 $d_1$','垂距 $d_2$','乘积 $d_1d_2$']:['垂距 $d$','焦半径 $|PF|$','比值 $d^2/|PF|$'])
    : (hyper?['垂足距离 $|OJ|$','半实轴 $a$']:['垂足横坐标 $x_J$','垂足纵坐标 $y_J$']),
    draw(g,x,side,[v1,v2,v3]){
      const n=hyper?V(x.x/(a*a),-x.y/(b*b)):V(-p,x.y), w=dot(n,x), j=foot(f,n,w);
      const items=[[origin,'O',ink.ink],[x,'P',ink.teal],[f,hyper?'F₁':'F',ink.gold],[j,product&&hyper?'J₁':'J',ink.violet]];
      g.line(n,w,ink.teal);g.seg(f,j,ink.gold);
      if(!product) {
        const image=sub(mul(j,2),f);
        items.push([image,'G',ink.violet]);
        g.seg(f,image,ink.violet,'4 4');
        if(hyper) {
          circle(g,origin,a,ink.violet,'5 4');
          g.seg(origin,j,ink.teal,'3 4');g.seg(right,image,ink.guide,'4 4');
          items.push([right,'F₂',ink.gold],[add(x,norm(V(-n.y,n.x))),'X',ink.teal]);
          for(const sign of [-1,1]) {
            g.line(V(b,sign*a),0,ink.rule,'3 5');
            const q=g.pos(foot(f,V(b,sign*a),0));
            mk('circle',{cx:q.x,cy:q.y,r:4,fill:ink.paper,...lineStyle(ink.violet,1.4)},g.B.dyn);
          }
        } else {
          g.line(V(1,0),0,ink.violet,'5 4');
          g.line(V(1,0),-p/2,ink.guide,'3 4');g.seg(x,image,ink.guide,'3 4');
        }
        v1(val(hyper?dist(j,origin):j.x));v2(val(hyper?a:j.y));
      } else if(hyper) {
        const j2=foot(right,n,w),d1=dist(f,j),d2=dist(right,j2);
        items.push([right,'F₂',ink.gold],[j2,'J₂',ink.violet],...tangentFrame(g,n,w));g.seg(right,j2,ink.violet);
        v1(val(d1));v2(val(d2));v3(val(d1*d2));
      } else {
        g.seg(x,f,ink.violet,'5 4');
        const d=dist(f,j),r=dist(x,f);
        v1(val(d));v2(val(r));v3(val(d*d/r));
      }
      marks(g,items);
    }});
}

function diameterCircle(root,hyper) {
  const f=hyper?left:focus;
  return openBoard(root,hyper,{readings:hyper?['圆心距 $|OM|$','动圆半径 $r$','切法']:['圆心到顶点切线的距离','动圆半径 $r$'],
    draw(g,x,side,[gap,radius,mode]){
      const m=mid(x,f),r=dist(x,f)/2;
      const j=hyper?mul(norm(m),-side*a):V(0,m.y);
      const items=[[origin,'O',ink.ink],[x,'P',ink.teal],[f,hyper?'F₁':'F',ink.gold],[m,'M',ink.gold],[j,'J',ink.violet]];
      circle(g,m,r,ink.gold);g.seg(f,x,ink.teal);
      if(hyper) {
        circle(g,origin,a,ink.violet,'5 4');g.through(origin,m,ink.guide,'4 4');
        g.seg(x,right,ink.gold,'4 4');items.push([right,'F₂',ink.gold]);
        gap(val(dist(origin,m)));mode(side<0?'近焦点 · 外切':'远焦点 · 内切');
      } else {
        g.line(V(1,0),0,ink.violet,'5 4');g.seg(m,j,ink.guide,'4 4');
        g.line(V(1,0),-p/2,ink.guide,'3 4');g.seg(x,V(-p/2,x.y),ink.guide,'3 4');gap(val(m.x));
      }
      radius(val(r));marks(g,items);
    }});
}

function innerCircle(root,hyper) {
  return openBoard(root,hyper,{readings:['内心横坐标','内心纵坐标'],
    draw(g,x,side,[ix,iy]){
      const f=hyper?left:focus;
      g.seg(x,f,ink.teal);
      if(hyper) {
        g.seg(left,right,ink.guide);g.seg(x,right,ink.gold);
        for(const s of [-1,1]) {
          g.seg(V(s*a,-b),V(s*a,b),ink.violet,'5 4');
          for(const y of [-b,0,b]) {
            const q=g.pos(V(s*a,y));
            mk('circle',{cx:q.x,cy:q.y,r:3.8,fill:ink.paper,...lineStyle(ink.violet,1.3)},g.B.dyn);
          }
        }
      } else {
        const end=V(7,x.y);
        g.seg(x,end,ink.guide,'5 4');g.seg(f,V(7,0),ink.guide,'5 4');
        curve(g,y=>V(p/2+2*y*y/p,y),y=>4*y/p,ink.violet,'5 4');
      }
      const items=[[origin,'O',ink.ink],[x,'P',ink.teal],[f,hyper?'F₁':'F',ink.gold],...(hyper?[[right,'F₂',ink.gold]]:[])];
      const distant=V(6,0);
      if(!hyper) {
        g.seg(x,distant,ink.guide,'3 4');items.push([distant,'G',ink.guide]);
      }
      if(Math.abs(x.y)<1e-8) {marks(g,items);ix('三点共线');iy('内心无定义');return;}
      const i=hyper?V(side*a,a*x.y/(Math.abs(x.x)+a)):V(x.x+p/2,x.y/2);
      if(hyper) {
        for(const vertex of [left,right,x]) g.seg(i,vertex,ink.guide,'3 4');
      } else {
        const pf=dist(x,f),pg=dist(x,distant),fg=dist(f,distant);
        const finite=mul(add(add(mul(x,fg),mul(f,pg)),mul(distant,pf)),1/(pf+pg+fg));
        items.push([finite,'I_L',ink.teal]);
      }
      circle(g,i,Math.abs(i.y),ink.violet);items.push([i,'I',ink.violet]);marks(g,items);
      ix(val(i.x));iy(val(i.y));
    }});
}

function twoTangents(root,hyper) {
  const h=.65, k=Math.cosh(h), offset=1.35;
  const outside=(y,s)=>hyper?V(s*a*Math.hypot(1,k*y/b)/k,y):V((y*y-offset*offset)/(2*p),y);
  return openBoard(root,hyper,{label:'T',at:outside,limit:1.25,scale:48,readings:['平分线与第一方向的夹角','平分线与第二方向的夹角'],
    draw(g,t,side,[one,two]){
      const u=Math.asinh(k*t.y/b);
      const contact=sign=>hyper?V(side*a*Math.cosh(u+sign*h),b*Math.sinh(u+sign*h)):para(t.y+sign*offset);
      const A=contact(1),B=contact(-1),f=hyper?left:focus;
      const bis=norm(add(norm(sub(A,t)),norm(sub(B,t))));
      const second=hyper?sub(right,t):V(1,0);
      const images=tangentImages(g,t,[A,B],f,hyper?right:null);
      g.through(t,add(t,bis),ink.violet,'5 4');
      g.seg(t,f,ink.gold);
      if(hyper) g.seg(t,right,ink.gold);
      else {g.seg(t,add(t,V(3,0)),ink.gold,'4 4');g.line(V(1,0),-p/2,ink.guide,'4 4');}
      marks(g,[[origin,'O',ink.ink],[A,'A',ink.teal],[B,'B',ink.teal],[t,'T',ink.teal],
        [f,hyper?'F₁':'F',ink.gold],...(hyper?[[right,'F₂',ink.gold]]:[]),...images]);
      one('$'+fmt(angle(bis,sub(f,t)),2)+'^\\circ$');two('$'+fmt(angle(bis,second),2)+'^\\circ$');
    }});
}

const sections={1:fold,3:(root,h)=>tangentSection(root,h,false),4:diameterCircle,6:innerCircle,22:twoTangents,36:(root,h)=>tangentSection(root,h,true)};
const legends=hyper=>({
  1:[['guide',hyper?'定圆':'准线','dashed'],['violet','中垂线']],
  3:[['mint','切线'],['violet','垂足轨迹','dashed']],
  4:[['gold','焦半径的直径圆'],['violet',hyper?'主圆':'顶点切线','dashed']],
  6:[['violet','内切圆'],['violet','内心轨迹','dashed']],
  22:[['mint','两条切线'],['gold','待比较的方向'],['violet','角平分线','dashed']],
  36:[['mint','切线'],['gold',hyper?'左焦点的垂线':'焦点的垂线'],['violet',hyper?'右焦点的垂线':'焦半径',hyper?'solid':'dashed']],
});
const captions={
  1:['定圆圆心 $O$ 是双曲线的左焦点。拖动交点 $X$，反作圆上的 $U$。右支取射线 $OX$，左支取反向射线，两支的焦半径差绝对值均为 $2a$。','以顶点 $O$ 为原点，拖动 $X$，看它到准线的垂足 $U$。线段 $FU$ 的中垂线经过 $X$，两段距离始终相等。'],
  3:['$F_1$ 关于切线 $PX$ 的反射像为 $G$，垂足 $J$ 平分 $F_1G$。半径 $|OJ|$ 长度不变；主圆上的两个空心点是 $F_1$ 在渐近线上的垂足。','从切点 $P$ 水平作线交准线于 $G$。切线在 $FG$ 的中点 $J$ 处与它垂直，所以 $J$ 落在过顶点 $O$ 的切线上。'],
  4:['$O$、$M$ 分别平分 $F_1F_2$、$F_1P$。对照虚线 $PF_2$，可见 $|OM|=|PF_2|/2$；切换曲线分支，观察两圆在 $J$ 处的切法。','从 $P$ 到准线的水平距离等于 $|PF|$。圆心 $M$ 到顶点切线的垂距 $MJ$ 正好是 $|PF|$ 的一半。'],
  6:['连接 $I$ 与三角形的三个顶点，可按三块面积求内心。内心沿两条竖直虚线段移动，线段的端点和中点均排除。','图中 $G=(6,0)$ 是有限位置，$I_L$ 是三角形 $PFG$ 的内心。让 $G$ 沿轴向右远去，$PG$ 趋于水平，两条水平射线与 $|PF|$ 围出的极限内切圆以 $I$ 为圆心。'],
  22:['切线 $TA$、$TB$ 分别对应垂足 $J_+,J_-$ 和反射像 $G_+,G_-$。两像到 $F_2$ 等距。拖动 $T$，比较平分线与两条焦点连线的夹角。','焦点 $F$ 关于切线 $TA$、$TB$ 的反射像 $G_+,G_-$ 都在准线上，垂足 $J_+,J_-$ 分别是两条反射线段的中点。过 $T$ 的水平线垂直于 $G_-G_+$。'],
  36:['切线 $\\ell$ 经过 $P$。从 $O$ 向它作垂线得 $K$，再沿单位切向量从 $K$ 走到示例点 $X$。比较 $F_1J_1$ 与 $F_2J_2$ 的乘积和 $b^2$。','单焦点比较：切线为 $y_Py=p(x+x_P)$，由点线距离公式得 $d=\\sqrt{p^2+y_P^2}/2$。代入 $PF=(p^2+y_P^2)/(2p)$，得 $d^2/PF=p/2$。'],
};
export function openConicFigure(id,hyper) {
  const titles = {
    1: hyper ? '圆外定点与两支等距交点' : '焦点、准线与等距交点',
    6: hyper ? '焦点三角形内心的两段轨迹' : '内心趋近哪条抛物线',
    36: hyper ? '两条垂距的乘积' : '一条垂距与焦半径的关系',
  };
  return {title:titles[id],factory:root=>sections[id](root,hyper),legend:legends(hyper)[id],caption:captions[id][hyper?0:1]};
}
