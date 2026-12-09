import { V, add, sub, mul, norm, dot, dist, fmt, mk } from '../../../lib/board.js';
import { plotInk as ink } from '../../../lib/conic-diagram.js';
import { lineStyle } from '../../../lib/projective/diagram.js';
import { scene, rotatingPoint, reflection } from './constructions.js';
import { marks, tangentImages, tangentFrame } from './proofGeometry.js';

const O = V(0, 0), c = Math.sqrt(5);
const left = V(-c, 0), right = V(c, 0);
const number = x => '$' + fmt(x, 3) + '$';
const unitAngle = (u, v) => Math.acos(Math.min(1, Math.abs(dot(norm(u), norm(v))))) * 180 / Math.PI;

function ellipse({ B, pos }, center, a, b, color, dash = '') {
  const p = pos(center), edge = pos(add(center, V(a, b)));
  mk('ellipse', { cx: p.x, cy: p.y, rx: edge.x - p.x, ry: p.y - edge.y,
    fill: 'none', ...lineStyle(color, 1.7, dash) }, B.dyn);
}

function fold(root) {
  const g = scene(root, 380, 50, false), { B, drag, line, seg } = g;
  const R = 3.6, f = V(2, 0);
  const moving = rotatingPoint(B, drag, '半径方向', 'U', R, R, 72);
  const xu = B.readout('到圆上点 $|XU|$'), xf = B.readout('到定点 $|XF|$');
  const sum = B.readout('距离和 $|OX|+|XF|$');
  return g.render(() => {
    const u = moving(), direction = mul(u, 1/R);
    const t = (R*R-dot(f,f))/(2*(R-dot(direction,f))), x = mul(direction,t);
    const mid = mul(add(f,u),.5), normal = sub(u,f);
    ellipse(g,O,R,R,ink.blue);
    ellipse(g,mul(f,.5),R/2,Math.sqrt(R*R-dot(f,f))/2,ink.violet,'4 4');
    seg(O,f,ink.guide,'3 4'); seg(O,u,ink.teal); seg(f,u,ink.guide,'4 4'); seg(f,x,ink.gold);
    line(normal,dot(normal,mid),ink.violet);
    marks(g,[[O,'O',ink.ink],[f,'F',ink.gold],[u,'U',ink.teal],[x,'X',ink.violet]]);
    B.halo(g.pos(x),ink.violet);
    xu(number(dist(x,u))); xf(number(dist(x,f))); sum(number(t+dist(x,f)));
  });
}

function radiusCircle(root) {
  const g = scene(root,380,59), { B, drag, seg } = g;
  const moving = rotatingPoint(B, drag, '曲线上动点', 'P', 3, 2, 62);
  const gap = B.readout('圆心距 $|OM|$'), radius = B.readout('小圆半径 $r$'), total = B.readout('$|OM|+r$');
  return g.render(() => {
    const p = moving(), m = mul(add(p,left),.5), r = dist(p,left)/2;
    const j = mul(norm(m),3);
    ellipse(g,O,3,3,ink.violet,'5 4'); ellipse(g,m,r,r,ink.gold);
    seg(p,left,ink.teal); seg(p,right,ink.gold,'4 4'); seg(O,j,ink.guide,'4 4');
    marks(g,[[O,'O',ink.ink],[left,'F₁',ink.gold],[right,'F₂',ink.gold],
      [m,'M',ink.gold],[p,'P',ink.teal],[j,'J',ink.violet]]);
    B.halo(g.pos(j),ink.violet);
    gap(number(dist(O,m))); radius(number(r)); total(number(dist(O,m)+r));
  });
}

function incenter(root) {
  const g = scene(root,380,78), { B, drag, seg } = g;
  const moving = rotatingPoint(B, drag, '三角形顶点', 'P', 3, 2, 72);
  const ix = B.readout('内心横坐标'), iy = B.readout('内心纵坐标');
  return g.render(() => {
    const p = moving(), r1=dist(p,left), r2=dist(p,right);
    ellipse(g,O,c,2*c/(3+c),ink.violet,'5 4');
    seg(left,right,ink.guide); seg(p,left,ink.teal); seg(p,right,ink.gold);
    const items=[[O,'O',ink.ink],[left,'F₁',ink.gold],[right,'F₂',ink.gold],[p,'P',ink.teal]];
    if(Math.abs(p.y)<1e-8) { ix('三点共线'); iy('内心无定义'); }
    else {
      const i=mul(add(add(mul(left,r2),mul(right,r1)),mul(p,2*c)),1/(r1+r2+2*c));
      ellipse(g,i,Math.abs(i.y),Math.abs(i.y),ink.violet);
      for(const vertex of [left,right,p]) seg(i,vertex,ink.guide,'3 4');
      seg(i,V(i.x,0),ink.guide,'3 3'); items.push([i,'I',ink.violet]); B.halo(g.pos(i),ink.violet);
      ix(number(i.x)); iy(number(i.y));
    }
    marks(g,items);
    for (const f of [left,right]) {
      const at=g.pos(f);
      mk('circle',{cx:at.x,cy:at.y,r:4,fill:ink.paper,...lineStyle(ink.violet,1.3)},B.dyn);
    }
  });
}

