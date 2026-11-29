// Sample the visible ink only. Keeping the mask small also bounds the cost on high-DPI screens.
const transitions = new WeakMap();
const noTransition = () => {};
const geometry = 'path,polyline,polygon,line,circle,ellipse,rect';
const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce), print').matches;

function visibleBox(root) {
  const r = root.getBoundingClientRect();
  const x = Math.max(0, r.left), y = Math.max(0, r.top);
  return { x, y, w: Math.min(innerWidth, r.right) - x, h: Math.min(innerHeight, r.bottom) - y };
}

function shapePath(el) {
  const path = new Path2D();
  const n = key => el[key].baseVal.value;
  switch (el.localName) {
    case 'path': return new Path2D(el.getAttribute('d') || '');
    case 'line': path.moveTo(n('x1'), n('y1')); path.lineTo(n('x2'), n('y2')); break;
    case 'rect': path.rect(n('x'), n('y'), n('width'), n('height')); break;
    case 'circle': path.arc(n('cx'), n('cy'), n('r'), 0, Math.PI * 2); break;
    case 'ellipse': path.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, Math.PI * 2); break;
    default:
      for (let i = 0; i < el.points.numberOfItems; i++) {
        const p = el.points.getItem(i);
        path.lineTo(p.x, p.y);
      }
      if (el.localName === 'polygon') path.closePath();
  }
  return path;
}

function drawGeometry(ctx, svg, box, scale) {
  let count = 0;
  for (const el of svg.querySelectorAll(geometry)) {
    if (el.closest('defs,clipPath,mask,symbol,[display="none"],[visibility="hidden"],[opacity="0"]')) continue;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility !== 'visible' || +style.opacity < .28) continue;
    const stroke = style.stroke !== 'none' && !style.stroke.startsWith('url(') && +style.strokeOpacity > .25;
    const fill = style.fill !== 'none' && !style.fill.startsWith('url(') && +style.fillOpacity > .25;
    if (!stroke && !fill) continue;
    const m = el.getScreenCTM();
    if (!m) continue;
    if (el.localName === 'rect' && el.width.baseVal.value * Math.abs(m.a) > box.w * .4) continue;
    ctx.setTransform(scale*m.a, scale*m.b, scale*m.c, scale*m.d, scale*(m.e-box.x), scale*(m.f-box.y));
    const path = shapePath(el);
    if (fill) { ctx.fillStyle = style.fill; ctx.fill(path); }
    if (stroke) {
      ctx.strokeStyle = style.stroke;
      ctx.lineWidth = Math.max(parseFloat(style.strokeWidth) || 1, 1 / (scale * (Math.hypot(m.a,m.b) || 1)));
      ctx.stroke(path);
    }
    if (++count >= 240) break;
  }
}

function drawText(ctx, root, box, scale, limit, page = false) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (node.nodeType === Node.TEXT_NODE) return NodeFilter.FILTER_ACCEPT;
      if (node.matches('defs,mask,clipPath,symbol,math,script,style,[hidden],.katex-mathml,[aria-hidden="true"]:not(.katex-html)')) return NodeFilter.FILTER_REJECT;
      if (page && node.matches('.chaptabs,.chapnav,.toc')) return NodeFilter.FILTER_REJECT;
      if (node.localName === 'svg') {
        const r = node.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < box.y || r.top > box.y + box.h) return NodeFilter.FILTER_REJECT;
      }
      if (node.matches('section,article,aside,nav,header,figure,p,h1,h2,h3,li,.set-row,.set-card')) {
        const r = node.getBoundingClientRect();
        if (r.height && (r.bottom < box.y || r.top > box.y + box.h)) return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_SKIP;
    },
  });
  const range = document.createRange();
  let painted = 0;
  ctx.setTransform(scale, 0, 0, scale, -box.x * scale, -box.y * scale);
  ctx.textBaseline = 'middle';
  function paintRun(node, start, end) {
    range.setStart(node, start); range.setEnd(node, end);
    const runs = range.getClientRects();
    if (!runs.length) return;
    if (runs.length > 1 && end - start > 1) {
      if (page) {
        const mid = start + Math.floor((end - start) / 2);
        paintRun(node, start, mid);
        paintRun(node, mid, end);
      }
      return;
    }
    const r = runs[0];
    if (!r.width || r.bottom < box.y || r.top > box.y + box.h) return;
    const text = node.data.slice(start, end);
    if (!text.trim()) return;
    ctx.fillText(text, r.x, r.y + r.height * .5, r.width);
    painted++;
  }

  for (let node; (node = walker.nextNode()) && painted < limit;) {
    const parent = node.parentElement;
    if (!parent || !node.data.trim()) continue;
    range.selectNodeContents(node);
    const rect = range.getBoundingClientRect();
    if (!rect.width || rect.bottom < box.y || rect.top > box.y + box.h || rect.right < box.x || rect.left > box.x + box.w) continue;
    const style = getComputedStyle(parent);
    if (style.visibility !== 'visible') continue;
    ctx.fillStyle = style.color;
    ctx.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
    // Short runs preserve line breaks and indentation from the real typeset page.
    for (let start = 0; start < node.length && painted < limit; start += 10) {
      const end = Math.min(start + 10, node.length);
      paintRun(node, start, end);
    }
  }
  return painted;
}

