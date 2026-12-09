// 轨道和速度图在同一时刻取样。两种箭头各有固定标尺，便于比较方向。
import { KAI_FONT, arrow, clamp, fmt, label } from '../gfx.js';
import { niceStep, num, panel, poly } from './axes.js';
import { legend, observationPaper, probe, sceneHeading } from './motion-display.js';

const END = 6;
export function create(st) {
  let t = 0, last = '', hold;
  const reset = () => { t = 0; hold = undefined; };
  const seek = time => { hold = time; };

  function frame(dt, skyTime) {
    const {ctx,w,h,pal,params} = st;
    if (!w || !h) return;
    const v0 = Number(params.v0), a = Number(params.a);
    const key = v0 + '|' + a;
    if (key !== last) { last = key; t = 0; }
    if (hold !== undefined) { t = clamp(hold,0,END); hold = undefined; }
    else if (dt > 0) t = (t+dt)%END;
    const V = u => v0+a*u, X = u => v0*u+a*u*u/2;
    const v = V(t), x = X(t), turn = a === 0 ? null : -v0/a;
    const turns = turn !== null && turn>0 && turn<=END;
    const status = a === 0 ? (v === 0 ? '速度与加速度均为零，小车保持静止。' : '加速度为零，小车保持匀速。')
      : Math.abs(v)<1e-9 ? (t===0 ? '小车从静止出发，随后沿加速度方向运动。' : '速度瞬时为零，加速度仍在，小车在这里转向。')
      : v*a>0 ? '速度与加速度同向，速率增大。' : '速度与加速度反向，速率减小。';

    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    const stacked = w<455;
    const left = stacked ? 41 : 34, right = stacked ? w-30 : w*.46;
    const width = right-left;
    const headingY = stacked ? 38 : clamp(h * .145, 42, 74);
    const plotGap = 22;
    // 并排时把装置下移到左栏留白中；上下排布时保留速度图的高度。
    const trackOffset = stacked ? 0 : clamp(h * .07, 20, 38);
    const rail = headingY + plotGap + 91 + trackOffset;
    sceneHeading(ctx,left,headingY,'小车与矢量',pal.ink,pal.green);
    const xs = [0,X(END)];
    if (turns) xs.push(X(turn));
    const lo = Math.min(...xs), span = Math.max(1,Math.max(...xs)-lo);
    const screenX = u => left + width*(.23 + .54*(u-lo)/span);
    arrow(ctx,left,rail,right,rail,pal.graphite,1.4);
    const tickStep = niceStep(span/.54,5);
    for (let u=Math.ceil((lo-.38*span)/tickStep)*tickStep; screenX(u)<right-7; u+=tickStep) {
      const px = screenX(u);
      ctx.fillStyle = pal.graphite; ctx.fillRect(px,rail,1,5);
      label(ctx,num(u),px,rail+14,pal.mut,'center',11);
    }
    label(ctx,'x / m',right,rail+29,pal.graphite,'right',12);
    const px = screenX(x);
    ctx.save();
    ctx.translate(px,rail);
    const cartScale = clamp(width/260,1,1.5);
    ctx.scale(cartScale,cartScale);
    ctx.fillStyle = pal.indigo;
    ctx.beginPath(); ctx.roundRect(-14,-18,28,11,3); ctx.fill();
    ctx.fillStyle = pal.graphite;
    for (const dx of [-9,9]) {
      ctx.beginPath(); ctx.arc(dx,-4,3.4,0,2*Math.PI); ctx.fill();
    }
    ctx.restore();
    const vector = (name,val,max,y,color) => {
      const len = width*.18*val/max;
      if (Math.abs(val)<1e-9) { label(ctx,name+' = 0',px,y,color,'center',13); return; }
      arrow(ctx,px,y,px+len,y,color,2.1);
      label(ctx,name,px+len,y-10,color,'center',13);
    };
    vector('v',v,Math.max(1,Math.abs(v0),Math.abs(V(END))),rail-41,pal.green);
    vector('a',a,4,rail-69,pal.orange);

    const chartHeadingY = stacked ? rail + 48 : headingY;
    const top = chartHeadingY + plotGap;
    const rect = {x:stacked?left:w*.53, y:top, w:stacked?w-70:w*.42, h:h-top-50};
    sceneHeading(ctx,rect.x,chartHeadingY,'速度随时间变化',pal.ink,pal.indigo);
    const min = Math.min(0,v0,V(END)), max = Math.max(0,v0,V(END)), pad = Math.max(1,(max-min)*.17);
    const g = panel(ctx,rect,[0,END+.3],[min-pad,max+pad],pal,{xlab:'t / s',ylab:'v / (m/s)',nx:6,ny:4});
    function area(start,end) {
      if (end<=start) return;
      const mid = (start+end)/2, positive = V(mid)>0;
      const color = positive ? pal.indigo : pal.purple;
      ctx.save(); ctx.fillStyle = color; ctx.globalAlpha = .23;
      ctx.beginPath(); ctx.moveTo(g.X(start),g.Y(0)); ctx.lineTo(g.X(start),g.Y(V(start)));
      ctx.lineTo(g.X(end),g.Y(V(end))); ctx.lineTo(g.X(end),g.Y(0)); ctx.fill(); ctx.restore();
      if (g.X(end)-g.X(start)>30 && Math.abs(g.Y(V(mid))-g.Y(0))>21)
        label(ctx,positive?'+':'−',g.X(mid),g.Y(V(mid)/2),color,'center',14);
    }
    const split = turns ? Math.min(t,turn) : t;
    area(0,split); area(split,t);
    poly(ctx,g.X,g.Y,[[0,v0],[END,V(END)]],pal.indigo,2.5);
    poly(ctx,g.X,g.Y,[[t,0],[t,v]],pal.graphite,1,[3,4]);
    if (turns && Math.abs(g.X(t)-g.X(turn))>8) {
      ctx.beginPath(); ctx.arc(g.X(turn),g.Y(0),3.4,0,2*Math.PI);
      ctx.strokeStyle = pal.orange; ctx.lineWidth=1.2; ctx.stroke();
    }
    probe(ctx,g.X(t),g.Y(v),pal.orange);
    legend(ctx,w,h-18,[['速度',pal.green],['加速度',pal.orange],['正面积',pal.indigo],['负面积',pal.purple]], KAI_FONT);
    st.readout([['时间',fmt(t,2),'t','s','graphite'],
      ['速度',fmt(v,2),'v','m/s','green'],['速率',fmt(Math.abs(v),2),'|v|','m/s','green'],
      ['位移',fmt(x,2),'\\Delta x','m','indigo'],['加速度',fmt(a,2),'a','m/s²','orange'],['方向判读',status]]);
  }
  return {frame,reset,seek};
}
