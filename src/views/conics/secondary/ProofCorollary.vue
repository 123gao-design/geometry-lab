<template>
  <section class="corollary" :aria-label="'推论 ' + entry.id">
    <p><strong>推论 {{ entry.id }}</strong><span v-html="texMix(entry.corollary ?? entry.original)"></span></p>
  </section>
</template>

<script setup>
import { texMix } from '../../../lib/board.js';
defineProps({ entry: { type: Object, required: true } });
</script>

<style scoped>
.corollary {
  margin: .85rem 0;
  padding: .8rem clamp(.85rem, 2.5vw, 1.5rem);
  border: 1px solid var(--line);
  border-inline-start: 3px solid var(--blue);
  border-radius: 0 .75rem .75rem 0;
  background: linear-gradient(100deg, color-mix(in srgb, var(--blue) 7%, var(--card)), var(--card) 75%);
}
.corollary p { margin: 0; font: 400 var(--lecture-reading-size)/1.8 var(--font-song); }
.corollary strong { margin-inline-end: .65em; color: var(--blue); white-space: nowrap; }
</style>
