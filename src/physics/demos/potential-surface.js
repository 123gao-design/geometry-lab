import { electricPalette } from './electric-display.js';
import { clamp, fmt, label } from '../gfx.js';
import { observationPaper, probe, strokePath } from './motion-display.js';
import { makeOrbit } from './orbit.js';

const halfGap = .18, sampleHeight = .05, extent = .42;
const tau = 2 * Math.PI;
const fromLeft = (x, z) => 9 / Math.hypot(x + halfGap, z, sampleHeight);
// 距离用 m，电荷用 μC，电势用 kV。以无穷远处为零，右电荷与左电荷等量异号。
const unitV = (x, z) => fromLeft(x, z) - fromLeft(-x, z);
const worldPoint = (x, z) => [x, z, unitV(x, z)];
const section = Array.from({ length: 201 }, (_, i) => worldPoint(extent * (i / 100 - 1), 0));

function surfaceLines() {
  const lines = [];
  // 在 1 μC 场中沿射线反求指定电势的等高圈。换电荷量只改变高度。
  for (const fraction of [.035, .075, .135, .22, .34, .49, .65, .81, .94]) {
    const level = unitV(-halfGap, 0) * fraction;
    const ring = [];
    for (let i = 0; i <= 144; i++) {
      const angle = tau * i / 144, dx = Math.cos(angle), dz = Math.sin(angle);
      let lo = 0, hi = 2;
      for (let n = 0; n < 22; n++) {
        const mid = (lo + hi) / 2;
        if (unitV(-halfGap + mid * dx, mid * dz) > level) lo = mid;
        else hi = mid;
      }
      ring.push(worldPoint(-halfGap + hi * dx, hi * dz));
    }
    lines.push(ring, ring.map(([x,z,v]) => [-x,z,-v]));
  }
  // 双极坐标的一族圆弧串联各等高圈，作为经线表现坡面的曲率。
  for (let j = 0; j < 16; j++) {
    const angle = tau * (j + .5) / 16;
    const line = [];
    for (let i = -110; i <= 110; i++) {
      const u = i * .065, den = Math.cosh(u) - Math.cos(angle);
      line.push(worldPoint(halfGap * Math.sinh(u) / den, halfGap * Math.sin(angle) / den));
    }
    lines.push(line);
  }
  return lines;
}
const mesh = surfaceLines();
// 细格提供连续的坡面纹理，较亮的弧线仍是主要的读图线索。
const fineMesh = [];
for (let i = -26; i <= 26; i++) {
  const offset = i * .021;
  const xs = [], zs = [];
  for (let j = -60; j <= 60; j++) {
    xs.push(worldPoint(j * .01, offset));
    zs.push(worldPoint(offset, j * .01));
  }
  fineMesh.push(xs, zs);
}

function glow(ctx, x, y, radius, color, alpha) {
  const wash = ctx.createRadialGradient(x, y, 0, x, y, radius);
  wash.addColorStop(0, color);
  wash.addColorStop(1, 'transparent');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = wash;
  ctx.fillRect(x-radius, y-radius, 2*radius, 2*radius);
  ctx.restore();
}

