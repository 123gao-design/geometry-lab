// 含电荷连线的半平面坐标 (x, ρ)。单位为 m、μC、kV，所以 kQ/r 的系数为 9。
const samples = 100;
const tolerance = 1e-9;

function sphere(center, radius) {
  return Array.from({length:samples+1}, (_,i)=>{
    const angle=Math.PI*i/samples;
    return [center-radius*Math.cos(angle),radius*Math.sin(angle)];
  });
}

export function potentialAt(x,rho,q1,q2,d) {
  const left = q2 ? -d/2 : 0;
  const term = (q,r) => q ? 9*q/r : 0;
  return term(q1,Math.hypot(x-left,rho)) + term(q2,Math.hypot(x-d/2,rho));
}

// 返回所有互相分离的母线。每条母线绕电荷轴旋转就是相应的等势面。
export function levelSet(q1,q2,d,V) {
  if (!q1 && !q2) return {kind:V===0?'all':'empty',curves:[]};
  if (!q2) {
    const radius = 9*q1/V;
    return V && radius>0 ? {kind:'sphere',curves:[sphere(0,radius)]} : {kind:'empty',curves:[]};
  }
  const a=d/2;
  if (V===0) {
    if (q1*q2>0) return {kind:'empty',curves:[]};
    const k=Math.abs(q1/q2);
    if (k===1) return {kind:'plane',curves:[]};
    const center=-a*(1+k*k)/(1-k*k), radius=d*k/Math.abs(1-k*k);
    return {kind:'sphere',curves:[sphere(center,radius)]};
  }

  // 在轴的三个区间内解除 |x±a| 的绝对值。轴上交点是截线的端点。
  const A=V/9, breaks=[0];
  for (const [leftSign,rightSign,lo,hi] of [[-1,-1,-Infinity,-a],[1,-1,-a,a],[1,1,a,Infinity]]) {
    const B=-(q1*leftSign+q2*rightSign);
    const C=-A*a*a+a*(q1*leftSign-q2*rightSign);
    const disc=B*B-4*A*C;
    if (disc < -tolerance) continue;
    const delta=Math.sqrt(Math.max(0,disc));
    for (const x of [(-B-delta)/(2*A),(-B+delta)/(2*A)]) {
      if (x>lo && x<hi) breaks.push(Math.abs(x+a));
    }
  }
  const pole=q1/A;
  if (pole>0) breaks.push(pole);
  const ends=breaks.sort((x,y)=>x-y).filter((x,i,arr)=>!i || x-arr[i-1]>tolerance);
  const curves=[];
  // 由指定电势反解 r₂，再由两球交圈的位置恢复 x 和 ρ。
  const distance2 = r1=>q2*r1/(A*r1-q1);
  for (let i=1;i<ends.length;i++) {
    const lo=ends[i-1], hi=ends[i], mid=(lo+hi)/2, r2=distance2(mid);
    if (!(r2>0 && mid+r2>d && Math.abs(mid-r2)<d)) continue;
    const curve=Array.from({length:samples+1},(_,j)=>{
      const r1=lo+(hi-lo)*(1-Math.cos(Math.PI*j/samples))/2;
      const r2=distance2(r1), x=(r1*r1-r2*r2)/(2*d);
      return [x,j===0 || j===samples ? 0 : Math.sqrt(Math.max(0,r1*r1-(x+a)**2))];
    });
    curves.push(curve);
  }
  return {kind:curves.length?'surface':'empty',curves};
}
