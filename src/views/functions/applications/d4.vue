<template>
  <ChPage :cur="4" no="D4" :base="D_BASE" :chapters="D_CHAPTERS" :title="D_CHAPTERS[3]"
    sub="水平线有两个交点时，偏移方向给出根和的界。根积、倒数和，以及根和与根积本身，还要看参数和高度。"
    :toc="[{ id: 'exist', t: '先确定两根存在' }, { id: 'compare', t: '根和、根积与倒数和' }, { id: 'scale', t: '根和与根积谁大' }]">
    <h3 class="sec" id="exist">固定谷底，让参数改变两侧的形状</h3>
    <p>上一讲的对数模型中，极小值点随参数一起移动。现在让谷底固定在 <Katex tex="(1,0)"/>，只改变曲线两侧的形状。取实参数 <Katex tex="\lambda"/>，考察</p>
    <p><Katex display tex="f_\lambda(x)=\frac{(x-1)^2}{1+\lambda(x-1)},\qquad 1+\lambda(x-1)>0."/></p>
    <p>令 <Katex tex="z=x-1"/>，导数为 <Katex tex="z(2+\lambda z)/(1+\lambda z)^2"/>。由于 <Katex tex="2+\lambda z=1+(1+\lambda z)>0"/>，函数在谷底左侧严格递减，右侧严格递增。当 <Katex tex="\lambda=0"/> 时得到抛物线；当 <Katex tex="\lambda\ne0"/> 时，定义域一端靠近分母的零点，另一端伸向无穷，两端的函数值都趋于正无穷。</p>
    <p>所以 <Katex tex="h<0"/> 时水平线与曲线无交点，<Katex tex="h=0"/> 时相切于谷底，<Katex tex="h>0"/> 时恰有两个不同的根 <Katex tex="a<1<b"/>。下面比较根时都取 <Katex tex="h>0"/>。</p>
    <div class="board-wrap"><BoardMount :factory="createParameterBoard"/>
      <div class="cap">图 D4a · <b>形状参数与水平弦</b>。固定高度，依次把形状参数调到 0、0.5、1、1.5。观察弦中点何时经过谷底的竖线，根积又在何时经过 1。</div>
    </div>
    <h3 class="sec" id="compare">同一对根，有三条不同的分界线</h3>
    <p>先看任意一对跨过极值点的根。写成 <Katex tex="a=c-L,\ b=c+R"/>，其中 <Katex tex="L,R>0"/>，令 <Katex tex="S=a+b,\ P=ab"/>。展开便得</p>
    <p><Katex display tex="S-2c=R-L,\qquad P-c^2=c(R-L)-LR."/></p>
    <p>偏移直接决定 <Katex tex="S-2c"/> 的符号。判断根积还要计入两段距离的乘积：例如 <Katex tex="c>0"/> 且中点在右时，只有 <Katex tex="c(R-L)>LR"/> 才有 <Katex tex="P>c^2"/>。另一个对所有不同实根都成立的关系是 <Katex tex="S^2-4P=(b-a)^2>0"/>；两根合并时恰好取等号。</p>
    <p>将等高方程写成 <Katex tex="z^2-\lambda h z-h=0"/>。它的两根是 <Katex tex="a-1"/> 与 <Katex tex="b-1"/>。用韦达定理，先得 <Katex tex="(a-1)+(b-1)=\lambda h"/> 和 <Katex tex="(a-1)(b-1)=-h"/>，再还原出</p>
    <p><Katex display tex="S=a+b=2+\lambda h,\qquad P=ab=1+(\lambda-1)h."/></p>
    <ul>
      <li><strong>根和看零。</strong> 弦中点的偏移为 <Katex tex="m-1=\lambda h/2"/>。因此 <Katex tex="\lambda<0"/> 时中点在左，<Katex tex="\lambda=0"/> 时居中，<Katex tex="\lambda>0"/> 时在右。</li>
      <li><strong>根积看一。</strong> <Katex tex="P-1=(\lambda-1)h"/>。例如固定 <Katex tex="h=1/2"/>，取 <Katex tex="\lambda=1/2,1,3/2"/>，中点都向右偏，而根积依次为 <Katex tex="3/4,1,5/4"/>。只知道根和大于 2，还不能确定根积与 1 的关系。</li>
      <li><strong>倒数和看二，但要先看根的符号。</strong> 因为 <Katex tex="b>1"/>，两根均为正等价于 <Katex tex="P>0"/>。此时 <Katex tex="\frac1a+\frac1b-2=\frac{S-2P}{P}=\frac{(2-\lambda)h}{P}"/>，故 <Katex tex="\lambda<2,\ =2,\ >2"/> 分别给出倒数和大于、等于、小于 2。若 <Katex tex="P<0"/>，分母变号，比较方向反转；若 <Katex tex="P=0"/>，倒数和无定义。</li>
    </ul>
    <div class="note good">还有一个与形状参数无关的量。把左、右两段的长度相乘，得 <Katex tex="(1-a)(b-1)=h"/>。所以固定高度时，一边被拉长，另一边就相应缩短。把等式展开又得到 <Katex tex="S-P=1+h>0"/>：在这个模型中，根和始终大于根积。</div>
    <h3 class="sec" id="scale">根和与根积本身，哪一个更大？</h3>
    <p>换一族始终有正根的函数 <Katex tex="g_s(x)=[\ln(x/s)]^2,\ x>0,\ s>0"/>。它在 <Katex tex="x=s"/> 取最小值零。负高度无根，零高度两根合并；正高度令 <Katex tex="t=\sqrt h"/>，从 <Katex tex="\ln(x/s)=\pm t"/> 得到 <Katex tex="a=se^{-t},\ b=se^t"/>。</p>
    <div class="board-wrap"><BoardMount :factory="createScaleBoard"/>
      <div class="cap">图 D4b · <b>同一偏移方向下的根和与根积</b>。固定尺度为 3，先把高度调到 0.5，再升到 1。弦中点都在极值点右侧，观察“和减积”的符号。</div>
    </div>
    <p>这次 <Katex tex="P=s^2"/> 恒定。两根互异，由算术平均数大于几何平均数，<Katex tex="m>\sqrt{ab}=s"/>，弦中点始终向右。要直接比较根和与根积，则要多算一步：</p>
    <p><Katex display tex="S-P=s\big(e^t+e^{-t}-s\big)."/></p>
    <p>固定高度，分界值就是 <Katex tex="s_*=e^t+e^{-t}"/>：取 <Katex tex="s<s_*"/> 时根和较大，取 <Katex tex="s=s_*"/> 时两者相等，取 <Katex tex="s>s_*"/> 时根积较大。原因是横坐标同时放大时，根和按一次方放大，根积按二次方放大。</p>
    <p>反过来固定 <Katex tex="s=3"/>，可直接求出翻转的高度。令 <Katex tex="y=e^t>1"/>，则 <Katex tex="S=P"/> 等价于 <Katex tex="y+1/y=3"/>，即 <Katex tex="y=(3+\sqrt5)/2"/>。所以临界高度是 <Katex tex="h_*=[\ln((3+\sqrt5)/2)]^2\approx0.926"/>。由于 <Katex tex="e^t+e^{-t}"/> 对 <Katex tex="t>0"/> 严格递增，低于这个高度的正水平线上 <Katex tex="S<P"/>，高于它时 <Katex tex="S>P"/>。</p>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import BoardMount from '../../../components/BoardMount.vue';
import Katex from '../../../components/Katex.vue';
import { createParameterBoard, createScaleBoard } from '../../../boards/functions/applications/shift.js';
import { D_BASE, D_CHAPTERS } from './dnav.js';
</script>
<style src="../properties/preset-row.css"></style>
