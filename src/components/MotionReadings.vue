<template>
  <div v-if="rows.length" class="ob-readings" :class="{ instrument, inline }">
    <header v-if="instrument" class="meter-head">
      <b>{{ heading || '运动数据' }}</b><span v-if="time">时刻 <Katex :tex="time[1] + '\\,\\mathrm{s}'" /></span>
    </header>
    <div v-for="(group,i) in groups" :key="i" class="ob-values" :class="{ tri: group.length % 2 === 1, six: group.length === 6, seven: group.length === 7, fixed: !!rowSizes }" :style="rowSizes ? {gridTemplateColumns: 'repeat(' + group.length + ',minmax(0,1fr))'} : null">
      <div v-for="[name,value,symbol,unit,tone] in group" :key="name" :style="{ '--meter': 'var(--pb-' + (tone || 'graphite') + ')' }">
        <div class="reading">
          <span>{{ name }} <Katex v-if="symbol" :tex="symbol" /></span>
          <strong v-if="instrument && tone" class="meter-value"><Katex :tex="String(value)" /><Katex v-if="unit && value !== '—'" class="meter-unit" :tex="'\\mathrm{' + (units[unit] || unit) + '}'" /></strong>
          <strong v-else-if="instrument" class="meter-text">{{ value }}</strong>
          <strong v-else><Katex :tex="value + '\\,\\mathrm{' + (units[unit] || unit) + '}'" /></strong>
        </div>
      </div>
    </div>
    <div class="ob-note">
      <b>{{ verdict[0] }}</b><span>{{ verdict[1] }}</span>
      <Katex v-if="!instrument" :tex="formula" />
    </div>
    <div v-if="instrument && formula?.length" class="meter-formula"><Katex v-for="step in formula" :key="step" :tex="step" /></div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import Katex from './Katex.vue';
const props = defineProps({ rows: Array, rowSizes: Array, heading: String, formula: [String, Array], instrument: Boolean, inline: Boolean });
const time = computed(() => props.rows[0]?.[0] === '时间' ? props.rows[0] : null);
const measurements = computed(() => props.rows.slice(props.instrument && time.value ? 1 : 0,-1));
const groups = computed(() => {
  if (!props.rowSizes) return [measurements.value];
  let offset = 0;
  return props.rowSizes.map(count => {
    const group = measurements.value.slice(offset, offset + count);
    offset += count;
    return group;
  });
});
const verdict = computed(() => props.rows.at(-1));
const units = { s:'s', m:'m', 'm/s':'m/s', 'm/s²':'m/s^2', 'm²/s²':'m^2/s^2', 'N²':'N^2', 'yr²/AU³':'yr^2/AU^3', 'kg·m/s':'kg\\,m/s', 'N·s':'N\\,s', 'nN·m²':'nN\\,m^2', '°':'{}^\\circ' };
</script>

