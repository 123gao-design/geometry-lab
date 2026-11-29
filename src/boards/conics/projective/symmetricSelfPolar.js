// 图 3e · 内接对称四边形：以同一组对边求交，保留无穷远顶点的齐次坐标。
import { V, mk } from '../../../lib/board.js';
import { createConicLab } from '../../../lib/conic-diagram.js';
import { cross3, atInfinity } from '../../../lib/projective/homogeneous.js';
import { drawLine } from '../../../lib/projective/diagram.js';

const a = 3, b = 2, rad = Math.PI / 180;
const low = 35, high = 60;
const vertex = (x,y) => [x,y,1];
const presets = [
  { name: '① 内接矩形', view: [-4,4,-2.35,2.35], moving: 0,
    corners: (u,v) => [vertex(u,v),vertex(-u,v),vertex(-u,-v),vertex(u,-v)] },
  { name: '② 等腰梯形', view: [-4,4,-2.35,6.65], moving: 0,
    corners: (u,v) => [vertex(u,v),vertex(-u,v),vertex(-a,0),vertex(a,0)] },
  { name: '③ 轴对称风筝形', view: [-3.6,6.6,-3.9,3.9], moving: 1,
    corners: (u,v) => [vertex(a,0),vertex(u,v),vertex(-a,0),vertex(u,-v)] },
];
const pairs = [[[0,1],[2,3]], [[0,2],[1,3]], [[0,3],[1,2]]];
const tones = ['green','pink','violet'];
const polar = ([x,y,w]) => [x/(a*a), y/(b*b), -w];
const rounded = x => (Math.abs(x) < .005 ? 0 : x).toFixed(2);

