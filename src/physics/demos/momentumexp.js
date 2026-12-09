import { experimentClock, experimentPanels } from './experiment-display.js';
/* 实5 验证动量守恒：气垫导轨上两滑块碰撞，光电门测速。
   碰前 p = m₁v₁，碰后按弹性或完全非弹性两种情形各得一组速度，
   右栏用同一把尺子画四根动量条，前后总动量在两条虚线之间对齐。 */
import { label, arrow, clamp, fmt } from '../gfx.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function create(st) {
  const clock = experimentClock();

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const m1 = clamp(fn(q.m1, 0.2), 0.1, 0.6);
    const m2 = clamp(fn(q.m2, 0.3), 0.1, 0.6);
    const v1 = clamp(fn(q.v1, 0.6), 0.2, 1.2);
    const mode = q.mode === 'inelastic' ? 'inelastic' : 'elastic';

    const key = [m1, m2, v1, mode].join(',');


    const panels = experimentPanels(st, skyTime, 0.54, '气垫导轨与光电门', '有向动量比较');
    const { w, h } = panels;

    // 碰后速度
    let u1, u2;
    if (mode === 'elastic') {
      u1 = ((m1 - m2) / (m1 + m2)) * v1;
      u2 = ((2 * m1) / (m1 + m2)) * v1;
    } else {
      u1 = u2 = (m1 * v1) / (m1 + m2);
    }

    const railLength = 2.4;
    const halfA = .095 + .095*m1, halfB = .095 + .095*m2;
    const startA = .24, startB = 1.18;
    const contactA = startB - halfB - halfA;
    const tc = (contactA - startA) / v1;
    // 两车各有长度。任一滑块外缘到达可见导轨末端时，整段演示一起定格。
    const rightRoom = railLength - .10;
    const untilB = (rightRoom-halfB-startB) / u2;
    const untilA = u1 < 0 ? (.10+halfA-contactA)/u1
      : u1 > 0 ? (rightRoom-halfA-contactA)/u1 : Infinity;
    const finish = tc + Math.min(untilA,untilB,2.6);
    const tt = clock.time(dt,key,finish);
    const touched = tt >= tc;
    const after = Math.max(0,tt-tc);
    const xa = startA+v1*Math.min(tt,tc)+u1*after;
    const xb = startB+u2*after;
    const x0 = w*.035, x1 = w*.51, sx = (x1-x0)/railLength;
    const X = position => x0 + position*sx;
    const trackY = h*.55;

    ctx.save();
    ctx.strokeStyle = pal.faint;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0 - 8, trackY);
    ctx.lineTo(x1 + 10, trackY);
    ctx.stroke();
    ctx.restore();
    const state = !touched ? '碰前 · 甲车接近' : mode === 'inelastic' ? '碰后 · 粘合共速' : '碰后 · 两车分离';
    label(ctx,state,(x0+x1)/2,trackY+30,pal.ink,'center',15);

    // 光电门
    for (const gx of [0.55, 1.55]) {
      const gpx = X(gx);
      ctx.save();
      ctx.strokeStyle = pal.cyan;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(gpx, trackY - 38);
      ctx.lineTo(gpx, trackY - 2);
      ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.fillStyle = pal.cyan;
      ctx.globalAlpha = 0.85;
      rr(ctx, gpx - 9, trackY - 49, 18, 12, 3);
      ctx.fill();
      ctx.restore();
    }
    label(ctx, '光电门', X(0.55), trackY - 61, pal.cyan, 'center', 12);

    // 滑块
    function gliderAt(position, half, color, name) {
      const px=X(position), width=2*half*sx, top=trackY-25;
      const surface=ctx.createLinearGradient(0,top,0,trackY);
      surface.addColorStop(0,pal.paper); surface.addColorStop(.24,color);
      surface.addColorStop(1,color);
      ctx.fillStyle=surface;
      rr(ctx,px-width/2,top,width,24,3); ctx.fill();
      label(ctx,name,px,top+14,pal.paper,'center',14);
      return px;
    }
    const pa=gliderAt(xa,halfA,pal.indigo,'A');
    const pb=gliderAt(xb,halfB,pal.orange,'B');
    // 速度用同一像素比例，已粘合的系统只标一支共同速度箭头。
    const vectorScale=Math.min(55,sx*.40)/Math.max(v1,u2);
    function velocity(x,v,name,y) {
      if (Math.abs(v)<1e-9) return;
      const end=x+vectorScale*v;
      arrow(ctx,x,y,end,y,pal.green,2);
      label(ctx,name,(x+end)/2,y-12,pal.green,'center',14);
    }
    const vy=trackY-76;
    if (touched && mode==='inelastic') velocity((pa+pb)/2,u1,'共同速度',vy);
    else {
      velocity(pa,touched ? u1 : v1,touched ? 'v₁′' : 'v₁',vy);
      if (touched) velocity(pb,u2,'v₂′',vy-20);
    }

    panels.chart();
    // 右栏动量条
    const [left,right] = ctx.panelEdges;
    const pBef=m1*v1, pAft=m1*u1+m2*u2;
    const rows=[
      ['碰前甲车',pBef,pal.blue], ['碰前乙车',0,pal.pink],
      ['碰后甲车',m1*u1,pal.blue], ['碰后乙车',m2*u2,pal.pink],
      ['碰前合计',pBef,pal.green], ['碰后合计',pAft,pal.orange],
    ];
    const min=Math.min(0,...rows.map(row=>row[1]));
    const max=Math.max(...rows.map(row=>row[1]));
    const scale=(right-left-144)/(max-min);
    const zero=left+70-min*scale;
    const top=h*.18, gap=h*.128;
    ctx.save();
    ctx.strokeStyle=pal.graphite;
    ctx.beginPath(); ctx.moveTo(zero,top-13); ctx.lineTo(zero,top+5*gap+10); ctx.stroke();
    label(ctx,'动量 / (kg·m/s)',left+16,top-28,pal.mut,'left',14);
    rows.forEach(([name,value,color],i)=>{
      const y=top+i*gap, end=zero+value*scale;
      label(ctx,name,left+9,y,pal.mut,'left',14);
      const available=touched || i<2 || i===4;
      if (available && value!==0) {
        ctx.fillStyle=color;
        rr(ctx,Math.min(zero,end),y-5,Math.abs(end-zero),10,3);
        ctx.fill();
      }
      label(ctx,available ? fmt(value,3) : '—',right-12,y,color,'right',14);
    });
    ctx.restore();

    const dEk = 0.5 * m1 * v1 * v1 - (0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2);

    panels.close();
    st.readout([
      ["时间", fmt(tt,2)],
      ["甲车质量", fmt(m1, 2), "m_1", "kg", "indigo"],
      ["乙车质量", fmt(m2, 2), "m_2", "kg", "indigo"],
      ["甲车初速", fmt(v1, 2), "v_1", "m/s", "indigo"],
      ["碰后甲车速度", touched ? fmt(u1, 2) : '—', "u_1", "m/s", "indigo"],
      ["碰后乙车速度", touched ? fmt(u2, 2) : '—', "u_2", "m/s", "indigo"],
      ["碰前总动量", fmt(pBef, 3), "p", "kg·m/s", "indigo"],
      ["碰后总动量", touched ? fmt(pAft, 3) : '—', "p\\prime", "kg·m/s", "indigo"],
      ["总动量变化", touched ? fmt(pAft - pBef, 3) : '—', "\\Delta p", "kg·m/s", "orange"],
      ["动能损失", touched ? fmt(Math.max(0, dEk), 3) : '—', "Q", "J", "indigo"],
      ['判定', !touched ? '甲车向静止乙车接近，接触后记录两车的末速度。' : mode === 'elastic' ? '动量守恒，动能也守恒' : '动量守恒，动能减少'],
    ]);
  }

  return { frame, reset: clock.reset };
}
