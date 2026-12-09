// 地面系中的盘面坐标：x 沿上坡，y 横跨坡面。转轴固定，垂直盘面。
import { arrow, fmt, label } from '../gfx.js';
import { makeOrbit } from './orbit.js';
import { observationPaper, plotLegend, probe, sceneHeading, strokePath } from './motion-display.js';
import { mixColor } from './lathe3d.js';

const g = 9.8, radius = 1, tau = 2 * Math.PI;
export function create(st) {
  const orbit = makeOrbit({yaw: .33, pitch: .59, ylim: Math.PI, pmin: .30, pmax: 1.38});
  let key = '', phase, x, y, vx, vy, locked, edge, trail, sampleTime, slipPoint;
  function reset() { key = ''; }
  function frame(dt, skyTime) {
    const {ctx, w, h, pal, params} = st;
    if (!w || !h) return;
    const {omega, r, mu, angle} = params;
    const beta = angle * Math.PI / 180, cb = Math.cos(beta), sb = Math.sin(beta);
    const slope = g * sb, limit = mu * g * cb, speed2 = omega * omega;
    const config = [omega,r,mu,angle].join(',');
    if (config !== key) {
      key = config; phase = sampleTime = 0; x = r; y = vx = 0; vy = omega*r;
      locked = true; edge = false; slipPoint = null; trail = [[x,y]];
    }
    // 运动刚开始打滑时相对速度为零，由所需摩擦的方向确定动摩擦的极限方向。
    let fx = slope-speed2*x, fy = -speed2*y;
    for (let i = 0, steps = Math.max(1, Math.ceil(dt/.002)); i < steps && !edge; i++) {
      const step = dt / steps;
      phase = (phase + omega * step) % tau;
      fx = slope - speed2*x; fy = -speed2*y;
      const need = Math.hypot(fx, fy);
      const ux = vx + omega*y, uy = vy - omega*x, slip = Math.hypot(ux,uy);
      if (!locked && slip < .005 && need <= limit) locked = true;
      if (locked && need <= limit + 1e-9) {
        const c = Math.cos(omega*step), s = Math.sin(omega*step);
        [x,y] = [c*x-s*y,s*x+c*y]; vx = -omega*y; vy = omega*x;
      } else {
        if (locked && !slipPoint) slipPoint = [x,y];
        locked = false;
        const factor = .8 * limit;
        fx = slip > 1e-6 ? -factor*ux/slip : factor*fx/(need || 1);
        fy = slip > 1e-6 ? -factor*uy/slip : factor*fy/(need || 1);
        vx += (fx - slope)*step; vy += fy*step;
        x += vx*step; y += vy*step;
        if (Math.hypot(x,y) >= radius) {
          const q = radius / Math.hypot(x,y); x *= q; y *= q; edge = true;
        }
      }
      sampleTime += step;
      if (sampleTime >= .04 || edge) {
        trail.push([x,y]); if (trail.length > 220) trail.shift(); sampleTime = 0;
      }
    }
    const reqX = slope-speed2*x, reqY = -speed2*y, required = Math.hypot(reqX,reqY);
    if (locked) { fx=reqX; fy=reqY; }
    else {
      const ux=vx+omega*y, uy=vy-omega*x, v=Math.hypot(ux,uy);
      if (v>1e-6) { fx=-.8*limit*ux/v; fy=-.8*limit*uy/v; }
    }
    ctx.clearRect(0,0,w,h); observationPaper(ctx,w,h,pal,true,skyTime);
    sceneHeading(ctx,16,24,'倾斜转盘 · 地面视角',pal.ink,pal.indigo);
    const scale = Math.min(w*.39,h*.35), cx=w/2, cy=h*.51;
    const world = (a,b,c) => {
      const [u,v] = orbit.proj(a,b,c);
      return [cx+scale*u,cy-scale*v];
    };
    const point = (a,b,n=0) => world(a*cb-n*sb,a*sb+n*cb,b);
    function face(points,color) {
      ctx.fillStyle=color; ctx.beginPath();
      points.forEach(([u,v],i)=>i ? ctx.lineTo(u,v) : ctx.moveTo(u,v));
      ctx.closePath(); ctx.fill();
    }
    const rim = (n,rad) => Array.from({length:97},(_,i)=>point(rad*Math.cos(i*tau/96),rad*Math.sin(i*tau/96),n));
    const upper = rim(0,1), lower=rim(-.07,1);
    const floor = -.72;
    const pad = [[-.42,-.32],[.42,-.32],[.42,.32],[-.42,.32]].map(([a,b])=>world(a,floor,b));
    face(pad,mixColor(pal.paper,pal.graphite,.19));
    strokePath(ctx,[...pad,pad[0]],pal.faint,1);
    const socket = world(.22*sb,-.22*cb,0);
    strokePath(ctx,[world(.22*sb,floor,0),socket],pal.graphite,5);
    strokePath(ctx,[socket,point(0,0,0)],pal.indigo,5);
    // 厚边用连成一片的剪影，避免相邻扇面间出现锯齿状的白缝。
    const depthColor=mixColor(pal.graphite,pal.paper,.4);
    face(lower,depthColor);
    for (let i=0;i<96;i++) {
      const side=[upper[i],upper[i+1],lower[i+1],lower[i]];
      face(side,depthColor);
      strokePath(ctx,[upper[i],lower[i]],depthColor,1);
    }
    face(upper,mixColor(pal.paper,pal.indigo,.17));
    strokePath(ctx,upper,pal.indigo,1.3);
    strokePath(ctx,rim(.005,r),pal.graphite,1,[3,5]);
    for (let i=0;i<8;i++) {
      const t=phase+i*tau/8;
      strokePath(ctx,[point(.13*Math.cos(t),.13*Math.sin(t)),point(.97*Math.cos(t),.97*Math.sin(t))],pal.faint,.8);
    }
    strokePath(ctx,trail.map(([a,b])=>point(a,b,.012)),pal.orange,2);
    probe(ctx,...point(0,0),pal.indigo,2.8);
    if (slipPoint) probe(ctx,...point(...slipPoint,.018),pal.pink,3);
    for (const [dir,title] of [[1,'上坡'],[-1,'下坡']]) {
      const [u,v]=point(dir*1.05,0);
      label(ctx,title,u,v+14,pal.graphite,'center',13);
    }
    // 在盘外作沿坡截面，虚线始终保持水平，便于转动视角后辨认真实倾角。
    const ax=-.30, az=-1.03, ay=ax*sb, dx=.63;
    const heel=world(ax*cb,ay,az);
    const level=world(ax*cb+dx,ay,az);
    const ramp=world(ax*cb+dx*cb,ay+dx*sb,az);
    strokePath(ctx,[heel,level],pal.faint,1.3,[3,3]);
    strokePath(ctx,[heel,ramp],pal.purple,1.5);
    label(ctx,'β = '+fmt(angle,0)+'°',(heel[0]+level[0])/2,Math.max(level[1],heel[1])+12,pal.purple,'center',12);
    const block = (dx,dy,z) => point(x+dx,y+dy,z);
    const corners=[[-.05,-.05],[.05,-.05],[.05,.05],[-.05,.05]];
    const base=corners.map(([a,b])=>block(a,b,.01)), lid=corners.map(([a,b])=>block(a,b,.105));
    for (let i=0;i<4;i++) face([base[i],base[(i+1)%4],lid[(i+1)%4],lid[i]],mixColor(pal.orange,pal.graphite,.38));
    face(lid,pal.orange);
    const origin=point(x,y,.12);
    const forceEnd=point(x+.055*fx,y+.055*fy,.12);
    arrow(ctx,...origin,...forceEnd,pal.green,2.3);
    const legend = [['起始圆轨道',pal.graphite,true],['物块轨迹',pal.orange],['实际摩擦力',pal.green]];
    if (slipPoint) legend.push(['开始滑动',pal.pink]);
    plotLegend(ctx,0,w,h-22,legend);
    const bound=limit-slope;
    st.readout([
      ['所需静摩擦',fmt(required,2),'f_{\\rm req}','N','indigo'],
      ['最大静摩擦',fmt(limit,2),'f_{s,\\max}','N','orange'],
      ['实际摩擦',fmt(Math.hypot(fx,fy),2),'f','N','green'],
      ['整圈临界角速度',bound<0?'—':fmt(Math.sqrt(bound/r),2),'\\omega_c',bound<0?'':'rad/s','purple'],
      ['当前半径',fmt(Math.hypot(x,y),2),'r_P','m','indigo'],
      ['首次滑动方位',slipPoint ? fmt(Math.atan2(slipPoint[1],slipPoint[0])*180/Math.PI,1) : '—','\\varphi_s','°','purple'],
      ['图像判读',edge?'物块到达盘缘，画面定格。重置可再看一次滑移。':locked?'物块与圆盘同步。随着方位变化，维持同步所需的摩擦力也在变化。':'物块已相对盘面滑动。绿色箭头沿接触面，方向与相对速度相反。'],
    ]);
  }
  return {frame,reset,orbit};
}
