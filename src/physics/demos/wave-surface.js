// 简谐稳态场写为 C cos(ωt) + S sin(ωt)。只有装置参数改变才重新叠加各子波。
import { fmt, label } from '../gfx.js';
import { observationPaper, plotLegend, probe, sceneHeading, strokePath } from './motion-display.js';
import { electricPalette } from './electric-display.js';
import { waterMesh } from './water-mesh.js';
import { makeOrbit } from './orbit.js';
import { mixColor } from './lathe3d.js';

const tau = 2*Math.PI;
const amplitude = .085; // 米；绘制时竖直方向单独放大

function field(x, z, k, setup) {
  if (!setup.slit) {
    const a = k*Math.hypot(x+setup.d/2,z);
    const b = k*Math.hypot(x-setup.d/2,z) + setup.phase;
    return [Math.cos(a)+Math.cos(b), Math.sin(a)+Math.sin(b)];
  }
  if (x < 0) return [Math.cos(k*x), Math.sin(k*x)];
  // 有限缝近似为一排同相的二维柱面子波，忽略挡板反射。
  let c=0, s=0;
  const samples=32, step=setup.width/samples;
  for (let n=0;n<samples;n++) {
    const sourceZ=(n+.5)*step-setup.width/2;
    const r=Math.max(step/2,Math.hypot(x,z-sourceZ));
    const weight=step/Math.sqrt(r);
    c+=weight*Math.cos(k*r); s+=weight*Math.sin(k*r);
  }
  return [c,s];
}