function tangentPair(root) {
  const g=scene(root,335,32), { B, drag, seg, through }=g;
  const k=1.48, moving=rotatingPoint(B,drag,'外点的位置','T',3*k,2*k,43);
  const first=B.readout('平分线与 $TF_1$ 的夹角'), second=B.readout('平分线与 $TF_2$ 的夹角');
  const degrees = x => '$'+fmt(x,2)+'^\\circ$';
  return g.render(() => {
    const t=moving(), angle=Math.atan2(t.y/2,t.x/3), delta=Math.acos(1/k);
    const contact = d => V(3*Math.cos(angle+d),2*Math.sin(angle+d));
    const a=contact(delta), b=contact(-delta);
    const bis=norm(add(norm(sub(a,t)),norm(sub(b,t))));
    through(t,add(t,bis),ink.violet,'6 5');
    const images=tangentImages(g,t,[a,b],left,right);
    seg(t,left,ink.gold); seg(t,right,ink.gold);
    marks(g,[[O,'O',ink.ink],[t,'T',ink.teal],[a,'A',ink.teal],[b,'B',ink.teal],
      [left,'F₁',ink.gold],[right,'F₂',ink.gold],...images]);
    first(degrees(unitAngle(bis,sub(left,t)))); second(degrees(unitAngle(bis,sub(right,t))));
  });
}

function distanceProduct(root) {
  const g=scene(root,380,53), { B, drag, seg, line }=g;
  const moving=rotatingPoint(B,drag,'切点参数角','P',3,2,48);
  const d1=B.readout('垂距 $d_1$'), d2=B.readout('垂距 $d_2$'), product=B.readout('乘积 $d_1d_2$');
  return g.render(() => {
    const p=moving(), n=V(p.x/9,p.y/4);
    const foot=f=>add(f,mul(n,(1-dot(n,f))/dot(n,n)));
    const a=foot(left), b=foot(right);
    line(n,1,ink.teal); seg(left,a,ink.gold); seg(right,b,ink.violet);
    marks(g,[[O,'O',ink.ink],[left,'F₁',ink.gold],[right,'F₂',ink.violet],[p,'P',ink.teal],
      [a,'J₁',ink.gold],[b,'J₂',ink.violet],...tangentFrame(g,n,1)]);
    const u=dist(a,left),v=dist(b,right);
    d1(number(u)); d2(number(v)); product(number(u*v));
  });
}

export const firstLectureFigures = {
  1: { factory: fold, title: '旋转半径，构造等距交点', legend: [['blue','定圆'],['violet','中垂线'],['violet','交点轨迹','dashed']], caption: '取圆内的定点 $F$，拖动 $U$。观察中垂线与半径的交点 $X$，并比较两段等距线段。' },
  3: { factory: reflection, title: '切线转动时的垂足', legend: [['mint','切线'],['violet','焦点与反射像']], caption: '切线经过 $P$ 和示例点 $X$。将 $F_1$ 关于切线反射到 $G$，垂足 $J$ 是 $F_1G$ 的中点。连接中心 $O$ 与 $J$，拖动 $P$ 可见 $|OJ|$ 始终等于长半轴 $3$。' },
  4: { factory: radiusCircle, title: '以焦半径为直径作圆', legend: [['gold','焦半径的直径圆'],['violet','主圆','dashed']], caption: '在三角形 $F_1PF_2$ 中，$O$ 和 $M$ 分别平分 $F_1F_2$ 和 $F_1P$，所以 $|OM|=|PF_2|/2$。沿直线 $OM$ 可以找到两圆的切点 $J$。' },
  6: { factory: incenter, title: '焦点三角形的内心轨迹', legend: [['violet','内切圆'],['violet','内心轨迹','dashed']], caption: '拖动三角形顶点 $P$，观察内心 $I$ 沿虚线移动。两处空心点对应退化三角形。' },
  22: { factory: tangentPair, title: '从同一外点引两条切线', legend: [['mint','两条切线'],['gold','焦点连线'],['violet','切线夹角的平分线','dashed']], caption: '在切线 $TA$ 上，$J_+$ 是 $F_1$ 的垂足，$G_+$ 是反射像；切线 $TB$ 对应 $J_-$ 和 $G_-$。两像到 $T$ 等距，也到 $F_2$ 等距，因此关于 $TF_2$ 对称。' },
  36: { factory: distanceProduct, title: '两条垂距怎样共同变化', legend: [['mint','切线 $\\ell$'],['gold','垂距 $F_1J_1$'],['violet','垂距 $F_2J_2$']], caption: '从 $O$ 向切线作垂线，垂足为 $K$。从 $K$ 沿切向量走一个单位到 $X$，即取证明中的 $s=1$。拖动切点 $P$，两条焦点垂距的乘积保持为 $4$。' },
};
