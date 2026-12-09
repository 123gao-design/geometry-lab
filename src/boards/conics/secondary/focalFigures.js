import { V, add, sub, mul, norm, dot, dist } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';
import { O, axis, dir, line, meet, mid, perp, vertical } from './analyticScene.js';

export function focal(s,C,t,id) {
  const {F,a,b,c,p,par,hyp,direct}=C;
  const angle=id===15&&!par&&!hyp ? .24+1.02*t : id===8&&!hyp ? .64+.27*t : id===7&&hyp ? .22+.38*t : .99+.43*t;
  const u=dir(angle), e=par?1:c/a;
  if(id!==16||par)s.point(id===38?'F₁':'F',F);
  if(id===2) {
    const P=s.probe(C.at(.34+.72*t),'P');
    const normal={a:F,u:perp(sub(P,F))}, tangent=C.polar(P);
    const Q=meet(tangent,normal);
    s.straight(vertical(direct),ink.violet);s.straight(tangent,ink.teal,'');
    const focalLine=line(F,P);
    s.straight(focalLine,ink.gold,'');s.straight(normal);s.point('Q',Q,ink.violet);
    const R=meet(focalLine,vertical(direct));
    // Keep the original construction legible as its auxiliary intersection goes to infinity.
    const extent=Math.max(1.65,Math.abs(P.y),Math.abs(Q.y));
    if(R && Math.abs(R.y)<=2*extent) s.point('R',R,ink.gold);
    else s.note=R?'沿直线 $FP$ 延长至准线即得远处的 $R$。':'$FP$ 平行于准线，$R$ 在无穷远处。';
    s.read('交点横坐标',Q.x);s.read('准线横坐标',direct);return;
  }
  if(id===38) {
    const Q=s.probe(mul(dir(.38+.65*t),a),'Q');
    const tangent={a:Q,u:perp(Q)}, normal={a:O,u:perp(sub(Q,F))};
    const P=meet(tangent,normal);
    s.circle(O,a);s.straight(line(F,Q),ink.guide);s.segment(O,Q);s.straight(tangent);
    s.point('H',meet(normal,line(F,Q)));
    s.straight(normal,ink.teal);s.straight(vertical(direct),ink.violet);
    if(hyp) {
      const edge=a*b/c;
      s.trace(y=>Math.abs(y)>=edge?V(direct,y):null,-9,9,ink.gold,'');
      s.note='金色部分满足 $|OP|\\ge a$，可以向辅助圆作实切线。';
    }
    s.point('P',P,ink.violet);s.read('交点横坐标',P.x);s.read('准线横坐标',direct);return;
  }
  if(id===16&&!par) {
    const A=s.probe(C.at(hyp?.86+.37*t:.5+.65*t),'A'), f1=V(-c,0),f2=F;
    s.point('F₁',f1);s.point('F₂',f2);
    function other(f) {
      const roots=C.hits(line(A,f));
      return roots && roots.reduce((v,w)=>dist(A,v)>dist(A,w)?v:w);
    }
    const end1=other(f1),end2=other(f2);
    s.straight(line(A,f1),ink.teal,'');s.straight(line(A,f2),ink.guide);
    if(!end1||!end2){s.note='一条直线没有第二个有限交点。';return;}
    s.point('B',end1);s.point('C',end2);
    s.read('两长度比之和',dist(A,f1)/dist(end1,f1)+dist(A,f2)/dist(end2,f2));
    const directed=(f,K)=>dot(sub(f,A),sub(K,f))/dot(sub(K,f),sub(K,f));
    s.read('有向比之和',directed(f1,end1)+directed(f2,end2));
    return;
  }
  const L={a:F,u},[A,Bend]=C.hits(L),M=mid(A,Bend),length=dist(A,Bend);
  s.probe(A,'A');s.point('B',Bend);s.straight(L,ink.teal,'');
  if([5,10,16].includes(id))s.straight(vertical(direct),ink.violet);
  if(id===5) {
    const H=V(direct,M.y);
    s.point('M',M);s.point('H',H);s.circle(M,length/2);s.segment(M,H,ink.guide,'4 4');
    s.read('圆心到准线／半径',dist(M,H)/(length/2));s.read('$1/e$',1/e);
  } else if(id===7) {
    s.segment(F,A,ink.gold);s.segment(F,Bend,ink.violet);
    if(hyp)s.note='这一组演示中双曲线的两端位于焦点同侧，普通长度的倒数和随方向变化。';
    s.read('焦半径倒数和',1/dist(F,A)+1/dist(F,Bend));s.read('$2/\\ell$',2/(par?p:b*b/a));
  } else if(id===8) {
    const [U,W]=C.hits({a:F,u:perp(u)}),N=mid(U,W);
    s.point('C',U);s.point('D',W);s.point('M',M);s.point('N',N);s.segment(U,W);
    s.straight(line(M,N),ink.violet,'');
    const K=meet(axis,line(M,N));s.point('K',K);
    s.read('弦长倒数和',1/length+1/dist(U,W));s.read('焦点坐标系中的 $x_K$',(K.x-F.x)*Math.sign(direct-F.x));
    s.note=hyp?'双曲线的普通弦长须分别取绝对值。':'两弦正交，中点连线经过定点。';
  } else if(id===9) {
    const bisector={a:M,u:perp(u)},X=meet(axis,bisector);
    s.point('M',M);s.point('X',X);s.straight(bisector,ink.violet);
    s.read('$|XF|/|AB|$',dist(X,F)/length);s.read('$e/2$',e/2);
  } else if(id===10) {
    const foot=V(direct,A.y),D=V(direct,0),K=mid(D,F);
    s.point('A′',foot);s.point('D',D);s.point('K',K,ink.violet);
    s.segment(A,foot,ink.guide,'4 4');s.straight(line(Bend,foot),ink.violet,'');
    s.read('$|FK|$',dist(F,K));s.read('$|KD|$',dist(K,D));
  } else if(id===15) {
    const cut=meet(L,vertical(0));
    s.straight(vertical(0),ink.violet);s.point('M',cut);
    const ratio=(P)=>dot(sub(cut,P),u)/dot(sub(F,P),u);
    s.read('普通长度比之和',dist(cut,A)/dist(A,F)+dist(cut,Bend)/dist(Bend,F));
    s.read('有向比之和',ratio(A)+ratio(Bend));
    s.note=dot(sub(cut,A),sub(cut,Bend))<=0?'截点 $M$ 在弦段上。':'截点 $M$ 在弦的延长线上。';
  } else if(id===16) {
    const P=meet(L,vertical(direct));s.point('P',P,ink.violet);
    s.read('两长度比之和',dist(P,A)/dist(A,F)+dist(P,Bend)/dist(Bend,F));
    s.note='按原稿给出的点序，转动弦可以观察到比值和变化。';
  }
}

