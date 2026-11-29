<template>
  <div class="space-chart">
    <svg class="space-view" :viewBox="viewBox" tabindex="0" role="group"
      :aria-label="model.axes.join('、') + '。拖动或用方向键旋转视角。'"
      @pointerdown="beginTurn" @pointermove="turn" @pointerup="stopTurn"
      @pointercancel="stopTurn" @lostpointercapture="stopTurn" @keydown="keyTurn">
      <g class="floor">
        <line v-for="(edge, i) in grid" :key="i" v-bind="edge" />
      </g>
      <g v-for="shape in marks" :key="shape.key" :data-samples="shape.samples">
        <title>{{ shape.title }}</title>
        <polygon v-if="shape.points" :points="shape.points" :fill="shape.color"
          stroke="var(--bg2)" stroke-width=".65" stroke-opacity=".46" />
        <circle v-else :cx="shape.x" :cy="shape.y" r="3.7" :fill="shape.color" />
      </g>
      <g class="coordinate">
        <line v-for="(edge, i) in axes.lines" :key="i" v-bind="edge" />
        <text v-for="(tick, i) in axes.labels" :key="'tick'+i" :x="tick.x" :y="tick.y"
          :text-anchor="tick.anchor" :class="{ 'axis-name': tick.name }" :style="tick.name && tick.color ? {fill:tick.color} : undefined">{{ tick.text }}</text>
      </g>
      <line pointer-events="none" :x1="probe.x" :y1="probe.y" :x2="foot.x" :y2="foot.y"
        stroke="var(--yellow)" stroke-width="1.4" stroke-dasharray="4 4" />
      <circle pointer-events="none" :cx="probe.x" :cy="probe.y" r="7.5" fill="var(--yellow)" opacity=".20" />
      <circle pointer-events="none" :cx="probe.x" :cy="probe.y" r="3.8" fill="var(--yellow)" />
    </svg>
    <div class="space-controls">
      <label>样本 <input v-model.number="selected" type="range" min="0" :max="model.data.length - 1"
        :aria-valuetext="reading" /></label>
      <button type="button" @click="reset">重置视角</button>
      <small>点选读数，拖动或用方向键旋转</small>
    </div>
    <output>{{ reading }}</output>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { makeCam, view, v3 } from '../../../../lib/solid3d.js';
import { spatialTypes, week, slots, heatFill } from './spatial-data.js';

const props = defineProps({ type: { type: String, required: true } });
const model = computed(() => spatialTypes[props.type]);
const selected = ref(model.value.initial);
const homeYaw = -2.15, homePitch = .56;
const yaw = ref(homeYaw), pitch = ref(homePitch);
const span = 1.2, top = 1.48;
let drag = null;

function reset() {
  yaw.value = homeYaw;
  pitch.value = homePitch;
}
function rotate(dx, dy) {
  yaw.value += dx;
  pitch.value = Math.max(.30, Math.min(1.12, pitch.value + dy));
}
function beginTurn(event) {
  if (!event.isPrimary || event.button !== 0) return;
  // 曲面上的点击对应所点三角面最近的测量顶点。
  const candidates = event.target?.closest('[data-samples]')?.dataset.samples.split(',').map(Number);
  let sample = candidates?.[0];
  if (candidates?.length > 1) {
    const svg = event.currentTarget;
    const point = svg.createSVGPoint();
    point.x = event.clientX;
    point.y = event.clientY;
    const local = point.matrixTransform(svg.getScreenCTM().inverse());
    const distance = i => {
      const p = project(records.value[i]);
      return Math.hypot(local.x - p.x, local.y - p.y);
    };
    sample = candidates.reduce((a, b) => distance(a) <= distance(b) ? a : b);
  }
  drag = { id: event.pointerId, x: event.clientX, y: event.clientY, sample, moved: false };
  event.currentTarget.setPointerCapture(event.pointerId);
}
function turn(event) {
  if (drag?.id !== event.pointerId) return;
  if (!drag.moved && Math.hypot(event.clientX-drag.x, event.clientY-drag.y) < 4) return;
  drag.moved = true;
  rotate((event.clientX - drag.x) * .009, (event.clientY - drag.y) * .007);
  drag.x = event.clientX;
  drag.y = event.clientY;
}
function stopTurn(event) {
  if (drag?.id !== event.pointerId) return;
  if (event.type === 'pointerup' && !drag.moved && drag.sample != null) selected.value = drag.sample;
  drag = null;
}
function keyTurn(event) {
  const step = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[event.key];
  if (step) {
    event.preventDefault();
    rotate(...step);
  }
}

