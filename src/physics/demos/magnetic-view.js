import { strokePath } from './motion-display.js';

// 先在世界坐标中给出角所在平面的单位圆，再投影。转动相机不会改变物理夹角。
export function drawAngle(ctx, pointAtAngle, angle, color) {
  if (Math.abs(angle)<1e-8) return;
  const steps=Math.max(4,Math.ceil(Math.abs(angle)*18));
  const points=Array.from({length:steps+1},(_,i)=>pointAtAngle(angle*i/steps));
  strokePath(ctx,points,color,1.7);
}

export function projector(orbit, width, height, extent) {
  const ca=Math.cos(orbit.yaw()), sa=Math.sin(orbit.yaw());
  const cp=Math.cos(orbit.pitch()), sp=Math.sin(orbit.pitch());
  const [ex,ey,ez]=extent;
  const halfWidth=Math.abs(ca)*ex+Math.abs(sa)*ez;
  const halfHeight=Math.abs(cp)*ey+Math.abs(sp)*(Math.abs(sa)*ex+Math.abs(ca)*ez);
  const scale=Math.min((width-54)/(2*halfWidth),(height-76)/(2*halfHeight));
  return (x,y,z)=>[width*.5+scale*(ca*x-sa*z),
    height*.49-scale*(cp*y-sp*(sa*x+ca*z))];
}
