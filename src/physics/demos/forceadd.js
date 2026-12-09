// 分力大小决定可达区间，夹角决定当前合力在区间中的位置。
import { observationPaper, probe, sceneHeading } from './motion-display.js';
import { arrow, clamp, dot, fmt, label, textWidth } from '../gfx.js';

const rad = Math.PI / 180;
const forceText = value => Number(fmt(value, 2)) + ' N';

function segment(ctx, x1, y1, x2, y2, color, width = 1, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}

// 半角形式在等大、接近反向时也能稳定求出很小的合力。
function magnitude(f1, f2, degrees) {
  if (degrees === 180) return Math.abs(f1 - f2);
  return Math.hypot(f1 - f2, 2 * Math.sqrt(f1 * f2) * Math.cos(degrees * rad / 2));
}

function drawForces(ctx, pal, w, h, f1, f2, degrees) {
  sceneHeading(ctx, 17, 24, '共点力的合成', pal.ink, pal.indigo);
  const names = ['F₁ = '+forceText(f1), 'F₂ = '+forceText(f2), '合力', '平衡力'];
  const colors = [pal.indigo, pal.orange, pal.green, pal.purple];
  const max = f1 + f2;
  if (degrees === 0 || degrees === 180) {
    // 共线时平移到四条共用零线和比例尺的轨道，避免短箭头被长箭头遮住。
    const start = 25 + Math.max(...names.map(name => textWidth(ctx, name, 13))), end = w - 20;
    const ox = (start + end) / 2;
    const scale = (end - start) / (2 * max);
    const signedF2 = degrees === 0 ? f2 : -f2;
    const forces = [f1, signedF2, f1 + signedF2, -(f1 + signedF2)];
    segment(ctx, ox, 44, ox, h - 15, pal.graphite, 1, [3, 4]);
    forces.forEach((force, i) => {
      const y = 44 + (i + .5) * (h - 62) / 4;
      label(ctx, names[i], 18, y, colors[i], 'left', 13);
      segment(ctx, start, y, end, y, pal.faint, .6, [2, 5]);
      arrow(ctx, ox, y, ox + scale * force, y, colors[i], 2.8);
      if (force === 0) probe(ctx, ox, y, colors[i], 2.5);
    });
    return;
  }

  const top = 45, bottom = h - 34;
  const ox = w / 2, oy = (top + bottom) / 2;
  const scale = Math.min((w - 40) / (2 * max), (bottom - top) / (2 * f2));
  const a = f1 * scale;
  const bx = f2 * scale * Math.cos(degrees * rad);
  const by = -f2 * scale * Math.sin(degrees * rad);
  const rx = ox + a + bx, ry = oy + by;
  ctx.save();
  ctx.fillStyle = pal.indigo;
  ctx.globalAlpha = .09;
  ctx.beginPath();
  ctx.moveTo(ox, oy); ctx.lineTo(ox+a, oy); ctx.lineTo(rx, ry); ctx.lineTo(ox+bx, ry);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  segment(ctx, ox+a, oy, rx, ry, pal.orange, 1.2, [4, 4]);
  segment(ctx, ox+bx, ry, rx, ry, pal.indigo, 1.2, [4, 4]);
  const radius = Math.min(26, .42 * Math.min(a, f2 * scale));
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(ox, oy, radius, -degrees * rad, 0);
  ctx.stroke();
  ctx.restore();
  arrow(ctx, ox, oy, ox+a, oy, colors[0], 2.7);
  arrow(ctx, ox, oy, ox+bx, ry, colors[1], 2.7);
  arrow(ctx, ox, oy, rx, ry, colors[2], 3);
  arrow(ctx, ox, oy, ox-a-bx, oy-by, colors[3], 1.8);
  probe(ctx, ox, oy, pal.ink, 2.2);
  const widths = names.map(name => textWidth(ctx, name, 12) + 14);
  const total = widths.reduce((sum, width) => sum + width, 0);
  const gap = clamp((w - total - 20) / 3, 2, 16);
  let x = (w - total - gap*3) / 2;
  names.forEach((name, i) => {
    segment(ctx, x, h-12, x+10, h-12, colors[i], 2.4);
    label(ctx, name, x+14, h-12, colors[i], 'left', 12);
    x += widths[i] + gap;
  });
}