<style scoped>
.ob-readings { padding: 4px 12px 10px; color: var(--pb-ink); font-family: var(--font-song); }
.ob-values { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 5px 15px; }
.ob-values.tri { grid-template-columns: repeat(3,minmax(0,1fr)); }
.ob-values > div { display: flex; align-items: baseline; flex-wrap: wrap; justify-content: space-between; column-gap: 5px; padding: 3px 2px; border-bottom: 1px solid var(--pb-rule); }
.reading { display: contents; }
.ob-values span { color: var(--meter); font-size: 13px; }
.ob-values strong { white-space: nowrap; font-size: 14px; font-weight: 500; }
.ob-note { display: grid; grid-template-columns: minmax(0,1fr) auto; align-items: center; gap: 4px 9px; margin-top: 8px; border-inline-start: 2px solid var(--pb-indigo); border-radius: 5px; padding: 5px 10px; background: linear-gradient(90deg,color-mix(in srgb,var(--pb-indigo) 10%,transparent),transparent); }
.ob-note b { grid-column: 1/-1; color: var(--pb-indigo); font: 600 14px var(--font-kai,serif); }
.ob-note > span { font-size: 14px; }
.ob-note > .ktx { color: var(--pb-indigo); font-size: 12px; }
@container phys-ob (max-width: 570px) {
  .ob-note { grid-template-columns: 1fr; }
  .ob-values > div { flex-direction: column; }
}
.ob-readings.instrument {
  container: motion-readings / inline-size;
  display: flex; flex-direction: column; box-sizing: border-box; gap: 6px;
  min-width: 0; border: 1px solid var(--pb-rule); border-radius: 9px; padding: 8px 10px;
  background: color-mix(in srgb,var(--pb-indigo) 4%,var(--pb-paper));
}
.meter-head { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 3px 7px; color: var(--pb-graphite); font-size: 14px; }
.meter-formula { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 12px; margin-top: auto; font-size: 14px; color: var(--pb-indigo); }
.meter-head b { font-size: 15px; font-weight: 600; color: var(--pb-ink); }
.meter-head span { white-space: nowrap; }
.instrument .ob-values { grid-template-columns: repeat(auto-fit,minmax(min(100%,8rem),1fr)); gap: 1px; background: var(--pb-rule); border: 1px solid var(--pb-rule); border-radius: 6px; overflow: hidden; }
.instrument .ob-values.six { grid-template-columns: repeat(3,minmax(0,1fr)); }
.instrument .ob-values > div { display: block; container: reading-cell / inline-size; padding: 0; background: var(--pb-paper); border: 0; }
.instrument .reading { display: flex; box-sizing: border-box; height: 100%; flex-direction: column; align-items: flex-start; justify-content: space-between; gap: 4px; padding: 7px 5px; }
.instrument.inline .ob-values { grid-template-columns: repeat(auto-fit,minmax(min(100%,10.5rem),1fr)); }
.instrument.inline .ob-values.six { grid-template-columns: repeat(3,minmax(0,1fr)); }
.instrument.inline .reading { flex-direction: row; align-items: baseline; padding-inline: 8px; }
.instrument.inline .reading > span { min-width: 0; }
@container motion-readings (min-width: 38rem) {
  .instrument:not(.inline) .ob-values.six { grid-template-columns: repeat(6,minmax(0,1fr)); }
}
@container motion-readings (min-width: 76rem) {
  .instrument.inline .ob-values.six { grid-template-columns: repeat(6,minmax(0,1fr)); }
}
@container reading-cell (max-width: 13rem) {
  .instrument.inline .six .reading { flex-wrap: wrap; align-content: space-between; }
  .instrument.inline .six .meter-value { margin-inline-start: auto; }
}
@container motion-readings (max-width: 13rem) {
  .instrument .ob-values.six, .instrument.inline .ob-values.six { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
.instrument .reading > span { color: var(--pb-graphite); font-size: 14px; }
.instrument .ob-values strong { color: var(--meter); font-size: 14px; }
.instrument .meter-value { display: flex; flex-wrap: nowrap; gap: 1px 2px; align-items: baseline; }
.instrument .meter-value > .ktx { color: inherit; font-size: 17px; }
.instrument .meter-value > .meter-unit { color: var(--pb-graphite); font-size: 12px; }
@container reading-cell (max-width: 95px) {
  .instrument .reading, .instrument.inline .reading { padding-inline: 3px; }
  .instrument .meter-value { gap: 1px; }
  .instrument .meter-value > .ktx { font-size: 15px; }
  .instrument .meter-value > .meter-unit { font-size: 11px; }
}
@container reading-cell (max-width: 80px) {
  .instrument .six .reading { padding-inline: 2px; }
  .instrument .six .meter-value > .ktx { font-size: 14px; }
  .instrument .six .meter-value > .meter-unit { font-size: 10px; }
}
.instrument .ob-note { margin-top: 0; display: flex; flex-direction: column; align-items: flex-start; gap: 5px; line-height: 1.5; }
.instrument .ob-note > :is(b, span) { font-size: 15px; }
@container phys-ob (min-width: 535px) {
  .ob-readings.instrument { display: grid; grid-template-columns: minmax(0,1fr) auto; gap: 6px 14px; }
  .instrument .meter-head, .instrument .ob-values { grid-column: 1/-1; }
  .instrument .ob-note { gap: 2px; }
  .instrument .meter-formula { align-self: center; margin: 0; }
}
@container reading-cell (max-width: 118px) {
  .instrument .fixed .reading { flex-direction: column; gap: 2px; padding-inline: 3px; }
  .instrument .fixed .meter-value { max-width: 100%; flex-wrap: wrap; }
}
@container reading-cell (max-width: 75px) {
  .instrument .fixed .reading > span { font-size: 11px; }
  .instrument .fixed .meter-value > .ktx { font-size: 13px; }
  .instrument .fixed .meter-value > .meter-unit { font-size: 10px; }
}
@container reading-cell (max-width: 58px) {
  .instrument .seven .reading { padding-inline: 1px; }
  .instrument .seven .reading > span > .ktx :deep(.katex),
  .instrument .seven .meter-value > .ktx:not(.meter-unit) :deep(.katex) { font-size: min(14px, 30cqi); }
}
.instrument strong.meter-text { white-space: normal; font: 14px/1.45 var(--font-song); }
@container reading-cell (max-width: 160px) {
  .instrument.inline .reading { flex-wrap: wrap; }
}
@container motion-readings (max-width: 34rem) {
  .lab-readings .ob-values.fixed { grid-template-columns: repeat(auto-fit,minmax(min(100%,7.2rem),1fr)) !important; }
}
</style>
