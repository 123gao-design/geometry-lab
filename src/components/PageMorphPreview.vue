<template>
  <div class="page-morph-preview">
    <div ref="excerpt" aria-live="polite">
      <strong>{{ pages[index][0] }}</strong>
      <p>{{ pages[index][1] }}</p>
    </div>
    <button type="button" class="btn" @click="advance">试切正文</button>
  </div>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue';
import { beginTransition, cancelTransition } from '../lib/light-morph.js';

const pages = [
  ['椭圆与焦点', '椭圆上任意一点到两个焦点的距离之和相等。'],
  ['抛物线与准线', '抛物线上的每一点，到焦点的距离都等于它到准线的距离。'],
];
const excerpt = ref(null), index = ref(0);
function advance() {
  const finish = beginTransition(excerpt.value, 'morph', true);
  index.value = 1 - index.value;
  nextTick(finish);
}
onBeforeUnmount(() => cancelTransition(excerpt.value));
</script>

<style scoped>
.page-morph-preview {
  display: flex; align-items: center; justify-content: space-between; gap: 12px;
  margin-block: 4px 10px; border: 1px dashed var(--line); border-radius: 12px;
  padding: 14px 18px; color: var(--ink);
}
.page-morph-preview strong { font: 600 1.15rem/1.4 var(--font-head, serif); }
.page-morph-preview p { margin: 4px 0 0; font-size: .92rem; line-height: 1.6; }
.page-morph-preview button { flex: none; }
@media (max-width: 480px) {
  .page-morph-preview { flex-direction: column; align-items: start; }
}
</style>
