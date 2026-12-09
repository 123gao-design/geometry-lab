import { V, add, sub, mul, dot, cross, norm, dist, lerp, fmt, mk, lineConic, interLL, conicPt } from '../../../lib/board.js';
import { createConicLab, plotInk as ink } from '../../../lib/conic-diagram.js';
import { drawLine, lineStyle, visible } from '../../../lib/projective/diagram.js';
import { marks } from './proofGeometry.js';

const ellipse = { cx: 0, cy: 0, a: 3, b: 2 };
const focus = V(Math.sqrt(5), 0);
const H = p => V(p.x / 9, p.y / 4);
const dir = deg => V(Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180));
const perp = p => V(-p.y, p.x);
const midpoint = (a, b) => lerp(a, b, 0.5);
const pair = (p, u) => lineConic(ellipse, p, add(p, u));
const val = x => '$' + fmt(x, 3) + '$';
const angle = (u, v) => Math.acos(Math.min(1, Math.abs(dot(norm(u), norm(v))))) * 180 / Math.PI;

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const degrees = radians => radians * 180 / Math.PI;

function mark(B, p, label, color, dx = 9, dy = -8) {
  if (!visible(B, p, 5)) return;
  B.dot(p, 3, { fill: color });
  B.text(V(clamp(p.x + dx, 13, B.w - 13), clamp(p.y + dy, 14, B.h - 8)), label,
    { fill: color, 'font-size': 12.5 });
}

function draggable(B, toScreen, fromScreen, get, set, label, color) {
  B.handle({ get: () => toScreen(get()), set: p => set(fromScreen(p)), label, color, showLabel: false });
}

function prepareBoard(B) {
  B.svg.setAttribute('shape-rendering', 'geometricPrecision');
  B.svg.setAttribute('stroke-linejoin', 'round');
}

// 所有方向、距离及直角均在数学坐标中计算；横纵比例尺相同。
export function scene(root, cx = 330, scale = 64, baseEllipse = true) {
  const B = createConicLab(root, 760, 420);
  prepareBoard(B);
  const f = { cx, cy: 210, a: scale, b: scale };
  const pos = p => V(f.cx + f.a * p.x, f.cy - f.b * p.y);
  const drag = (get, set, label, color = ink.gold) => draggable(B, pos,
    p => V((p.x - f.cx) / f.a, (f.cy - p.y) / f.b), get, set, label, color);
  const line = (normal, constant, color, dash = '') =>
    drawLine(B, f, [normal.x, normal.y, -constant], lineStyle(color, 1.75, dash));
  const through = (a, b, color, dash) => {
    const n = perp(sub(b, a));
    line(n, dot(n, a), color, dash);
  };
  const seg = (a, b, color, dash = '') => B.seg(pos(a), pos(b), lineStyle(color, 2.1, dash));
  const point = (p, name, color = ink.gold, dx = 9, dy = -12) => mark(B, pos(p), name, color, dx, dy);
  function oval(center, factor, color, dash = '') {
    const at = pos(center);
    return mk('ellipse', { cx: at.x, cy: at.y, rx: 3 * factor * f.a, ry: 2 * factor * f.b,
      fill: 'none', ...lineStyle(color, 2.2, dash) }, B.dyn);
  }
  function render(draw, bounds) {
    B.renderFn = () => {
      if (bounds && !B.hd.querySelector('.drag')) {
        const [x0,x1,y0,y1] = bounds();
        f.a = f.b = Math.min((B.w-66)/(x1-x0),(B.h-58)/(y1-y0));
        f.cx = (B.w-f.a*(x0+x1))/2;
        f.cy = (B.h+f.b*(y0+y1))/2;
      }
      line(V(0, 1), 0, ink.rule);
      if (baseEllipse) oval(V(0, 0), 1, ink.blue);
      draw();
    };
    B.render();
    return B;
  }
  return { B, pos, drag, line, through, seg, point, oval, render };
}

