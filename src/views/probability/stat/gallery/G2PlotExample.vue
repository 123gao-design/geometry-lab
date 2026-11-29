<template>
  <div ref="host" class="plot-example">
    <Teleport defer :to="switchTarget || 'body'" :disabled="!switchTarget">
      <div class="plot-switch">
        <button type="button" :aria-pressed="enabled" @click="toggle">{{ enabled ? '返回本地图' : '查看 G2Plot 交互图' }}</button>
        <span role="status">{{ message }}</span>
      </div>
    </Teleport>
    <div class="example-surface">
      <div v-show="status !== 'ready'"><slot /></div>
      <iframe v-if="enabled" ref="frame" sandbox="allow-scripts" :srcdoc="framePage" :title="title"
        :class="{ loading: status !== 'ready' }" @load="send" />
    </div>
  </div>
</template>
<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import framePage from './g2-frame.html?raw';
const props = defineProps({type:{type:String,required:true},options:{type:Object,required:true},title:{type:String,required:true},switchTarget:{type:String,default:''}});
const enabled=ref(false), status=ref('idle'), frame=ref(null), host=ref(null);
let id=0, timer, observer;
const message=computed(()=>({idle:'',loading:'正在载入交互图…',ready:'可指向图形查看数据',failed:'交互图未能载入，已显示本地图。'}[status.value]));
function failed(){
  clearTimeout(timer);
  enabled.value=false;
  status.value='failed';
}
function toggle(){
  enabled.value=!enabled.value;
  clearTimeout(timer);
  status.value=enabled.value?'loading':'idle';
  if(enabled.value) timer=setTimeout(failed,12000);
}
function send(){
  if(!enabled.value || !frame.value?.contentWindow)return;
  const css=getComputedStyle(host.value), token=k=>css.getPropertyValue('--'+k).trim();
  const colors={paper:token('bg2'),ink:token('ink'),line:token('line'),series:['blue','orange','cyan','purple','green','pink','yellow'].map(token)};
  const options=JSON.parse(JSON.stringify(props.options));
  clearTimeout(timer);
  timer=setTimeout(failed,12000);
  frame.value.contentWindow.postMessage({channel:'geometry-g2-render',id:++id,type:props.type,colors,
    options,light:document.documentElement.classList.contains('light')},'*');
}
function receive(event){
  if(!enabled.value || event.source!==frame.value?.contentWindow || event.data?.channel!=='geometry-g2-result' || event.data.id!==id)return;
  clearTimeout(timer);
  if(event.data.status==='ready')status.value='ready';
  else failed();
}
watch(()=>[props.type,props.options],()=>{if(enabled.value)send();else status.value='idle';});
onMounted(()=>{
  window.addEventListener('message',receive);
  observer=new MutationObserver(send);
  observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
});
onBeforeUnmount(()=>{clearTimeout(timer);observer?.disconnect();window.removeEventListener('message',receive);});
</script>
<style scoped>
.plot-switch { display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;margin:.3rem 0 .6rem;font-size:.88rem;color:var(--mut); }
.plot-switch button { border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--blue);padding:5px 11px;cursor:pointer;font:inherit; }
.plot-switch button[aria-pressed=true] {border-color:var(--blue);}
.example-surface {position:relative;min-width:0;}
iframe {display:block;width:100%;height:clamp(210px,30vw,340px);border:0;}
iframe.loading {position:absolute;inset:0;visibility:hidden;pointer-events:none;}
@media print { .plot-switch, iframe {display:none;} .example-surface > div {display:block!important;} }
</style>

