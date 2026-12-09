<template>
  <section class="paper-proof" :aria-label="'第 ' + entry.id + ' 条的证明'">
    <div class="proof-intro">
      <span>证明思路</span>
      <p>{{ paper.lead || entry.method }}</p>
    </div>
    <Teleport v-if="controls" :to="controls">
      <div class="curve-picker" role="group" :aria-label="'推论 ' + entry.id + ' 的构图'">
        <button v-for="i in kinds" :key="i" type="button" :aria-pressed="curve === i"
          @click="curve = i">{{ curveNames[i] }}</button>
      </div>
    </Teleport>
    <ConicFigure :key="curve" head="bottom" :id="'syn' + entry.chapter + '-proof-' + entry.id + (curve ? '-' + curve : '')" :number="'综' + entry.chapter + ' · ' + entry.id"
      :title="curveNames[curve] + ' · ' + figure.title" :factory="mountFigure" :legend="figure.legend"><span v-html="texMix(figure.caption)"></span></ConicFigure>
    <details v-for="group in proofGroups" :key="group.title" class="proof-fold">
      <summary>{{ group.title }}</summary>
      <section v-for="part in group.parts" :key="part.heading" class="proof-step">
        <h5>{{ part.heading }}</h5>
        <template v-for="(line, lineIndex) in part.lines" :key="lineIndex">
          <h6 v-if="line.step" class="coordinate-step" v-html="texMix(line.step)"></h6>
          <div v-if="line.equations" class="equation">
            <div class="equation-lines"><Katex v-for="formula in line.equations" :key="formula" display :tex="formula" /></div>
            <small :aria-label="'式 ' + entry.id + '.' + line.number">({{ entry.id }}.{{ line.number }})</small>
          </div>
          <p v-else-if="line.text" v-html="texMix(line.text)"></p>
        </template>
      </section>
    </details>
    <details class="proof-fold short-proof">
      <summary>简证 · {{ entry.method }}</summary>
      <ol><li v-for="step in entry.proof" :key="step" v-html="texMix(step)"></li></ol>
    </details>
  </section>
</template>

<script setup>
import { computed, ref, shallowRef } from 'vue';
import Katex from '../../../components/Katex.vue';
import ConicFigure from '../../../components/ConicFigure.vue';
import { firstLectureFigures } from '../../../boards/conics/secondary/firstLectureFigures.js';
import { openConicFigure } from '../../../boards/conics/secondary/openConicFigures.js';
import { texMix } from '../../../lib/board.js';
import firstProofs from './firstLectureProofs.json';
import lectureProofs from './lectureProofs.json';
import { figureKinds, lectureFigure } from '../../../boards/conics/secondary/lectureFigures.js';

const props = defineProps({ entry: { type: Object, required: true } });
const paper = computed(() => firstProofs[props.entry.id] ?? lectureProofs[props.entry.id]);
const proofGroups = computed(() => [
  { title: '原证明', parts: paper.value.parts.filter(part => !part.kind) },
  { title: '建系联立', parts: paper.value.parts.filter(part => part.kind === 'coordinate') },
  { title: '极点极线证明', parts: paper.value.parts.filter(part => part.kind === 'polar') },
].filter(group => group.parts.length));
const curveNames = ['椭圆','双曲线','抛物线'];
const kinds = computed(() => props.entry.chapter === 1 ? [0,1,2] : figureKinds(props.entry.id));
const curve = ref(0);
const figure = computed(() => {
  const entry = props.entry;
  if (entry.chapter !== 1) return lectureFigure(entry,curve.value);
  const base = firstLectureFigures[entry.id];
  if (!curve.value) return base;
  const open = openConicFigure(entry.id,curve.value === 1);
  return { ...open, title: open.title || base.title };
});
const controls = shallowRef(null);
function mountFigure(root) {
  const board = figure.value.factory(root);
  board.ctrl.classList.add('proof-curve-controls');
  controls.value = board.ctrl;
  return board;
}
</script>

<style scoped>
.paper-proof {
  --lecture-kai: KaiTi, STKaiti, "Kaiti SC", "楷体", "AR PL UKai CN", "AR PL KaitiM GB", serif;
  padding: 1rem clamp(.8rem, 2.5vw, 1.6rem);
}
.proof-intro, .proof-fold {
  font-family: var(--lecture-kai);
  font-size: var(--lecture-reading-size);
}
.proof-intro { padding-left: .85rem; border-left: 2px solid var(--blue); }
.proof-intro > span { color: var(--mut); font-size: .86rem; }
.paper-proof p { margin: .45rem 0; line-height: 1.85; }
.proof-step { margin: 1.35rem 0; }
.proof-step h5 { margin: 0 0 .5rem; color: var(--ink); font: 700 1.05em/1.55 var(--lecture-kai); }
.coordinate-step { margin: 1.05rem 0 .25rem; font: 700 1em/1.5 var(--lecture-kai); color: var(--ink); }
.equation { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: .3rem; margin: .75rem 0; padding: .5rem .65rem; background: color-mix(in srgb,var(--blue) 4%,var(--card)); border-radius: .35rem; }
.equation-lines { display: grid; min-width: 0; gap: .32rem; }
.equation .ktx { display: block; min-width: 0; }
.equation :deep(.katex-display) { margin: 0; }
.equation :deep(.katex-display > .katex) { width: max-content; min-width: 100%; white-space: nowrap; }
.equation small { color: var(--mut); font: .74rem var(--font-mono); }
.proof-fold { border-top: 1px solid var(--line); }
.proof-fold > summary { padding: .55rem 0; cursor: pointer; color: var(--mut); }
.proof-fold > summary:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.proof-fold[open] > summary { color: var(--ink); }
.proof-fold .proof-step:first-of-type { margin-top: .35rem; }
.short-proof ol { padding-left: 1.5rem; }
@media(max-width:600px) {
  .short-proof ol { padding-inline-start: 1rem; }
  .short-proof li :deep(.katex) { font-size: .88em; }
  .equation { grid-template-columns: minmax(0,1fr); padding: .4rem; }
  .equation small { justify-self: end; }
  .equation :deep(.katex-display) { font-size: .86em; }
}
</style>