function slider(B, label, min, max, initial) {
  let value = initial;
  const input = B.slider(label, min, max, 1, value, v => { value = v; B.render(); }, undefined,
    n => label + ' $' + n + '^\\circ$');
  return Object.assign(() => value, { set(next) {
    value = clamp(Math.round(next), min, max);
    input.sync(value);
  } });
}

// 一个角度同时驱动把手、滑条和播放。手动接管或卸载画板时结束播放。
export function rotatingPoint(B, drag, label, name, a, b, initial = 55) {
  const angle = slider(B, label, 0, 360, initial);
  const position = () => {
    const u = dir(angle());
    return V(a * u.x, b * u.y);
  };
  const stop = playback(B, () => angle.set((angle() + 1) % 360));
  drag(position, p => {
    stop();
    angle.set((degrees(Math.atan2(p.y / b, p.x / a)) + 360) % 360);
  }, name, ink.teal);
  return position;
}

export function playback(B, advance) {
  let timer = null;
  const button = B.btn('播放', () => {
    if (timer !== null) { stop(); return; }
    button.textContent = '暂停';
    button.setAttribute('aria-pressed', 'true');
    timer = window.setInterval(() => {
      advance();
      B.render();
    }, 55);
  });
  function stop() {
    window.clearInterval(timer);
    timer = null;
    button.textContent = '播放';
    button.setAttribute('aria-pressed', 'false');
  }
  button.setAttribute('aria-pressed', 'false');
  B.sliders.at(-1).s.addEventListener('input', stop);
  const destroy = B.destroy.bind(B);
  B.destroy = () => { stop(); destroy(); };
  return stop;
}

function pointChoices(B, drag) {
  let point = focus;
  const choices = [['① 焦点', focus], ['② 一般轴上点', V(1.65, 0)], ['③ 轴外点', V(1.9, 0.65)]];
  const buttons = choices.map(([label, p], i) => B.btn(label, () => {
    point = p;
    buttons.forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', String(j === i)); });
    B.render();
  }, { on: i === 0 }));
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === 0)));
  drag(() => point, p => {
    point = V(clamp(p.x, 1.4, 2.6), clamp(p.y, -.85, .85));
    buttons.forEach(button => {
      button.classList.remove('on');
      button.setAttribute('aria-pressed', 'false');
    });
  }, 'T');
  return () => point;
}

export function reflection(root) {
  const g = scene(root, 385, 51);
  const { B, drag, line, seg, pos, render } = g;
  const movingPoint = rotatingPoint(B, drag, '切点参数角', 'P', ellipse.a, ellipse.b);
  const radius = B.readout('垂足距离 $|OJ|$'), product = B.readout('两焦点到切线的距离积');
  function construction() {
    const p = movingPoint(), n = H(p);
    const f1 = mul(focus, -1);
    const foot = F => add(F, mul(n, (1 - dot(n, F)) / dot(n, n)));
    const j = foot(f1), j2 = foot(focus), reflected = sub(mul(j, 2), f1);
    return {p,n,f1,j,j2,reflected};
  }
  return render(() => {
    const {p,n,f1,j,j2,reflected} = construction();
    const o = pos(V(0, 0));
    mk('circle', { cx: o.x, cy: o.y, r: dist(o,pos(V(3,0))), fill: 'none', ...lineStyle(ink.guide, 1.3, '5 5') }, B.dyn);
    line(n, 1, ink.teal); seg(f1, reflected, ink.violet); seg(focus, reflected, ink.guide,'4 4');
    seg(focus,j2,ink.gold,'3 4'); seg(V(0,0),j,ink.teal,'4 4');
    const x=add(p,norm(perp(n)));
    seg(V(0,0),p,ink.guide,'3 4');
    marks(g,[[V(0,0),'O',ink.ink],[f1,'F₁',ink.gold],[focus,'F₂',ink.gold],
      [p,'P',ink.teal],[j,'J',ink.violet],[reflected,'G',ink.violet],[j2,'J₂',ink.gold],[x,'X',ink.teal]]);
    radius(val(dist(j, V(0, 0)))); product(val(dist(j, f1) * dist(j2, focus)));
  }, () => {
    const r = construction().reflected;
    return [Math.min(-3,r.x),Math.max(3,r.x),Math.min(-3,r.y),Math.max(3,r.y)];
  });
}

