<template>
  <PhysicsCh id="grav1"
    sub="行星沿椭圆轨道绕太阳运行，太阳在椭圆的一个焦点上。行星与太阳的连线在相等的时间里扫过相等的面积，因此近日点附近走得快、远日点附近走得慢。所有绕太阳运行的行星，半长轴的立方与周期的平方之比都相同。这三条规律由开普勒从第谷的观测数据中归纳出来，半个世纪后由牛顿的万有引力定律给出解释。"
    :toc="[
      { id: 'g1-orbit', t: '椭圆轨道与两个焦点' },
      { id: 'g1-area', t: '面积定律与近快远慢' },
      { id: 'g1-third', t: '周期定律' },
      { id: 'g1-origin', t: '三条规律的来历' },
    ]">
    <div class="note good">
      开普勒三定律由三条互相独立的陈述组成。<strong>轨道定律</strong>：行星沿椭圆轨道运行，太阳位于椭圆的一个焦点上。<strong>面积定律</strong>：行星与太阳的连线在相等的时间内扫过相等的面积。<strong>周期定律</strong>：行星轨道半长轴的立方与公转周期的平方之比是一个只与中心天体有关的常量，
      <Katex tex="\frac{a^3}{T^2}=k" />。前两条说的是「怎样走」，第三条把大小与快慢联系起来。三者在牛顿力学里都能从同一条引力规律推出来，本章先按开普勒的表述逐条说明，推导留到力20 与力21。
    </div>

    <h3 class="sec" id="g1-orbit">椭圆轨道与两个焦点</h3>
    <p>椭圆的定义是到两个定点距离之和为常数的点的集合。这两个定点叫<strong>焦点</strong>，记作 <Katex tex="F" /> 与 <Katex tex="F'" />，常数的一半就是半长轴 <Katex tex="a" />。椭圆上离中心最远的两个点之间的线段是长轴，长轴的一半就是 <Katex tex="a" />；与长轴垂直的那个半轴叫半短轴 <Katex tex="b" />；中心到焦点的距离叫半焦距 <Katex tex="c" />，三者满足</p>
    <p style="text-align:center"><Katex tex="a^2=b^2+c^2." display /></p>
    <p>椭圆有多扁由<strong>离心率</strong>刻画：</p>
    <p style="text-align:center"><Katex tex="e=\frac{c}{a},\qquad 0\le e<1." display /></p>
    <p><Katex tex="e=0" /> 时两个焦点重合于中心，椭圆退化成圆；<Katex tex="e" /> 越接近 1，椭圆越扁。太阳不在椭圆的中心，而在<strong>其中一个焦点</strong>上——这是轨道定律的实质。由此行星到太阳的距离 <Katex tex="r" /> 在一个周期内不断变化：</p>
    <p style="text-align:center"><Katex tex="r_{\text{近}}=a(1-e),\qquad r_{\text{远}}=a(1+e)." display /></p>
    <p>这两点分别叫近日点与远日点，它们都在长轴上，位于太阳的两侧。</p>
    <p>真实的轨道有多接近圆，可以看离心率：地球 <Katex tex="e\approx0.017" />，把地球轨道当圆处理，距离的误差不到 2%；火星 <Katex tex="e\approx0.093" />；哈雷彗星 <Katex tex="e\approx0.967" />，近日点与远日点相差几十倍。演示里拖「离心率 e」这根滑块，两个焦点的位置与轨道的扁圆程度一起改变，太阳始终压在其中一个焦点上。</p>

    <h3 class="sec" id="g1-area">面积定律与近快远慢</h3>
    <p class="physics-law">面积定律说的是：把行星与太阳的连线当作一把扫帚，扫帚在相等的时间里扫过的面积相等。</p>
    <p>若把一整个周期 <Katex tex="T" /> 分成 <Katex tex="n" /> 段相等的时间，每一段扫过的面积都是</p>
    <p style="text-align:center"><Katex tex="\frac{\pi ab}{T}\cdot\frac{T}{n}=\frac{\pi ab}{n}," display /></p>
    <p>与时间段的起点无关。演示把轨道切成八块等时间的扇形：八块的形状各不相同，面积却一样大。</p>
    <p>面积相等并不意味着路程相等。扇形面积可以近似写成「半径乘弧长的一半」，近日点一侧半径短，要凑出同样的面积，弧就必须长；远日点一侧半径长，弧就短。于是<strong>近日点附近速率大，远日点附近速率小</strong>。演示里行星身后的绿色拖尾按固定时长取，它在近日点那一侧明显更长，在远日点那一侧缩成一小段。</p>
    <p>把两端的面积各写成一次近似，就得到速率之比。设同一小段时间内在近日点、远日点分别走过 <Katex tex="\Delta s_{\text{近}}" /> 与 <Katex tex="\Delta s_{\text{远}}" />，两块的面积相等：</p>
    <p style="text-align:center"><Katex tex="\frac12 r_{\text{近}}\Delta s_{\text{近}}=\frac12 r_{\text{远}}\Delta s_{\text{远}}
      \quad\Longrightarrow\quad \frac{v_{\text{近}}}{v_{\text{远}}}=\frac{r_{\text{远}}}{r_{\text{近}}}=\frac{1+e}{1-e}." display /></p>
    <p>地球 <Katex tex="e=0.017" /> 时这个比值是 1.035，两端的速率只差百分之三点几；哈雷彗星 <Katex tex="e=0.967" /> 时比值接近 60，近日点冲得极快，远日点几乎停住。</p>
    <p>面积定律在牛顿力学里的对应物是角动量守恒：行星对太阳的角动量 <Katex tex="mvr" /> 在运动过程中保持不变，正是「扫过的面积速率恒定」的另一种写法。高中阶段不必引入角动量，只需记住这条规律的直接结论——同一个行星，离太阳越近走得越快。</p>

    <h3 class="sec" id="g1-third">周期定律</h3>
    <p>第三条规律把轨道的尺寸与公转的快慢连在一起。取半长轴的立方与周期的平方作比，绕同一中心天体运行的所有行星都给出同一个数：</p>
    <p style="text-align:center"><Katex tex="\frac{a^3}{T^2}=k." display /></p>
    <p>单位选取得当时这个数可以写成 1：把 <Katex tex="a" /> 用天文单位（地球轨道的半长轴）、<Katex tex="T" /> 用年，则地球给出 <Katex tex="1^3/1^2=1" />，于是任何一颗行星都应当满足 <Katex tex="T^2=a^3" />。以火星为例，<Katex tex="a=1.524" /> AU，<Katex tex="a^3=3.54" />；周期实测 1.881 年，<Katex tex="T^2=3.54" />。两边对得上，误差来自观测精度。</p>
    <p>规律的方向值得留意：轨道越大，周期越长，而且长得更快。半长轴放大到 4 倍，周期放大到 8 倍；半长轴放大到 100 倍，周期放大到 1000 倍。演示右栏把 <Katex tex="a^3" /> 作横坐标、<Katex tex="T^2" /> 作纵坐标，水星、金星、地球、火星四颗行星都落在同一条过原点的直线上，斜率就是 <Katex tex="k" />。拖动两根滑块，橙色的「当前轨道」始终贴着这条直线移动。</p>
    <p>常量 <Katex tex="k" /> 只与中心天体有关，与行星本身无关。太阳系的 <Katex tex="k" /> 是一个数，绕地球运行的卫星系统是另一个数，绕月球运行的探测器又是第三个数。力21 会把它算出来：<Katex tex="k=GM/4\pi^2" />，<Katex tex="M" /> 是中心天体的质量。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 力19 · <b>开普勒三定律</b>。等时扇形在近日点附近较宽、远日点附近较窄，扫过的面积相等。改变半长轴，看周期图上的点如何移动。</p>


    <PhysicsDemo :def="DEMO3D" />
    <p class="cap">图 力19b · <b>三维开普勒行星仪</b>。拖动行星仪辨认椭圆的两个焦点。改变倾角只改变轨道面方向。</p>

    <h3 class="sec" id="g1-origin">三条规律的来历</h3>
    <p>第谷在二十年间记录了行星位置的观测数据，精度在当时是空前的。开普勒用这些数据反复试算行星的轨道，先后放弃了正圆与匀速两条延续两千年的假设，最终归纳出上述三条规律。三条规律是<strong>运动学</strong>的描述：它们说明行星怎样运动，没有说明为什么这样运动。</p>
    <p>牛顿的工作补上了这一层。他从椭圆轨道与面积定律出发，反推出行星受到的力必须指向太阳、大小与距离的平方成反比，这就是力20 的万有引力定律；反过来，把这条引力代进运动方程，就能解出椭圆轨道，三条规律都成为它的推论。开普勒定律因此被看作万有引力定律的「实验依据」，而万有引力定律又成为其后三百年天体力学的基础。</p>
    <p>需要留出适用范围。三条规律对太阳系的行星、行星的卫星、双星系统都成立，条件是除中心天体外没有第三个天体起明显作用。多体系统（例如受木星扰动的彗星、三体问题）里，轨道不再是严格的椭圆，需要数值计算；广义相对论还会给出水星近日点的额外进动，那是更精密的效应。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：把面积定律读成匀速运动。</strong>相等时间扫过相等面积，说的是面积，不是弧长。近日点半径短、弧长必然长，速率就大；远日点反过来。演示里的拖尾长度随位置伸缩，正是这条规律的直接后果。</li>
        <li><strong>提示二：把 <Katex tex="a" /> 当成行星到太阳的距离。</strong><Katex tex="a" /> 是半长轴，近日点是 <Katex tex="a(1-e)" />、远日点是 <Katex tex="a(1+e)" />，两者都不等于 <Katex tex="a" />。周期定律里的 <Katex tex="a" /> 一律指半长轴。</li>
        <li><strong>提示三：把常数 <Katex tex="k" /> 当成普适常量。</strong><Katex tex="a^3/T^2" /> 只对绕同一中心天体的系统取同一个值。绕太阳的行星与绕地球的卫星不能共用 <Katex tex="k" />，卫星系统的那份要按地球的质量重算。</li>
        <li><strong>提示四：认为离心率越小越「不对」。</strong>离心率只描述轨道的扁圆程度，圆周运动是 <Katex tex="e=0" /> 的特例，同样遵守三条规律。地球轨道的 <Katex tex="e\approx0.017" />，把日地距离当常量处理是合理的近似。</li>
      </ul>
    </div>
    <p>回收与预告：本章把行星的运动归结为三条规律，其中第一条与第二条描述轨道与快慢，第三条联系尺寸与周期。三条规律都只描述「怎样」，没有回答「为什么」。力20 从「行星受到指向太阳的力」出发，给出万有引力定律 <Katex tex="F=Gm_1m_2/r^2" />，再由月地检验与卡文迪什实验确认它同时适用于天体和地面物体；力21 把这条引力当作向心力，处理人造卫星的圆轨道、宇宙速度与变轨。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('grav1');
const DEMO3D = demoOf('grav1b');
</script>