// 按八个角点的投影范围取景，旋转时保留边缘刻度的位置。
const camera = computed(() => {
  const cam = makeCam({ yaw: yaw.value, pitch: pitch.value, cx: 0, cy: 0, s: 1 });
  const corners = [-span, span].flatMap(x => [-span, span].flatMap(y =>
    [0, top].map(z => view(v3(x, y, z), cam))));
  const xs = corners.map(p => p.x), ys = corners.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const high = Math.min(...ys), low = Math.max(...ys);
  cam.s = Math.min(474 / (right - left), 286 / (low - high));
  cam.cx = 300 - cam.s * (left + right) / 2;
  cam.cy = 182 - cam.s * (high + low) / 2;
  return cam;
});
const project = p => view(p, camera.value);
const floorCorners = computed(() => [-span, span].flatMap(x => [-span, span].map(y => project(v3(x, y, 0)))));
const viewBox = computed(() => {
  const corners = floorCorners.value;
  const left = Math.min(...corners.map(p => p.x)) - 56;
  const right = Math.max(...corners.map(p => p.x)) + 56;
  const bottom = Math.max(...corners.map(p => p.y)) + 58;
  const high = Math.min(...[-span, span].flatMap(x => [-span, span].map(y => project(v3(x,y,top)).y))) - 22;
  return [left, high, right-left, bottom-high].join(' ');
});
function scaled(axis, value) {
  const [lo, hi] = model.value.limits[axis];
  const fraction = (value - lo) / (hi - lo);
  return axis === 2 ? top * fraction : span * (2 * fraction - 1);
}
const records = computed(() => model.value.data.map(row => {
  const [fx, fy, fz] = model.value.fields;
  const categorical = props.type === 'Column3D';
  return v3(scaled(0, categorical ? week.indexOf(row[fx]) : row[fx]),
    scaled(1, categorical ? slots.indexOf(row[fy]) : row[fy]), scaled(2, row[fz]));
}));
function describe(index) {
  const row = model.value.data[index];
  if (props.type === 'Column3D') return `${row.日期} ${row.时段} · 到访 ${row.人数} 人`;
  if (props.type === 'Surface3D') return `位置（${row['横向（cm）']}, ${row['纵向（cm）']}）cm · 温度 ${row['温度（℃）']} ℃`;
  return `学生 ${row.编号} · 练习 ${row.小时} 小时 · 睡眠 ${row.睡眠时长} 小时 · ${row.分数} 分`;
}
const reading = computed(() => describe(selected.value));
const probe = computed(() => project(records.value[selected.value]));
const foot = computed(() => {
  const p = records.value[selected.value];
  return project(v3(p.x, p.y, 0));
});
function edge(a, b) {
  const start = project(a), end = project(b);
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}
const grid = computed(() => {
  const lines = [];
  for (let axis = 0; axis < 2; axis++) {
    for (const value of model.value.ticks[axis]) {
      const t = scaled(axis, value);
      lines.push(axis === 0 ? edge(v3(t, -span, 0), v3(t, span, 0))
        : edge(v3(-span, t, 0), v3(span, t, 0)));
    }
  }
  return lines;
});
const axes = computed(() => {
  const nearX = Math.cos(yaw.value) >= 0 ? span : -span;
  const nearY = Math.sin(yaw.value) >= 0 ? span : -span;
  const leftCorner = [-span, span].flatMap(x => [-span, span].map(y => v3(x, y, 0)))
    .sort((a, b) => project(a).x - project(b).x)[0];
  const lines = [], labels = [];
  const center = project(v3(0, 0, 0));
  const captionY = Math.max(...floorCorners.value.map(p => p.y)) + 43;
  const xOnLeft = project(v3(0, nearY, 0)).x < project(v3(nearX, 0, 0)).x;
  const axisColors = ['var(--cyan)', 'var(--orange)', 'var(--mut)'];
  for (let axis = 0; axis < 3; axis++) {
    const xyz = t => axis === 0 ? v3(t, nearY, 0) : axis === 1 ? v3(nearX, t, 0) : v3(leftCorner.x, leftCorner.y, t);
    const start = xyz(axis === 2 ? 0 : -span), end = xyz(axis === 2 ? top : span);
    const line = edge(start, end);
    lines.push({ ...line, style: {stroke:axisColors[axis]} });
    const mid = { x: (line.x1 + line.x2)/2, y: (line.y1 + line.y2)/2 };
    const len = Math.hypot(line.x2 - line.x1, line.y2 - line.y1);
    let dx = -(line.y2 - line.y1)/len, dy = (line.x2 - line.x1)/len;
    if ((mid.x-center.x)*dx + (mid.y-center.y)*dy < 0) { dx = -dx; dy = -dy; }
    if (axis === 2) { dx = -1; dy = 0; }
    for (const tick of model.value.ticks[axis]) {
      const p = project(xyz(scaled(axis, tick)));
      lines.push({ x1:p.x, y1:p.y, x2:p.x+dx*4, y2:p.y+dy*4 });
      const text = props.type === 'Column3D' && axis < 2 ? (axis === 0 ? week : slots)[tick] : tick;
      labels.push({ x:p.x+dx*10, y:p.y+dy*14+4, text, anchor: dx < -.4 ? 'end' : dx > .4 ? 'start' : 'middle' });
    }
    if (axis < 2) {
      const left = axis === 0 ? xOnLeft : !xOnLeft;
      labels.push({ x:300+(left ? -74 : 74), y:captionY, text:model.value.axes[axis], anchor:'middle', name:true, color:axisColors[axis] });
    }
    else labels.push({ x:line.x2, y:line.y2-13, text:model.value.axes[axis], anchor:'middle', name:true });
  }
  return { lines, labels };
});
const marks = computed(() => {
  const shapes = [], points = records.value;
  function face(key, vertices, color, title, samples) {
    const projected = vertices.map(project);
    shapes.push({ key, title, color, samples, depth:projected.reduce((sum,p) => sum+p.d, 0)/vertices.length,
      points:projected.map(p => p.x.toFixed(2)+','+p.y.toFixed(2)).join(' ') });
  }
  if (props.type === 'Scatter3D') {
    points.forEach((p, i) => {
      const q = project(p);
      shapes.push({key:i, samples:i, x:q.x, y:q.y, depth:q.d, title:describe(i), color:'var(--cyan)'});
    });
  } else if (props.type === 'Column3D') {
    const rx = span * .76 / week.length, ry = span * .76 / slots.length;
    const frontX = Math.sign(Math.cos(yaw.value)) * rx, frontY = Math.sign(Math.sin(yaw.value)) * ry;
    points.forEach(({x,y,z}, i) => {
      const color = heatFill(model.value.data[i].人数), title = describe(i);
      face(i+'t', [v3(x-rx,y-ry,z),v3(x+rx,y-ry,z),v3(x+rx,y+ry,z),v3(x-rx,y+ry,z)], color, title, i);
      face(i+'x', [v3(x+frontX,y-ry,0),v3(x+frontX,y+ry,0),v3(x+frontX,y+ry,z),v3(x+frontX,y-ry,z)],
        `color-mix(in srgb, ${color} 78%, var(--bg2))`, title, i);
      face(i+'y', [v3(x-rx,y+frontY,0),v3(x+rx,y+frontY,0),v3(x+rx,y+frontY,z),v3(x-rx,y+frontY,z)],
        `color-mix(in srgb, ${color} 84%, var(--ink))`, title, i);
    });
  } else {
    const width = model.value.columns;
    for (let i = 0; i < points.length-width; i++) {
      if ((i+1) % width === 0) continue;
      const triangles = [[i, i+1, i+1+width], [i, i+1+width, i+width]];
      for (const [side, indices] of triangles.entries()) {
        const triangle = indices.map(index => points[index]);
        const strength = Math.round(100 * triangle.reduce((sum,p) => sum+p.z,0)/(3*top));
        face(i+'-'+side, triangle, `color-mix(in srgb, var(--orange) ${strength}%, var(--blue))`, '相邻测点的线性插值', indices.join(','));
      }
    }
  }
  return shapes.sort((a,b) => a.depth-b.depth);
});
</script>

<style scoped>
.space-view { display:block;width:100%;max-height:520px;touch-action:none;cursor:grab; }
.space-view:active { cursor:grabbing; }
.space-view:focus-visible { outline:1px solid var(--blue);border-radius:8px; }
.floor { stroke:var(--line);stroke-width:1; }
.coordinate { pointer-events:none; }
.coordinate line { stroke:var(--mut);stroke-width:1; }
.space-view .coordinate text { fill:var(--mut);font:13px var(--font-song);stroke:none; }
.space-view .coordinate .axis-name { fill:var(--ink);font-size:15px; }
.space-controls { display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px; }
.space-controls label { display:flex;align-items:center;gap:8px;color:var(--ink); }
.space-controls input { width:clamp(90px,22cqi,190px);accent-color:var(--blue); }
.space-controls button { padding:4px 9px;border:1px solid var(--line);color:var(--blue);background:var(--card);border-radius:6px;cursor:pointer; }
.space-controls small { color:var(--mut);font-family:var(--font-song); }
output { display:block;margin-top:7px;color:var(--ink);font-family:var(--font-song); }
@media print { .space-controls { display:none; } }
</style>