export function chordMids(root) {
  const g = scene(root), { B, drag, seg, through, render } = g;
  const getAngle = slider(B, '弦方向', 0, 180, 32), getT = pointChoices(B, drag);
  const inv = B.readout('第一条弦的倒数和'), err = B.readout('定点到中点连线的距离');
  return render(() => {
    const t = getT(), u = dir(getAngle()), [a,b] = pair(t, u), [c,d] = pair(t, perp(u));
    const m = midpoint(a,b), n = midpoint(c,d), k = sub(t, mul(H(t), 1 / (1/9 + 1/4)));
    seg(a,b,ink.teal); seg(c,d,ink.teal); through(m,n,ink.violet,'5 4');
    marks(g,[[V(0,0),'O',ink.ink],[a,'A',ink.teal],[b,'B',ink.teal],[c,'C',ink.teal],[d,'D',ink.teal],
      [t,'T',ink.gold],[k,'K',ink.violet],[m,'M',ink.teal],[n,'N',ink.teal]]);
    inv(val(1/dist(t,a)+1/dist(t,b))); err(val(Math.abs(cross(sub(k,m),norm(sub(n,m))))));
  });
}

export function polarCross(root) {
  const { B, drag, line, seg, through, point, render } = scene(root, 257, 61);
  const first = slider(B, '第一条弦', -22, 24, 4), second = slider(B, '第二条弦', 65, 115, 89);
  const getT = pointChoices(B, drag);
  const error = B.readout('代入极线的最大误差'), cosine = B.readout('两交叉方向的夹角');
  const status = B.chip('构图判读');
  return render(() => {
    const t = getT(), normal = H(t), [a,b] = pair(t,dir(first())), [c,d] = pair(t,dir(second()));
    const u = interLL(a,c,b,d), v = interLL(a,d,b,c);
    seg(a,b,ink.guide); seg(c,d,ink.guide);
    for (const [p,q] of [[a,c],[b,d],[a,d],[b,c]]) through(p,q,ink.teal);
    line(normal,1,ink.violet,'7 4');
    point(V(0,0),'O',ink.ink);
    for (const [p,name] of [[a,'A'],[b,'B'],[c,'C'],[d,'D']]) point(p,name,ink.blue);
    point(t,'T',ink.gold,-13,18);
    if (u) { seg(t,u,ink.gold,'4 4'); point(u,'U',ink.violet); }
    if (v) { seg(t,v,ink.gold,'4 4'); point(v,'V',ink.violet); }
    if (!u || !v) {
      error('—'); cosine('—'); status('交叉边平行，一个交点在无穷远'); return;
    }
    const degrees = angle(sub(u,t),sub(v,t));
    error(val(Math.max(Math.abs(dot(normal,u)-1),Math.abs(dot(normal,v)-1))));
    cosine('$'+fmt(degrees,2)+'^\\circ$');
    status(Math.abs(degrees-90)<1e-7 ? '两点共线，两交叉方向垂直' : '两点仍在极线上，两交叉方向成斜角');
  });
}

