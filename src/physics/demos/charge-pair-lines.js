// 以半间距为长度单位，在含电荷轴的半平面 (x, ρ) 中沿合场切向积分。
// 绕 x 轴旋转这组母线得到三维场线，ρ 与方位角分别是柱坐标的径向和角向坐标。
import { clamp } from '../gfx.js';
import { chargeGlyph } from './electric-display.js';
import { strokePath } from './motion-display.js';

function tangent(x, r, like) {
  const a = 1 / Math.hypot(x+1,r)**3;
  const b = (like ? 1 : -1) / Math.hypot(x-1,r)**3;
  const ex = a*(x+1)+b*(x-1), er = (a+b)*r;
  const length = Math.hypot(ex,er);
  return [ex/length,er/length];
}

function meridians(like) {
  const lines = [];
  const step = .033;
  for (let i = 0; i < 8; i++) {
    // 等间隔的 cos θ 对应相等的立体角。
    const cos = 1-(i+.5)/4;
    let x = -1+.04*cos, r = .04*Math.sqrt(1-cos*cos);
    const pts = [[x,r]];
    while (Math.hypot(x,r)<4) {
      const [dx,dr] = tangent(x,r,like);
      const [ux,ur] = tangent(x+step*dx/2,r+step*dr/2,like);
      if (!like && x+step*ux >= 0) {
        pts.push([0,r-x*ur/ux]);
        break;
      }
      x += step*ux; r += step*ur;
      pts.push([x,r]);
    }
    const mirror = pts.map(([u,v])=>[-u,v]);
    if (!like) mirror.reverse(); // 左正右负时，右半边沿箭头进入负电荷。
    if (!like && pts.at(-1)[0] === 0) lines.push([...pts,...mirror.slice(1)]);
    else lines.push(pts,mirror);
  }
  return lines;
}
const likeLines = meridians(true), unlikeLines = meridians(false);

// 同一取景可跨动画帧复用投影和深度顺序。光点只提示方向，不模拟粒子运动。
export function pairDrawing() {
  let cacheKey = '', layers = [], markers = [];
  return function draw(ctx,pal,colors,{cx,cy,scale,like,Q,orbit,time,clip}) {
    const sign = Math.sign(Q);
    const yaw = orbit?.yaw() || 0, pitch = orbit?.pitch() || 0;
    const sa = Math.sin(yaw), ca = Math.cos(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch);
    const project = ([x,y,z]) => orbit
      ? [cx+scale*(ca*x-sa*z),cy-scale*(sa*sp*x+cp*y+ca*sp*z), -sa*cp*x+sp*y-ca*cp*z]
      : [cx+scale*x,cy-scale*y,0];
    const key = [cx,cy,scale,like,sign,!!orbit,yaw,pitch].join('/');
    if (key !== cacheKey) {
      cacheKey = key; layers = []; markers = [];
      function addLine(world,index) {
        const projected = world.map(project);
        // 每一小段单独排序，靠近观察者的线压在后方场线和电荷上方。
        for (let start=0; start<world.length-1; start+=12) {
          const end = Math.min(start+12,world.length-1);
          const path = new Path2D();
          path.moveTo(...projected[start].slice(0,2));
          for (let i=start+1;i<=end;i++) path.lineTo(...projected[i].slice(0,2));
          const mid = Math.floor((start+end)/2);
          layers.push({path,depth:projected[mid][2],x:world[mid][0],radius:Math.hypot(...world[mid])});
        }
        const i = Math.min(projected.length-2,Math.floor(projected.length*.44));
        const [u,v,depth] = projected[i], [u1,v1] = projected[i+1];
        const length = Math.hypot(u1-u,v1-v);
        if (length>.001) layers.push({tip:[u,v,sign*(u1-u)/length,sign*(v1-v)/length],depth,x:world[i][0],radius:Math.hypot(...world[i])});
        if (!orbit || index%4===0) markers.push({projected,world});
      }
      if (sign) {
        const lines = like ? likeLines : unlikeLines;
        const slices = orbit ? 7 : 2;
        for (let j=0;j<slices;j++) {
          const angle = 2*Math.PI*j/slices;
          for (let i=0;i<lines.length;i++) {
            // 三维图选取较疏的经线，避免前后线条挤在一起。
            if (orbit && lines===likeLines && i%4>=2) continue;
            if (orbit && !like && lines[i][0][0]<0 && lines[i].at(-1)[0]>0 && i%2) continue;
            addLine(lines[i].map(([x,r])=>[x,r*Math.cos(angle),r*Math.sin(angle)]),i+j);
          }
        }
        const axis = (a,b) => addLine(Array.from({length:65},(_,i)=>[a+(b-a)*i/64,0,0]),1);
        axis(-1,-4);
        axis(like ? 1 : 4, like ? 4 : 1);
        if (like) {
          const gap = 7/scale;
          axis(-1,-gap); axis(1,gap);
          if (!orbit) for (const side of [-1,1]) {
            addLine(Array.from({length:81},(_,i)=>[0,side*(gap+(4-gap)*i/80),0]),1);
          }
        }
        else axis(-1,1);
      }
      layers.sort((a,b)=>a.depth-b.depth);
    }

    ctx.save();
    ctx.beginPath(); ctx.rect(...clip); ctx.clip();
    for (const item of layers) {
      const color = (like || item.x<0 ? sign : -sign)>0 ? colors.gold : colors.violet;
      ctx.strokeStyle = color;
      const fade = clamp((4-item.radius)/.95,0,1);
      ctx.globalAlpha = fade*(orbit ? clamp(.50+.23*item.depth,.16,.9) : .83);
      ctx.lineWidth = orbit ? 1.05 : 1.25;
      if (item.path) ctx.stroke(item.path);
      else {
        const [u,v,dx,dy] = item.tip;
        const arm = orbit ? 3.6 : 4.3;
        strokePath(ctx,[[u-arm*dx+2.2*dy,v-arm*dy-2.2*dx],[u,v],[u-arm*dx-2.2*dy,v-arm*dy+2.2*dx]],color,1.25);
      }
      ctx.globalAlpha = 1;
    }
    markers.forEach(({projected:pts,world},i)=>{
      const phase = (time*.17+i*.173)%1;
      const progress = (sign>0 ? phase : 1-phase)*(pts.length-1);
      const j = Math.min(pts.length-2,Math.floor(progress)), f = progress-j;
      const [u,v,z] = pts[j], next = pts[j+1];
      if (orbit && z<-.4) return;
      const px=u+(next[0]-u)*f, py=v+(next[1]-v)*f;
      if ([-1,1].some(x=>{const [qx,qy]=project([x,0,0]);return Math.hypot(qx-px,qy-py)<12;})) return;
      ctx.globalAlpha = .7*clamp((4-Math.hypot(...world[j]))/.95,0,1); ctx.fillStyle = colors.marker;
      ctx.beginPath();ctx.arc(px,py,1.6,0,Math.PI*2);ctx.fill();
    });
    ctx.globalAlpha = 1;
    // 电荷符号作为注记最后绘制，密集场线经过投影中心时仍能辨别正负。
    const sources = [-1,1].map(x=>({p:project([x,0,0]),q:x<0 || like ? sign : -sign}));
    sources.sort((a,b)=>a.p[2]-b.p[2]);
    for (const {p,q} of sources) chargeGlyph(ctx,p[0],p[1],orbit ? 10 : 9,q,pal,colors);
    ctx.restore();
    return project;
  };
}