function capture(root, page) {
  if (page) root = root.querySelector('.chapmain') || root;
  const box = visibleBox(root);
  if (box.w < 4 || box.h < 4) return null;
  const scale = page ? Math.min(1, 880 / box.w, 600 / box.h) : Math.min(.8, 480 / box.w, 320 / box.h);
  const mask = document.createElement('canvas');
  mask.width = Math.ceil(box.w * scale); mask.height = Math.ceil(box.h * scale);
  const ctx = mask.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  // Reserve the page mask for glyphs. A diagram supplies the outline on a text-free page.
  if (!page || !drawText(ctx, root, box, scale, 240, true)) {
    const svgs = root.localName === 'svg' ? [root] : root.querySelectorAll('svg');
    for (const svg of svgs) {
      if (svg.closest('defs,.katex,.diagram-backdrop,[aria-hidden="true"]')) continue;
      const r = svg.getBoundingClientRect();
      if (r.width > 30 && r.height > 15 && r.bottom > box.y && r.top < box.y + box.h) drawGeometry(ctx, svg, box, scale);
    }
    if (!page) drawText(ctx, root, box, scale, 32);
  }
  const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const ink = [];
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 75) ink.push(i >> 2);
  const budget = page ? Math.min(3400, 980 + Math.round(box.w * box.h / 290)) : 285;
  const points = [], n = Math.min(budget, ink.length);
  for (let i = 0; i < n; i++) {
    const pos = ink[Math.floor((i + .5) * ink.length / n)], k = pos * 4;
    points.push({ x: box.x + (pos % mask.width + .5)/scale, y: box.y + (Math.floor(pos/mask.width) + .5)/scale,
      color: page ? null : 'rgb(' + pixels[k] + ',' + pixels[k+1] + ',' + pixels[k+2] + ')' });
  }
  return { box, mask, points, root };
}

// Sample the gaps in both text layouts once, before the first animation frame.
function pageDust(motes, field) {
  const cell = 14;
  const cols = Math.ceil(field.w / cell), rows = Math.ceil(field.h / cell);
  const occupied = new Uint8Array(cols * rows);
  for (const { from, to } of motes) {
    for (const point of [from, to]) {
      const col = Math.floor((point.x - field.x) / cell);
      const row = Math.floor((point.y - field.y) / cell);
      if (col >= 0 && col < cols && row >= 0 && row < rows) occupied[row * cols + col] = 1;
    }
  }
  let seed = 92317;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const dust = [];
  const spacing = Math.max(30, Math.sqrt(field.w * field.h / 1000));
  for (let top = 0; top < field.h; top += spacing) {
    for (let left = 0; left < field.w; left += spacing) {
      const x = left + (.12 + random() * .76) * Math.min(spacing, field.w - left);
      const y = top + (.12 + random() * .76) * Math.min(spacing, field.h - top);
      if (occupied[Math.floor(y / cell) * cols + Math.floor(x / cell)]) continue;
      dust.push({ x: field.x + x, y: field.y + y,
        dx: 12 * (x / field.w - .5) + (random() - .5) * 5,
        dy: 12 * (y / field.h - .5) + (random() - .5) * 5 });
    }
  }
  return dust;
}

