<template>
  <section id="theorem-reader" class="reader" aria-label="本讲摘要与推论">
    <header id="abstract">
      <h3>摘要</h3>
      <label class="theorem-picker"><span>选择结论</span>
        <span class="picker-field">
          <select :value="continuous ? 'all' : current.id" @change="choose($event.target.value)">
            <option value="all">连续阅读本讲</option>
            <option v-for="entry in theorems" :key="entry.id" :value="entry.id">{{ entry.id }} · {{ entry.title }}</option>
          </select>
        </span>
      </label>
    </header>
    <table class="overview" aria-label="本讲摘要">
      <thead><tr><th scope="col">构图共性</th><th scope="col">证明思路</th><th scope="col">本讲推论</th></tr></thead>
      <tbody>
        <tr v-for="row in summaryRows" :key="row.ids[0]">
          <td><span class="cell-label" aria-hidden="true">构图共性</span>{{ row.shared }}</td>
          <td><span class="cell-label" aria-hidden="true">证明思路</span>{{ row.method }}</td>
          <td class="summary-links">
            <RouterLink v-for="entry in row.entries" :key="entry.id" :to="entryLocation(entry)"
              :aria-current="!continuous && current.id === entry.id ? 'true' : undefined">
              <span class="summary-number">推论 {{ entry.id }}</span><span>{{ entry.title }}</span>
            </RouterLink>
          </td>
        </tr>
      </tbody>
    </table>
    <section class="notation" id="lecture-notation">
      <h4>本讲符号约定</h4>
      <p v-html="texMix(curveNotation)"></p>
      <slot name="notation">
        <p v-html="texMix(notation)"></p>
        <p v-html="texMix(lectureNotation[chapter])"></p>
      </slot>
    </section>
    <div v-for="entry in visible" :key="entry.id" :id="'theorem-' + entry.id" class="entry">
      <ProofCorollary :entry="entry" />
      <div class="proof-card">
        <div class="claim">
          <h4>{{ entry.title }}</h4>
          <p v-html="texMix(entry.statement)"></p>
        </div>
        <PaperProof :entry="entry" />
      </div>
    </div>
  </section>
</template>
<script setup>
import { computed } from 'vue';
import ProofCorollary from './ProofCorollary.vue';
import PaperProof from './PaperProof.vue';
import './lecture.css';
import { useRoute, useRouter } from 'vue-router';
import { texMix } from '../../../lib/board.js';
import theorems from './theorems.json';
import { lectureSummaries, lectureNotation } from './lectureSummaries.js';
import { BASE } from './synnav.js';

