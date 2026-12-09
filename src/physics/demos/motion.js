// 一条位置标尺配一张同尺度的位移、路程图。三个视图读同一时刻。
import { KAI_FONT, arrow, clamp, fmt, label } from '../gfx.js';
import { panel, poly, niceStep, num } from './axes.js';
import { legend, observationPaper, probe, sceneHeading } from './motion-display.js';

export function create(st) {
  let t = 0, last = '', hold;
  const reset = () => { t = 0; hold = undefined; };
  const seek = time => { hold = time; };

  function frame(dt, skyTime) {
    const {ctx,w,h,pal,params} = st;
    if (!w || !h) return;
    const v = Number(params.v), T = Number(params.T);
    const peak = v*T, end = 2*T + 1.4;
    const key = v + '|' + T;
    if (last !== key) { t = 0; last = key; }
    if (hold !== undefined) { t = clamp(hold,0,end); hold = undefined; }
    else if (dt > 0) t = (t+dt)%end;
    const s = v*Math.min(t,2*T);
    const x = t <= T ? s : Math.max(0,2*peak-s);
    const status = t === 0 ? '尚在起点，位移与路程均为零。'
      : t < T ? '去程向右，位移大小与路程相等。'
      : t === T ? '到达折返点，此刻位移大小与路程仍相等。'
      : t < 2*T ? '返程向左，位移逐渐减小，路程继续增加。'
      : '已回到起点，位移为零，路程等于两倍单程距离。';

    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    const left = 38, right = w-42, rail = Math.max(73,h*.25);
    const X = u => left + u/peak*(right-left);
    sceneHeading(ctx,17,23,'直线轨道',pal.ink,pal.green);
    arrow(ctx,left,rail,right+14,rail,pal.graphite,1.3);
    const step = niceStep(peak,w<420?4:7);
    for (let u=0; u<=peak+1e-8; u+=step) {
      ctx.fillStyle = pal.graphite;
      ctx.fillRect(X(u),rail,1,4);
      label(ctx,num(u),X(u),rail+13,pal.mut,'center',11);
    }
    label(ctx,'x / m',right+14,rail+29,pal.graphite,'right',12);
    label(ctx,'起点',left,rail-31,pal.mut,'left',12);
    label(ctx,'折返点',right,rail-31,pal.mut,'right',12);
    if (x>0) arrow(ctx,left,rail-13,X(x),rail-13,pal.green,2);
    probe(ctx,X(x),rail,pal.sienna);

    const top = rail+62, chart = {x:left,y:top,w:right-left+10,h:h-top-53};
    const g = panel(ctx,chart,[0,end],[0,peak*2.15],pal,{ylab:'m',xlab:'t / s', nx:5,ny:4});
    sceneHeading(ctx,17,top-16,'位移与累计路程',pal.ink,pal.indigo);
    poly(ctx,g.X,g.Y,[[0,0],[T,peak],[2*T,0],[end,0]],pal.green,2.9);
    poly(ctx,g.X,g.Y,[[0,0],[2*T,2*peak],[end,2*peak]],pal.indigo,1.8,[5,4]);
    poly(ctx,g.X,g.Y,[[t,0],[t,Math.max(s,x)]],pal.graphite,1,[2,4]);
    if (Math.abs(g.Y(x)-g.Y(s))>7) probe(ctx,g.X(t),g.Y(s),pal.indigo);
    probe(ctx,g.X(t),g.Y(x),pal.green);
    legend(ctx,w,h-18,[['位移',pal.green],['路程',pal.indigo,[5,4]]], KAI_FONT);
    st.readout([['时间',fmt(t,2),'t','s','graphite'],['位置',fmt(x,2),'x','m','sienna'],
      ['位移',fmt(x,2),'\\Delta x','m','green'],['路程',fmt(s,2),'s','m','indigo'],['运动阶段',status]]);
  }
  return {frame,reset,seek};
}
