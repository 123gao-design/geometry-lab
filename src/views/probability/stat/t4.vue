<template>
  <ChPage :cur="4" no="统4" :base="STAT_BASE" :chapters="STAT_CHAPTERS" title="统计图鉴与选图"
    sub="先确定要比较什么，再选图。同一份数据可以画成不同形状，每种形状保留的信息也不同。"
    :toc="[{id:'chart-atlas',t:'按问题选图'},{id:'chart-compare',t:'用同一份数据比较'},{id:'chart-scale',t:'刻度与分母'}]">
    <section id="chart-atlas" class="atlas">
      <h3 class="sec">按问题选图</h3>
      <p>下面用教学示例演示 G2Plot 2.4.35 的 {{ officialCount }} 种正式图型，另有分组散点图、分箱热力图和 {{ Object.keys(spatialTypes).length }} 种可旋转的三维图。数据均为教学模拟记录。选择一组问题，再选图名。每幅图都附有原始数据或作图所用的汇总值。</p>
      <div id="atlas-plot-switch"></div>
      <div class="atlas-panel">
        <div class="atlas-groups" role="group" aria-label="选择统计问题">
          <button v-for="g in groupNames" :key="g" type="button" :aria-pressed="item.group === g" @click="selectGroup(g)">{{ g }}</button>
        </div>
        <div class="atlas-types" role="group" aria-label="选择图型">
          <button v-for="chart in choices" :key="chart.type" type="button" :aria-pressed="item.type===chart.type" @click="select(chart.type)">{{ chart.name }}</button>
        </div>
        <h4 class="atlas-title">{{ item.name }} <small v-if="item.options" lang="en">{{ item.engine }}</small></h4>
        <div class="atlas-grid">
          <figure>
            <figcaption>{{ item.title }}</figcaption>
            <SpatialChart v-if="spatialTypes[item.type]" :key="item.type" :type="item.type" />
            <G2PlotExample v-else switch-target="#atlas-plot-switch" :type="item.engine" :options="item.options" :title="item.title">
              <LocalChart :example="item"/>
            </G2PlotExample>
          </figure>
          <aside aria-label="读图说明">
            <div><h5>适用问题</h5><p>{{ item.use }}</p></div>
            <div><h5>读这幅图</h5><p>{{ item.reading }}</p></div>
          </aside>
        </div>
      </div>
      <details :key="item.type" class="atlas-data"><summary>查看示例数据</summary>
        <table v-for="(rows,i) in tables" :key="i">
          <caption v-if="tables.length>1">{{ ['每日借阅','阅读偏好'][i] }}</caption>
          <thead><tr><th v-for="key in Object.keys(rows[0])" :key="key" scope="col">{{ key }}</th></tr></thead>
          <tbody><tr v-for="(row,j) in rows" :key="j"><td v-for="key in Object.keys(rows[0])" :key="key">{{ Array.isArray(row[key]) ? row[key].join('、') : row[key] }}</td></tr></tbody>
        </table>
      </details>
    </section>
    <h3 class="sec" id="chart-compare">用同一份数据比较</h3>
    <p>100 名读者各选一种偏好的书类。要读出科学比历史多几人，用条形图对齐两条柱的末端；要看文学占总体多少，用饼图读出 40%。班级、门类、日期是不同的分组方式，比较前先确认每个数字是按什么分组得到的。</p>
    <p>同样是 22 名学生的作答用时，直方图保留各区间的人数，箱线图突出中位数和四分位距，小提琴图描出估计的分布形状。三图可以互相补充。</p>
    <p>同一批学生还可以用散点图看个人分数，用分箱热力图看区间人数。三维散点图再加入睡眠时长，每个点仍对应同一名学生。图书馆的例子则把同一批人数分别画成格子的颜色和柱子的高度，两个图的峰值出现在同一天、同一时刻。</p>
    <h3 class="sec" id="chart-scale">刻度与分母</h3>
    <p>画直方图时，若纵轴为频率密度，则每根柱子的面积等于该组频率，所有柱子的面积之和为 1。读双轴图要分别核对左右轴的单位；读漏斗图要区分“占报名人数”和“占上一阶段人数”。</p>
    <p>图型目录依据 G2Plot 的正式导出整理，旧名 MultiView 合并到组合图。<a href="https://github.com/antvis/G2Plot/blob/2.4.35/src/index.ts" target="_blank" rel="noopener noreferrer">G2Plot 官方图型清单</a></p>
  </ChPage>
