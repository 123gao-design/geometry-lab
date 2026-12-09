<template>
  <ChPage class="conic-secondary-lecture" :cur="5" no="综5" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[4]" sub="区分固定方向与固定过点，从点差方程反作实弦，确定轨迹的可达范围。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'direction', t: '固定方向，从点差得到直径' }, { id: 'locus', t: '固定过点，为何只能画出一段椭圆弧' }, { id: 'pair', t: '辨清第二交点后再谈定方向' }]">
    <TheoremReader :chapter="5" />
    <h3 class="sec" id="direction">固定方向，从点差得到直径</h3>
    <p>记 <Katex tex="B=b^2"/>（椭圆）或 <Katex tex="B=-b^2"/>（双曲线），<Katex tex="\mathbf H=\operatorname{diag}(1/a^2,1/B)"/>。令 <Katex tex="M=(x_M,y_M)"/> 为中点，把一对弦端的位置向量写成 <Katex tex="\vec M+s\vec u,\ \vec M-s\vec u"/>，其中 <Katex tex="\vec u=(u_x,u_y)"/> 是单位弦方向，<Katex tex="s>0"/> 是半弦长。将两个曲线方程相减、相加，分别得到</p>
    <Katex display tex="\vec{M}^{\mathsf T}\mathbf{H}\vec{u}=0"/>
    <Katex display tex="s^2\vec{u}^{\mathsf T}\mathbf{H}\vec{u}=1-\vec{M}^{\mathsf T}\mathbf{H}\vec{M}."/>
    <p>第一式展开为 <Katex tex="x_Mu_x/a^2+y_Mu_y/B=0"/>。两斜率均存在且 <Katex tex="M\ne O"/> 时，这就是第 24 条的 <Katex tex="k_{OM}k_{\text{弦}}=-B/a^2"/>。让弦端合并为一个点，或沿切线方向微分，得第 25 条的同一斜率积。第 33 条则固定直径端点 <Katex tex="\pm(r,t)"/>：从曲线上 <Katex tex="(x,y)"/> 分别连两端，斜率积是 <Katex tex="(y^2-t^2)/(x^2-r^2)=-B/a^2"/>。遇到竖线保留乘开后的方程。</p>
    <p>固定 <Katex tex="\vec u"/>，椭圆的第二式要求 <Katex tex="\vec{M}^{\mathsf T}\mathbf{H}\vec{M}<1"/>，所以中点只跑共轭直径的开线段（第 27 条）。双曲线中若 <Katex tex="\vec{u}^{\mathsf T}\mathbf{H}\vec{u}>0"/>，共轭方向上二次型非正，整条共轭直线可取；若 <Katex tex="\vec{u}^{\mathsf T}\mathbf{H}\vec{u}<0"/>，则需 <Katex tex="\vec{M}^{\mathsf T}\mathbf{H}\vec{M}>1"/>，只取端点外的两条开射线。渐近方向使二次项为零，没有通常的双端弦。</p>
    <p>第 26 条再引入欧氏垂直。中垂线与焦轴交点横坐标是 <Katex tex="x_M+k_{\text{弦}}y_M=e^2x_M"/>，其中用到了上面的点差式。椭圆的非退化弦满足 <Katex tex="|x_M|<a"/>，所以区间为 <Katex tex="(-ec,ec)"/>。反过来给定任一内横坐标，取椭圆内非轴上中点并作其共轭方向的实弦即可；零可取水平弦。排除中垂线和焦轴重合的竖弦。</p>

    <h3 class="sec" id="locus">固定过点，为何只能画出一段椭圆弧</h3>
    <p>若固定的是弦经过的点 <Katex tex="T"/>，在第一式中取方向 <Katex tex="\vec u\parallel\overrightarrow{TM}"/>，整理得到第 28 条的候选轨迹</p>
    <Katex display tex="(\vec M-\vec T/2)^{\mathsf T}\mathbf H(\vec M-\vec T/2)=\vec{T}^{\mathsf T}\mathbf{H}\vec{T}/4."/>
    <p>在椭圆上它是以线段 <Katex tex="OT"/> 的中点为中心的相似椭圆。要验证某个候选点，作直线 <Katex tex="TM"/>，在 <Katex tex="M"/> 的两边各量出第二式所给的 <Katex tex="s"/>，才能得到两个实端点。故在原椭圆内部的部分才对应实弦，切触位置不含。若 <Katex tex="M=T"/> 且 <Katex tex="T"/> 在椭圆内，直接作共轭方向的弦即可；<Katex tex="T=O"/> 时轨迹缩成一点。</p>
    <ConicFigure head="bottom" number="综5" title="固定弦经过的点，转动割线" :factory="midLocus" :legend="[ ['mint','实际可达中点'], ['violet','候选轨迹'] ]">把 <Katex tex="T"/> 从椭圆外拖到内部，再转动直线。紫色虚线是候选轨迹，绿色覆盖的是实弦可达部分。外点的某些方向没有交点。</ConicFigure>
    <p>双曲线须同时验 <Katex tex="s^2>0"/>、<Katex tex="\vec{u}^{\mathsf T}\mathbf{H}\vec{u}\ne0"/>，候选式本身还可能退化。抛物线 <Katex tex="y^2=2px"/> 可直接相减：弦方向满足 <Katex tex="y_Mu_y=pu_x"/>。记非轴向弦的有限斜率为 <Katex tex="k"/>，固定它时 <Katex tex="y_M=p/k"/>，竖弦时 <Katex tex="y_M=0"/>；固定过点时得到 <Katex tex="x_M=x_T+y_M(y_M-y_T)/p"/>。两种情形都要满足 <Katex tex="2px_M>y_M^2"/>，这是端点纵坐标实且互异的条件。</p>

    <h3 class="sec" id="pair">辨清第二交点后再谈定方向</h3>
    <p>第 23 条先做点名明确的版本：固定曲线上一点 <Katex tex="P=(r,t)"/>，分别沿斜率 <Katex tex="\pm k"/> 作直线，取各自的第二交点。沿方向 <Katex tex="(1,\pm k)"/> 的位移记为 <Katex tex="s_\pm"/>。由一根为零的交点方程得</p>
    <Katex display tex="s_\pm=-\frac{2(r/a^2\pm kt/B)}{1/a^2+k^2/B}."/>
    <p>两点的横坐标差为 <Katex tex="s_+-s_-"/>，纵坐标差为 <Katex tex="k(s_++s_-)"/>，相除得到 <Katex tex="Br/(a^2t)"/>，与 <Katex tex="k"/> 无关。要求构型产生两个不同的有限第二交点；竖直连线用方向表述。若把 <Katex tex="P"/> 放在曲线外，一般会出现四个交点，需要另外规定取哪一对，不能沿用“一根为零”的推导。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import ConicFigure from "../../../components/ConicFigure.vue";
import { midLocus } from "../../../boards/conics/secondary/constructions.js";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