function drawCurve(ctx, pal, left, top, w, h, f1, f2, degrees, current) {
  sceneHeading(ctx, left+17, top+24, '合力随夹角变化', pal.ink, pal.green);
  const x0 = left + 44, x1 = left + w - 28;
  const y0 = top + h - 28, y1 = top + 53;
  const max = f1 + f2;
  const X = angle => x0 + (x1-x0) * angle / 180;
  const Y = force => y0 - (y0-y1) * force / max;
  for (const tick of [0, max / 2, max]) {
    const y = Y(tick);
    segment(ctx, x0-3, y, x1, y, pal.faint, .8, [3, 5]);
    label(ctx, String(tick), x0-7, y, pal.mut, 'right', 11);
  }
  arrow(ctx, x0, y0, x1+13, y0, pal.graphite, 1);
  arrow(ctx, x0, y0, x0, y1-13, pal.graphite, 1);
  label(ctx, 'F / N', x0+9, y1-10, pal.mut, 'left', 11);
  for (const tick of [0, 90, 180]) {
    const x = X(tick);
    segment(ctx, x, y0, x, y0+3, pal.graphite);
    label(ctx, tick+'°', x, y0+13, pal.mut, 'center', 11);
  }
  ctx.save();
  ctx.strokeStyle = pal.green;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let angle = 0; angle <= 180; angle += 2) {
    const y = Y(magnitude(f1, f2, angle));
    if (angle === 0) ctx.moveTo(x0, y);
    else ctx.lineTo(X(angle), y);
  }
  ctx.stroke();
  ctx.restore();
  const x = X(degrees), y = Y(current);
  segment(ctx, x, y, x, y0, pal.green, 1, [3, 4]);
  segment(ctx, x0, y, x, y, pal.green, 1, [3, 4]);
  dot(ctx, x0, y1, 2.4, pal.green);
  dot(ctx, x1, Y(Math.abs(f1-f2)), 2.4, pal.green);
  probe(ctx, x, y, pal.green, 3.2);
}

function drawRange(ctx, pal, w, h, min, max, current) {
  const left = 23, right = w-23, y = h-42;
  sceneHeading(ctx, 17, y-33, '合力可达范围', pal.ink, pal.green);
  label(ctx, '当前  '+forceText(current), right, y-33, pal.green, 'right', 14);
  const x = left + (right-left) * (current-min) / (max-min);
  segment(ctx, left, y, right, y, pal.green, 2);
  for (const edge of [left, right]) {
    segment(ctx, edge, y-5, edge, y+5, pal.green, 2);
  }
  probe(ctx, x, y, pal.green, 3.5);
  label(ctx, '反向最小  '+forceText(min), left, y+21, pal.ink, 'left', 13);
  label(ctx, '同向最大  '+forceText(max), right, y+21, pal.ink, 'right', 13);
}

export function create(st) {
  function frame(dt, skyTime) {
    const {ctx, pal, w, h, params} = st;
    if (!w || !h) return;
    const f1 = clamp(Number(params.F1) || 6, 1, 10);
    const f2 = clamp(Number(params.F2) || 4, 1, 10);
    const degrees = Number.isFinite(Number(params.th)) ? clamp(Number(params.th), 0, 180) : 60;
    const min = Math.abs(f1-f2), max = f1+f2;
    const current = magnitude(f1, f2, degrees);
    const fy = degrees === 180 ? 0 : f2*Math.sin(degrees*rad);
    const angle = Math.atan2(fy, f1 + f2*Math.cos(degrees*rad)) / rad;
    ctx.clearRect(0, 0, w, h);
    observationPaper(ctx, w, h, pal, true, skyTime);
    const stacked = w < 600;
    const plotH = h-97;
    const sceneH = stacked ? plotH*.51 : plotH;
    const sceneW = stacked ? w : w*.52;
    drawForces(ctx, pal, sceneW, sceneH, f1, f2, degrees);
    if (stacked) drawCurve(ctx, pal, 0, sceneH, w, plotH-sceneH, f1, f2, degrees, current);
    else drawCurve(ctx, pal, sceneW, 0, w-sceneW, plotH, f1, f2, degrees, current);
    segment(ctx, 18, plotH+4, w-18, plotH+4, pal.faint, .8);
    drawRange(ctx, pal, w, h, min, max, current);

    let verdict = '分力大小固定时，夹角越大，合力越小。';
    if (degrees === 0) verdict = '两力同向，合力达到两力之和。';
    if (degrees === 180) verdict = current === 0
      ? '两力等大反向，合力为零，合力方向无定义。'
      : '两力反向，合力等于两力之差的绝对值，方向与较大的分力相同。';
    st.readout([
      ['最小合力', fmt(min, 2), 'F_{\\min}', 'N', 'green'],
      ['合力', fmt(current, 2), 'F', 'N', 'green'],
      ['最大合力', fmt(max, 2), 'F_{\\max}', 'N', 'green'],
      ['夹角', fmt(degrees, 0), '\\theta', '°', 'orange'],
      ['合力偏角', current ? fmt(angle, 1) : '—', '\\alpha', current ? '°' : '', 'green'],
      ['平衡力大小', fmt(current, 2), 'F_3', 'N', 'purple'],
      ['图像判读', verdict],
    ]);
  }
  return {frame};
}
