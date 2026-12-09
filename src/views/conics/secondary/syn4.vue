<template>
  <ChPage class="conic-secondary-lecture" :cur="4" no="综4" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[3]" sub="用同一个换端点对合解释中点、平行线和斜率等差，并把角平分推广到轴外。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'swap', t: '一条割线上的换端点公式' }, { id: 'equal', t: '从平分线段到平分角，任意极点怎么作' }, { id: 'tangent', t: '切点弦、中点与平行的三种用法' }]">
    <TheoremReader :chapter="4" />
    <h3 class="sec" id="swap">一条割线上的换端点公式</h3>
    <p>固定曲线外或内的一点 <Katex tex="T"/>，将曲线上一点换成直线穿过 <Katex tex="T"/> 后的另一交点。为看清这个变换，把 <Katex tex="T"/> 当作原点，将曲线方程除以常数项，写成 <Katex tex="Q(x)+L(x)+1=0"/>，其中 <Katex tex="Q"/> 为二次齐次式，<Katex tex="L"/> 为一次齐次式。以 <Katex tex="X"/> 表示曲线上一个点的坐标对，<Katex tex="s"/> 表示以原点为起点沿该方向移动的倍数。于是 <Katex tex="sX"/> 在曲线上的方程为 <Katex tex="s^2Q(X)+sL(X)+1=0"/>。已知一根为 1，另一根为 <Katex tex="1/Q(X)=-1/(1+L(X))"/>。</p>
    <p>因此换端点的公式是 <Katex tex="X'=-X/(1+L(X))"/>。它也适用于一般点。用三个数组成齐次坐标，<Katex tex="w\ne0"/> 时 <Katex tex="(x,y,w)"/> 表示普通点 <Katex tex="(x/w,y/w)"/>，整体乘以非零数仍是同一点。此时换点写成线性变换 <Katex tex="(x,y,w)\mapsto(-x,-y,w+L(x,y))"/>，故保持共线，并交换相应直线。除 <Katex tex="T"/> 外，它固定 <Katex tex="L(X)=-2"/> 上的每一点，这就是极线。过 <Katex tex="T"/> 的一条直线若交极线于 <Katex tex="S"/>，在这条直线上以 <Katex tex="T,S"/> 为 0、1，用 <Katex tex="z,z'"/> 表示换点前后的坐标，变换化成 <Katex tex="z'=z/(2z-1)"/>。这里的四数记号表示交比，用有向坐标计算得到 <Katex tex="(z,z';0,1)=\frac{z}{z'}\cdot\frac{1-z'}{1-z}=-1"/>；<Katex tex="z=1/2"/> 时像在无穷远。</p>

    <h3 class="sec" id="equal">从平分线段到平分角，任意极点怎么作</h3>
    <p>在过 <Katex tex="T"/> 且平行于极线的直线上 <Katex tex="L(X)=0"/>，换点公式成为 <Katex tex="X'=-X"/>。所以若两条割线的交叉边 <Katex tex="AC,BD"/> 截这条直线于 <Katex tex="N,M"/>，就有 <Katex tex="|TN|=|TM|"/>（第 17、18 条）。轴上极点对应竖直极线，正好得到原图里的垂直横截线；移到轴外时把横截线也随极线转动即可。</p>
    <p>再从 <Katex tex="T"/> 向其极线作垂足 <Katex tex="S"/>，令某条实割线 <Katex tex="AB"/> 与极线交于 <Katex tex="J"/>。将调和点列 <Katex tex="A,B;T,J"/> 从 <Katex tex="S"/> 投影，得到调和线束 <Katex tex="SA,SB;ST,SJ"/>。因 <Katex tex="ST\perp SJ"/>，取这两线为正交坐标轴，调和条件迫使 <Katex tex="SA,SB"/> 的斜率互为相反数。这就证明了第 21 条，并把它推广到轴外。须有有限且不同的垂足与极点，排除 <Katex tex="S=J"/>、各射线重合等情况。</p>
    <ConicFigure head="bottom" id="bisector" number="综4a" title="从极点向极线作垂线" :factory="bisector" :legend="[ ['mint','垂足到两端点的连线'], ['violet','极线'] ]">拖动极点 <Katex tex="T"/>，再改变弦的方向。从垂足观察两条端点射线；虚线是极线，与垂足到极点的连线垂直。这里的角顶点在垂足，和上一讲以极点为角顶点的构图不同。</ConicFigure>
    <p>进一步，在竖直极线上任取 <Katex tex="P\ne J"/>，把同一点列从 <Katex tex="P"/> 投影。<Katex tex="PJ"/> 的斜率是无穷大，代入斜率交比 <Katex tex="(k_{PA},k_{PB};k_{PT},\infty)=-1"/> 得 <Katex tex="k_{PA}+k_{PB}=2k_{PT}"/>（第 35 条）。若原极线倾斜，可先旋转坐标使之竖直；斜率等差依赖所用坐标系。</p>

    <h3 class="sec" id="tangent">切点弦、中点与平行的三种用法</h3>
    <p>有心曲线写为 <Katex tex="\vec{X}^{\mathsf T}\mathbf{H}\vec{X}=1"/>。外点 <Katex tex="P"/> 的切点弦满足 <Katex tex="\vec{P}^{\mathsf T}\mathbf{H}\vec{X}=1"/>。直线 <Katex tex="OP"/> 上令 <Katex tex="Q=tP"/>，代入得 <Katex tex="t=1/(\vec{P}^{\mathsf T}\mathbf{H}\vec{P})"/>。若该直径有实端点 <Katex tex="N=sP"/>，则 <Katex tex="s^2=1/(\vec{P}^{\mathsf T}\mathbf{H}\vec{P})"/>，故沿直径有 <Katex tex="|OQ|\cdot |OP|=|ON|^2"/>。切点弦方向 <Katex tex="\vec u"/> 满足 <Katex tex="\vec{P}^{\mathsf T}\mathbf{H}\vec{u}=0"/>。从 <Katex tex="Q"/> 沿此方向走 <Katex tex="z"/> 倍，将 <Katex tex="\vec Q+z\vec u"/> 代入曲线，一次项为零，两个交点的参数互为相反数，故 <Katex tex="Q"/> 平分切点弦。固定直径移动 <Katex tex="P"/>，<Katex tex="|OQ|"/> 与 <Katex tex="|OP|"/> 互为反比（第 19 条）。双曲线应先检验两实切点和实直径端点是否存在。</p>
    <p>第 20 条随之得到：<Katex tex="N"/> 处切线法向量为 <Katex tex="\mathbf H\vec N=s\mathbf H\vec P"/>，与切点弦的法向量平行。抛物线另算：<Katex tex="P=(u,v)"/> 的极线是 <Katex tex="vy=p(x+u)"/>，水平线 <Katex tex="y=v"/> 与它交于 <Katex tex="Q=(v^2/p-u,v)"/>。消去 <Katex tex="x"/> 得 <Katex tex="y^2-2vy+2pu=0"/>，两根均值为 <Katex tex="v"/>；沿同一直线两端横坐标的均值也为 <Katex tex="x_Q"/>。固定 <Katex tex="v"/> 后，<Katex tex="P,Q"/> 的横坐标变化量相反。</p>
    <p>第 30 条取从 <Katex tex="P"/> 引出的切线 <Katex tex="PD"/>，令 <Katex tex="M"/> 为切段中点。从过 <Katex tex="M"/> 的割线端点 <Katex tex="A,B"/> 再沿 <Katex tex="PA,PB"/> 取另一交点 <Katex tex="A',B'"/>。切点 <Katex tex="D"/> 在极线上，以 <Katex tex="P,D"/> 为 0、1，中点代入第一节的公式得到无穷远点。于是 <Katex tex="A'B'"/> 经过 <Katex tex="PD"/> 的无穷远点，即 <Katex tex="A'B'\parallel PD"/>。</p>
    <ConicFigure head="bottom" number="综4b" id="tangent-mid" title="切段中点为何对应平行弦" :factory="tangentMidpoint" :legend="[['mint','过中点的割线'],['violet','切线与对应弦']]">拖动方向点 <Katex tex="R"/> 转动过中点的割线，沿外点到两端的连线读取第二交点。比较紫色弦与原切线的方向。</ConicFigure>
    <p>第 37 条取焦轴上的 <Katex tex="T=(t,0)"/>，把过它的弦端 <Katex tex="A,B"/> 关于焦轴反射成 <Katex tex="A',B'"/>。由对称性，<Katex tex="AB"/> 与 <Katex tex="A'B'"/> 交于 <Katex tex="T"/>，<Katex tex="AB'"/> 与 <Katex tex="A'B"/> 交于焦轴上的 <Katex tex="P"/>。作为完全四点形的交叉点，<Katex tex="P"/> 在 <Katex tex="T"/> 的极线 <Katex tex="tx/a^2=1"/> 上。故 <Katex tex="x_Tx_P=a^2"/>；<Katex tex="t=0"/> 对应平行线，轴向、竖向等重合构型需单列。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import ConicFigure from "../../../components/ConicFigure.vue";
import { bisector, tangentMidpoint } from "../../../boards/conics/secondary/constructions.js";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
