<template>
  <ChPage :cur="3" no="D3" :base="D_BASE" :chapters="D_CHAPTERS"
    :title="D_CHAPTERS[2]" sub="当两根都写不出来时，保留等高关系。根的比值、根的中点和根的乘积分别给出三种证明入口。"
    :toc="[{ id: 'ratio', t: '用根的比值消参' }, { id: 'mean', t: '在弦中点两侧配对' }, { id: 'product', t: '根积与参数题' }]">
    <h3 class="sec" id="ratio">用根的比值消参</h3>
    <p>再看 <Katex tex="x-1-\ln x=h"/> 的两根 <Katex tex="0<a<1<b"/>。把两个方程相减，高度 <Katex tex="h"/> 消失，剩下 <Katex tex="b-a=\ln(b/a)"/>。等式中已经出现比值，令 <Katex tex="u=b/a>1"/>，就能用一个变量同时表示两个根：</p>
    <p><Katex display tex="a=\frac{\ln u}{u-1},\qquad b=\frac{u\ln u}{u-1}."/></p>
    <p>要证 <Katex tex="a+b>2"/>，只需证 <Katex tex="\ln u>2(u-1)/(u+1)"/>。两边作差得 <Katex tex="Q(u)"/>。它满足 <Katex tex="Q(1)=0"/>，而</p>
    <p><Katex display tex="Q'(u)=\frac{1}{u}-\frac{4}{(u+1)^2}=\frac{(u-1)^2}{u(u+1)^2}>0\quad(u>1)."/></p>
    <p>故 <Katex tex="Q(u)>0"/>，根和的结论成立。还能多走一步。写 <Katex tex="u=e^{2s},\ s>0"/>，则 <Katex tex="\sqrt{ab}=2s/(e^s-e^{-s})"/>。上一讲已经证明 <Katex tex="e^s-e^{-s}>2s"/>，于是得到了更精确的位置关系：</p>
    <div class="note good"><Katex display tex="\sqrt{ab}<1<\frac{a+b}{2}"/>极值点的横坐标夹在两根的几何平均数与算术平均数之间。比如取 <Katex tex="u=2"/>，就回到了第一讲的那对等高点。</div>
    <div class="board-wrap"><BoardMount :factory="createMeansBoard" />
      <div class="cap">图 D3 · <b>把两根和三个均值放在同一把尺上</b>。调节根的比值，上方标出两根，下方比较三个均值的位置。取比值为 1 时，两根在谷底合并。</div>
    </div>
    <h3 class="sec" id="mean">在弦中点两侧配对</h3>
    <p>同一道题也可以直接从中点出发。令 <Katex tex="m=(a+b)/2,\ d=(b-a)/2"/>，则 <Katex tex="m-d=a>0"/>。利用 <Katex tex="\ln b-\ln a=b-a"/> 和对数的积分公式，在区间中点把积分分成两半，右半取 <Katex tex="x=m+t"/>，左半取 <Katex tex="x=m-t"/>，得到</p>
    <p><Katex display tex="1=\frac{\ln b-\ln a}{b-a}=\frac1{2d}\int_0^d\left(\frac1{m-t}+\frac1{m+t}\right)\,dt."/></p>
    <p>对于 <Katex tex="0<t\le d"/>，括号中两项之和等于 <Katex tex="2m/(m^2-t^2)>2/m"/>。积分取平均后仍为严格不等式，因此 <Katex tex="1>1/m"/>，即 <Katex tex="m>1"/>。这里的 <Katex tex="1=(b-a)/(\ln b-\ln a)"/> 叫作两根的<strong>对数平均数</strong>；画板中固定的刻度 1 正好有了第二层含义。</p>
    <h3 class="sec" id="product">遇到根积，用初等代数；遇到参数，先找尺度</h3>
    <p><strong>对勾函数。</strong> 对 <Katex tex="g(x)=x+p/x,\ x>0,\ p>0"/>，均值不等式给出最低点 <Katex tex="c=\sqrt p"/>。给定 <Katex tex="H>2\sqrt p"/>，等高方程化为 <Katex tex="x^2-Hx+p=0"/>，两根均为正，且 <Katex tex="a+b=H,\ ab=p"/>。于是无需再求导，就能写出偏移的精确值：</p>
    <p><Katex display tex="m-c=\frac{a+b}{2}-\sqrt{ab}=\frac{(\sqrt b-\sqrt a)^2}{2}=\frac{H-2\sqrt p}{2}>0."/></p>
    <p>对数模型的极值点在几何平均数与算术平均数之间；在对勾函数里，极值点恰好等于几何平均数。这里严格大于零来自两根互异；水平线降到最低点，等号随之成立。</p>
    <p><strong>带参数的对数方程。</strong> 若 <Katex tex="\alpha>0"/>，方程 <Katex tex="x-\alpha\ln x=k"/> 何时有两个正根？两根之和能否小于 <Katex tex="2\alpha"/>？导数 <Katex tex="1-\alpha/x"/> 在 <Katex tex="x=\alpha"/> 变号，最低高度是 <Katex tex="k_0=\alpha-\alpha\ln\alpha"/>。两端函数值趋于正无穷，因此 <Katex tex="k>k_0"/> 时恰有两根。</p>
    <p>令 <Katex tex="x=\alpha v"/>，原方程化为 <Katex tex="v-1-\ln v=(k-k_0)/\alpha"/>。这是本讲已经证明的标准模型。把两根按相同尺度乘回 <Katex tex="\alpha"/>，便得 <Katex tex="\sqrt{x_1x_2}<\alpha<(x_1+x_2)/2"/>。所以两根存在时，根和严格大于 <Katex tex="2\alpha"/>；只有在 <Katex tex="k=k_0"/>、两根合并时取等号。</p>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import Katex from '../../../components/Katex.vue';
import BoardMount from '../../../components/BoardMount.vue';
import { createMeansBoard } from '../../../boards/functions/applications/shift.js';
import { D_BASE, D_CHAPTERS } from './dnav.js';
</script>

<style src="../properties/preset-row.css"></style>
