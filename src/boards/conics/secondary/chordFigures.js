import { V, add, sub, mul, dot, dist, norm } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';
import { O, axis, dir, line, meet, mid, perp, slope, vertical } from './analyticScene.js';

function other(C,P,u) {
  const denom=C.form(u,u);
  if(Math.abs(denom)<1e-9)return null;
  return add(P,mul(u,-2*dot(C.normal(P),u)/denom));
}

export function contactChord(s,C,t,id) {
  const {a,par,hyp}=C;
  if(id===30) {
    const D=C.at(.68),tangent=C.polar(D),P=add(D,mul(norm(tangent.u),1.2)),M=mid(P,D);
    s.point('P',P);s.point('D',D);s.point('M',M);s.straight(tangent,ink.gold,'');
    const A=s.probe(C.at(hyp?-.92+.36*t:par?-1.8+.7*t:2.65+.6*t),'A');
    const B=other(C,A,sub(M,A));
    if(!B){s.note='另一端点在无穷远。';return;}
    const A1=other(C,A,sub(P,A)),B1=other(C,B,sub(P,B));
    s.point('B',B);s.straight(line(A,M),ink.teal,'');s.straight(line(P,A));s.straight(line(P,B));
    if(!A1||!B1){s.note='对应弦缺少有限端点。';return;}
    s.point('A′',A1);s.point('B′',B1);s.straight(line(A1,B1),ink.violet,'');
    s.read('切线斜率',slope(P,D));s.read('对应弦斜率',slope(A1,B1));return;
  }
  const P=s.probe(par?V(-.8-.9*t,.75):mul(V(1,.18),hyp?.92+.49*t:2.65+.8*t),'P');
  const polar=C.polar(P),[A,B]=C.hits(polar);
  const diameter=par?{a:P,u:V(1,0)}:line(O,P);
  const Q=meet(polar,diameter),N=par?C.at(P.y):mul(P,1/Math.sqrt(C.form(P,P)));
  s.point('A',A);s.point('B',B);s.point('N',N);s.point('Q',Q,ink.violet);
  s.straight(polar,ink.violet,'');s.straight(diameter);s.segment(P,A);s.segment(P,B);
  if(id===20) {
    s.straight(C.polar(N),ink.gold,'');
    s.read('切点弦斜率',slope(A,B));s.read('端点切线斜率',C.polar(N).u.y/C.polar(N).u.x);
  } else {
    s.read('$|QA|$',dist(Q,A));s.read('$|QB|$',dist(Q,B));
    if(par){s.read('$|PN|$',dist(P,N));s.read('$|NQ|$',dist(N,Q));}
    else {s.read('$|OP|\\cdot |OQ|$',dist(O,P)*dist(O,Q));s.read('$|ON|^2$',dot(N,N));}
  }
}

