<template>
  <PhysicsCh id="exp8"
    sub="电动势与内阻都藏在电源内部，直接量不到。办法是改变外电阻，让电源输出不同的电流，同时读出对应的路端电压；把若干组 U 与 I 描在图上，各点落在一条直线上——纵截距就是电动势，斜率的绝对值就是内阻。"
    :toc="[
      { id: 'e8-prin', t: '原理：U = ε − Ir 是一条直线' },
      { id: 'e8-step', t: '器材与步骤：限流接法与读数' },
      { id: 'e8-data', t: '数据处理：截距、斜率与两点法' },
      { id: 'e8-err', t: '误差：电压表分流的影响' },
    ]">
    <div class="note good">
      闭合电路里有 <Katex tex="I=\dfrac{\varepsilon}{R+r}" />，把两边乘开并整理，路端电压与电流的关系是 <Katex tex="U=\varepsilon-Ir" />。这是一条关于 I 的一次函数：I 越大，U 越小，图线是一条斜率负、纵截距为正的直线。<strong>纵截距</strong>给电动势（<Katex tex="I=0" /> 时路端电压等于电动势），<strong>斜率的绝对值</strong>给内阻，<strong>横截距</strong>给短路电流 <Katex tex="\varepsilon/r" />。实验要做的只是测出足够多的 (I, U) 组，把这条直线画出来。
    </div>

    <h3 class="sec" id="e8-prin">原理：<Katex tex="U=\varepsilon-Ir" /> 是一条直线</h3>
    <p>电源的电动势 ε 与内阻 r 是电源自身的两个参数，与接多大的外电阻无关。电路闭合后，电流流过内阻时产生压降 Ir，于是加在外部电路上的路端电压只剩</p>
    <p style="text-align:center"><Katex tex="U=\varepsilon-Ir" display /></p>
    <p>改外电阻 R 会同时改变 I 与 U，两者的变化被这条式子锁在一起：R 减小、I 增大，U 跟着减小，电源的「输出能力」被内耗分走一部分。</p>
    <p>在 U–I 图里，这条式子的读法是三条：</p>
    <p>其一，令 <Katex tex="I=0" />（外电路断开），得 <Katex tex="U=\varepsilon" />，所以直线与纵轴的交点就是电动势。</p>
    <p>其二，取两点相减消去 ε，得</p>
    <p style="text-align:center"><Katex tex="r=\left|\frac{\Delta U}{\Delta I}\right|" display /></p>
    <p>所以图线越陡，内阻越大。其三，令 <Katex tex="U=0" />（外电路短接），得 <Katex tex="I=\varepsilon/r" />，这是电源能输出的最大电流，也是实验时刻要避开的量。</p>
    <p>由这两条还能写出一组分压关系：<Katex tex="U=\dfrac{R}{R+r}\varepsilon" />。当 <Katex tex="R\gg r" /> 时 U 接近 ε，图上的工作点往左上角跑；当 R 与 r 同量级时，工作点落到直线的中段。实验选外电阻时要让工作点散开，全都挤在一端画不出斜率。</p>

    <h3 class="sec" id="e8-step">器材与步骤：限流接法与读数</h3>
    <p>器材：待测电源（干电池或学生电源）、电压表、电流表、滑动变阻器、开关、导线。</p>
    <p>接线：电流表串在干路上、与滑动变阻器组成限流电路；电压表并在电源两端，量的就是路端电压。电流表要选内阻小的量程，电压表选内阻大的量程——原因在误差一节。</p>
    <p>操作：先把滑动变阻器调到阻值最大处再闭合开关，此时电流最小、电压最大；然后逐步减小阻值，让电流单调增大，每变一次读一组 (I, U)，取六到八组。读数一律从表盘的正中间偏右侧取，指针贴着刻度线且避开零点附近，相对误差才小。</p>
    <p>读数范围控制在短路电流的一半以内。电池内阻通常只有零点几欧，短路电流可以达到几安，长时间大电流放电会让电动势下降、内阻上升，数据前后不可比。读数要快，读完立刻断开。</p>

    <h3 class="sec" id="e8-data">数据处理：截距、斜率与两点法</h3>
    <p>把各组 (I, U) 描在坐标纸上，一条直线穿过点群，让两侧的点数相仿、点到直线的距离之和最小。直线画出后：</p>
    <p>纵截距读电动势 ε。取图线与纵轴的交点，别去取某个测量点——测量点都带着读数误差，图线是全部点的共同结果。</p>
    <p>斜率读内阻 r。在直线上取相距较远的两点算 <Katex tex="\left|\Delta U/\Delta I\right|" />，两点越远，由坐标读数带来的相对误差越小。不要用两个原始测点，那两个点未必正好压在直线上。</p>
    <p>有一处常见的形式要求：如果纵轴起点不是零（比如从 1.0 V 起画），图线与纵轴的交点读数就不再是 ε。此时取直线上的任意两点坐标代入 <Katex tex="U_2-U_1=-r(I_2-I_1)" /> 先求 r，再把 r 与某一点坐标一起代回 <Katex tex="\varepsilon=U+rI" /> 求 ε。直接在图上量截距会把轴起点的偏移一并算进去。</p>
    <p>也可以用 <Katex tex="\frac{U}{I}-\frac{1}{I}" /> 图：由 <Katex tex="U=\varepsilon-Ir" /> 两边除以 I 得 <Katex tex="\frac{U}{I}=\varepsilon\cdot\frac{1}{I}-r" />，以 <Katex tex="1/I" /> 为横轴、<Katex tex="U/I" /> 为纵轴作图，斜率给 ε、纵截距给 −r。这种画法对电流较小的数据更敏感，但与 U–I 图给的结果应当一致，可互相校核。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 实8 · <b>测电源电动势与内阻</b>：左栏是测量电路，青色圆框是电压表，它的两个接点（青点）跨在电源两端，读的是路端电压；橙色箭头标干路电流方向。右栏是 U–I 图，绿色虚线与各测点的趋势重合，纵截距（绿点）给电动势 ε、直线的斜率给 −r、与横轴的交点标短路电流。看点一：默认 <Katex tex="\varepsilon=3.00\,\mathrm{V}" />、<Katex tex="r=1.50\,\mathrm{\Omega}" />、<Katex tex="R=4.0\,\mathrm{\Omega}" />，电流 0.545 A、路端电压 2.18 V，读数栏的 <Katex tex="U/I" /> 是 4.00 Ω、<Katex tex="(\varepsilon-U)/I" /> 是 1.50 Ω，两行正好还原外电阻与内阻。看点二：拖「外电阻 R」，橙点沿直线滑动而不离开它——R 越大点越靠左上，R 与内阻同量级时落到中段，R 很小时逼近右下的短路电流。看点三：拖「内阻 r」，整条直线绕纵截距转动，r 越大越陡、横截距 ε/r 越靠左；拖「电动势 ε」，直线整体平移、与纵轴的交点跟着升降。看点四：把 r 拖到 5 Ω，短路电流降到 0.6 A，横轴随之收紧，各测点按新坐标重新铺开——图线的读数与读数栏给出的 ε、r 始终对得上。</p>

    <h3 class="sec" id="e8-err">误差：电压表分流的影响</h3>
    <p>接入电压表之后，电源的输出电流被分成两路：一路经电流表与变阻器，一路经电压表。电流表读到的是前者，而 <Katex tex="U=\varepsilon-Ir" /> 里的 I 应当是干路电流——也就是两路之和。于是同一组读数并不严格满足断路方程，偏差的方向可以推出来。</p>
    <p>设电压表内阻 <Katex tex="R_V" />，真实干路电流是 <Katex tex="I_{\text{true}}=I+U/R_V" />。把它代回真实的闭合电路方程 <Katex tex="U=\varepsilon-I_{\text{true}}r" />，整理成用读数 I 表示的形式：</p>
    <p style="text-align:center"><Katex tex="U=\frac{R_V}{R_V+r}\varepsilon-\frac{rR_V}{R_V+r}I" display /></p>
    <p>所以从图线上解出的两个量都偏小：</p>
    <p style="text-align:center"><Katex tex="\varepsilon'=\frac{R_V}{R_V+r}\varepsilon<\varepsilon,\qquad r'=\frac{rR_V}{R_V+r}<r" display /></p>
    <p>电压表内阻比内阻大得越多，这两个偏差越小。几 kΩ 量级的电压表配零点几欧的内阻，偏差在百分之一以内，通常在题目的误差要求之下。若电压表内阻不够大，可以改用更大量程（内阻随量程增大）或换用电桥一类的接法。</p>
    <p>另一项偏差来自电流表：它的内阻在干路上，压降与内阻本身的压降不可分，等效地把电流表内阻并进了内阻，使测得的 r 偏大。这与电压表分流的方向相反，两项相互抵消一部分。接线的接触电阻同理，也记在内阻里。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：纵轴起点不为零时直接量截距当电动势。</strong>坐标轴被截断后，图线与纵轴的交点已经不是 U(0)。先由两点式求斜率得 r，再代回 <Katex tex="\varepsilon=U+rI" /> 求 ε，才是纵轴截断下的正确读法。</li>
        <li><strong>提示二：用两组测点直接联立解 ε 与 r。</strong>两个点各自的读数误差会原样传进结果，也没有任何冗余可供判断。至少六组点作图，让直线由全部数据共同确定，斜率与截距才稳。</li>
        <li><strong>提示三：把 <Katex tex="U/I" /> 当成内阻。</strong><Katex tex="U/I" /> 是工作点对应的外电阻 R；内阻要看图线的斜率，那是电压随电流变化的比值，两个量纲相同、含义完全不同。读数栏把这两行并排列出，就为区分它们。</li>
        <li><strong>提示四：闭合开关前变阻器没有调到最大。</strong>刚接通就接近短路，电池迅速发热、电动势下降，还可能烧坏电流表。先取最大阻值，再逐级减小，全程让电流不超过短路电流的一半。</li>
        <li><strong>提示五：忽略电压表分流，把误差方向说反。</strong>电压表并在电源两端会偷走一部分干路电流，使测得的 ε 与 r 同时偏小；电流表内阻则让 r 偏大。判定方向要按接法现推，不能凭记忆套一句「测量值偏小」。</li>
      </ul>
    </div>
    <p>回收与预告：本章把 <Katex tex="U=\varepsilon-Ir" /> 这条直线的截距与斜率还原成电源的两个参数，与力学的 v–t 图、x–t 图是同一个读法——先认出图线是哪条式子的像，再从几何量读出物理量。下一章换一类测量工具：多用电表把电压、电流、电阻三种测量合在一只表上，读数与量程的选择另有一套规矩，传感器则把非电量转成电量再交给电表。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('emfexp');
</script>
