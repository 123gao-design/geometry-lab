<template>
  <section class="experiment" aria-label="实验设置">
    <div class="controls">
      <div v-for="p in visibleParams" :key="p.k" class="parameter" :style="trackStyle(p)">
        <span class="param-head">
          <span>{{ p.name }} <Katex :tex="p.symbol" /></span>
          <span class="param-entry">
            <PhysicsNumberInput :model-value="values[p.k]" :min="p.min" :max="p.max" :step="p.step"
              :label="p.unit ? p.name + '数值（' + p.unit + '）' : p.name + '数值'" @update:model-value="$emit('adjust', p.k, $event)" />
            <Katex v-if="p.texUnit" :tex="'\\mathrm{' + p.texUnit + '}'" />
          </span>
        </span>
        <input type="range" :aria-label="p.name" :aria-valuetext="[values[p.k], p.unit].filter(v => v != null).join(' ')"
          :min="p.min" :max="p.max" :step="p.step" :value="values[p.k]"
          @input="$emit('adjust', p.k, $event.target.valueAsNumber)" />

      </div>
    </div>
    <button v-if="params.length > primaryCount" type="button" class="more" :aria-expanded="expanded" @click="expanded = !expanded">
      {{ expanded ? '收起参数' : '更多参数（' + (params.length - primaryCount) + '）' }}
    </button>
    <div v-for="group in choices" :key="group.key" class="presets" role="group" :aria-label="group.label">
      <span>{{ group.label }}</span>
      <div class="choices">
        <button v-for="item in group.items" :key="item.k" type="button" :disabled="!ready"
          :aria-pressed="values[group.key] === item.k" @click="$emit('adjust',group.key,item.k)">{{ item.label }}</button>
      </div>
    </div>
    <div v-if="presets?.length" class="presets" role="group" aria-label="实验预设">
      <span>实验预设</span>
      <div class="choices">
        <button v-for="preset in presets" :key="preset.label" type="button" :disabled="!ready"
          :aria-pressed="selected === preset.label" :class="{ touching: touching === preset.label }"
          @pointerdown="touching = $event.pointerType === 'mouse' ? '' : preset.label"
          @pointerup="touching = ''" @pointercancel="touching = ''" @pointerleave="touching = ''"
          @click="$emit('preset',preset)">{{ preset.label }}</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed, ref } from 'vue';
import PhysicsNumberInput from './PhysicsNumberInput.vue';
import Katex from './Katex.vue';
const props = defineProps({ params: Array, values: Object, presets: Array, cameras: Array, views: Array, viewLabel: {type: String, default: '观察视角'}, selected: String, ready: Boolean });
defineEmits(['adjust','preset']);
const primaryCount = 3;
const expanded = ref(false);
const choices = computed(() => [
  {key: 'camera', label: '观察视角', items: props.cameras},
  {key: 'view', label: props.viewLabel, items: props.views},
].filter(group => group.items?.length));
const touching = ref('');
const visibleParams = computed(() => expanded.value ? props.params : props.params.slice(0,primaryCount));
function trackStyle(p) {
  const pct = value => (value-p.min)/(p.max-p.min)*100 + '%';
  return { '--tone': 'var(--pb-'+p.tone+')', '--progress': pct(props.values[p.k]) };
}
</script>

<style scoped>
.experiment { display: flex; flex-wrap: wrap; align-items: center; gap: 5px 12px; min-width: 0; color: var(--pb-ink); font-family: var(--font-song); }
.controls { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; max-width: 100%; }
.parameter { box-sizing: border-box; display: grid; width: clamp(192px, 28cqi, 238px); max-width: 100%; min-width: 0; padding: 3px 6px; }
.param-head { display: flex; align-items: baseline; justify-content: space-between; gap: 4px; font-size: 13px; line-height: 1.25; }
.param-entry { display: inline-flex; align-items: baseline; gap: 3px; color: var(--tone); font-size: 11px; white-space: nowrap; }
.parameter input[type="range"] {
  display: block; appearance: none; width: 100%; margin: 0; height: 19px; cursor: pointer; background: transparent;
  --rail: linear-gradient(90deg,color-mix(in srgb,var(--pb-indigo) 65%,var(--tone)),var(--tone) var(--progress),
    color-mix(in srgb,var(--tone) 35%,var(--pb-paper)) var(--progress),var(--pb-rule));
}
.more { font: inherit; font-size: 12px; color: var(--pb-indigo); background: transparent; border: 1px solid var(--pb-rule); border-radius: 5px; padding: 3px 8px; cursor: pointer; }
.parameter input[type="range"]::-webkit-slider-runnable-track { height: 3px; border-radius: 4px; background: var(--rail); }
.parameter input[type="range"]::-moz-range-track { height: 3px; border-radius: 4px; background: var(--rail); }
.parameter input[type="range"]::-webkit-slider-thumb { appearance: none; margin-top: -3.5px; width: 10px; height: 10px; border-radius: 50%; background: var(--pb-paper); border: 2px solid var(--tone); box-shadow: 0 0 4px color-mix(in srgb,var(--tone) 40%,transparent); }
.parameter input[type="range"]::-moz-range-thumb { box-sizing: border-box; width: 10px; height: 10px; border-radius: 50%; background: var(--pb-paper); border: 2px solid var(--tone); box-shadow: 0 0 4px color-mix(in srgb,var(--tone) 40%,transparent); }
.parameter input[type="range"]:focus-visible, .choices button:focus-visible { outline: 2px solid var(--pb-indigo); outline-offset: 2px; }
.presets { display: flex; flex-wrap: wrap; gap: 5px 10px; align-items: center; margin-left: auto; color: var(--pb-graphite); font-size: 12px; }
.choices { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 4px; }
.choices button { position: relative; color: var(--pb-ink); background: transparent; border: 1px solid var(--pb-rule); border-radius: 5px; cursor: pointer; padding: 4px 11px 4px 14px; font: inherit; }
.choices button {
  --glow: transparent;
  background-image: radial-gradient(ellipse at 42% 52%, var(--glow), transparent 86%);
  box-shadow: 0 0 7px var(--glow), inset 0 0 6px var(--glow);
  transition: background-color .12s, border-color .12s, box-shadow .12s;
}
.choices button[aria-pressed=true] {
  border-color: var(--pb-indigo);
  --glow: color-mix(in srgb,var(--pb-indigo) 17%,transparent);
  background-color: color-mix(in srgb,var(--pb-indigo) 6%,var(--pb-paper));
}
@media (any-hover: hover), (pointer: none) {
  .choices button:enabled:hover { --glow: color-mix(in srgb,var(--pb-indigo) 36%,transparent); border-color: var(--pb-indigo); }
}
.choices button:enabled:is(:active,:focus-visible,.touching) {
  --glow: color-mix(in srgb,var(--pb-indigo) 48%,transparent);
  border-color: var(--pb-indigo);
}
.choices button:is(:active,.touching) { transition-duration: 0s; }
@media (prefers-reduced-motion: reduce) {
  .choices button { transition: none; }
}
.choices button[aria-pressed=true]::before { content: ''; position: absolute; top: calc(50% - 2px); left: 5px; width: 4px; height: 4px; background: var(--pb-green); border-radius: 50%; box-shadow: 0 0 3px var(--pb-green); }
@container phys-ob (max-width: 630px) {
  .presets { margin-left: 0; }
}
@container phys-ob (max-width: 460px) {
  .controls { width: 100%; display: grid; grid-template-columns: minmax(0,1fr); gap: 1px; }
  .parameter { width: 100%; }
}
</style>
