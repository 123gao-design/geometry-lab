<template>
  <ChPage class="conic-secondary-lecture" :cur="3" no="综3" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[2]" sub="移动两弦的公共点，从共线、垂直到角平分逐层检查焦点条件。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'quad', t: '一般点已经足以产生一条定直线' }, { id: 'angle', t: '为什么移出焦点后，共线还在，角平分却可能消失' }, { id: 'directrix', t: '垂直焦半径构造的准线与辅助圆构造' }]">
    <TheoremReader :chapter="3" />
    <h3 class="sec" id="quad">一般点已经足以产生一条定直线</h3>
    <p>取非退化圆锥曲线，两条不同割线过固定点 <Katex tex="T"/>，端点依次为 <Katex tex="A,B"/> 与 <Katex tex="C,D"/>。连出 <Katex tex="U=AC\cap BD"/>、<Katex tex="V=AD\cap BC"/>。在非退化构型中，<Katex tex="U,V"/> 同在 <Katex tex="T"/> 的极线上（第 13 条的固定点版本）。</p>
    <p>可直接用坐标证明。以 <Katex tex="T"/> 为原点，以两条割线为坐标轴，两坐标分别表示沿两割线方向走的倍数，令四端坐标为 <Katex tex="(r,0),(s,0),(0,m),(0,n)"/>。沿第一条轴，<Katex tex="T"/> 关于 <Katex tex="r,s"/> 的调和共轭坐标是 <Katex tex="2rs/(r+s)"/>，第二条轴上相应为 <Katex tex="2mn/(m+n)"/>。两点连线的方程为</p>
    <Katex display tex="\left(\frac1r+\frac1s\right)x+\left(\frac1m+\frac1n\right)y=2."/>
    <p>交点 <Katex tex="U"/> 同时满足 <Katex tex="x/r+y/m=1,\ x/s+y/n=1"/>，相加正是上式；交换 <Katex tex="m,n"/> 即得 <Katex tex="V"/>。它是 <Katex tex="T"/> 的极线，因为一般二次方程在两坐标轴上分别用韦达公式给出的这两个系数，恰等于在原点极化后的线性系数。该证明允许选斜坐标，故 <Katex tex="T"/> 可取轴外，也可取曲线外有两条实割线的位置。</p>
    <ConicFigure head="bottom" number="综3" title="移动极点，比较两个交叉方向" :factory="polarCross" :legend="[ ['mint','交叉连线'], ['violet','公共点的极线'] ]">将 <Katex tex="T"/> 从焦点拖离焦轴。两条弦的交叉方向用点积核验垂直，用代入极线的残差核验共线。切换固定点后，分别读这两项。</ConicFigure>
    <p>若公共点正好是焦点，即 <Katex tex="T=F"/>，极线就是准线。取第二条割线为焦轴，其两端是轴顶点，便得到第 11 条中顶点、弦端、准线交点的两组三点共线。抛物线把第二个轴顶点解释为轴向无穷远点，相应连线画成平行于轴的直线。</p>

    <h3 class="sec" id="angle">为什么移出焦点后，共线还在，角平分却可能消失</h3>
    <p>取 <Katex tex="x^2/a^2+y^2/B=1"/>，其中椭圆 <Katex tex="B=b^2"/>，双曲线 <Katex tex="B=-b^2"/>。先把 <Katex tex="T=(n,0)"/> 放在焦轴上，并假定 <Katex tex="n\ne0,\ n^2\ne a^2"/>。两交叉点都在 <Katex tex="x=a^2/n"/> 上。由完全四点形对角三角形自极，<Katex tex="U,V"/> 相互共轭；将它们的纵坐标记为 <Katex tex="u,v"/>，代入极线得 <Katex tex="uv=B(1-a^2/n^2)"/>。除以 <Katex tex="(a^2/n-n)^2"/> 得</p>
    <Katex display tex="k_{TU}k_{TV}=-\frac{B}{a^2-n^2}."/>
    <p>因此，普通直角成立恰需 <Katex tex="n^2=a^2-B=c^2"/>。在第 11 条的准线构图中就得到第 12 条的焦点直角。又由完全四点形，原两弦和 <Katex tex="TU,TV"/> 构成调和线束。以两条垂直的 <Katex tex="TU,TV"/> 作坐标轴时，它们的斜率为 <Katex tex="0,\infty"/>，调和条件使原两弦斜率互为相反数。所以 <Katex tex="TU,TV"/> 是原两弦的内外角平分线（第 14 条）。取 <Katex tex="a=2,b=1,n=1"/> 即有斜率积 <Katex tex="-1/3"/>，虽然两个交叉点仍在定直线上。</p>
    <p>轴外也能作出精确判断。记 <Katex tex="\mathbf H=\operatorname{diag}(1/a^2,1/b^2)"/>，<Katex tex="k=1-\vec{T}^{\mathsf T}\mathbf{H}\vec{T}"/>。沿两个交叉方向各取单位向量 <Katex tex="\vec u,\vec v"/>，以 <Katex tex="\alpha,\beta"/> 表示从 <Katex tex="T"/> 出发的有向距离。写 <Katex tex="\overrightarrow{TU}=\alpha\vec u,\ \overrightarrow{TV}=\beta\vec v"/>，由两点都在极线上得 <Katex tex="\alpha \vec{T}^{\mathsf T}\mathbf{H}\vec{u}=\beta \vec{T}^{\mathsf T}\mathbf{H}\vec{v}=k"/>。再将 <Katex tex="\vec{U}^{\mathsf T}\mathbf{H}\vec{V}=1"/> 展开，消去 <Katex tex="\alpha,\beta"/>，得 <Katex tex="\vec{u}^{\mathsf T}\mathbf{G}\vec{v}=0"/>，其中矩阵 <Katex tex="\mathbf G"/> 收集两个方向分量乘积的系数，<Katex tex="\mathbf G=(\mathbf H\vec T)(\mathbf H\vec T)^\mathsf T+k\mathbf H"/>。这说明一般内点仍有一对共轭方向。若要对每一组割线都变成欧氏垂直，则 <Katex tex="\mathbf G"/> 必须是单位阵的倍数：每一对共轭方向可由调和线束反作两条割线，例如在这两方向的坐标系选一对斜率互为相反数的直线。上一讲已算出 <Katex tex="\mathbf G"/> 为标量阵恰在两个焦点处。</p>

    <h3 class="sec" id="directrix">垂直焦半径构造的准线与辅助圆构造</h3>
    <p>对抛物线也能单独核验第 12 条。设 <Katex tex="y^2=2px"/>，焦点弦两端的纵坐标为 <Katex tex="y_1,y_2"/>。用弦方程 <Katex tex="2px-(y_1+y_2)y+y_1y_2=0"/> 代入焦点得 <Katex tex="y_1y_2=-p^2"/>。从轴向无穷远顶点向两端作连线，它们在准线上截得 <Katex tex="(-p/2,y_i)"/>。从焦点指向两点的向量点积为 <Katex tex="p^2+y_1y_2=0"/>。</p>
    <p>读推论 2 时，可以先顺着题目找交点，再反过来找极线。<router-link to="/conics/def4#d4-cartesian">以焦点为原点写统一方程</router-link>，利用切线与垂直条件可先证交点 <Katex tex="Q"/> 在准线上。这样 <Katex tex="Q"/> 既在切点 <Katex tex="P"/> 的极线上，也在焦点 <Katex tex="F"/> 的极线上。用两次互反性就得到：<Katex tex="Q"/> 的极线是 <Katex tex="FP"/>。可对照<router-link to="/conics/ch4#c4-polar-equation">极线方程的推导</router-link>，再在<router-link to="/conics/syn3?theorem=2#theorem-2">推论 2 的动图与极点极线证明</router-link>中核对直角与自极三角形。</p>
    <p>换回以中心为原点的坐标，也能反向作图。取右焦点 <Katex tex="F=(c,0)"/> 的准线上一点 <Katex tex="Q=(a^2/c,v)"/>。其极线方程为 <Katex tex="x/c+vy/B=1"/>，法向量 <Katex tex="(1/c,v/B)"/> 与 <Katex tex="Q-F=(B/c,v)"/> 平行。故过 <Katex tex="F"/> 垂直于 <Katex tex="FQ"/> 的直线正是 <Katex tex="Q"/> 的极线。该线上的实曲线点 <Katex tex="P"/> 以 <Katex tex="Q"/> 为切线上的点；正向构图就是“<Katex tex="P"/> 处切线与过 <Katex tex="F"/> 的焦半径垂线相交于准线”。顶点对应两线平行。抛物线 <Katex tex="y^2=2px"/> 用 <Katex tex="y_Qy=p(x+x_Q)"/> 作同样的代入即可。</p>
    <p>第 38 条以中心 <Katex tex="O"/> 为圆心，以长半轴或实半轴 <Katex tex="a"/> 为半径。若将焦点换成任意非中心且不在辅助圆上的点 <Katex tex="T"/>，将半径改为 <Katex tex="R"/>，切点仍记为 <Katex tex="Q"/>。切线条件给出 <Katex tex="\overrightarrow{OP}\cdot\overrightarrow{OQ}=R^2"/>，垂直条件给出 <Katex tex="\overrightarrow{OP}\cdot\overrightarrow{TQ}=0"/>，相减得 <Katex tex="\overrightarrow{OP}\cdot\overrightarrow{OT}=R^2"/>。这正是辅助圆关于 <Katex tex="T"/> 的极线。取 <Katex tex="T=F_1,R=a"/> 得到焦点对应的准线，可达点还须满足 <Katex tex="|OP|\ge a"/>。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import ConicFigure from "../../../components/ConicFigure.vue";
import { polarCross } from "../../../boards/conics/secondary/constructions.js";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
