<template>
  <PhysicsCh id="proj1"
    sub="曲线运动的轨迹不是直线，速度方向沿轨迹的切线。合运动与分运动可以互相当作一个整体或几件事分开看：同一时间内三者同时进行，各分运动互不干扰，合运动的位移、速度按平行四边形定则合成。渡河时合成船速与水速，岸上拉船时则用绳的长度约束来分解船速。"
    :toc="[
      { id: 'p1-curve', t: '曲线运动的速度方向' },
      { id: 'p1-decomp', t: '合运动与分运动' },
      { id: 'p1-rule', t: '平行四边形定则' },
      { id: 'p1-river', t: '小船渡河' },
      { id: 'p1-link', t: '关联速度与岸上拉船' },
    ]">
    <div class="note good">
      物体沿曲线运动时，速度的方向沿轨迹在该点的<strong>切线</strong>；只要合力与速度不在一条直线上，速度方向就会改变，轨迹随之弯曲。把曲线运动拆成两个方向上的直线运动，是处理这一类问题的通法：<strong>合运动与分运动</strong>发生在同一段时间里，分运动之间互不影响，而同一位移、速度都是矢量，按<strong>平行四边形定则</strong>合成。小船渡河里，渡河时间由船速垂直河岸的分量决定，与水速无关；偏转角度、漂移距离则由合速度决定。
    </div>

    <h3 class="sec" id="p1-curve">曲线运动的速度方向</h3>
    <p>汽车沿弯道行驶，速度表始终指着某个数，说明速率可以不变，但速度在变：车头在转，方向的改变本身就是一种变化。把时间取得足够短，割线变成切线，所以曲线运动在任一点的速度方向沿该点轨迹的切线，指向运动的前方。</p>
    <p>由牛顿第二定律，速度改变的方向就是合力的方向。合力的方向与速度方向不在同一条直线上，物体才做曲线运动；两者在同一直线上时，物体做直线运动（同向加速、反向减速）。这个判据的用处在于：只要知道合力朝哪边，就知道轨迹向哪边弯——轨迹总是向合力所指的一侧弯曲，且弯曲越急，说明垂直于速度的那部分力越大。</p>
    <p>沿切线方向的分力只改变速率，沿法线方向的分力只改变方向。一端固定的绳子拴着小球做圆周运动，绳的拉力整个垂直于速度，所以速率不变，方向时刻在改。</p>

    <h3 class="sec" id="p1-decomp">合运动与分运动</h3>
    <p>物体同时参与了几种独立的运动，实际表现出来的那个运动叫<strong>合运动</strong>，其中每一种叫<strong>分运动</strong>。两者之间有三条性质：</p>
    <p><strong>等效性</strong>——几个分运动合起来的效果，与实际运动完全相同，可以用分运动代替合运动，也可以用合运动代替分运动。平抛的小球，等价于「水平方向匀速前进的小球」与「竖直方向自由下落的小球」同时进行。</p>
    <p><strong>同时性</strong>——分运动与合运动发生在同一段时间内，合运动的位移、速度、加速度，是同一时刻各分运动的位移、速度、加速度的合成。不存在哪个分运动先开始、哪个先结束。</p>
    <p><strong>独立性</strong>——一个方向上的分运动，按照该方向上的受力与初速度单独发展，不受另一个方向上运动的影响。把小球水平抛出，竖直方向的落体照旧按 <Katex tex="h=\tfrac12gt^2" /> 下落，水平方向的匀速前进照旧进行，两者互不牵扯。</p>
    <p>独立性这一条是分运动的价值所在：它允许我们在一件事上只问一个方向，把复杂的三维问题拆成两个一维问题分别求解，最后再合起来。</p>

    <h3 class="sec" id="p1-rule">平行四边形定则</h3>
    <p class="physics-law">位移、速度、加速度都是矢量，合成时不能直接相加，要按<strong>平行四边形定则</strong>：以两分矢量为邻边作平行四边形，从共同起点出发的对角线就是合矢量。</p>
    <p>两个分速度 <Katex tex="v_1" />、<Katex tex="v_2" /> 互成 <Katex tex="\theta" /> 角时，合速度的大小为</p>
    <p style="text-align:center"><Katex tex="v=\sqrt{v_1^2+v_2^2+2v_1v_2\cos\theta}." display /></p>
    <p>三种特殊情形值得记住：两边同向（<Katex tex="\theta=0" />）时 <Katex tex="v=v_1+v_2" />，取最大值；反向时 <Katex tex="v=|v_1-v_2|" />，取最小值；相互垂直时 <Katex tex="v=\sqrt{v_1^2+v_2^2}" />。所以两个分速度的合速度，总落在两者之和与两者之差的绝对值之间。</p>
    <p>分解是合成的逆运算，同一个矢量可以有无穷多种分解方式，取哪一种要看问题的方便：正交分解取互相垂直的两个方向（通常沿速度与垂直速度），斜交分解取与已知方向一致的两条边。小船渡河取的是沿河岸与垂直河岸两个方向。</p>

    <h3 class="sec" id="p1-river">小船渡河</h3>
    <p>设河宽为 <Katex tex="d" />，船在静水中的速度为 <Katex tex="v_\text{船}" />，水流速度为 <Katex tex="v_\text{水}" />，从河岸顺流方向向对岸转到船头的角为 <Katex tex="\theta" />。把船速沿河岸与垂直河岸分解，垂直河岸的分量是 <Katex tex="v_\text{船}\sin\theta" />，沿河岸的分量是 <Katex tex="v_\text{船}\cos\theta" />；水速只沿河岸，不参与垂直方向的运动。于是</p>
    <p style="text-align:center"><Katex tex="t=\frac{d}{v_\text{船}\sin\theta},\qquad x=\left(v_\text{水}+v_\text{船}\cos\theta\right)t." display /></p>
    <p><strong>最短时间</strong>。渡河时间只由垂直河岸的分速度决定，与水速无关。让它最大，即 <Katex tex="\theta=90^\circ" />，船头垂直河岸，</p>
    <p style="text-align:center"><Katex tex="t_{\min}=\frac{d}{v_\text{船}}." display /></p>
    <p>若有水流，船会被带向下游，实际航线偏向河岸的下游一侧，位移为 <Katex tex="\sqrt{d^2+(v_\text{水}t_{\min})^2}" />。</p>
    <p><strong>最短位移</strong>。想让船沿垂直河岸的直线过河，合速度必须垂直于河岸，这要求船速沿河岸的分量与水流速度恰好抵消：</p>
    <p style="text-align:center"><Katex tex="v_\text{船}\cos\theta+v_\text{水}=0,\qquad \cos\theta=-\frac{v_\text{水}}{v_\text{船}}." display /></p>
    <p>这一方案的前提是 <Katex tex="v_\text{水}<v_\text{船}" />——两速相等时，想完全抵消水流就只能正对上游，此时垂岸分速也为零，无法渡河。当水速严格大于船速时，过河一定会向下游漂移，最短位移为</p>
    <p style="text-align:center"><Katex tex="s_{\min}=d\,\frac{v_\text{水}}{v_\text{船}}\qquad\left(v_\text{水}>v_\text{船}\right)," display /></p>
    <p>对应的船头指向上游，与河岸的夹角满足 <Katex tex="\cos\theta=-\dfrac{v_\text{船}}{v_\text{水}}" />，即船头略偏向河岸的上方（<Katex tex="\theta>90^\circ" />）。有水流时，这两个极值不能同时取到：最短时间要求船头垂直河岸，最短位移要求船头指向上游，选哪一个取决于问题问的是什么。</p>
    <p>两种取法的差别，下面那块板画在同一条河上：橙色箭头是船在静水中的速度，蓝色箭头是水流速度，绿色箭头是两者的合速度，橙色虚线是不计水流时的航线。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 力13a · <b>小船渡河</b>。橙色虚线标出静水中的航线。选「顺流漂移」，比较两条航线同一时刻到达的高度，再从速度平行四边形读出沿岸的分量。</p>

    <h3 class="sec" id="p1-link">关联速度</h3>
    <p>用绳或杆连接的两个物体，速度并不相同，但沿绳（杆）方向的分速度必须相等，否则绳会被拉长或压短。这一条约束叫<strong>关联速度</strong>。</p>
    <p>人以速度 <Katex tex="v" /> 匀速拉绳，绳跨过定滑轮把船拖向岸边，船的速度沿水面方向。把船的速度沿绳与垂直绳的方向分解，沿绳的分量等于人拉绳的速度：</p>
    <p style="text-align:center"><Katex tex="v_\text{船}\cos\theta=v,\qquad v_\text{船}=\frac{v}{\cos\theta}," display /></p>
    <p>其中 <Katex tex="\theta" /> 是绳与水面（船速方向）的夹角。船越靠近岸边，<Katex tex="\theta" /> 越大、<Katex tex="\cos\theta" /> 越小，<Katex tex="v_\text{船}" /> 越大——这就是拉绳时船越靠岸跑得越快的原因。把水平船速投影到斜绳上，投影的大小就是收绳速率。</p>

    <p>也可以从图中的直角三角形验证。设滑轮比船的系绳点高 <Katex tex="h" />，船到滑轮正下方的水平距离为 <Katex tex="x" />，斜绳长为 <Katex tex="L" />。由 <Katex tex="L^2=x^2+h^2" />，固定高度下对时间求导得 <Katex tex="L\dot L=x\dot x" />。靠岸时两者都在缩短，令 <Katex tex="u=-\dot L" />、<Katex tex="v=-\dot x" />，便有 <Katex tex="u=(x/L)v=v\cos\theta" />。</p>
    <PhysicsDemo :def="ROPE" />
    <p class="cap">图 力13b · <b>岸上收绳</b>。左图侧看船与定滑轮，右图把水平船速拆成沿绳和垂直绳的两个分量。选相同的收绳速率，比较远处与近处的船速。演示在离岸 <Katex tex="1.5\,\mathrm m" /> 处结束。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：用速度方向判断受力方向。</strong>曲线运动的速度沿切线，轨迹向哪一侧弯曲，由合力的法向分量决定。匀速转弯时合力沿法线；转弯时若速率也在改变，合力还有切向分量。</li>
        <li><strong>提示二：把独立性理解成互不相关的两件事。</strong>独立指的是分运动各自按自己的规律发展，但两个分运动共享同一段时间，合成时要用同一时刻的分量。分别按各自的时间算完再拼起来，轨迹就错了。</li>
        <li><strong>提示三：小船渡河一律取最短位移。</strong>最短位移要求船速大于水速，且船头指向上游；最短时间要求船头垂直河岸。两者取舍看题问的是时间还是位移，条件不满足时最短位移也达不到河宽。</li>
        <li><strong>提示四：关联速度里分解错对象。</strong>绳的方向与物体的运动方向不同，要把物体的实际速度沿绳和垂直绳分解，再令沿绳的分量相等。若反过来把绳速投影到水平方向，就会错误地得到船越靠岸越慢的结论。</li>
      </ul>
    </div>
    <p>回收与预告：上一组讲的是直线上的力与运动，那里速度方向不变，问题简化成一维；这一章把速度拆成两个方向，一维的结论就能继续用。下一次把这个办法用到最典型的一种曲线运动上：水平抛出的小球，水平方向匀速、竖直方向自由落体，两条分运动合起来给出抛物线。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('proj1');
const ROPE = demoOf('ropeboat');
</script>
