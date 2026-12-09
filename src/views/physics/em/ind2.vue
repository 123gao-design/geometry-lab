<template>
  <PhysicsCh id="ind2"
    sub="上一章把感应电流的方向定了下来，这一章给它的强弱一个数。磁通量变化得越快、线圈匝数越多，感应电动势就越大；把这条规律用到导体棒切割磁感线的情形，得到高中最常用的一条式子 E = BLv。"
    :toc="[
      { id: 'i2-def', t: '法拉第电磁感应定律' },
      { id: 'i2-avg', t: '平均电动势与瞬时电动势' },
      { id: 'i2-motion', t: '动生电动势 E = BLv' },
      { id: 'i2-mechanism', t: '感生、动生与混合情形' },
      { id: 'i2-charge', t: '由变化率求电荷量' },
    ]">
    <div class="note good">
      先规定回路绕行正向，再按右手定则选取正法线。若各匝磁通量相同，法拉第定律给出有符号的瞬时电动势 <Katex tex="\mathcal E=-n\,\mathrm d\Phi/\mathrm dt" />。负号体现楞次定律。对单匝滑杆回路，磁场和回路面积都可能随时间变化；两种变化共同决定总电动势。
    </div>

    <h3 class="sec" id="i2-def">法拉第电磁感应定律</h3>
    <p>上一章见过这样的现象：磁通量变化得越剧烈，指针偏得越远，感应电流越强。</p>
    <div class="physics-law">
      <p>法拉第把这一类实验归结成一条定量规律：回路中感应电动势的大小，与穿过回路的磁通量的变化率成正比，与线圈匝数成正比。</p>
      <p style="text-align:center"><Katex tex="\overline{\mathcal E}=-n\dfrac{\Delta\Phi}{\Delta t}" display /></p>
    </div>
    <p>这里求的是一段时间内的有符号平均值。式中 <Katex tex="n" /> 为线圈匝数，<Katex tex="\Delta\Phi" /> 为穿过单匝线圈的磁通量的变化量（单位韦伯，Wb），<Katex tex="\Delta t" /> 为发生变化所用的时间（单位秒，s），<Katex tex="E" /> 的单位是伏特，V。</p>
    <p>量纲上也可以核一遍：<Katex tex="1\;\text{V}\cdot\text{s}=1\;\text{Wb}" />，即 1 韦伯每 1 秒的变化对应 1 伏特。串联的各匝若穿过相同磁通量、绕向一致，各匝电动势就同向相加。</p>
    <p>还要强调：<Katex tex="\Delta\Phi" /> 取的是<strong>变化量</strong>，不是磁通量本身。回路闭合时磁通量再大，只要磁通链保持恒定，总感应电动势就为零。单根开路导体两端的动生电动势可从沿棒的磁力作用求出。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 电12a · <b>垂直纸面的磁场：电动势与变化率</b>。本图取向里为正法线，纵坐标是磁通链。比较上升段与下降段的斜率和线圈中的电流方向。</p>

    <h3 class="sec" id="i2-avg">平均电动势与瞬时电动势</h3>
    <p>式中 <Katex tex="\Delta t" /> 若取一段时间间隔，得到的是一段时间内的<strong>平均电动势</strong>；若取无限短的时间间隔，<Katex tex="\Delta\Phi/\Delta t" /> 的极限就是某一时刻的<strong>瞬时电动势</strong>。两种读法的关系与运动学里平均速度、瞬时速度完全同构：<Katex tex="\overline{\mathcal E}=-n\Delta\Phi/\Delta t" /> 对应 <Katex tex="\bar v=\Delta x/\Delta t" />，<Katex tex="\mathcal E=-n\,\mathrm d\Phi/\mathrm dt" /> 对应 <Katex tex="v=\mathrm dx/\mathrm dt" />。</p>
    <p>在 <Katex tex="\Phi\text{–}t" /> 图像上，平均电动势是一条割线的斜率乘以负的匝数，瞬时电动势是某点切线的斜率乘以负的匝数。演示里磁感应强度按三角波变化，折线的两段都是直线，斜率处处相同，所以这段时间内平均电动势与任一时刻的瞬时电动势恰好相等；换成正弦变化时两者就不再相同，峰值出现在磁通量过零处，与上一章「磁通量为零时电流最强」的说法一致。</p>
    <p>应用这条式子的场合里，如果题目没有特别指明「某时刻」，一般按平均电动势处理，用初末两个状态的磁通量差值除以时间即可，不必追究中间的细节。要求某一瞬间的电动势，则需先写出 <Katex tex="\Phi(t)" /> 的函数式再求导，或者从「变化最快的时刻」定性判断。</p>

    <h3 class="sec" id="i2-motion">动生电动势 <Katex tex="E=BLv" /></h3>
    <p>把上式用到最常见的模型上：一根长为 <Katex tex="L" /> 的导体棒，垂直放在两条平行光滑导轨上，整个装置处在磁感应强度为 <Katex tex="B" /> 的匀强磁场中，磁场与导轨平面垂直。导体棒以速度 <Katex tex="v" /> 沿导轨滑行，它与导轨围成的回路面积在变。</p>
    <p>先选实验室参考系。设磁场垂直纸面向里，棒向右滑动。随棒运动的正电荷受到磁力 <Katex tex="q\vec v\times\vec B" />，沿棒向上。若棒开路，电荷分离直至静电力与磁力平衡，上端电势较高；接通导轨后，回路可以持续有电流，维持棒速所需的能量由外力提供。</p>
    <p><strong>什么时候用哪个公式？</strong>电动势的定义 <Katex tex="\mathcal E=W/q" /> 中，<Katex tex="W" /> 是电源的非静电作用沿约定方向移送正电荷 <Katex tex="q" /> 所做的功。已知电荷量和能量转换时可直接用这一定义。算整个闭合细导线回路的感应电动势，已知磁通链就用法拉第定律。已知某一段运动导体的几何和速度，则直接把沿导体的动生贡献累加：</p>
    <p><Katex tex="\mathcal E_{A\to B,\mathrm{动}}=\int_A^B(\vec v\times\vec B)\cdot\mathrm d\vec\ell." display /></p>
    <p><Katex tex="\mathrm d\vec\ell" /> 从所选起端指向终端，<Katex tex="\vec v" /> 是该段导体的速度。匀强磁场中，长为 <Katex tex="L" /> 的直棒整体平移，棒沿 <Katex tex="\vec v\times\vec B" /> 且速度垂直磁场时，大小才简化为 <Katex tex="BLv" />。若棒沿自身方向运动，磁力沿棒的投影为零，即使速度垂直磁场也没有两端的动生电动势。</p>

    <PhysicsDemo :def="ROD" />
    <p class="cap">图 电12b · <b>同一根滑杆的两种感应来源</b>。金色棒向右滑动，紫色箭头表示随棒运动的正电荷所受的磁力分量，青色区域是回路面积。右侧按同一正方向比较动生、感生与合计三项。切到「恰好抵消」，棒仍在运动，观察总电动势。</p>

    <h3 class="sec" id="i2-mechanism">棒在运动时，怎样区分感生和动生？</h3>
    <p>在<strong>同一个参考系</strong>中问两个问题。第一，空间中固定位置的磁场是否随时间变化？这会激发环形电场，电场沿闭合回路的累加给出感生项。第二，导体是否运动，<Katex tex="\vec v\times\vec B" /> 沿运动导体是否有分量？这给出动生项。棒经过静止但不均匀的磁场时，棒上测到的场可以变化，而固定位置的场不变，仍可只有动生项。两项如何拆分与参考系有关。</p>
    <p>对图电 12b 的单匝回路，规定逆时针为正，正法线朝纸面外。用 <Katex tex="B" /> 表示向里的场强大小，用 <Katex tex="x" /> 表示棒到左端的距离，棒长为 <Katex tex="L" />，于是有向磁通量 <Katex tex="\Phi=-BLx" />。记棒的有向速度为 <Katex tex="v=\mathrm dx/\mathrm dt" />。用法拉第定律对乘积求导，得到</p>
    <p><Katex tex="\mathcal E=\underbrace{BLv}_{\text{动生}}+\underbrace{Lx\frac{\mathrm dB}{\mathrm dt}}_{\text{感生}}." display /></p>
    <p>恒定磁场中只动棒，得到动生项；固定棒只变磁场，得到感生项。若棒向右且向里的场增强，两项都推动逆时针电流。若场减弱，两项方向相反，谁大就按谁的方向。让 <Katex tex="Bx" /> 恰好恒定，两项各自非零、总和却为零。这里的感生项属于<strong>整个回路</strong>，随时间变化的磁场并不把感应电场局限在棒内。已用总磁通量求导算出总电动势，就已经包含两项，再加一次 <Katex tex="BLv" /> 会重复计数。</p>
    <p>例如「恰好抵消」档的起点，棒长 0.40 m、棒速 0.10 m/s、磁场 0.50 T，动生项为 +20 mV。装置同时让磁场按 <Katex tex="B(t)=B(0)x(0)/x(t)" /> 减弱，感生项为 −20 mV。接下来两项大小一起变化，符号始终相反，磁通量和总电动势的读数可以逐帧核对。</p>

    <details>
      <summary>展开一般式：沿整个回路分别计算两项</summary>
      <p>设 <Katex tex="C(t)" /> 是某一时刻的细导线闭合路径，<Katex tex="\vec u" /> 是路径上各段导体在实验室中的速度，<Katex tex="\vec E" /> 是电场，<Katex tex="\vec B" /> 是磁场。<Katex tex="\oint" /> 表示沿规定正向走完整个回路，把各小段的贡献相加。</p>
      <p><Katex tex="\mathcal E_{\rm 感}=\oint_{C(t)}\vec E\cdot\mathrm d\vec\ell." display /></p>
      <p><Katex tex="\mathcal E_{\rm 动}=\oint_{C(t)}(\vec u\times\vec B)\cdot\mathrm d\vec\ell." display /></p>
      <p>静电场在闭合路径上的积分为零，因此第一式留下的是感应电场的环流。第二式只在运动导体上可能有贡献。两项相加就等于单匝回路的 <Katex tex="-\mathrm d\Phi/\mathrm dt" />。例如一个刚性矩形线圈整体在恒定匀强磁场中平移，两条对边各有动生电动势，沿闭合路径相加却恰好抵消。</p>
    </details>

    <h3 class="sec" id="i2-charge">由变化率求电荷量</h3>
    <p>在总电阻 <Katex tex="R" /> 恒定、忽略自感的闭合回路中，<Katex tex="i=\mathcal E/R" />。在一段时间内，沿约定正方向通过某截面的净电荷量为</p>
    <p><Katex tex="q=\int_{t_1}^{t_2}i\,\mathrm dt=-\frac{n}{R}\bigl[\Phi(t_2)-\Phi(t_1)\bigr]." display /></p>
    <p>只求净电荷量的大小时取绝对值。若两次插入过程的初态相同、末态也相同，两种插入速度给出的净电荷量相同，电流大小和通电时间却可以不同。若中途电流反向，还要区分带方向的净电荷量与分别数出两个方向后相加的总量。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：把磁通量与变化率混为一谈。</strong>磁通量最大时变化率常常为零（曲线过峰处切线水平），电动势反而最小；匀速转动线圈的正弦磁通量过零时，变化率的绝对值最大。其他波形要看切线。读数栏与右栏曲线对照着看，这一点会变得很清楚。</li>
        <li><strong>提示二：忘记乘匝数。</strong><Katex tex="E=\Delta\Phi/\Delta t" /> 只对单匝回路成立。n 匝线圈的绕法让每匝产生的电动势串联相加，电动势按 n 倍叠加；反过来用 <Katex tex="\Delta\Phi=qR/n" /> 反推时要除掉 n。</li>
        <li><strong>提示三：把 <Katex tex="E=BLv" /> 当成独立公式。</strong>它是法拉第定律在「导体棒垂直切割磁感线」这一特定情形下的推论，斜切时还需把磁力方向投影到导体上，转动的导体则要逐段考虑速度。</li>
        <li><strong>提示四：把算出的电动势直接当成路端电压。</strong>回路闭合时，电动势要扣除内阻上的压降才是路端电压。只有回路断开、电流为零时，两端电压才等于电动势。</li>
      </ul>
    </div>
    <p>回收与预告：本章给感应电动势配上了定量式子，上一章的楞次定律则始终负责方向，两句合起来才完整描述了电磁感应。下一章转向一类特殊情形：回路本身的电流发生变化时，它自己产生的磁场也在变，回路里会因此出现自感电动势；交变磁场也能在整块导体中激发环形电流，称为涡流。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('faraday');
const ROD = demoOf('motionalEmf');
</script>