const props = defineProps({ chapter: { type: Number, required: true } });
const route = useRoute();
const router = useRouter();
const continuous = computed(() => route.query.theorem === 'all');
const local = computed(() => theorems.filter(entry => entry.chapter === props.chapter));
const current = computed(() => local.value.find(entry => entry.id === Number(route.query.theorem)) ?? local.value[0]);
const visible = computed(() => continuous.value ? local.value : [current.value]);
const summaryRows = computed(() => lectureSummaries[props.chapter].map(row => ({
  ...row, entries: row.ids.map(id => local.value.find(entry => entry.id === id)),
})));
const curveNotation = String.raw`中心坐标中，$O$ 是中心，$a,b$ 分别是椭圆的长、短半轴，或双曲线的实、虚半轴。$c$ 是中心到一个焦点的距离，$e=c/a$ 是离心率。抛物线 $y^2=2px$ 中，$p>0$ 是焦点到准线的距离，顶点到焦点的距离是 $p/2$，离心率为 $1$。`;
const notation = String.raw`$|AB|$ 表示线段长度，$\overline{AB}$ 表示沿指定正向的有向长度。$x_A,y_A$ 表示点 $A$ 的横、纵坐标，$k_{AB}$ 表示直线 $AB$ 的斜率。向量带箭头，矩阵用粗体。$\mathbf H=\operatorname{diag}(1/a^2,1/B)$ 表示将两坐标分别乘以两个对角元，右上角 $\mathsf T$ 表示把坐标列转成行。有心曲线取 $x^2/a^2+y^2/B=1$。椭圆用 $B=b^2$，双曲线用 $B=-b^2$，$c^2=a^2-B$。公式编号的第一项是推论编号。`;
function entryLocation(entry) {
  return { path: BASE + entry.chapter, query: { ...(entry.chapter === props.chapter ? route.query : {}), theorem: String(entry.id) }, hash: '#theorem-' + entry.id };
}
function choose(value) {
  if (value === 'all') {
    router.push({ path: route.path, query: { ...route.query, theorem: 'all' } });
    return;
  }
  const entry = theorems.find(item => item.id === Number(value));
  if (entry) router.push(entryLocation(entry));
}
</script>
<style scoped>
.reader { container: lecture-reader / inline-size; margin: 1rem 0 2rem; color: var(--ink); min-width: 0; }
.reader header { display: grid; grid-template-columns: auto minmax(0,1fr); align-items: center; gap: 1rem; margin-bottom: .7rem; }
.reader h3, .reader h4 { margin: 0; font-family: var(--font-head); }
.theorem-picker { justify-self: end; display: inline-flex; align-items: center; gap: .6rem; min-width: 0; max-width: 100%; color: var(--mut); font: .88rem/1.45 var(--font-song); }
.theorem-picker > span:first-child { flex: none; }
.picker-field { display: grid; position: relative; min-width: 0; width: min(19.5rem,100%); }
.picker-field::before, .picker-field::after { content: ""; position: absolute; z-index: 1; pointer-events: none; align-self: center; }
.picker-field::before { left: .85rem; width: .4rem; height: .4rem; border-radius: 50%; background: var(--blue); box-shadow: 0 0 5px color-mix(in srgb,var(--blue) 48%,transparent); }
.picker-field::after { right: .9rem; width: .42rem; height: .42rem; border: solid var(--mut); border-width: 0 1.5px 1.5px 0; transform: translateY(-.12rem) rotate(45deg); }
.picker-field select { appearance: none; min-width: 0; width: 100%; padding: .55rem 2rem .55rem 1.75rem; border: 1px solid color-mix(in srgb,var(--blue) 32%,var(--line)); border-radius: .65rem; background: linear-gradient(100deg,color-mix(in srgb,var(--blue) 9%,var(--card)),var(--card) 74%); color: var(--ink); font: 400 .96rem/1.45 var(--font-song); cursor: pointer; text-overflow: ellipsis; }
.picker-field select:is(:hover,:focus-visible) { border-color: var(--blue); }
.picker-field select:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.picker-field option { background: var(--card); color: var(--ink); }
@supports (appearance: base-select) {
  .picker-field select, .picker-field select::picker(select) { appearance: base-select; }
  .picker-field select::picker-icon { display: none; }
  .picker-field select::picker(select) { margin-block: .3rem; padding: .3rem; max-height: min(45vh,22rem); overflow: auto; overscroll-behavior: contain; scrollbar-gutter: stable; scrollbar-width: thin; scrollbar-color: color-mix(in srgb,var(--blue) 65%,var(--mut)) color-mix(in srgb,var(--blue) 7%,var(--card)); border: 1px solid var(--line); border-radius: .65rem; background: var(--card); color: var(--ink); box-shadow: 0 .4rem 1.2rem color-mix(in srgb,var(--ink) 12%,transparent); }
  .picker-field option { border-radius: .35rem; padding: .4rem .65rem; font: 400 .94rem/1.5 var(--font-song); }
  .picker-field option:is(:checked,:focus-visible,:hover) { background: color-mix(in srgb,var(--blue) 12%,var(--card)); color: var(--ink); }
  .picker-field option::checkmark { color: var(--blue); }
}
.overview { width: 100%; table-layout: fixed; border: 1px solid var(--line); border-spacing: 0; border-radius: .75rem; overflow: hidden; background: var(--card); font: 400 1rem/1.65 var(--font-song); }
.overview th, .overview td { text-align: start; padding: .65rem .9rem; vertical-align: top; }
.overview th { color: var(--ink); background: color-mix(in srgb,var(--blue) 8%,var(--card)); font-size: .95rem; }
.overview th:first-child { width: 26%; }
.overview th:nth-child(2) { width: 38%; }
.overview td { border-top: 1px solid var(--line); }
.overview td:first-child { white-space: normal; overflow-wrap: anywhere; font: inherit; color: inherit; }
.overview .cell-label { display: none; }
.summary-links a { display: grid; grid-template-columns: auto minmax(0,1fr); align-items: baseline; gap: .55rem; width: fit-content; padding-block: .12rem; color: var(--ink); text-decoration: none; }
.summary-links .summary-number { color: var(--blue); white-space: nowrap; font-size: .86em; }
.summary-links a:is(:hover,:focus-visible) { color: var(--blue); text-decoration: underline; text-underline-offset: .2em; }
.summary-links a:focus-visible { outline: 2px solid var(--blue); outline-offset: 2px; }
.notation { margin-block: 1.15rem; padding-inline-start: .85rem; border-inline-start: 2px solid color-mix(in srgb,var(--blue) 48%,var(--line)); }
@container lecture-reader (max-width: 610px) {
  .reader header { gap: .6rem; }
  .theorem-picker > span:first-child, .overview thead { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .overview, .overview tbody { display: block; }
  .overview { box-sizing: border-box; }
  .overview tr { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); padding: .65rem .75rem; gap: .45rem .75rem; }
  .overview tr + tr { border-top: 1px solid var(--line); }
  .overview td { border: 0; padding: 0; }
  .overview .cell-label { display: block; margin-bottom: .12rem; font-size: .82rem; color: var(--mut); }
  .overview .summary-links { grid-column: 1/-1; }
}
.entry + .entry { margin-block-start: 1.6rem; }
.proof-card { border: 1px solid var(--line); border-radius: .8rem; background: var(--card); }
.claim { padding: 1rem clamp(.85rem,2vw,1.6rem); }
.claim { border-radius: .8rem .8rem 0 0; background: linear-gradient(105deg,color-mix(in srgb,var(--blue) 11%,transparent),transparent 80%); border-bottom: 1px solid var(--line); }
.reader h4 { font-size: 1.18rem; margin: .3rem 0; }
.reader p { margin: .4rem 0 0; }
.reader summary { color: var(--mut); cursor: pointer; font-size: .86rem; }
.reader :deep(.katex) { font-size: 1em; white-space: normal; }
</style>