export function bisector(root) {
  const { B, drag, line, seg, point, render } = scene(root, 252, 64);
  const getAngle = slider(B, '割线方向', 10, 135, 55), getT = pointChoices(B, drag);
  const av = B.readout('直线 $SA$ 与垂线的锐夹角'), bv = B.readout('直线 $SB$ 与垂线的锐夹角');
  return render(() => {
    const t = getT(), n = H(t), s = add(t, mul(n,(1-dot(n,t))/dot(n,n)));
    const [a,b] = pair(t,dir(getAngle()));
    line(n,1,ink.violet,'6 4'); seg(a,b,ink.guide); seg(s,t,ink.gold,'4 4');
    seg(s,a,ink.teal);seg(s,b,ink.teal);
    point(V(0,0),'O',ink.ink);
    const j=interLL(a,b,s,add(s,perp(n)));
    if(j && dist(j,s)>1e-7){seg(b,j,ink.guide,'4 4');point(j,'J',ink.violet);}
    point(a,'A',ink.teal);point(b,'B',ink.teal,-14,17);point(t,'T');point(s,'S',ink.violet);
    av('$'+fmt(angle(sub(a,s),n),2)+'^\\circ$'); bv('$'+fmt(angle(sub(b,s),n),2)+'^\\circ$');
  });
}

export function midLocus(root) {
  const { B, drag, oval, seg, through, point, pos, render } = scene(root, 335, 66);
  const getAngle = slider(B, '直线方向', -90, 90, 18);
  let t = V(4,.65);
  drag(() => t, p => { t = V(clamp(p.x, -4.6, 5.5), clamp(p.y, -2.7, 2.7)); }, 'T');
  B.btn('外点', () => { t = V(4,.65); B.render(); });
  B.btn('内点', () => { t = V(1.5,.5); B.render(); });
  const status = B.chip('交点判读');
  return render(() => {
    const center = mul(t,.5), factor = Math.sqrt(dot(t,H(t)))/2;
    oval(center,factor,ink.violet,'5 4');
    const clipId = B.uid + '-inside-conic';
    const clip = mk('clipPath', { id: clipId }, B.dyn);
    const origin = pos(V(0,0)), vertex = pos(V(3,2));
    mk('ellipse', { cx: origin.x, cy: origin.y, rx: vertex.x-origin.x, ry: origin.y-vertex.y }, clip);
    oval(center,factor,ink.teal).setAttribute('clip-path', 'url(#' + clipId + ')');
    const u = dir(getAngle()), ends = pair(t,u);
    if(dist(t,V(0,0))>1e-7)point(V(0,0),'O',ink.ink);
    through(t,add(t,u),ink.guide,'4 5');point(t,dist(t,V(0,0))<1e-7?'O=T':'T');
    if (!ends) { status('直线与椭圆相离，无实弦');return; }
    const [a,b] = ends, m = midpoint(a,b);
    if (dist(a,b)<1e-7) { point(m,'M',ink.gold);status('两交点合并，为可达弧的端点极限');return; }
    seg(a,b,ink.blue);point(a,'A',ink.blue);point(b,'B',ink.blue,-15,18);point(m,'M',ink.teal);
    status('两个不同交点，中点在实线轨迹上');
  });
}

export function rightTriangle(root) {
  const { B, drag, point, seg, through, render } = scene(root);
  const getAngle = slider(B,'第一条直角边',0,180,26);
  let parameter = .65;
  const vertex = () => conicPt(ellipse,parameter);
  drag(vertex, p => { parameter = Math.atan2(p.y / ellipse.b, p.x / ellipse.a); }, 'A');
  const gap = B.readout('斜边中点到定点的距离'), status = B.chip('三角形判读');
  return render(() => {
    const a = vertex(), n = H(a), k = sub(a,mul(n,2/(1/9+1/4)));
    const u = dir(getAngle()), v = perp(u);
    const other = w => add(a,mul(w,-2*dot(n,w)/dot(H(w),w)));
    const b = other(u), c = other(v), m = midpoint(b,c);
    seg(a,b,ink.teal);seg(a,c,ink.teal);through(b,c,ink.violet,'5 4');seg(b,c,ink.violet);
    point(V(0,0),'O',ink.ink);
    point(a,'A');point(b,'B',ink.teal);point(c,'C',ink.teal,-12,17);
    point(k,dist(k,m)<1e-7?'K=M':'K',ink.violet);
    if (dist(k,m)>1e-7) point(m,'M',ink.gold,9,18);
    gap(val(dist(k,m)));
    status(Math.min(dist(a,b),dist(a,c))<1e-7?'一条直角边退化':dist(k,m)<1e-7?'定点与斜边中点重合':'斜边经过定点');
  });
}

