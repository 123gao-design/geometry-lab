// 两张运动学图共用的观测纸、曲线图例与无描边探针。图元直接进入画布，截图也能保留。
import { paperStars } from '../../lib/paper-stars.js';
import { KAI_FONT, label, textWidth } from '../gfx.js';

// 光带共用平缓的衰减包络；余弦过渡让每道峰谷的两侧自然接合。
const ringStops = Array.from({length: 41}, (_, i) => {
  const r = i / 40;
  const fade = (1 + Math.cos(Math.PI * r)) / 2;
  const strength = fade * (.76 + .24 * Math.cos(6 * Math.PI * r));
  return [r, strength];
});

export function observationPaper(ctx, w, h, pal, rings = false, skyTime = null) {
  ctx.save();
  if (rings) {
    const cx = w * .42, cy = h * .48, radius = Math.max(w * .78, h * .75);
    const ink = parseInt(pal.indigo.slice(1), 16);
    const rgb = [ink >> 16, (ink >> 8) & 255, ink & 255];
    const paper = parseInt(pal.paper.slice(1), 16);
    const luminance = .2126 * (paper >> 16) + .7152 * ((paper >> 8) & 255) + .0722 * (paper & 255);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, .80);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
    for (const [r, strength] of ringStops) glow.addColorStop(r, 'rgba(' + rgb.join(',') + ',' + strength + ')');
    ctx.fillStyle = glow;
    ctx.globalAlpha = luminance > 145 ? .052 : .095;
    ctx.fillRect(-cx, -cy / .80, w, h / .80);
    ctx.restore();
    // 星点固定在纸面上，各组错峰呼吸。实验暂停时仍使用真实时钟。
    ctx.fillStyle = pal.ink;
    for (const [i, [x, y, size]] of paperStars.entries()) {
      const pulse = skyTime == null ? .5 : (1 - Math.cos(skyTime * Math.PI / 3 + (i % 3) * 2 * Math.PI / 3)) / 2;
      const r = size * (.9 + .45 * pulse);
      ctx.globalAlpha = (luminance > 145 ? .30 : .52) * (.48 + .52 * pulse);
      ctx.beginPath();
      ctx.arc(w*x, h*y, r, 0, 2*Math.PI);
      ctx.fill();
      ctx.globalAlpha *= .18;
      ctx.beginPath();
      ctx.arc(w*x, h*y, 2*r, 0, 2*Math.PI);
      ctx.fill();
    }
  } else {
    const wash = ctx.createRadialGradient(w * .32, h * .34, 0, w * .32, h * .34, w * .85);
    wash.addColorStop(0, pal.indigo);
    wash.addColorStop(1, pal.paper);
    ctx.globalAlpha = .10;
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = pal.graphite;
    ctx.globalAlpha = .35;
    for (const [x, y] of [[.09,.13],[.32,.07],[.65,.15],[.93,.08],[.18,.46],[.84,.52],[.51,.88],[.11,.93]]) {
      ctx.fillRect(w*x, h*y, 1.2, 1.2);
    }
  }
  ctx.globalAlpha = .55;
  ctx.strokeStyle = pal.graphite;
  ctx.lineWidth = .8;
  ctx.setLineDash([5, 6]);
  ctx.beginPath();
  ctx.roundRect(5, 5, w-10, h-10, 13);
  ctx.stroke();
  ctx.restore();
}

export function probe(ctx, x, y, color, core = 3.5) {
  ctx.save();
  ctx.fillStyle = color;
  for (const [radius, alpha] of [[core+4.5,.10],[core+2.1,.21],[core,1]]) {
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(x,y,radius,0,2*Math.PI);
    ctx.fill();
  }
  ctx.restore();
}

export function distinctProbes(ctx, points) {
  // 当前读数排在固定标记之后，重合时保留当前读数的颜色。
  for (let i = 0; i < points.length; i++) {
    const [x, y, color, radius] = points[i];
    if (points.slice(i+1).some(([u,v]) => Math.hypot(x-u,y-v) < 3)) continue;
    probe(ctx, x, y, color, radius);
  }
}

