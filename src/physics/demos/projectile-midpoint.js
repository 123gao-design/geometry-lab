// 位移图与速度图分别用等比坐标；放大倍数可以不同，角度始终相同。
import { arrow, fmt, label } from '../gfx.js';
import { observationPaper, plotLegend, probe, sceneHeading, strokePath } from './motion-display.js';

function fit(points, box) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const left = Math.min(...xs), right = Math.max(...xs);
  const low = Math.min(...ys), high = Math.max(...ys);
  const scale = Math.min(box.w / (right-left), box.h / (high-low));
  return ([x,y]) => [
    box.x + box.w/2 + (x-(left+right)/2)*scale,
    box.y + box.h/2 - (y-(high+low)/2)*scale,
  ];
}

function fillTriangle(ctx, a, b, c, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = .08;
  ctx.beginPath();
  ctx.moveTo(...a); ctx.lineTo(...b); ctx.lineTo(...c);
  ctx.closePath(); ctx.fill(); ctx.restore();
}

export function create(st) {
  function frame(dt, skyTime) {
    const {ctx, pal, w, h, params} = st;
    if (!w || !h) return;
    const t = Number(params.t), v0 = Number(params.v0);
    const theta = Number(params.th || 0) * Math.PI / 180;
    const vx = v0*Math.cos(theta), vy0 = v0*Math.sin(theta);
    const change = 9.8*t, vy = vy0-change, speed = Math.hypot(vx,vy);
    const origin = [0,0], inertial = [vx*t,vy0*t];
    const atTime = u => [vx*u, (vy0-4.9*u)*u];
    const ball = atTime(t), mid = inertial.map(n => n/2);
    const stacked = w < 600;
    const paneW = stacked ? w : w/2, paneH = stacked ? h/2 : h;
    const right = stacked ? 0 : paneW, top = stacked ? paneH : 0;
    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    sceneHeading(ctx,17,23,'位移与反向延长线',pal.ink,pal.indigo);
    sceneHeading(ctx,right+17,top+23,'同一时刻的速度三角形',pal.ink,pal.green);

    const pos = fit([origin,inertial,ball],{x:28,y:52,w:paneW-85,h:paneH-112});
    const O = pos(origin), A = pos(inertial), M = pos(mid), P = pos(ball);
    fillTriangle(ctx,M,A,P,pal.green);
    strokePath(ctx,[O,A],pal.orange,1.8);
    strokePath(ctx,[A,P],pal.indigo,1.8);
    strokePath(ctx,[O,P],pal.faint,1,[2,4]);
    const path = Array.from({length:65},(_,i)=>pos(atTime(t*i/64)));
    strokePath(ctx,path,pal.graphite,1.9);
    // M 到 P 朝瞬时速度方向。用虚线回溯，用越过 P 的箭头表示前进方向。
    strokePath(ctx,[M,P],pal.green,1.8,[6,4]);
    const arrowLen = 24;
    arrow(ctx,...P,P[0]+arrowLen*vx/speed,P[1]-arrowLen*vy/speed,pal.green,2.2);
    for (const fraction of [.25,.75]) {
      const x = O[0]+fraction*(A[0]-O[0]), y = O[1]+fraction*(A[1]-O[1]);
      const dx = 3.5*Math.sin(theta), dy = 3.5*Math.cos(theta);
      strokePath(ctx,[[x-dx,y-dy],[x+dx,y+dy]],pal.orange,1.4);
    }
    for (const [pt,name,color,dx,dy] of [
      [O,'O',pal.graphite,-9,11], [M,'M',pal.green,-4,-13],
      [A,'A',pal.orange,5,-12], [P,'P',pal.green,14,vy < -speed*.15 ? -7 : 12],
    ]) {
      probe(ctx,...pt,color,2.5);
      label(ctx,name,pt[0]+dx,pt[1]+dy,color,'center',13);
    }
    plotLegend(ctx,0,paneW,Math.min(paneH-15,Math.max(O[1],P[1])+41),
      [['实际轨迹',pal.graphite],['速度反向延长线',pal.green,true]]);

    const initial = [vx,vy0], final = [vx,vy];
    const vel = fit([origin,initial,final],{x:right+33,y:top+54,w:paneW-73,h:paneH-122});
    const U = vel(origin), V = vel(initial), W = vel(final);
    fillTriangle(ctx,U,V,W,pal.green);
    arrow(ctx,...U,...V,pal.orange,2.3);
    arrow(ctx,...V,...W,pal.indigo,2.3);
    arrow(ctx,...U,...W,pal.green,2.7);
    label(ctx,'U',U[0]-10,U[1]+9,pal.mut,'center',13);
    label(ctx,'V',V[0]+9,V[1]-7,pal.orange,'center',13);
    label(ctx,'W',W[0]+10,W[1]+9,pal.green,'center',13);
    plotLegend(ctx,right,paneW,Math.min(top+paneH-15,Math.max(U[1],W[1])+38),
      [['初速',pal.orange],['速度变化',pal.indigo],['瞬时速度',pal.green]]);
    st.readout([
      ['时间',fmt(t,2),'t','s','graphite'],
      ['初速线半段',fmt(v0*t/2,2),'MA','m','orange'],
      ['下落距离',fmt(change*t/2,2),'AP','m','indigo'],
      ['切线段',fmt(speed*t/2,2),'MP','m','green'],
      ['初速',fmt(v0,2),'v_0','m/s','orange'],
      ['速度变化量大小',fmt(change,2),'gt','m/s','indigo'],
      ['瞬时速率',fmt(speed,2),'v','m/s','green'],
      ['图像判读',theta===0 ? '反向延长线交水平线于 M，OM 与 MA 等长。' : '反向延长线交初速度方向线于 M，OM 与 MA 等长。'],
    ]);
  }
  return {frame};
}
