<template>
  <div class="morph-preview">
    <svg class="preview-stars paper-star-field" opacity=".4" viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true">
      <g v-for="(phase, i) in starPhases" :key="phase" :class="['paper-star-phase', 'star-' + phase]">
        <circle v-for="[x,y,r] in starGroups[i]" :key="x" :cx="400*x" :cy="100*y" :r="r" />
      </g>
    </svg>
    <svg ref="plot" class="preview-plot" viewBox="0 0 260 96" role="img" :aria-label="names[index]">
      <ellipse v-if="index === 0" cx="130" cy="48" rx="78" ry="32" />
      <path v-else-if="index === 1" d="M 49 15 Q 130 146 211 15" />
      <path v-else :d="hyperbola" />
      <circle v-for="p in foci[index]" :key="p[0]" :cx="p[0]" :cy="p[1]" r="2.6" />
    </svg>
    <div class="preview-controls">
      <strong aria-live="polite">{{ names[index] }}</strong>
      <button type="button" class="btn" @click="advance">切换示例图</button>
    </div>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue';
import { beginTransition, cancelTransition } from '../lib/light-morph.js';
import { paperStars, starPhases } from '../lib/paper-stars.js';
import { PREFS } from '../lib/settings.js';

const plot = ref(null), index = ref(0);
const starGroups = starPhases.map((_, i) => paperStars.filter((p, j) => j % starPhases.length === i));
const names = ['椭圆', '抛物线', '双曲线'];
const c = Math.hypot(35, 23);
const foci = [[[58.87,48],[201.13,48]], [[130,55.46]], [[130-c,48],[130+c,48]]];
const hyperbola = [-1, 1].map(sign =>
  Array.from({ length: 65 }, (_, i) => {
    const t = (i / 32 - 1) * 1.3;
    return (i ? 'L' : 'M') + (130 + sign * 35 * Math.cosh(t)) + ' ' + (48 + 23 * Math.sinh(t));
  }).join(' ')
).join(' ');
function advance() {
  const finish = beginTransition(plot.value, PREFS.boardAnim);
  index.value = (index.value + 1) % names.length;
  nextTick(finish);
}
onBeforeUnmount(() => cancelTransition(plot.value));
</script>

<style scoped>
.morph-preview {
  position: relative; isolation: isolate; overflow: hidden;
  display: flex; align-items: center; justify-content: center; gap: clamp(8px, 4vw, 38px);
  padding: 6px 16px; margin-block: 4px 10px; border: 1px dashed var(--line); border-radius: 12px;
  background: radial-gradient(ellipse at 37% 56%, color-mix(in srgb, var(--blue) 9%, transparent), transparent 76%);
}
.preview-stars { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; color: var(--ink); pointer-events: none; }
.preview-stars circle { fill: currentColor; }
.preview-plot { width: min(62%, 300px); height: auto; min-width: 0; }
.preview-plot :is(ellipse,path) { stroke: var(--blue); stroke-width: 2.2; fill: none; }
.preview-plot circle { fill: var(--orange); }
.preview-controls { display: grid; justify-items: start; gap: 7px; }
.preview-controls strong { font: 15px var(--font-song, serif); color: var(--ink); }
.preview-controls button { white-space: nowrap; }
</style>