export function create(st) {
  const orbit = makeOrbit({ yaw: -.22, pitch: .52, ylim: Math.PI * 2, pmin: .14, pmax: 1.35 });
  let time = 0, key = '', paths = [], trace = [], profile, current;
  function frame(dt, skyTime) {
    const { ctx, w, h, pal, params } = st;
    if (!w || !h) return;
    time += dt;
    const q = Number(params.Q);
    const x = params.mode === 'scan' ? extent * Math.sin(.65 * time) : Number(params.x);
    const v1 = q * fromLeft(x, 0), v2 = -q * fromLeft(-x, 0), v = v1 + v2;
    const colors = electricPalette(pal);
    const tone = voltage => voltage > 0 ? colors.gold : voltage < 0 ? colors.violet : colors.grid;
    const sceneH = h - Math.min(126, h * .28);
    const sx = Math.min((w - 28) / 1.08, (sceneH - 32) * 2.4);
    const sy = Math.min(sx, (sceneH - 28) / .80);
    const cx = w / 2, cy = sceneH * .51;
    function screen([x,z,unit]) {
      const [u,y] = orbit.proj(x, unit * q * .00045, z);
      return [cx + sx * u, cy - sy * y];
    }

    const nextKey = [w,h,q,orbit.yaw(),orbit.pitch()].join('/');
    if (key !== nextKey) {
      key = nextKey;
      // 同色、同透明度的线段合并成路径。暂停或移动测点时复用投影。
      const bands = new Map();
      const addLine = (line, fine) => {
        let prev = line[0], a = screen(prev);
        for (let i = 1; i < line.length; i++) {
          const p = line[i], b = screen(p);
          const edge = Math.hypot((prev[0]+p[0])/1.14, (prev[1]+p[1])/.83);
          const opacity = Math.round(8 * clamp((1-edge)/.42, 0, 1));
          if (opacity) {
            const sign = Math.sign(q * (prev[2]+p[2]));
            const id = (fine ? 64 : 0) + sign * 16 + opacity;
            if (!bands.has(id)) bands.set(id, { path: new Path2D(), sign, opacity, fine });
            const path = bands.get(id).path;
            path.moveTo(...a); path.lineTo(...b);
          }
          prev = p; a = b;
        }
      };
      for (const line of fineMesh) addLine(line, true);
      if (q) for (const line of mesh) addLine(line, false);
      paths = [...bands.values()];
      trace = section.map(screen);
    }

    ctx.clearRect(0, 0, w, h);
    observationPaper(ctx, w, h, pal, true, skyTime);
    ctx.save();
    ctx.beginPath(); ctx.rect(6,7,w-12,sceneH-8); ctx.clip();
    const sources = [-halfGap,halfGap].map(source => screen(worldPoint(source,0)));
    if (q) {
      for (const [i,[px,py]] of sources.entries()) {
        const color = tone(i ? -q : q);
        glow(ctx, px, py, Math.min(w*.15,sceneH*.38), color, .12);
        glow(ctx, px, py, 17, color, .24);
      }
    }
    ctx.lineWidth = .92;
    ctx.lineCap = 'round';
    for (const { path, sign, opacity, fine } of paths) {
      ctx.lineWidth = fine ? .58 : .92;
      ctx.globalAlpha = opacity / 8 * (fine ? (q ? .13 : .42) : .79);
      ctx.strokeStyle = tone(sign);
      ctx.stroke(path);
    }
    ctx.globalAlpha = .58;
    strokePath(ctx, trace, colors.marker, 1, [3,4]);
    ctx.globalAlpha = 1;
    if (q) {
      sources.forEach(([px,py], i) => {
        const positive = (i ? -q : q) > 0, color = tone(i ? -q : q);
        probe(ctx, px, py, color, 2.3);
        // 同向的引线会在侧视时叠合，分别向峰的上方、井的下方引出。
        const side = px < cx ? -1 : 1;
        const tx = clamp(px + side * 38, 48, w-48);
        const ty = clamp(py + (positive ? -31 : 31), 20, sceneH-17);
        strokePath(ctx, [[px,py],[tx,ty],[tx+side*8,ty]], color, .85);
        label(ctx, positive ? '正势峰' : '负势井', tx, ty + (positive ? -9 : 10), color, 'center', 13);
      });
    }
    current = screen(worldPoint(x,0));
    probe(ctx, ...current, colors.marker, 4);
    label(ctx, 'P', current[0]+9, current[1]-10, colors.marker, 'left', 13);
    ctx.restore();

    // 全宽的薄剖面给主图留出空间，也让触屏可以从任意横坐标取样。
    const left = 48, right = w-36, top = sceneH+27, bottom = h-24;
    const zeroY = (bottom+top)/2;
    const range = Math.max(10, Math.ceil(Math.abs(q)*unitV(-halfGap,0)/25)*25);
    const X = xx => left + (xx+extent)/(2*extent)*(right-left);
    const Y = voltage => zeroY - voltage/range*(bottom-top)/2;
    profile = { left, right, top: sceneH, bottom: h-5 };
    strokePath(ctx, [[15,sceneH],[w-15,sceneH]],pal.rule,.9);
    label(ctx,'沿连线方向的电势剖面',17,sceneH+14,pal.ink,'left',13);
    label(ctx,'V / kV',right,sceneH+14,pal.mut,'right',12);
    strokePath(ctx, [[left,zeroY],[right,zeroY]],pal.graphite,.75);
    label(ctx,'0',left-6,zeroY,pal.mut,'right',11);
    label(ctx,fmt(range,0),left-6,top,pal.mut,'right',11);
    label(ctx,'−'+fmt(range,0),left-6,bottom,pal.mut,'right',11);
    for (const xx of [-.4,0,.4]) label(ctx,fmt(xx,1)+' m',X(xx),bottom+12,pal.mut,'center',11);
    const points = section.map(([xx,,unit])=>[X(xx),Y(q*unit)]);
    const middle = (points.length-1)/2;
    strokePath(ctx,points.slice(0,middle+1),tone(q),1.7);
    strokePath(ctx,points.slice(middle),tone(-q),1.7);
    strokePath(ctx,[[X(x),zeroY],[X(x),Y(v)]],colors.marker,.9,[3,3]);
    probe(ctx,X(x),Y(v),colors.marker,3.5);
    st.readout([
      ['测点横坐标', fmt(x, 2), 'x_P', 'm', 'green'],
      ['左电荷贡献', fmt(v1, 1), 'V_1', 'kV', q < 0 ? 'purple' : 'orange'],
      ['右电荷贡献', fmt(v2, 1), 'V_2', 'kV', q < 0 ? 'orange' : 'purple'],
      ['合电势', fmt(v, 1), 'V_P', 'kV', 'green'],
      ['测点判读', q === 0 ? '两场源均为零，整个取样平面电势相同。' : Math.abs(x) < 1e-9
        ? '测点到两电荷等距，两项电势相消。此处电场仍从正电荷一侧指向负电荷一侧。'
        : v > 0 ? '测点离正电荷较近，正电势贡献较大。' : '测点离负电荷较近，负电势贡献的绝对值较大。'],
    ]);
  }

  function beginDrag(p) {
    if (st.params.mode !== 'manual' || !profile) return;
    const setX = xx => { st.params.x = Math.round(100 * clamp(xx,-extent,extent))/100; };
    if (p.y >= profile.top && p.y <= profile.bottom) {
      const move = ({ x }) => setX(((x-profile.left)/(profile.right-profile.left)*2-1)*extent);
      move(p);
      return move;
    }
    if (Math.hypot(p.x-current[0],p.y-current[1]) > 15) return;
    return ({x,y}) => {
      let best = Infinity, sample = 0;
      trace.forEach(([px,py], i) => {
        const distance = (px-x)**2 + (py-y)**2;
        if (distance < best) { best = distance; sample = i; }
      });
      setX(section[sample][0]);
    };
  }
  return { frame, orbit, beginDrag, reset() { time = 0; } };
}
