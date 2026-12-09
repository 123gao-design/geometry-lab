import { arrow, fmt, label } from '../gfx.js';
import { mixColor } from './lathe3d.js';
import { plotLegend, sceneHeading } from './motion-display.js';

export function fieldAt(x, y, poles) {
  let bx = 0;
  let by = 0;
  for (const p of poles) {
    const dx = x - p.x;
    const dy = y - p.y;
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2) || 1;
    const k = p.q / (d2 * d);
    bx += k * dx;
    by += k * dy;
  }
  return [bx, by];
}

/** 沿磁场方向积分出一条磁感线（中点法），返回点列 */
export function trace(poles, sx, sy, stop, st=3) {
  const pts = [[sx, sy]];
  let x = sx;
  let y = sy;
  for (let i = 0; i < 900; i++) {
    const f1 = fieldAt(x, y, poles);
    const n1 = Math.hypot(f1[0], f1[1]) || 1;
    const mxp = x + (f1[0] / n1) * st * 0.5;
    const myp = y + (f1[1] / n1) * st * 0.5;
    const f2 = fieldAt(mxp, myp, poles);
    const n2 = Math.hypot(f2[0], f2[1]) || 1;
    x += (f2[0] / n2) * st;
    y += (f2[1] / n2) * st;
    pts.push([x, y]);
    if (stop(x, y)) break;
  }
  return pts;
}

// 磁体半长为 1。外场取磁轴上位于 ±0.72 的两个等强异号等效磁极。
const halfSide=.22;
const poles=[{x:.72,y:0,q:1},{x:-.72,y:0,q:-1}];
const limits=[1,halfSide,halfSide];
let fieldLines;
let fieldExtent;

function makeFieldLines() {
  const lines=[];
  // 半径是在磁体中垂面上的起始距离。远场线间距渐大，方位错开，便于分辨前后两层。
  const rings = [
    ...[.39, .62, .90, 1.22, 1.58].map(radius => ({ radius, count: 12, offset: 0 })),
    { radius: 2.04, count: 8, offset: Math.PI / 16 },
    { radius: 2.58, count: 6, offset: Math.PI / 8 },
  ];
  for (const { radius, count, offset } of rings) {
    for (let plane = 0; plane < count; plane++) {
      const phi = offset + 2 * Math.PI * plane / count;
      const c = Math.cos(phi), s = Math.sin(phi);
      const surface = halfSide / Math.max(Math.abs(c), Math.abs(s));
      const half = trace(poles, 0, radius, (x, r) => Math.abs(x) <= 1 && r <= surface, .025);
      // 截面上先走向 S 极，再用轴向对称补全从 N 极出发的另一半。
      const meridian = [...half.slice(1).reverse().map(([x, r]) => [-x, r]), ...half];
      const outer = radius > 1.58;
      lines.push({
        points: meridian.map(([x, r]) => [x, r * c, r * s]),
        outer,
        showArrow: radius === .90 || (outer && plane % 2 === 0),
      });
    }
  }
  return lines;
}

// 测试点沿观察方向射出的射线是否穿过磁体，使背面的线在铁块轮廓内消失。
function behindMagnet(point,eye) {
  let enter=0,exit=Infinity;
  for(let k=0;k<3;k++) {
    if(Math.abs(eye[k])<1e-8) {
      if(Math.abs(point[k])>limits[k]) return false;
      continue;
    }
    const a=(-limits[k]-point[k])/eye[k], b=(limits[k]-point[k])/eye[k];
    enter=Math.max(enter,Math.min(a,b));
    exit=Math.min(exit,Math.max(a,b));
    if(exit<=enter) return false;
  }
  return exit>1e-5;
}