export function create(st) {
  const N=64, stride=N+1;
  const xAt = i => -2 + 4*i/N;
  const zAt = j => -1.5 + 3*j/N;
  const orbit=makeOrbit({yaw:-.47,pitch:st.params.aw===undefined ? .46 : .67,ylim:Math.PI,pmin:.20,pmax:1.47});
  const coeff=new Float32Array(stride*stride*2);
  const sx=new Float32Array(stride*stride+16), sy=new Float32Array(sx.length), height=new Float32Array(sx.length);
  const smooth=waterMesh();
  const depth=new Float32Array(sx.length),tones=new Float32Array(sx.length);
  let last='', time=0, paletteKey='', colors=[];
  const reset=()=>{time=0;};
  function frame(dt,skyTime) {
    const {ctx,pal,w,h,params}=st;
    if (!w || !h) return;
    const lam=Number(params.lam);
    const setup={slit:params.aw!==undefined,width:Number(params.aw),d:Number(params.d),phase:(Number(params.phase)||0)*Math.PI/180};
    const k=tau/lam, key=[lam,setup.slit,params.aw,params.d,params.phase].join(',');
    if (key!==last) {
      last=key; reset();
      for (let j=0;j<=N;j++) for (let i=0;i<=N;i++) {
        const index=2*(j*stride+i);
        const [c,s]=field(xAt(i),zAt(j),k,setup);
        coeff[index]=c; coeff[index+1]=s;
      }
    }
    time+=dt;
    ctx.clearRect(0,0,w,h); observationPaper(ctx,w,h,pal,true,skyTime);
    sceneHeading(ctx,17,23,setup.slit?'单缝水波槽':'双源水波槽',pal.ink,pal.indigo);
    const ct=Math.cos(k*time), sn=Math.sin(k*time);
    const ca=Math.cos(orbit.yaw()), sa=Math.sin(orbit.yaw());
    const cp=Math.cos(orbit.pitch()), sp=Math.sin(orbit.pitch());
    const swatches=electricPalette(pal);
    const profileHeight=setup.slit ? 0 : Math.min(83,h*.22);
    const sceneH=h-profileHeight;
    const exaggeration=setup.slit?2:1.55;
    const scale=Math.min((w-34)/(4*Math.abs(ca)+3*Math.abs(sa)),
      (sceneH-(setup.slit?70:56))/((4*Math.abs(sa)+3*Math.abs(ca))*sp+(setup.slit?1.1:.77)*cp));
    const X=(x,z)=>w/2+scale*(x*ca-z*sa);
    const Y=(x,y,z)=>sceneH*.5-scale*((x*sa+z*ca)*sp+y*cp);
    for (let j=0;j<=N;j++) for (let i=0;i<=N;i++) {
      const n=j*stride+i, x=xAt(i), z=zAt(j);
      height[n]=amplitude*(coeff[n*2]*ct+coeff[n*2+1]*sn);
      sx[n]=X(x,z); sy[n]=Y(x,height[n]*exaggeration,z);
      depth[n]=height[n]*exaggeration*sp-(x*sa+z*ca)*cp;
    }
    // 行、列从远到近绘制，旋转过侧面时相应反转顺序。
    const theme = pal.paper + pal.indigo + pal.cyan;
    if (theme !== paletteKey) {
      paletteKey = theme;
      const low = swatches.violet;
      const high = swatches.gold;
      const resting = mixColor(pal.paper,swatches.marker,.48);
      colors = Array.from({length:161},(_,i)=>i<=80 ? mixColor(low,resting,i/80) : mixColor(resting,high,(i-80)/80));
    }
    const corners = [[-2,-1.5],[2,-1.5],[2,1.5],[-2,1.5],[-2,-1.5]];
    const bottom = corners.map(([x,z]) => [X(x,z),Y(x,-.38,z)]);
    strokePath(ctx,bottom,pal.faint,1);
    for (const [x,z] of corners.slice(0,4)) {
      strokePath(ctx,[[X(x,z),Y(x,-.38,z)],[X(x,z),Y(x,0,z)]],pal.faint,1);
    }
    ctx.save();
    for (let j=0;j<=N;j++) for (let i=0;i<=N;i++) {
      const n=j*stride+i;
      const dx=height[n+(i<N?1:0)]-height[n-(i>0?1:0)];
      const dz=height[n+(j<N?stride:0)]-height[n-(j>0?stride:0)];
      tones[n]=80+36*height[n]/amplitude-9*(dx+.55*dz)/amplitude;
    }
    // 将两块实体挡板送入同一深度缓冲，转到侧面时波峰会遮住较远的板面。
    const walls=[];
    if(setup.slit) {
      for(const [i,sign] of [-1,1].entries()) {
        const base=stride*stride+i*8;
        for(let v=0;v<8;v++) {
          const x=(v&1) ? .028 : -.028;
          const z=sign*((v&2)?1.5:setup.width/2);
          const y=(v&4) ? .25 : -.28;
          sx[base+v]=X(x,z);sy[base+v]=Y(x,y,z);
          depth[base+v]=y*sp-(x*sa+z*ca)*cp;
        }
        for(const [corners,color] of [
          [[0,2,6,4],mixColor(pal.paper,pal.graphite,.78)],[[1,3,7,5],mixColor(pal.paper,pal.graphite,.78)],
          [[0,1,5,4],mixColor(pal.paper,swatches.marker,.86)],[[2,3,7,6],mixColor(pal.paper,pal.graphite,.72)],
          [[4,5,7,6],mixColor(pal.paper,swatches.marker,.65)],
        ]) walls.push({indices:corners.map(v=>base+v),rgb:color.match(/\d+/g).map(Number)});
      }
    }
    smooth(ctx,w,Math.ceil(sceneH),sx,sy,depth,tones,stride,colors,setup.slit ? setup.width : null,walls);
    ctx.restore();
    if (setup.slit) {
      const ratio=lam/setup.width;
      st.readout([
        ['时间',fmt(time,2),'t','s','graphite'],['波长',fmt(lam,2),'\\lambda','m','indigo'],
        ['缝宽',fmt(setup.width,2),'a','m','orange'],['缝宽波长比',fmt(1/ratio,2),'a/\\lambda','','green'],
        ['远场首个极小角',ratio>1?'—':fmt(Math.asin(ratio)*180/Math.PI,1),'\\theta_1',ratio>1?'':'°','purple'],
        ['图像判读',ratio>1?'缝宽小于波长，前向半空间内没有第一极小方向。':ratio===1?'缝宽等于波长，第一极小方向位于掠射边界。':'缝后各点的子波相互叠加，缝宽增大时中央波束收窄。'],
      ]);
    } else {
      const bisector = [];
      for (let j=0;j<=N;j++) {
        const n=j*stride+N/2;
        bisector.push([sx[n],sy[n]]);
      }
      strokePath(ctx,bisector,swatches.marker,1.7,[4,3]);
      for (const [x,name,color] of [[-setup.d/2,'S₁',swatches.gold],[setup.d/2,'S₂',swatches.violet]]) {
        const [c,s]=field(x,0,k,setup);
        const y=Y(x,exaggeration*amplitude*(c*ct+s*sn),0);
        const px=X(x,0),side=x<0?-1:1,tx=px+side*16;
        strokePath(ctx,[[px,y],[tx,y-13]],pal.graphite,.9);
        ctx.save();ctx.fillStyle=pal.paper;ctx.globalAlpha=.84;
        ctx.beginPath();ctx.roundRect(tx-12,y-22,24,17,4);ctx.fill();ctx.restore();
        probe(ctx,px,y,color,3.2);label(ctx,name,tx,y-14,pal.ink,'center',13);
      }
      // 剖面直接读取同一列网格的瞬时高度，反相时整条线在零线上。
      const probeRow=Math.round(.72*N), n=probeRow*stride+N/2;
      probe(ctx,sx[n],sy[n],swatches.marker,3.1);
      label(ctx,'P',sx[n]+8,sy[n]-10,pal.ink,'left',13);
      const left=42,right=w-32,zero=sceneH+profileHeight*.51;
      const size=profileHeight*.21;
      const profile=bisector.map((_,j)=>[left+(right-left)*j/N,zero-size*height[j*stride+N/2]/(2*amplitude)]);
      strokePath(ctx,[[14,sceneH],[w-14,sceneH]],pal.rule,.9);
      label(ctx,'中垂线上的瞬时位移',18,sceneH+12,pal.ink,'left',13);
      label(ctx,'y / m',right,sceneH+12,pal.mut,'right',12);
      strokePath(ctx,[[left,zero],[right,zero]],pal.graphite,.9,[3,4]);
      for(const [value,y] of [['0',zero],['0.17',zero-size],['−0.17',zero+size]]) label(ctx,value,left-5,y,pal.mut,'right',10);
      strokePath(ctx,profile,swatches.marker,1.6);
      probe(ctx,...profile[probeRow],swatches.marker,3);
      for(const [z,x] of [['−1.5 m',left],['0', (left+right)/2],['1.5 m',right]]) label(ctx,z,x,h-9,pal.mut,'center',10);
      label(ctx,'P',profile[probeRow][0]+7,profile[probeRow][1]-8,pal.ink,'left',12);
      st.readout([
        ['时间',fmt(time,2),'t','s','graphite'],['波长',fmt(lam,2),'\\lambda','m','indigo'],
        ['源间距',fmt(setup.d,2),'d','m','orange'],['源相位差',fmt(Number(params.phase),0),'\\delta','°','purple'],
        ['中垂线振幅',fmt(2*amplitude*Math.abs(Math.cos(setup.phase/2)),3),'A_P','m','green'],
        ['测点瞬时位移',fmt(height[n],3),'y_P','m','cyan'],
        ['图像判读',params.phase==180?'中垂线上两列波反相，整条线的位移始终为零。':'中垂线上路程相等，合振幅由两源自身的相位差决定。'],
      ]);
    }
    if(setup.slit) plotLegend(ctx,0,w,h-22,[['波谷',swatches.violet],['波峰',swatches.gold],['挡板',pal.graphite]]);
    else plotLegend(ctx,0,w,sceneH-10,[['波谷',swatches.violet],['波峰',swatches.gold],['中垂线',swatches.marker,true]],14);
  }
  return {frame,reset,orbit};
}