export function crossing(s,C,t,id) {
  const {a,F,par,hyp}=C;
  const isFocus=[11,12,14].includes(id);
  const T=isFocus?(id===12&&!par?V(-F.x,0):F):V(par?.9:C.hyp?2.85:1.15,0);
  const tilt=1.08+.29*t;
  const u=dir(tilt),chord={a:T,u};
  const [A,B]=C.hits(chord);
  s.probe(A,'A');s.point('B',B);s.point(isFocus?(id===14?'F':'T=F'):'T',T);
  s.straight(chord,ink.teal,'');
  const polar=C.polar(T);
  if([11,12].includes(id)) {
    const D=V(a,0), C0=par?O:V(-a,0);
    s.point('C',C0);if(!par)s.point('D',D);
    const fromD=X=>par?{a:X,u:V(1,0)}:line(D,X);
    const N=meet(fromD(A),polar),M=meet(fromD(B),polar);
    s.point('N',N);s.point('M',M);
    s.straight(polar,ink.violet);s.straight(fromD(A));s.straight(fromD(B));
    if(id===11) {
      s.straight(line(C0,A),ink.gold);s.straight(line(C0,B),ink.gold);
      s.read('截点所在直线', '$x='+N.x.toFixed(3)+'$');
    } else {
      s.segment(T,N,ink.gold);s.segment(T,M,ink.gold);
      s.read('两方向点积',dot(norm(sub(N,T)),norm(sub(M,T))));
    }
    return;
  }
  if([21,35].includes(id)) {
    const S=meet(axis,polar),J=meet(chord,polar);
    s.point('J',J);s.straight(polar,ink.violet);
    const P=id===21?S:V(S.x,1.1);
    s.point(id===21?'S':'P',P);
    s.segment(P,A,ink.gold);s.segment(P,B,ink.gold);s.segment(P,T,ink.violet);
    if(id===21) {
      const ang=X=>Math.acos(Math.min(1,Math.abs(dot(norm(sub(X,P)),norm(sub(T,P))))))*180/Math.PI;
      s.read('第一夹角（度）',ang(A));s.read('第二夹角（度）',ang(B));
    } else {
      const k=X=>(X.y-P.y)/(X.x-P.x);
      s.read('两斜率的均值',(k(A)+k(B))/2);s.read('$k_{PT}$',k(T));
    }
    return;
  }
  if(id===37) {
    const Ap=V(A.x,-A.y),P=meet(axis,line(Ap,B));
    s.point('A′',Ap);s.point('P',P);s.segment(A,Ap,ink.guide,'4 4');
    s.straight(line(Ap,B),ink.violet,'');s.straight(polar);
    s.read('$|OT|\\cdot |OP|$',dist(O,T)*dist(O,P));s.read('$a^2$',a*a);return;
  }
  const v=dir(par?.77:hyp?.42:.26);
  const [E,D]=C.hits({a:T,u:v});
  s.point('C',E);s.point('D',D);s.straight(line(E,D),ink.teal,'');
  const one=line(A,E),two=line(B,D),three=line(A,D),four=line(B,E);
  if(id===17||id===18) {
    const [l,m]=id===17?[one,two]:[three,four];
    const cut=vertical(T.x),N=meet(l,cut),M=meet(m,cut);
    s.straight(cut,ink.violet);s.straight(l);s.straight(m);
    if(!N||!M){s.note='交叉边平行于横截线。';return;}
    s.point('N',N);s.point('M',M);s.read('$|TN|$',dist(T,N));s.read('$|TM|$',dist(T,M));return;
  }
  const U=meet(one,two),W=meet(three,four);
  for(const l of [one,two,three,four])s.straight(l);
  s.straight(polar,ink.violet);s.point('U',U);s.point('V',W);
  if(!U||!W){s.note='一组交叉边平行，交点在无穷远。';return;}
  if(id===14) {
    s.segment(T,U,ink.gold);s.segment(T,W,ink.gold);
    s.read('两平分方向点积',dot(norm(sub(U,T)),norm(sub(W,T))));
  } else {s.read('$x_U$',U.x);s.read('$x_V$',W.x);}
}