export function drawBarField(st,pal,orbit) {
  if (!fieldLines) {
    fieldLines = makeFieldLines();
    // 正交投影到任意视角的跨度都不会超过这个包围球的直径。
    fieldExtent = 0;
    for (const { points } of fieldLines) {
      for (const [x, y, z] of points) fieldExtent = Math.max(fieldExtent, Math.hypot(x, y, z));
    }
  }
  const {ctx,w,h}=st;
  const ca=Math.cos(orbit.yaw()),sa=Math.sin(orbit.yaw());
  const cp=Math.cos(orbit.pitch()),sp=Math.sin(orbit.pitch());
  const eye=[sa*cp,sp,ca*cp];
  // 所有视角都采用相同的世界比例，并为标题、图例留出独立区域。
  const scale=Math.min(w - 32, h - 74) / (2 * fieldExtent);
  const project=([x,y,z])=>[
    w/2+scale*(x*ca-z*sa),
    h*.50-scale*(y*cp-(x*sa+z*ca)*sp),
  ];
  const depth=([x,y,z])=>x*eye[0]+y*eye[1]+z*eye[2];
  sceneHeading(ctx,16,22,'条形磁铁的空间磁场',pal.ink,pal.cyan);
  // 轴线上，外场从 N 端伸出、向 S 端汇入。先画这两段，磁体会遮住远端。
  ctx.save();ctx.globalAlpha=.68;
  for(const [start,end,ink] of [[-fieldExtent,-1,pal.blue],[1,fieldExtent,pal.orange]]) {
    const a=project([start,0,0]), b=project([end,0,0]);
    ctx.strokeStyle=ink;ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke();
    const mid=(start+end)/2;
    arrow(ctx,...project([mid-.1,0,0]),...project([mid+.1,0,0]),ink,1);
  }
  ctx.restore();
  const e=halfSide;
  for(const [x0,x1,ink,sign] of [[-1,0,pal.blue,'S'],[0,1,pal.orange,'N']]) {
    // 矩形磁体是凸体，只需画朝向观察者的三个外表面。
    const y=eye[1]>=0?e:-e,z=eye[2]>=0?e:-e;
    const end=sign==='N'?1:-1;
    const faces=[
      {points:[[x0,y,-e],[x1,y,-e],[x1,y,e],[x0,y,e]],light:.85},
      {points:[[x0,-e,z],[x1,-e,z],[x1,e,z],[x0,e,z]],light:.70},
    ];
    if(end*eye[0]>0) faces.push({points:[[end,-e,-e],[end,e,-e],[end,e,e],[end,-e,e]],light:.62});
    for(const {points,light} of faces) {
      ctx.beginPath();
      const corners=points.map(project);
      corners.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
      ctx.closePath();
      const enamel=ctx.createLinearGradient(...corners[0],...corners[2]);
      enamel.addColorStop(0,mixColor(pal.paper,ink,light*.81));
      enamel.addColorStop(.37,mixColor(pal.paper,ink,Math.min(.98,light+.12)));
      enamel.addColorStop(1,mixColor(pal.paper,ink,light));
      ctx.fillStyle=enamel;ctx.fill();
      ctx.lineWidth=.7;ctx.strokeStyle=mixColor(pal.paper,ink,.94);ctx.stroke();
    }
    const mid=(x0+x1)/2;
    if(Math.abs(eye[0])<.90 || end*eye[0]>0) {
      const anchor=Math.abs(eye[0])>=.90?[end,0,0]:Math.abs(eye[1])>Math.abs(eye[2])?[mid,y,0]:[mid,0,z];
      label(ctx,sign,...project(anchor),pal.paper,'center',Math.max(10,Math.min(15,scale*.23)));
    }
  }
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';
  const fieldInk=ctx.createLinearGradient(...project([-1,0,0]),...project([1,0,0]));
  fieldInk.addColorStop(0,pal.blue);fieldInk.addColorStop(.48,pal.cyan);fieldInk.addColorStop(1,pal.orange);
  for(const { points: line, outer, showArrow } of fieldLines) {
    const front=depth(line[(line.length-1)/2])>=0;
    ctx.globalAlpha=outer ? (front ? .79 : .39) : (front ? .67 : .25);
    ctx.strokeStyle=fieldInk;
    ctx.lineWidth=front?1.05:.8;
    ctx.beginPath();
    let drawing=false;
    for(const point of line) {
      if(behindMagnet(point,eye)) {drawing=false;continue;}
      const [x,y]=project(point);
      if(drawing) ctx.lineTo(x,y); else ctx.moveTo(x,y);
      drawing=true;
    }
    ctx.stroke();
    if(showArrow) {
      const i=Math.floor(line.length*.39), a=line[i], b=line[i+2];
      if(!behindMagnet(a,eye)&&!behindMagnet(b,eye)) {
        const [x,y]=project(a), [u,v]=project(b);
        const len=Math.hypot(u-x,v-y);
        if(len>1) arrow(ctx,u-12*(u-x)/len,v-12*(v-y)/len,u,v,ctx.strokeStyle,1.1);
      }
    }
  }
  ctx.restore();

  // 小磁针处在磁轴上方的纵截面，投影前先按真实局部场方向定向。
  const x=1.55*st.params.px,y=.88;
  const [bx,by]=fieldAt(x,y,poles);
  const mag=Math.hypot(bx,by), dx=bx/mag,dy=by/mag;
  const center=project([x,y,0]);
  const tip=project([x+.27*dx,y+.27*dy,0]);
  const vx=tip[0]-center[0],vy=tip[1]-center[1],len=Math.hypot(vx,vy);
  if(!behindMagnet([x,y,0],eye) && len>.1) {
    const halfWidth=Math.min(4,len*.38);
    const nx=-vy*halfWidth/len, ny=vx*halfWidth/len;
    for(const [side,ink] of [[1,pal.orange],[-1,pal.blue]]) {
      ctx.fillStyle=ink;ctx.beginPath();ctx.moveTo(center[0]+side*vx,center[1]+side*vy);
      ctx.lineTo(center[0]+nx,center[1]+ny);ctx.lineTo(center[0]-nx,center[1]-ny);ctx.closePath();ctx.fill();
    }
    label(ctx,'小磁针',center[0],center[1]-Math.abs(vy)-10,pal.mut,'center',12);
  }
  plotLegend(ctx,0,w,h-17,[['磁针北端',pal.orange],['外部磁感线',pal.cyan]],13);
  st.readout([
    ['磁针轴向位置',fmt(x,2),'x/a','','orange'],
    ['磁场与正轴夹角',fmt(Math.acos(Math.max(-1,Math.min(1,dx)))*180/Math.PI,1),'θ','°','purple'],
    ['相对磁场强度',fmt(mag/Math.hypot(...fieldAt(0,y,poles)),2),'B/B_0','','cyan'],
    ['图像判读','磁铁外部的箭头从 N 极指向 S 极，磁针北端沿当地磁场方向。a 是磁体半长，B₀ 是滑块居中时的场强。'],
  ]);
}
