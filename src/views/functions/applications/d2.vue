<template>
  <ChPage :cur="2" no="D2" :base="D_BASE" :chapters="D_CHAPTERS"
    :title="D_CHAPTERS[1]" sub="把一个根关于极值点反射。比较镜像处的高度，就能判断另一个根还要走多远。"
    :toc="[{ id: 'reflect', t: '用镜像根比较距离' }, { id: 'log', t: '对数模型的完整证明' }, { id: 'exp', t: '指数模型为何反向' }]">
    <h3 class="sec" id="reflect">用镜像根比较距离</h3>
    <p>沿用 <Katex tex="a<c<b"/> 与 <Katex tex="f(a)=f(b)"/>。从已知左根出发，取 <Katex tex="t=c-a"/>，把它映到右侧的 <Katex tex="c+t=2c-a"/>。确认镜像在右侧递增区间内，就可以用函数值的次序比较横坐标。为此构造<strong>对称差</strong></p>
    <p><Katex display tex="D(t)=f(c+t)-f(c-t),\qquad D(0)=0."/></p>
    <p>若 <Katex tex="D(t)<0"/>，则 <Katex tex="f(c+t)<f(a)=f(b)"/>，右支递增给出 <Katex tex="c+t<b"/>，即 <Katex tex="a+b>2c"/>。同理，<Katex tex="D(t)>0"/> 给出 <Katex tex="a+b<2c"/>。若两者相等，右支的严格单调性保证镜像恰好就是右根。</p>
    <div class="board-wrap"><BoardMount :factory="createMirrorBoard" />
      <div class="cap">图 D2 · <b>离谷底同样远的两点</b>。两根竖线离谷底等远。比较它们的高度，再判断右侧要向内还是向外移动才能与左点等高。</div>
    </div>
    <h3 class="sec" id="log">对数模型的完整证明</h3>
    <p>设 <Katex tex="f(x)=x-1-\ln x,\ x>0"/>。其导数 <Katex tex="f'(x)=1-1/x"/> 在 <Katex tex="(0,1)"/> 为负，在 <Katex tex="(1,+\infty)"/> 为正。谷底为 <Katex tex="(1,0)"/>，函数在两端都趋于正无穷，因此每个正高度都恰好有两个根。</p>
    <p>对任一左根 <Katex tex="a"/>，有 <Katex tex="t=1-a\in(0,1)"/>。在这个范围，<Katex tex="1-t"/> 和 <Katex tex="1+t"/> 都在定义域内。代入得</p>
    <p><Katex display tex="D(t)=2t-\ln\frac{1+t}{1-t},\qquad D'(t)=2-\frac{2}{1-t^2}<0."/></p>
    <p>由 <Katex tex="D(0)=0"/> 可知 <Katex tex="D(t)<0"/>。因此 <Katex tex="f(2-a)<f(b)"/>，右支递增给出 <Katex tex="2-a<b"/>。所以<strong>每条非退化水平弦的中点都在 1 的右侧</strong>。这里从左根作镜像，自动满足定义域条件；若从很远的右根往左反射，镜像可能落到非正半轴。</p>
    <h3 class="sec" id="exp">指数模型为何反向</h3>
    <p>换成 <Katex tex="g(x)=e^x-x-1"/>，导数 <Katex tex="g'(x)=e^x-1"/> 在零点两侧由负变正，两端函数值都趋于正无穷。谷底移到原点。对任意 <Katex tex="t>0"/>，有</p>
    <p><Katex display tex="D(t)=e^t-e^{-t}-2t,\qquad D'(t)=(e^{t/2}-e^{-t/2})^2>0."/></p>
    <p>故 <Katex tex="D(t)>0"/>。取 <Katex tex="t=-a"/>，右侧镜像比左根高，右根只需走到 <Katex tex="b<-a"/> 就能等高，即 <Katex tex="a+b<0"/>。两种模型的二阶导数都为正，弦中点却向相反方向偏移。</p>
    <div class="note good"><strong>怎样从导数读出原因？</strong> 对称差的导数为 <Katex tex="D'(t)=f'(c+t)+f'(c-t)"/>。谷底左支斜率为负，因此上式比较的是右侧上升斜率与左侧下降斜率的绝对值。如果在整个比较区间内右侧始终更陡，那么同样远处右点更高，等高时右根反而更近。</div>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import Katex from '../../../components/Katex.vue';
import BoardMount from '../../../components/BoardMount.vue';
import { createMirrorBoard } from '../../../boards/functions/applications/shift.js';
import { D_BASE, D_CHAPTERS } from './dnav.js';
</script>

<style src="../properties/preset-row.css"></style>
