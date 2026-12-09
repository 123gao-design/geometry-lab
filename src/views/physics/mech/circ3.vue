<template>
  <PhysicsCh id="circ3"
    sub="做圆周运动的物体需要向心力 mv²/r，这个力由某个实际的力提供。当实际能提供的力小于所需要的向心力时，物体就逐渐远离圆心，做离心运动。转盘上物块与盘面的临界角速度是 ωc = √(μg/r)，汽车在水平路面转弯的临界速度是 vc = √(μgR)。离心机、脱水筒利用这一现象，砂轮与赛车限速则是防范它的危害。"
    :toc="[
      { id: 'c3-cond', t: '离心运动的条件' },
      { id: 'c3-turn', t: '转盘与转弯的临界值' },
      { id: 'c3-tilt', t: '倾斜圆盘上的滑移' },
      { id: 'c3-app', t: '应用与危害' },
      { id: 'c3-frame', t: '惯性系里没有离心力' },
    ]">
    <div class="note good">
      做半径为 <Katex tex="r" /> 的匀速圆周运动，需要实际合力有指向圆心的分量 <Katex tex="mv^2/r" />。水平转盘上，静摩擦能在零到最大值之间调节；只要所需值没有超过上限，物块就可以与盘同步转动。
    </div>

    <h3 class="sec" id="c3-cond">离心运动的条件</h3>
    <p>匀速圆周运动的等式 <Katex tex="F_{\text{供}}=\dfrac{mv^2}{r}" /> 常被误读成「物体做圆周运动需要这么大的力，所以就一定有这么大力」。实际上等式只是一个恰好兑现的巧合：供给恰好等于需求。供给是由装置与接触面决定的，有上限；需求随速率增长，没有上限。</p>
    <p>两者相等的情形维持圆周运动；需求超过供给以后，物块开始相对水平转盘滑动。用地面系极坐标描述，设当下切向速率为 v，实际向内的合力分量为 F供，则物块到盘心距离的二阶导数为</p>
    <p style="text-align:center"><Katex tex="\ddot r=\frac{v^2}{r}-\frac{F_{\text{供}}}{m}." display /></p>
    <p>若物块起初与盘同步，径向速度为零。当实际向内的力小于维持该圆周所需的力时，半径开始增大。滑动后应按实际速度和摩擦方向继续计算轨迹。</p>
    <p>三种情形的界限很清楚，与力6 至力12 里讨论的「合力决定加速度」是同一条规律，只是这里的合力沿半径方向取。</p>

    <h3 class="sec" id="c3-turn">转盘与转弯的临界值</h3>
    <p><strong>转盘上的物块</strong>。物块随水平圆盘一起转动，径向唯一的力是静摩擦，最大值为 <Katex tex="f_{\max}=\mu mg" />。恰好不打滑时</p>
    <p style="text-align:center"><Katex tex="\mu mg=m\omega_c^2 r\quad\Longrightarrow\quad \omega_c=\sqrt{\frac{\mu g}{r}},\qquad v_c=\omega_c r=\sqrt{\mu g r}." display /></p>
    <p>角速度超过 <Katex tex="\omega_c" /> 后，静摩擦顶不住，物块开始相对盘面滑动，滑动摩擦力与它相对接触面的速度方向相反，物块走出的是向外弯的曲线。注意 <Katex tex="\omega_c" /> 与质量无关——质量大时需求与供给同比例变大，临界值不变。</p>
    <p><strong>汽车在水平路面转弯</strong>。把车看作质点，半径 <Katex tex="R" />，径向的力是路面给轮胎的静摩擦（侧向），于是</p>
    <p style="text-align:center"><Katex tex="\mu mg=\frac{mv_c^2}{R}\quad\Longrightarrow\quad v_c=\sqrt{\mu g R}." display /></p>
    <p>雨雪天 <Katex tex="\mu" /> 变小，限速随之降低，正是这个式子的直接结论。把路面外侧垫高（倾斜弯道）以后，支持力也有了径向分量：不计摩擦时竖直方向 <Katex tex="N\cos\theta=mg" />、径向 <Katex tex="N\sin\theta=\dfrac{mv^2}{R}" />，两者相除得</p>
    <p style="text-align:center"><Katex tex="v=\sqrt{gR\tan\theta}," display /></p>
    <p>有摩擦时临界速度还能再提高，倾角与新限速一起由设计者选定。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 力18 · <b>离心现象</b>。在需要的向心力曲线上找到与摩擦上限的交点，再增大角速度观察物块滑出。</p>

    <h3 class="sec" id="c3-tilt">倾斜圆盘上的滑移</h3>
    <p>圆盘与水平面成 <Katex tex="\beta" /> 角，绕穿过盘心且垂直盘面的固定轴匀速转动。取盘内上坡方向为 <Katex tex="x" /> 轴，横坡方向为 <Katex tex="y" /> 轴，从上坡端量方位角 <Katex tex="\varphi" />。物块从半径 <Katex tex="r" /> 处以盘面速度出发。先观察它能否转完一圈，再切到「中途滑移」，比较橙色轨迹何时偏离虚线。</p>
    <PhysicsDemo :def="TILTED" />
    <p class="cap">图 力18b · <b>倾斜圆盘与静摩擦极限</b>。物块按质点计算，质量为 1 kg，盘半径为 1 m。滑动摩擦因数取静摩擦因数的 0.8 倍，到达盘缘时定格。</p>
    <p><strong>在某一方位能否同步？</strong>重力沿盘面恒指向下坡，法向支持力为 <Katex tex="N=mg\cos\beta" />。若物块与盘同步，地面系中加速度指向盘心。将牛顿第二定律沿上坡、横坡两个方向展开，静摩擦力应有的分量为</p>
    <p><Katex tex="f_x=m(g\sin\beta-\omega^2r\cos\varphi),\qquad f_y=-m\omega^2r\sin\varphi." display /></p>
    <p>将两分量平方相加，得到 <Katex tex="f_{\rm req}=m\sqrt{(\omega^2r)^2+(g\sin\beta)^2-2\omega^2rg\sin\beta\cos\varphi}" />。只要它不超过 <Katex tex="\mu_s N" />，静摩擦就能维持同步。开始滑动后，画板继续计算盘面上物块的运动；此时「所需静摩擦」表示假设另一物块在当前位置随盘转动所需的力，绿色箭头给出实际的滑动摩擦力。</p>
    <p><strong>哪一处最先限制整圈转动？</strong>在上坡端，重力沿坡分量已经指向盘心；转到下坡端，这个分量却背离盘心。因此下坡端需要的静摩擦最大，等于 <Katex tex="m(\omega^2r+g\sin\beta)" />。要全程同步，须有</p>
    <p><Katex tex="\omega^2 r\le g(\mu_s\cos\beta-\sin\beta)." display /></p>
    <p>例如取 <Katex tex="\beta=15^\circ,\ \mu_s=0.50,\ r=0.60\,\mathrm m" />，静摩擦上限约为 <Katex tex="4.73\,\mathrm N" />，整圈临界角速度约为 <Katex tex="1.91\,\mathrm{rad/s}" />。取 <Katex tex="\omega=2.4\,\mathrm{rad/s}" /> 时，上坡端仅需约 0.92 N，下坡端则需约 5.99 N，将摩擦上限代入方位公式，解得首次滑动约在 <Katex tex="\varphi=103.3^\circ" />。这比下坡端的 180° 更早，画板用一个光点标出这一位置。令倾角归零即可恢复水平转盘公式；若 <Katex tex="\tan\beta>\mu_s" />，即使盘不转，物块也会沿斜面下滑。</p>

    <h3 class="sec" id="c3-app">应用与危害</h3>
    <p><strong>离心机与脱水筒</strong>。把需要分离的混合物放在转鼓里高速旋转，密度大、需要向心力大的成分得不到足够的径向力，便相对转鼓向内壁方向滑移并被甩到壁上，密度小的成分留在中间，从而实现分离。洗衣机的脱水筒原理相同：水滴与衣物之间的附着力不足，水便从筒壁的小孔飞出。</p>
    <p><strong>砂轮与飞轮的限制</strong>。轮缘上的材料靠自身的内聚力提供向心力，转速过高时内聚力不足以把材料留住，轮缘会碎裂飞出。工程上给砂轮标注最大线速度，飞轮设计校核的也是 <Katex tex="\dfrac{mv^2}{r}" /> 是否在内聚力允许的范围之内。</p>
    <p><strong>弯道限速与翻车</strong>。汽车转弯的临界速度由 <Katex tex="\sqrt{\mu gR}" /> 给出，超速时轮胎侧滑；重心高的货车在半径小的弯道上还有侧翻的危险，那是另一种失效：支持力与摩擦力的合力不再能提供所需的向心力，车身绕外侧轮胎倾覆。铁路的弯道要抬高外轨，道理与此相同。</p>
    <p>应用与防范共用同一个判据：需要的向心力与能提供的径向力之间谁大谁小。设计时需要「供不应求」就把它做足，需要「供过于求」就把它卡住。</p>

    <h3 class="sec" id="c3-frame">惯性系里没有离心力</h3>
    <p>站在地面上分析时，物体的加速度指向圆心，合力指向圆心，受力图上只有摩擦力、重力、支持力这些真实的力，不需要也不允许再加一个向外的「离心力」。离心运动是「径向力不够」的结果，不是「有一个向外的力把物体推出去」的结果——这一点与牛顿第一定律的说法一致：物体本就想沿切线走，是摩擦力把它拉回圆周上，摩擦力不够时才越走越远。</p>
    <p>在转动的圆盘上观察，物块确实像是被某种力向外推。若要在转动参照系里使用牛顿定律，就必须补上一个惯性力 <Katex tex="m\omega^2 r" />，方向背离圆心，称为惯性离心力。它只是转动参照系里的修正项，随参照系的选择而有无；用地面参照系解题时不必引入它。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：画受力图时多画一条「离心力」。</strong>地面参照系里没有这个力。径向方程只列真实存在的力，令其合力等于 <Katex tex="\dfrac{mv^2}{r}" />，指向圆心。</li>
        <li><strong>提示二：认为离心运动的轨迹是切线。</strong>只有径向力瞬间消失时才沿切线做匀速直线运动。力只是「不够」时，物体在残余径向力作用下走出的是向外弯的曲线，速率也在变。</li>
        <li><strong>提示三：把临界角速度写成与质量有关。</strong><Katex tex="\omega_c=\sqrt{\mu g/r}" /> 中不出现 <Katex tex="m" />：质量变大，需求 <Katex tex="m\omega^2r" /> 与上限 <Katex tex="\mu mg" /> 同比例变大，两边约去。</li>
        <li><strong>提示四：认为转速超过临界值物块立刻滑出。</strong>超过之后才进入离心运动，滑出过程需要时间，且随着半径变大所需向心力更大，滑出会越来越快。观察演示里「当前半径」的变化速度即可。</li>
      </ul>
    </div>
    <p>回收与预告：本章三节把圆周运动从描述、动力学到临界情形走完了一遍：先建立 <Katex tex="v=\omega r" /> 与 <Katex tex="a=\omega^2r" />，再把它放进竖直平面看能量的作用，最后看供给不足时会发生什么。同一条径向方程在下一个组里继续使用，只是提供向心力的那个力换成了万有引力——行星绕日、卫星绕地，都是「引力恰好够用」的圆周运动，力19 从开普勒三定律开始。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('circ3');
const TILTED = demoOf('tiltedDisc');
</script>