export function createBoard(root) {
  const W = 680, H = 392;
  const B = createConicLab(root,W,H,'椭圆内接矩形、等腰梯形与风筝形的自极三角形');
  let mode = 0, angle = 45, dragPoint;
  const frame = () => B.isoFit(...presets[mode].view,[14,10,W-28,H-20],17);
  const slider = B.slider('参数角',low,high,.1,angle,v => { angle=v; B.render(); },
    'theta', (_,v) => '$\\theta='+v.toFixed(1)+'^\\circ$');
  const buttons = presets.map(({name},i) => B.btn(name, () => { mode=i; B.render(); }));
  const readings = tones.map((tone,i) => B.readout('极点 $'+'PQR'[i]+'$',tone));
  const conclusion = B.chipM('配极关系');

  B.renderFn = () => {
    const m = frame(), ink = B.diagramColors, preset = presets[mode];
    buttons.forEach((button,i) => {
      button.classList.toggle('on',i===mode);
      button.setAttribute('aria-pressed',String(i===mode));
    });
    const t = angle*rad, corners = preset.corners(a*Math.cos(t),b*Math.sin(t));
    const poles = pairs.map(([first,second]) => cross3(
      cross3(corners[first[0]],corners[first[1]]), cross3(corners[second[0]],corners[second[1]])));
    const xy = ([x,y,w]) => V(m.px(x/w),m.py(y/w));
    const pts = corners.map(xy);
    const axes = {cx:m.px(0),cy:m.py(0),a:m.s,b:m.s};
    const label = (p,tex,dx,dy,color) => B.tex(V(p.x+dx,p.y+dy),'$'+tex+'$',{anchor:'mid',size:15,w:64,color});
    const seg = (p,q,color,width,dash='none') => B.seg(p,q,{stroke:color,'stroke-width':width,'stroke-dasharray':dash});
    mk('ellipse',{cx:axes.cx,cy:axes.cy,rx:a*m.s,ry:b*m.s,fill:'none',stroke:ink.mint,'stroke-width':2},B.dyn);
    mk('polygon',{points:pts.map(p=>p.x+','+p.y).join(' '),stroke:ink.blue,'stroke-width':2,fill:ink.blue,'fill-opacity':.055},B.dyn);
    seg(pts[0],pts[2],ink.orange,1.5,'5 4');
    seg(pts[1],pts[3],ink.orange,1.5,'5 4');
    if (poles.every(pole => !atInfinity(pole))) {
      const triangle = poles.map(xy);
      mk('polygon',{points:triangle.map(p=>p.x+','+p.y).join(' '),fill:ink.violet,'fill-opacity':.09},B.dyn);
      triangle.forEach((_,i) => seg(triangle[(i+1)%3],triangle[(i+2)%3],ink[tones[i]],3));
    }
    poles.forEach((pole,i) => {
      const color = ink[tones[i]];
      drawLine(B,axes,polar(pole),{stroke:color,'stroke-width':1.8,opacity:.9});
      if (atInfinity(pole)) {
        // An arrow along a side denotes its direction, not a finite intersection at the arrowhead.
        const from = i===0 ? pts[0] : pts[3];
        const tip = i===0 ? V(W-42,from.y) : V(from.x,H-22);
        B.arrow(from,tip,{stroke:color,'stroke-width':1.5,head:8,wide:4});
        label(tip,'PQR'[i]+'_\\infty',i===0?-4:20,i===0?-15:-4,color);
        readings[i](i===0?'$[1:0:0]$　水平方向':'$[0:1:0]$　竖直方向');
      } else {
        const q = xy(pole);
        // Extend the actual sides to exterior vertices. Q already lies on both diagonals.
        if (i!==1) for (const [j,k] of pairs[i]) {
          const closest = [pts[j],pts[k]].sort((p,r) => Math.hypot(p.x-q.x,p.y-q.y)-Math.hypot(r.x-q.x,r.y-q.y))[0];
          seg(closest,q,ink.blue,1.1,'3 4');
        }
        readings[i]('$('+rounded(pole[0]/pole[2])+','+rounded(pole[1]/pole[2])+')$');
      }
    });
    // Draw the finite vertices last so that the diagonals cannot cover their glow.
    pts.forEach((p,i) => {
      const color = i===preset.moving ? ink.gold : ink.blue;
      if (i!==preset.moving) B.dot(p,3.4,{fill:color});
      label(p,'ABCD'[i],corners[i][0]>0?12:-12,corners[i][1]>0?-12:13,color);
    });
    poles.forEach((pole,i) => {
      if (atInfinity(pole)) return;
      const p = xy(pole), color = ink[tones[i]];
      B.dot(p,5,{fill:color});
      label(p,mode===0 && i===1?'Q=O':'PQR'[i],mode===0?24:-14,i===0?12:-12,color);
    });
    dragPoint = pts[preset.moving];
    handle.setAttribute('aria-label','沿椭圆拖动 '+ 'ABCD'[preset.moving]);
    B.setLegend([['mint','固定椭圆'],['blue','四边形'],['orange','对角线','dashed'],
      ['green','$P$ 的极线 $QR$'],['pink',mode===0?'$Q$ 的极线在无穷远处':'$Q$ 的极线 $PR$'],['violet','$R$ 的极线 $PQ$']]);
    if(mode===0) conclusion('中心 $Q=O$ 的极线是无穷远直线 $W=0$，另两条极线是两条对称轴。');
    else if(mode===1) conclusion('两底平行，$P$ 在无穷远处；$Q,R$ 在纵轴上，$y_Q y_R='+rounded(poles[1][1]/poles[1][2]*poles[2][1]/poles[2][2])+'$。');
    else conclusion('$PR$ 垂直于对称轴，$x_Q x_P=x_Q x_R='+rounded(poles[1][0]/poles[1][2]*poles[0][0]/poles[0][2])+'$。');
  };

  const handle = B.handle({
    get: () => dragPoint ?? V(W/2,H/2),
    set: p => {
      const m = frame(), x=(p.x-m.px(0))/(m.s*a), y=(m.py(0)-p.y)/(m.s*b);
      angle=Math.max(low,Math.min(high,Math.round(Math.atan2(y,x)/rad*10)/10));
      slider.sync(angle);
    },
    label:'曲线上动点',showLabel:false,color:'var(--pj-gold)',
  });
  B.render();
  return B;
}