export function tangentMidpoint(root) {
  const { B, drag, seg, through, point, render } = scene(root, 305, 67);
  const tilt = slider(B,'过中点的割线',10,50,28);
  const p = V(4,.6), param = Math.atan2(p.y/2,p.x/3)
    + Math.acos(1/Math.hypot(p.x/3,p.y/2));
  const d = conicPt(ellipse,param), m = midpoint(p,d);
  const directionPoint = () => add(m, mul(dir(tilt()), -2));
  drag(directionPoint, p => tilt.set(degrees(Math.atan2(m.y-p.y,m.x-p.x))), 'R', ink.teal);
  const swap = x => {
    const ray = sub(x,p);
    return add(p,mul(ray,(dot(p,H(p))-1)/dot(ray,H(ray))));
  };
  const error = B.readout('两线夹角'), status = B.chip('构图判读');
  return render(() => {
    const ends = pair(m,dir(tilt()));
    point(V(0,0),'O',ink.ink);
    through(p,d,ink.violet,'5 4');point(p,'P');point(d,'D',ink.gold,-14,-10);
    point(m,'M',ink.gold); point(directionPoint(),'R',ink.teal,-10,17);
    if (!ends || dist(...ends)<1e-7) {
      error('—');status('割线未截出两个不同端点');return;
    }
    const [a,b] = ends, aa = swap(a), bb = swap(b);
    through(a,m,ink.teal); through(p,a,ink.guide,'4 5'); through(p,b,ink.guide,'4 5');
    seg(aa,bb,ink.violet);
    point(a,'A',ink.teal);point(b,'B',ink.teal,-15,17);
    point(aa,"A′",ink.violet,9,16);point(bb,"B′",ink.violet,-14,-10);
    error('$'+fmt(angle(sub(aa,bb),sub(p,d)),2)+'^\\circ$');
    status('对应弦平行于切线');
  });
}