// The text releases over 120 ms, hangs for 64 ms, then gathers over the next 104 ms.
function pageParticlePainter(ctx, motes, root, sourceBox, field) {
  const dust = pageDust(motes, field);
  const theme = getComputedStyle(root);
  const colors = ['--ink', '--blue'].map(name => theme.getPropertyValue(name).trim() || theme.color);
  const groups = [[], []];
  const centerX = sourceBox.x + sourceBox.w / 2;
  const centerY = sourceBox.y + sourceBox.h / 2;
  const maxRay = Math.min(48, sourceBox.w * .14);
  motes.forEach((p, i) => {
    // A small foreground layer moves close to the lens. Most ink stays near its letter.
    const rank = (i * .61803398875) % 1;
    p.depth = .09 + .68 * rank ** 4;
    const rayX = p.from.x - centerX + p.dx * .5;
    const rayY = p.from.y - centerY + p.dy * .5;
    const rayScale = Math.min(1, maxRay / (Math.hypot(rayX, rayY) || 1));
    p.rayX = rayX * rayScale;
    p.rayY = rayY * rayScale;
    groups[i % 3 === 0 ? 1 : 0].push(p);
  });
  return t => {
    const release = 1 - (1 - Math.min(1, t / .375)) ** 3;
    const u = Math.max(0, Math.min(1, (t - .575) / .325));
    const gather = u * u * (3 - 2 * u);
    const spread = release * (1 - gather);
    const alpha = Math.min(1, .35 + t * 4, (1 - t) / .14);
    // Streaks are only visible during the rush forward. The suspended dots stay sharp.
    const streak = t < .375 ? Math.sin(Math.PI * t / .375) * .16 : 0;
    if (spread > 0) {
      ctx.fillStyle = colors[0];
      ctx.globalAlpha = .38 * spread;
      ctx.beginPath();
      for (const p of dust) {
        const x = p.x + p.dx * spread, y = p.y + p.dy * spread;
        ctx.moveTo(x + 1, y);
        ctx.arc(x, y, 1, 0, 2 * Math.PI);
      }
      ctx.fill();
    }
    groups.forEach((group, index) => {
      ctx.fillStyle = colors[index];
      ctx.globalAlpha = alpha * .92;
      ctx.beginPath();
      for (const p of group) {
        const zoom = 1 / (1 - p.depth * spread);
        const shiftX = p.dx * spread + p.rayX * (zoom - 1);
        const shiftY = p.dy * spread + p.rayY * (zoom - 1);
        p.x = p.from.x + shiftX + (p.to.x - p.from.x) * gather;
        p.y = p.from.y + shiftY + (p.to.y - p.from.y) * gather;
        p.radius = p.size + .12 * p.depth * spread;
        ctx.moveTo(p.x + p.radius, p.y);
        ctx.arc(p.x, p.y, p.radius, 0, 2 * Math.PI);
      }
      ctx.fill();
      ctx.globalAlpha = alpha * .11;
      ctx.beginPath();
      for (let i = 0; i < group.length; i += 3) {
        const p = group[i], r = p.radius + .48;
        ctx.moveTo(p.x + r, p.y);
        ctx.arc(p.x, p.y, r, 0, 2 * Math.PI);
      }
      ctx.fill();
      if (streak > 0) {
        ctx.strokeStyle = colors[index];
        ctx.globalAlpha = alpha * .32;
        ctx.lineWidth = 1.1;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (const p of group) {
          if (p.depth < .45) continue;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - (p.x - p.from.x) * streak, p.y - (p.y - p.from.y) * streak);
        }
        ctx.stroke();
      }
    });
  };
}

export function cancelTransition(root) { transitions.get(root)?.(); }