export function chordDirection(s,C,t,id) {
  const {a,B,b,par,hyp,p}=C;
  if(id===23||id===31) {
    const P=C.at(.65),angle=id===31&&hyp?.746+.08*t:(id===31?.55:.36)+.36*t,u=dir(angle);
    const v=id===31?perp(u):V(u.x,-u.y);
    const A=other(C,P,u),Bend=other(C,P,v);
    s.point(id===31?'A':'P',P);
    const R=s.probe(add(P,u),'R');
    s.straight(line(P,R),ink.teal,'');s.straight({a:P,u:v},ink.teal,'');
    if(!A||!Bend){s.note='该方向没有第二个有限交点。';return;}
    s.point(id===31?'B':'A',A);s.point(id===31?'C':'B',Bend);
    s.straight(line(A,Bend),ink.violet,'');
    if(id===23)s.read('两端连线斜率',slope(A,Bend));
    else {
      const K=sub(P,mul(C.normal(P),2/(C.h+C.j))),M=mid(A,Bend);
      s.point('K',K,ink.violet);s.point('M',M);s.read('$|KM|$',dist(K,M));s.read('两边方向点积',dot(u,v));
    }
    return;
  }
  if(id===25||id===33) {
    const P=s.probe(C.at(.28+.69*t),'P');
    if(id===25) {
      const tangent=C.polar(P);s.straight(tangent,ink.violet,'');s.segment(O,P);
      s.read('切线与半径斜率积',slope(O,P)*tangent.u.y/tangent.u.x);
    } else {
      const D=C.at(hyp?-.55:2.45),E=mul(D,-1);
      s.point('D',D);s.point('D′',E);s.segment(D,E,ink.guide,'4 4');
      s.segment(D,P);s.segment(E,P,ink.violet);
      s.read('两连线斜率积',slope(D,P)*slope(E,P));
    }
    s.read('$-B/a^2$',-B/(a*a));return;
  }
  if(id===34) {
    const A=s.probe(C.at(.5+.55*t),'A'),Bend=V(A.x,-A.y),D=par?O:V(a,0),E=V(-a,0);
    s.point('B',Bend);s.point('D',D);if(!par)s.point('C',E);
    s.segment(A,Bend);const first=line(D,A),second=par?{a:Bend,u:V(1,0)}:line(E,Bend);
    s.straight(first);s.straight(second);const X=meet(first,second);s.point('P',X,ink.violet);
    if(par) {s.trace(y=>V(-y*y/(2*p),y),-6,6);s.holes.push(O);}
    else {
      s.holes.push(V(-a,0),V(a,0));
      if(hyp) {
        s.trace(z=>V(a*Math.cos(z),b*Math.sin(z)),0,2*Math.PI);
        s.holes.push(V(0,b),V(0,-b));
      } else for(const sign of [-1,1]) s.trace(z=>V(sign*a*Math.cosh(z),b*Math.sinh(z)),-2.5,2.5);
    }
    s.read('交点横坐标',X.x);s.read('轨迹方程左边',par?X.y**2+2*p*X.x:X.x**2/a**2-X.y**2/B);
    return;
  }
  if(id===32) {
    const n=dir(.1+.43*t),r=1/Math.sqrt(C.h+C.j),K=s.probe(mul(n,r),'K');
    const l={a:K,u:perp(n)},[A,Bend]=C.hits(l);
    s.circle(O,r);s.point('A',A);s.point('B',Bend);s.segment(O,A);s.segment(O,Bend);s.straight(l,ink.violet,'');
    if(hyp) for(const sx of [-1,1]) for(const sy of [-1,1]) s.holes.push(mul(norm(V(sx*b,sy*a)),r));
    s.segment(O,K,ink.gold);s.read('$|OK|$',dist(O,K));s.read('两直角边点积',dot(A,Bend));return;
  }
  let A,Bend,T;
  if(id===27||id===26||id===24) {
    A=s.probe(C.at(hyp?-.62+.92*t:par?-.65+1.6*t:.38+.91*t),'A');
    const u=id===26?dir(.25+.09*t):dir(par?.94:.38);
    Bend=other(C,A,u);
  } else {
    T=id===29?V(par?.92:1.05,0):V(par?1.05:hyp?1.08:2.65,.32);
    const angle=hyp?.18+.29*t:par?.85+.43*t:id===28?-.24+.89*t:.48+.81*t;
    const L={a:T,u:dir(angle)};
    [A,Bend]=C.hits(L);s.probe(A,'A');s.point(id===29?'N':'T',T);
  }
  if(!Bend){s.note='此方向无第二个有限弦端。';return;}
  const M=mid(A,Bend);s.point('B',Bend);s.segment(A,Bend);
  if(id===29) {
    const n=T.x,q=par?0:n*(1-C.c**2/(2*a*a))+C.c**2/(2*n);
    const Q=V(q,0);s.point('Q',Q,ink.violet);s.segment(Q,A,ink.guide);s.segment(Q,Bend,ink.guide);
    s.read('两向量点积',dot(sub(A,Q),sub(Bend,Q)));s.read('理论值',par?n*n-2*p*n:q*q-a*a);return;
  }
  s.point('M',M,ink.violet);
  if(id===24) {
    s.straight(line(O,M),ink.violet);s.read('弦与中点方向斜率积',slope(A,Bend)*slope(O,M));s.read('$-B/a^2$',-B/a**2);
  } else if(id===26) {
    const bisector={a:M,u:perp(sub(Bend,A))},X=meet(bisector,axis);
    s.straight(bisector,ink.violet);s.point('X',X);s.read('中点横坐标',M.x);s.read('截点横坐标',X.x);
  } else if(id===27) {
    const d=par?V(1,0):perp(V((A.x-Bend.x)/a**2,(A.y-Bend.y)/B));
    const origin=par?V(M.y**2/(2*p),M.y):O;
    const along=norm(d),chord=sub(A,Bend);
    if(par)s.holes.push(origin);
    else if(C.form(along,along)>0) {
      const limit=mul(along,1/Math.sqrt(C.form(along,along)));
      s.holes.push(limit,mul(limit,-1));
    }
    s.trace(z=>{
      const m=add(origin,mul(along,z));
      return -C.value(m)/C.form(chord,chord)>0?m:null;
    },-12,12);
    s.read('中点横坐标',M.x);s.read('中点纵坐标',M.y);
    s.note='紫色轨迹只取半弦长平方为正的位置。';
  } else {
    if(!hyp&&!par) {
      const factor=Math.sqrt(C.form(T,T))/2;
      s.trace(angle=>add(mul(T,.5),mul(C.at(angle),factor)),0,2*Math.PI,ink.guide);
    }
    s.trace(angle=>{
      const chord=C.hits({a:T,u:dir(angle)});
      return chord?mid(...chord):null;
    },0,Math.PI);
    s.straight(line(T,A),ink.teal,'');s.segment(O,M,ink.guide);
    s.read('点差式左边',dot(C.normal(M),sub(A,Bend)));s.read('半弦长',dist(A,Bend)/2);
  }
}

