<template>
  <input type="number" class="number-entry" :aria-label="label" :title="hint"
    :min="min" :max="max" :step="step" :value="modelValue"
    @blur="commit" @keydown.enter.prevent="$event.target.blur()" @keydown.esc.stop.prevent="cancel"
    @dblclick.stop />
</template>

<script setup>
import { computed } from 'vue';
const props = defineProps({
  modelValue: Number, min: Number, max: Number, step: Number, label: String,
});
const emit = defineEmits(['update:modelValue']);
const hint = computed(() => props.label + '（' + props.min + ' 至 ' + props.max + '，步长 ' + props.step + '）。回车或离开输入框时应用。');

function commit({ target }) {
  let value = target.valueAsNumber;
  if (Number.isFinite(value)) {
    value = Math.max(props.min, Math.min(props.max, value));
    const steps = Math.round((value - props.min) / props.step);
    value = Math.min(props.max, Number((props.min + steps * props.step).toFixed(10)));
    if (value !== props.modelValue) emit('update:modelValue', value);
  } else {
    value = props.modelValue;
  }
  target.value = String(value);
}

function cancel({ target }) {
  target.value = String(props.modelValue);
  target.blur();
}
</script>

<style scoped>
.number-entry {
  box-sizing: border-box; width: 5.4ch; min-width: 0; padding: 2px 3px;
  border: 1px solid var(--pb-rule); border-radius: 4px; background: var(--pb-paper);
  color: var(--tone,var(--pb-indigo)); font: 13px/1.2 "KaTeX_Main",serif;
  text-align: right; appearance: textfield; font-variant-numeric: tabular-nums;
}
.number-entry::-webkit-inner-spin-button, .number-entry::-webkit-outer-spin-button { appearance: none; margin: 0; }
.number-entry:focus-visible { outline: 2px solid var(--tone,var(--pb-indigo)); outline-offset: 1px; }
</style>
