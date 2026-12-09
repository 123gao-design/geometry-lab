<template>
  <PhysicsCh id="mag2"
    sub="磁场对放在其中的通电导线有作用力，这个力叫安培力。它的大小由磁感应强度、电流、导线长度以及电流方向与磁场方向的夹角共同决定，方向可以用叉乘的右手定则或教材中的左手定则判断。这一章把大小与方向分开讲清楚，再用几个例子熟悉用法。"
    :toc="[
      { id: 'm2-size', t: '安培力的大小' },
      { id: 'm2-dir', t: '叉乘与左手定则' },
      { id: 'm2-pos', t: '三种位置' },
      { id: 'm2-calc', t: '算一遍' },
    ]">
    <div class="note good">
      通电导线垂直放入匀强磁场时受到的力为 <Katex tex="F=BIL" />。若导线与磁场成夹角 <Katex tex="\theta" />，分解导线在垂直于磁场方向上的投影长度 <Katex tex="L\sin\theta" />，一般式是
      <Katex tex="F=BIL\sin\theta." />
      方向用<strong>左手定则</strong>判断：伸开左手，让磁感线穿入掌心，四指指向电流方向，拇指所指就是安培力方向。安培力既垂直于磁场，也垂直于导线——总是垂直于两者所在的平面。
    </div>

    <h3 class="sec" id="m2-size">安培力的大小</h3>
    <p>把一段通电直导线放进磁场，导线会受力。这个力叫<strong>安培力</strong>，是为了纪念安培发现电流的磁效应而命名的。</p>
    <p>实验可以逐条测出它依赖哪些量：在匀强磁场中，导线与磁场垂直时，力与电流成正比、与导线长度成正比、与磁感应强度成正比，合起来就是</p>
    <p style="text-align:center"><Katex tex="F=BIL\qquad(\text{导线与磁场垂直})." display /></p>
    <p>上一章正是用这个式子定义磁感应强度 <Katex tex="B=F/(IL)" /> 的。</p>
    <p>导线与磁场不垂直时，力会变小。把导线长度沿垂直于磁场的方向投影，有效长度是 <Katex tex="L\sin\theta" />，于是</p>
    <p style="text-align:center"><Katex tex="F=BIL\sin\theta," display /></p>
    <p>其中 <Katex tex="\theta" /> 是导线与磁场的夹角。这条式子把几种情形都包进去了：<Katex tex="\theta=90^\circ" /> 时 <Katex tex="F=BIL" /> 最大；<Katex tex="\theta=0^\circ" /> 或 <Katex tex="180^\circ" /> 时导线与磁场平行，<Katex tex="F=0" />。</p>
    <p>对弯曲导线，只要放在匀强磁场里，可以把它看成许多小段，将每小段所受的力作矢量相加，结果是<strong>等效于连接两端的直导线</strong>——有效长度就是首尾两点的连线长度，与中间弯成什么形状无关。</p>

    <h3 class="sec" id="m2-dir">叉乘与左手定则</h3>
    <div class="physics-law">
      <p>对匀强磁场中的一段直导线，取电流大小为 <Katex tex="I" />，用长度矢量 <Katex tex="\vec L" /> 表示导线：它沿约定电流方向，大小等于处在磁场中的导线长度。安培力的矢量式为</p>
      <p style="text-align:center"><Katex tex="\vec F=I\,\vec L\times\vec B." display /></p>
    </div>
    <p>这里的 <Katex tex="\times" /> 表示叉乘。用右手四指沿较小夹角从 <Katex tex="\vec L" /> 卷向 <Katex tex="\vec B" />，伸出的拇指就指向 <Katex tex="\vec F" />。例如电流向上、磁场向右，力指入纸面；电流改为向下，力就指出纸面。两种情形的夹角都是 <Katex tex="90^\circ" />，力的大小都是 <Katex tex="BIL" />。若两矢量共线，叉乘为零。</p>
    <p>教材中的<strong>左手定则</strong>也能给出同一方向。</p>
    <p>伸开左手，使拇指与其余四指垂直，并且都跟手掌在同一平面内；让<strong>磁感线穿入掌心</strong>，四指的指向与<strong>电流方向</strong>一致，那么<strong>拇指所指的方向</strong>就是安培力的方向。</p>
    <p>判断时注意两点。其一，磁感线是穿入掌心，不是从掌心穿出——手掌正对着磁场的来向。其二，四指指电流方向，不指电子运动方向；若讨论的是自由电子的移动，要先把电流方向反过来再判。</p>
    <p>由左手定则可以直接得出：安培力<strong>既垂直于磁场，也垂直于导线</strong>，它垂直于这两者所决定的平面。这一点与「力沿着力源方向」的直觉不同，需要专门记。图中的导线位于纸面内。磁场垂直纸面时，安培力在纸面内；磁场也在纸面内且与导线不共线时，安培力垂直于纸面。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 电9 · <b>安培力</b>。从金色电流箭头沿弧转向青色磁场箭头，右手拇指指向紫色受力箭头。拖到装置背面再核对一次。导线转角从 90° 调到 270°，两次夹角都是 90°，安培力方向相反。</p>

    <h3 class="sec" id="m2-pos">三种位置</h3>
    <p>把导线与磁场的相对位置分三种，每种的结果都不同，解题时先认清是哪一种。</p>
    <p><strong>垂直</strong>：<Katex tex="\theta=90^\circ" />，<Katex tex="F=BIL" /> 最大，方向与磁场、电流都垂直。</p>
    <p><strong>斜交</strong>：<Katex tex="F=BIL\sin\theta" />，方向仍同时垂直于磁场与导线。这时可以把磁场分解成平行于导线的分量与垂直于导线的分量，只有垂直分量产生力。</p>
    <p><strong>平行</strong>：<Katex tex="\theta=0^\circ" /> 或 <Katex tex="180^\circ" />，<Katex tex="F=0" />。导线与磁感线平行时不受安培力，这一点常被漏掉。</p>
    <p>在「磁场在纸面内」一档把导线转角 α 调到 90°、30° 与 0°，正好就是这三种位置：垂直时记号最大，斜交时按 <Katex tex="\sin\theta" /> 缩，平行时缩成一点。后两档换成垂直纸面的磁场，导线无论转到哪个 φ，力都等于 <Katex tex="BIL" />，属于「垂直」那一类。</p>
    <p>还有一个常用结论：两根平行通电导线之间也有相互作用。电流同向时互相吸引，反向时互相排斥——一根导线处在另一根产生的磁场中，它的安培力方向恰好如此。</p>

    <h3 class="sec" id="m2-calc">算一遍</h3>
    <p>磁感应强度 <Katex tex="B=0.50\ \text{T}" /> 的匀强磁场中，长 <Katex tex="L=0.60\ \text{m}" /> 的直导线通有 <Katex tex="I=4.0\ \text{A}" /> 的电流。</p>
    <p>导线与磁场垂直时，安培力</p>
    <p style="text-align:center"><Katex tex="F=BIL=0.50\times4.0\times0.60=1.2\ \text{N}." display /></p>
    <p>若把导线转到与磁场成 <Katex tex="30^\circ" />，力变成</p>
    <p style="text-align:center"><Katex tex="F=BIL\sin30^\circ=1.2\times0.5=0.60\ \text{N}," display /></p>
    <p>正好是垂直时的一半。转到与磁场平行，力为零。</p>
    <p>在「磁场在纸面内」一档可以核对这三步：把导线转角 α 从 90° 拖到 30°，右栏的暖色圆点沿正弦曲线下滑到一半高度，导线中点的记号也从最大缩到一半；拖到 0°，记号缩成一点，力为零。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：忘记乘 sinθ。</strong>只有导线与磁场垂直时才用 <Katex tex="F=BIL" />。凡是给了夹角，先写成 <Katex tex="BIL\sin\theta" />，再代入数值。</li>
        <li><strong>提示二：把安培力的方向画成垂直于导线但与磁场成某个角。</strong>安培力同时垂直于磁场与导线，它垂直于两者构成的平面。用叉乘的右手定则或教材的左手定则确定朝向。</li>
        <li><strong>提示三：分清右手的两种用法。</strong>求直导线产生的磁场时，拇指指电流，四指环绕的方向指磁场。求导线所受的安培力时，四指从电流卷向外磁场，拇指指受力。</li>
        <li><strong>提示四：以为弯曲导线受力要逐段积分。</strong>在匀强磁场里，弯曲导线的安培力等于从起点到终点那条直导线的安培力，有效长度为首尾连线。形状不影响结果，只有首尾两点的位置决定它。</li>
      </ul>
    </div>
    <p>回收与预告：安培力是磁场对<strong>整段电流</strong>的作用，把它看成每个运动电荷受到的力叠加起来，就可以推到单个电荷身上。下一章把电流换成单个带电粒子，得到洛伦兹力，并由此解释带电粒子在磁场中为什么会做圆周运动。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('ampere');
</script>
