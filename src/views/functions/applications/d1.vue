<template>
  <ChPage :cur="1" no="D1" :base="D_BASE" :chapters="D_CHAPTERS"
    :title="D_CHAPTERS[0]" sub="水平线升高时，极小值点留在原处。两个等高点的中点会怎样移动？"
    :toc="[{ id: 'chord', t: '从两个根看水平弦' }, { id: 'distance', t: '两段距离决定方向' }, { id: 'origin', t: '偏移从哪里来' }]">
    <h3 class="sec" id="chord">从两个根看水平弦</h3>
    <p>在<router-link to="/functions/v3">极值与最值</router-link>中，我们用导数找到谷底。现在固定这条曲线，画一条水平线 <Katex tex="y=h"/>。设函数在 <Katex tex="c"/> 左侧连续严格递减，右侧连续严格递增。当 <Katex tex="h>f(c)"/> 且这个高度在两支上都能取到时，方程 <Katex tex="f(x)=h"/> 在这两支上各有一个根，记为 <Katex tex="a<c<b"/>。</p>
    <p>两交点连成一条水平弦，弦中点的横坐标是 <Katex tex="m=(a+b)/2"/>。抛物线的每条水平弦都被对称轴平分。把画板切到对数模型，观察谷底的竖直虚线落在弦的什么位置。</p>
    <div class="board-wrap"><BoardMount :factory="createChordBoard" />
      <div class="cap">图 D1 · <b>水平弦与谷底</b>。拖动高度，比较弦中点与谷底的横坐标。把高度降到零，两交点合并。</div>
    </div>
    <h3 class="sec" id="distance">两段距离决定方向</h3>
    <p>从谷底的横坐标出发，向左走 <Katex tex="L=c-a"/> 到第一个根，向右走 <Katex tex="R=b-c"/> 到第二个根。两式相减得到</p>
    <p><Katex display tex="m-c=\frac{a+b-2c}{2}=\frac{R-L}{2}."/></p>
    <div class="note good">本文统一用 <Katex tex="\Delta=m-c"/> 表示<strong>弦中点相对极值点</strong>的有向偏移。若 <Katex tex="R>L"/>，则中点在右，极值点在中点左侧，题目中常写作 <Katex tex="a+b>2c"/>。若 <Katex tex="R<L"/>，则中点在左，极值点在中点右侧。两段等长时 <Katex tex="\Delta=0"/>。</div>
    <p>例如对 <Katex tex="f(x)=x-1-\ln x"/>，取 <Katex tex="a=\ln 2,\ b=2\ln 2"/>。因为 <Katex tex="b-a=\ln(b/a)=\ln 2"/>，两点确实等高。极小值点在 <Katex tex="c=1"/>，而 <Katex tex="m=\tfrac32\ln 2\approx1.040"/>。这个例子说明了方向；要证明每一条水平弦都有同样的方向，还需要比较两支的函数值。</p>
    <h3 class="sec" id="origin">偏移从哪里来</h3>
    <p>先做一个等距离实验。从谷底分别向左右走同样远，若左侧升得更高，右侧就要再向外走一段才能达到同一高度。因此右边的等高根更远，弦中点向右偏。这个推理用到了右支严格递增，下一讲会把它写成可验算的不等式。对于极大值点，把函数改成 <Katex tex="-f"/>，峰顶变成谷底，每对等高点的横坐标都保持原值。</p>
    <p>从<router-link to="/functions/v6">泰勒展开</router-link>还能看清谷底附近的形状。设 <Katex tex="f"/> 在 <Katex tex="c"/> 附近三阶连续可导，且 <Katex tex="f'(c)=0,\ f''(c)>0"/>。在两侧分别展开并相减，常数项和二次项相消，得到</p>
    <p><Katex display tex="f(c+t)-f(c-t)=\tfrac13 f'''(c)t^3+o(t^3)."/></p>
    <p>当 <Katex tex="f'''(c)\ne0"/> 时，三次项给出充分靠近谷底时的左右高低。若三阶导数为零，需要继续考察高阶项或直接比较函数值。要把结论推广到远处的水平弦，还得在整个所需区间上证明差的符号。</p>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import Katex from '../../../components/Katex.vue';
import BoardMount from '../../../components/BoardMount.vue';
import { createChordBoard } from '../../../boards/functions/applications/shift.js';
import { D_BASE, D_CHAPTERS } from './dnav.js';
</script>

<style src="../properties/preset-row.css"></style>