</template>
<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ChPage from '../../../components/ChPage.vue';
import { STAT_BASE, STAT_CHAPTERS } from './statnav.js';
import { gallery, groupNames, tablesFor } from './gallery/examples.js';
import G2PlotExample from './gallery/G2PlotExample.vue';
import LocalChart from './gallery/LocalChart.js';
import SpatialChart from './gallery/SpatialChart.vue';
import { spatialTypes } from './gallery/spatial-data.js';
const officialCount = gallery.filter(chart => chart.options && chart.type === chart.engine).length;
const route=useRoute(),router=useRouter();
const item=computed(()=>gallery.find(d=>d.type===route.query.plot)??gallery[0]);
const choices=computed(()=>gallery.filter(d=>d.group===item.value.group));
const tables=computed(()=>tablesFor(item.value.type));
function select(type){router.replace({path:route.path,query:{...route.query,plot:type}});}
function selectGroup(group){if(group!==item.value.group)select(gallery.find(d=>d.group===group).type);}
</script>
<style scoped>
.atlas { --atlas-paper:color-mix(in srgb,var(--bg2) 91%,var(--blue)); }
.atlas-panel {padding:clamp(10px,2cqi,18px);border:1px dashed color-mix(in srgb,var(--blue) 50%,var(--line));border-radius:16px;background:radial-gradient(ellipse at 35% 40%,var(--atlas-paper),var(--bg2) 80%);}
.atlas-groups,.atlas-types {display:flex;flex-wrap:wrap;gap:6px;}
.atlas-types {margin-top:8px;}
.atlas button {cursor:pointer;font:inherit;}
.atlas-groups button,.atlas-types button {border:1px solid var(--line);color:var(--mut);background:var(--card);border-radius:7px;padding:5px 11px;}
.atlas-groups button {font-family:var(--font-song);font-size:1rem;}
.atlas-types button {position:relative;padding-inline:16px;font-size:.89rem;}
.atlas button[aria-pressed=true] {border-color:var(--blue);color:var(--ink);background:color-mix(in srgb,var(--blue) 13%,var(--bg2));}
.atlas-types button[aria-pressed=true]::before {content:'';position:absolute;left:6px;top:50%;width:5px;height:5px;border-radius:50%;transform:translateY(-50%);background:var(--green);box-shadow:0 0 5px var(--green);}
.atlas-title {margin:12px 0 6px;font-size:1.26rem;}
.atlas-title small {color:var(--mut);font-weight:400;font-size:.86rem;margin-left:6px;}
.atlas-grid {display:grid;grid-template-columns:minmax(0,3.4fr) minmax(175px,1fr);gap:10px;}
.atlas-grid figure,.atlas-grid aside {margin:0;padding:12px;min-width:0;border:1px dashed color-mix(in srgb,var(--blue) 45%,var(--line));border-radius:12px;background:radial-gradient(ellipse at 35% 40%,var(--atlas-paper),var(--bg2) 80%);}
.atlas-grid figcaption {color:var(--ink);font-family:var(--font-song);font-size:1.05rem;}
.atlas-grid aside {display:grid;align-content:center;gap:10px;}
.atlas-grid aside div {border-radius:7px;background:color-mix(in srgb,var(--blue) 8%,transparent);padding:8px 10px;}
.atlas-grid aside div+div {background:color-mix(in srgb,var(--orange) 8%,transparent);}
.atlas-grid h5,.atlas-grid aside p {font-family:KaiTi,"Kaiti SC",STKaiti,serif;margin:0;}
.atlas-grid h5 {font-size:1.08rem;color:var(--blue);}
.atlas-grid aside div+div h5 {color:var(--orange);}
.atlas-grid aside p {font-size:1.05rem;line-height:1.55;margin-top:4px;}
.atlas-grid :deep(.gallery-svg) {display:block;width:100%;height:auto;max-height:500px;}
.atlas-grid :deep(.gallery-sparkline) {max-width:340px;margin:auto;}
.atlas-grid :deep(.gallery-svg text) {font-family:var(--font-song);cursor:default;stroke:none;}
.atlas-data {margin-top:10px;color:var(--mut);}
.atlas-data summary {cursor:pointer;}
.atlas-data table {border-collapse:collapse;text-align:left;margin:8px 0;font-variant-numeric:tabular-nums;}
.atlas-data th,.atlas-data td {padding:4px 12px;border-bottom:1px solid var(--line);}
.atlas {container-type:inline-size;}
@media print {.atlas-groups,.atlas-types {display:none;}}
.atlas-grid :deep(iframe) {height:clamp(285px,52cqi,500px);}
@container (max-width:810px) {
  .atlas-grid {grid-template-columns:1fr;}
  .atlas-grid aside {grid-template-columns:repeat(2,minmax(0,1fr));}
}
@container (max-width:450px) {.atlas-grid aside {grid-template-columns:1fr;}}
</style>