// Call before mutating the scene, then invoke the returned function once the new DOM is ready.
export function beginTransition(root, mode, page = false) {
  if (!root) return noTransition;
  cancelTransition(root);
  if (!['morph', 'fade'].includes(mode) || document.hidden || reduced()) return noTransition;
  const sample = () => {
    // Some embedded SVGs are supplied by third-party renderers. A failed capture
    // should degrade to a fade without interrupting the navigation or preset.
    try { return capture(root, page); }
    catch { return null; }
  };
  const old = mode === 'morph' ? sample() : null;
  let frame, layer, fade, onScroll;
  const interaction = page ? root : (root.closest('.board') || root);
  function clear() {
    if (transitions.get(root) !== clear) return;
    interaction.removeEventListener('pointerdown', clear, true);
    interaction.removeEventListener('input', clear, true);
    cancelAnimationFrame(frame);
    fade?.cancel(); layer?.remove();
    if (onScroll) window.removeEventListener('scroll', onScroll, true);
    window.removeEventListener('resize', clear);
    document.removeEventListener('visibilitychange', clear);
    transitions.delete(root);
  }
  transitions.set(root, clear);
  return () => {
    if (transitions.get(root) !== clear) return;
    if (!root.isConnected || reduced()) { clear(); return; }
    const target = old?.points.length ? sample() : null;
    const particles = target?.points.length > 0;
    if (!page && particles && old.points.length === target.points.length && old.points.every((p, i) => {
      const q = target.points[i];
      return p.x === q.x && p.y === q.y && p.color === q.color;
    })) { clear(); return; }
    interaction.addEventListener('pointerdown', clear, { capture: true, passive: true });
    interaction.addEventListener('input', clear, true);
    const duration = particles ? (page ? 320 : 280) : 150;
    const frames = page && particles
      ? [{ opacity: 0 }, { opacity: 0, offset: .61 }, { opacity: .25, offset: .80 }, { opacity: 1 }]
      : [{ opacity: particles ? .08 : .45 }, { opacity: 1 }];
    fade = (target?.root || root).animate?.(frames, { duration, easing: page && particles ? 'linear' : 'ease-in' });
    if (!particles) { if (fade) fade.onfinish = clear; else clear(); return; }
    const a = old.box, b = target.box;
    const fullPage = page && root.localName === 'main';
    const margin = page ? 245 : 0;
    const x = Math.max(0, Math.min(a.x, b.x) - margin);
    const y = fullPage ? 0 : Math.max(0, Math.min(a.y, b.y) - margin);
    const w = Math.ceil(Math.min(innerWidth, Math.max(a.x+a.w, b.x+b.w) + margin) - x);
    const h = fullPage ? innerHeight : Math.ceil(Math.min(innerHeight, Math.max(a.y+a.h, b.y+b.h) + margin) - y);
    layer = document.createElement('canvas');
    layer.className = root.closest('.bd-float') ? 'light-morph-overlay board-float-morph' : 'light-morph-overlay';
    const scrollX = window.scrollX, scrollY = window.scrollY;
    onScroll = page ? event => {
      // A restored sidebar scroll does not move the sampled text.
      if (window.scrollX !== scrollX || window.scrollY !== scrollY || (event.target?.nodeType && target.root.contains(event.target))) clear();
    } : clear;
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', clear);
    document.addEventListener('visibilitychange', clear);
    layer.setAttribute('aria-hidden', 'true');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    layer.width = Math.ceil(w*dpr); layer.height = Math.ceil(h*dpr);
    Object.assign(layer.style,{ left:x+'px', top:y+'px', width:w+'px', height:h+'px' });
    (document.fullscreenElement || document.body).appendChild(layer);
    const ctx = layer.getContext('2d');
    if (!ctx) { clear(); return; }
    ctx.setTransform(dpr,0,0,dpr,-x*dpr,-y*dpr);
    const n = Math.max(old.points.length,target.points.length);
    const motes = Array.from({ length:n }, (_,i) => {
      const angle = i*2.39996, reach = (page ? Math.min(52, a.w * .11) : 23) * (.45 + (i*31%79)/79);
      return { from:old.points[Math.floor(i*old.points.length/n)], to:target.points[Math.floor(i*target.points.length/n)],
        dx:Math.cos(angle)*reach, dy:Math.sin(angle)*reach, size:page ? 1.02 + (i % 4) * .04 : .85 + (i % 4) * .21 };
    });
    const paintPage = page ? pageParticlePainter(ctx, motes, target.root, a, { x, y, w, h }) : null;
    const start = performance.now();
    function paint(now) {
      const t = Math.max(0, (now-start)/duration);
      if (t >= 1 || !root.isConnected || document.hidden || reduced()) { clear(); return; }
      ctx.clearRect(x,y,w,h);
      if (t < .32) {
        ctx.globalAlpha = .78*(1-t/.32);
        ctx.drawImage(old.mask,a.x,a.y,a.w,a.h);
      }
      if (paintPage) {
        paintPage(t);
        frame = requestAnimationFrame(paint);
        return;
      }
      const u = Math.max(0,Math.min(1,(t-.15)/.75)), travel = u*u*(3-2*u);
      const spread = Math.sin(Math.PI*Math.min(1,t/.88));
      const alpha = .95*Math.min(1,(1-t)/.20);
      for (const p of motes) {
        const px = p.from.x + (p.to.x-p.from.x)*travel + p.dx*spread;
        const py = p.from.y + (p.to.y-p.from.y)*travel + p.dy*spread;
        ctx.fillStyle = travel < .5 ? p.from.color : p.to.color;
        ctx.globalAlpha = alpha*.14;
        ctx.beginPath(); ctx.arc(px,py,p.size*2.3,0,2*Math.PI); ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(px,py,p.size,0,2*Math.PI); ctx.fill();
      }
      frame = requestAnimationFrame(paint);
    }
    paint(start);
  };
}