// 焦点为原点，半通径固定为 1。用方向余弦可以精确选中双曲线的渐近方向。
export function conicChord(root) {
  const B = createConicLab(root,760,410);
  let e = .65, q = .5;
  prepareBoard(B);
  const input = B.slider('方向余弦',-1,1,.01,q,v=>{q=v;B.render();},'q',(_,v)=>'$\\cos\\theta='+v.toFixed(2)+'$');
  B.ctrl.classList.add('proof-curve-controls');
  const picker=document.createElement('div');
  picker.className='curve-picker';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','焦点弦的曲线类型');
  B.ctrl.appendChild(picker);
  let delta=.01;
  const stop=playback(B,()=>{
    if(q>=1||q<=-1)delta=q>=1?-.01:.01;
    q=Math.round((q+delta)*100)/100;input.sync(q);
  });
  const buttons = [['椭圆',.65],['双曲线',1.25],['抛物线',1]].map(([label,value],i) => {
    const btn=document.createElement('button');
    btn.type='button';btn.textContent=label;
    btn.addEventListener('click',()=>{
      stop();
      e=value;
      buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
      B.render();
    });
    picker.appendChild(btn);return btn;
  });
  buttons.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===0)));
  const coordA = B.readout('端点 $A$ 的有向坐标 $s_+$', 'mint');
  const coordB = B.readout('端点 $B$ 的有向坐标 $s_-$', 'violet');
  const difference = B.readout('有向倒数差');
  const sum = B.readout('普通长度倒数和');
  const status = B.chip('交点判读');
  const scale=48, f={cx:320,cy:205,a:scale,b:scale};
  const pos=p=>V(f.cx+scale*p.x,f.cy-scale*p.y);
  const directionPoint = () => V(2*q, 2*Math.sqrt(Math.max(0,1-q*q)));
  draggable(B, pos, p=>V((p.x-f.cx)/scale,(f.cy-p.y)/scale), directionPoint, p=>{
    stop();
    const length = Math.hypot(p.x,p.y);
    if (length < 1e-8) return;
    q = Math.round(100*p.x/length)/100;
    input.sync(q);
  }, 'R', ink.teal);
  B.renderFn=()=>{
    const u=V(q,Math.sqrt(Math.max(0,1-q*q)));
    drawLine(B,f,[0,1,0],lineStyle(ink.rule,1));
    if(e<1) {
      const h=1-e*e, center=pos(V(-e/h,0));
      mk('ellipse',{cx:center.x,cy:center.y,rx:scale/h,ry:scale/Math.sqrt(h),fill:'none',...lineStyle(ink.blue,2.4)},B.dyn);
    } else if (e===1) {
      // 二次 Bézier 的参数取纵坐标，精确绘出 x=(1-y²)/2。
      const y=4.5, x=(1-y*y)/2;
      const start=pos(V(x,-y)), control=pos(V((1+y*y)/2,0)), end=pos(V(x,y));
      mk('path',{d:`M ${start.x} ${start.y} Q ${control.x} ${control.y} ${end.x} ${end.y}`,
        fill:'none',...lineStyle(ink.blue,2.4)},B.dyn);
    } else {
      // 三次 Hermite 段共用解析切向，放大后各段仍平滑相接。
      for (const sign of [1,-1]) {
        const at = y => {
          const rad = Math.sqrt(1+(e*e-1)*y*y);
          return { p:pos(V((-e+sign*rad)/(1-e*e),y)), dx:-sign*y/rad };
        };
        let prev=at(-4.5), path=`M ${prev.p.x} ${prev.p.y}`;
        for (let i=1;i<=18;i++) {
          const next=at(-4.5+i/2), h=scale/6;
          path+=` C ${prev.p.x+h*prev.dx} ${prev.p.y-h} ${next.p.x-h*next.dx} ${next.p.y+h} ${next.p.x} ${next.p.y}`;
          prev=next;
        }
        mk('path',{d:path,fill:'none',...lineStyle(ink.blue,2.4)},B.dyn);
      }
    }
    drawLine(B,f,[-u.y,u.x,0],lineStyle(ink.teal,1.7));
    B.arrow(pos(V(0,0)),pos(mul(u,2.8)),{stroke:ink.teal,head:9,wide:4,line:false});
    mark(B,pos(directionPoint()),'R',ink.teal,-10,-10);
    mark(B,pos(V(0,0)),'F',ink.gold,-10,16);
    // 半通径取 1，两个倒数的表达式在临界方向也能用来识别消失的端点。
    const reciprocalA = 1 + e*q, reciprocalB = e*q - 1;
    const finiteA = Math.abs(reciprocalA) > 1e-9, finiteB = Math.abs(reciprocalB) > 1e-9;
    if (finiteA) mark(B,pos(mul(u,1/reciprocalA)),'A',ink.teal);
    if (finiteB) mark(B,pos(mul(u,1/reciprocalB)),'B',ink.violet,10,16);
    coordA(finiteA ? val(1/reciprocalA) : '无穷远');
    coordB(finiteB ? val(1/reciprocalB) : '无穷远');
    if (!finiteA || !finiteB) {
      difference('—');
      sum('—');
      status('只有一个有限交点，无法组成焦点弦');
      return;
    }
    difference(val(reciprocalA - reciprocalB));
    sum(val(Math.abs(reciprocalA) + Math.abs(reciprocalB)));
    status(reciprocalA * reciprocalB < 0 ? '两端分居焦点两侧，两个读数相等' : '两端在焦点同侧，普通长度倒数和大于有向倒数差');
  };
  B.render();return B;
}