export function legend(ctx, w, y, entries, family = ctx.chineseFont) {
  const previous = ctx.chineseFont;
  ctx.chineseFont = family;
  plotLegend(ctx, 0, w, y, entries, 13);
  ctx.chineseFont = previous;
}

export function sceneHeading(ctx, x, y, text, color, band) {
  if (band) {
    label(ctx,text,x+9,y,color,'left',16,{ chineseFont: KAI_FONT, band });
    return;
  }
  ctx.save();
  ctx.fillStyle = color;
  ctx.fillRect(x,y-5,2,10);
  ctx.restore();
  label(ctx,text,x+9,y,color,'left',13);
}

// 装置和测量图各有自己的坐标范围。窄屏沿用同一套绘图代码，把第二幅放到下方。
// 双栏旧图使用同一张坐标纸的百分比。窄屏把两块原坐标区移到上下两行，
// 不改变量尺、图中字号或动画速度。标签命中区与实际图元一起平移。
export function stackedPanels(st, split, sceneTitle, chartTitle) {
  const stacked = split > 0 && st.w < 620;
  const w = stacked ? st.w / Math.max(split, 1-split) : st.w;
  const rowHeight = stacked ? st.h / 2 : st.h;
  const headingHeight = split ? 30 : 0;
  const h = rowHeight - headingHeight;
  const ctx = st.ctx;
  let active = false;
  function close() {
    if (!active) return;
    ctx.restore();
    ctx.labelShift = null;
    ctx.panelEdges = null;
    active = false;
  }
  function show(second) {
    if (!split) return;
    close();
    const x = stacked ? (second ? (st.w-w*(1-split))/2-w*split : (st.w-w*split)/2) : 0;
    const rowTop = stacked && second ? rowHeight : 0;
    const left = second && !stacked ? st.w*split : 0;
    const width = stacked ? st.w : st.w*(second ? 1-split : split);
    sceneHeading(ctx,left+14,rowTop+20,second ? chartTitle : sceneTitle,st.pal.ink,second ? st.pal.green : st.pal.indigo);
    ctx.save();
    ctx.beginPath(); ctx.rect(left,rowTop+headingHeight,width,h); ctx.clip();
    ctx.translate(x,rowTop+headingHeight);
    ctx.labelShift = [x,rowTop+headingHeight];
    ctx.panelEdges = [left-x,left+width-x];
    active = true;
  }
  return {w,h, scene: () => show(false), chart: () => show(true), close};
}

export function pairedPlots(ctx, w, h, pal, sceneTitle, chartTitle) {
  const stacked = w < 600;
  const sceneW = stacked ? w : w * .50;
  const sceneH = stacked ? h * .47 : h;
  const left = stacked ? 42 : sceneW + 32;
  const top = stacked ? sceneH + 41 : 49;
  const chart = { x: left, y: top, w: w-left-24, h: h-top-36 };
  sceneHeading(ctx, 18, 23, sceneTitle, pal.ink, pal.indigo);
  sceneHeading(ctx, left, top-23, chartTitle, pal.ink, pal.green);
  return { sceneW, sceneH, chart };
}

// 在指定子图内居中排布图例，窄屏时逐行居中。
export function plotLegend(ctx, x, width, bottom, items, fontSize = 12) {
  const rows = [[]];
  let used = 0;
  for (const [name, color, dashed] of items) {
    const size = 17 + textWidth(ctx, name, fontSize);
    if (used && used + 10 + size > width - 18) {
      rows.push([]);
      used = 0;
    }
    rows.at(-1).push({name, color, dashed, size});
    used += (used ? 10 : 0) + size;
  }
  rows.forEach((row, i) => {
    let left = x + (width - row.reduce((n, item) => n + item.size, 0) - (row.length-1)*10) / 2;
    const y = bottom - (rows.length-1-i)*(fontSize+6);
    for (const {name, color, dashed, size} of row) {
      strokePath(ctx, [[left,y], [left+12,y]], color, 2, Array.isArray(dashed) ? dashed : dashed ? [3, 3] : []);
      label(ctx, name, left+16, y, color, 'left', fontSize, { fixed: true });
      left += size + 10;
    }
  });
}

export function strokePath(ctx, points, color, width = 1, dash = []) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.stroke();
  ctx.restore();
}
