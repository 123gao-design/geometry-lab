<template>
  <PhysicsCh id="mag1"
    sub="电场是电荷周围存在的特殊物质，磁场则是磁体与电流周围存在的特殊物质。这一章先建立磁场的描述方式：用磁感线画出它的分布，用磁感应强度定量刻画它的强弱与方向，再用磁通量描述穿过某个面的多少。"
    :toc="[
      { id: 'm1-field', t: '磁场' },
      { id: 'm1-lines', t: '磁感线' },
      { id: 'm1-wire', t: '长直导线与毕奥–萨伐尔定律' },
      { id: 'm1-B', t: '磁感应强度' },
      { id: 'm1-flux', t: '磁通量' },
      { id: 'm1-calc', t: '算一遍' },
    ]">
    <div class="note good">
      磁体与通电导线周围存在<strong>磁场</strong>，磁场的基本性质是对放入其中的磁体、电流与运动电荷有力的作用。磁场有方向：小磁针静止时 <span style="white-space:nowrap">N 极</span>所指的方向就是该点的磁场方向。用<strong>磁感线</strong>形象地表示磁场：磁体外部从 N 极出发、回到 S 极，内部从 S 极到 N 极，是不相交的闭合曲线，疏密表示强弱。要定量，引入<strong>磁感应强度</strong>：把一段长为 <Katex tex="L" /> 的导线垂直放入磁场，通以电流 <Katex tex="I" />，所受的力为 <Katex tex="F" />，则
      <Katex tex="B=\frac{F}{IL}," />
      单位是特斯拉（T）。穿过某个面的<strong>磁通量</strong>是 <Katex tex="\Phi=BS" />（<Katex tex="B" /> 与面垂直时），单位是韦伯（Wb）。
    </div>

    <h3 class="sec" id="m1-field">磁场</h3>
    <p>把两根磁铁的 <span style="white-space:nowrap">N 极</span>靠近，它们互相排斥；把小磁针放在磁铁旁边，它会转到某个确定的方向。这些作用都不是两物体直接接触产生的，中间一定有某种物质在传递，这就是<strong>磁场</strong>。奥斯特发现通电导线也能让小磁针偏转，说明电流周围同样存在磁场——磁体与电流通过磁场相互作用。</p>
    <p>磁场与电场一样，看不见摸不着，但可以从它的作用上认识它。它的基本性质是：对放入其中的磁体、通电导线与运动电荷施加力的作用。</p>
    <p>磁场有方向。规定<strong>小磁针静止时 <span style="white-space:nowrap">N 极</span>所指的方向</strong>为该点的磁场方向。把许多小磁针放到磁场里，它们的指向各不相同，说明磁场在空间各点的方向不同，它是一个有方向、有强弱的场。</p>

    <h3 class="sec" id="m1-lines">磁感线</h3>
    <p>为了形象地描述磁场，人为地画出一些曲线，<strong>曲线上每一点的切线方向就是该点的磁场方向</strong>，这样的曲线叫磁感线。用铁屑撒在磁铁周围也能看到类似的花样，铁屑就是被磁化后沿着磁场排列成线的。</p>
    <p>磁感线有几条共同特点。其一，磁体<b>外部</b>的磁感线从 N 极出发、回到 S 极，磁体<b>内部</b>又从 S 极回到 N 极，所以每条磁感线都是<strong>闭合曲线</strong>，这一点与电场线不同。其二，磁感线<strong>互不相交</strong>——同一点只能有一个磁场方向。其三，磁感线的<strong>疏密</strong>表示磁场的强弱，密的地方磁场强。</p>
    <p>常见的几种磁场分布要能认出来：条形磁铁两极附近最密，中间最疏；通电直导线周围的磁感线是围绕导线的同心圆，方向和电流方向由安培定则（右手螺旋定则）联系；通电螺线管外部的磁场与条形磁铁的相似，内部的磁感线彼此平行、方向一致，是一个匀强磁场区。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 电8a · <b>磁感线与小磁针</b>。先在截面图中移动小磁针，再切换「条形磁铁 · 三维」，拖动视角观察绕过磁体前后两侧的磁感线。两极等效模型近似描绘磁体外场，金色针尖沿测点处的磁场方向。切换到「通电直导线 · 三维」，从上方观察电流反向前后磁感线的环绕方向。</p>

    <h3 class="sec" id="m1-wire">长直导线与毕奥–萨伐尔定律</h3>
    <div class="physics-law">
      <p>图电 8a 中，测点 <Katex tex="P" /> 处的磁场来自整根导线。把导线分成许多很短的小段，先求每一小段在同一个 <Katex tex="P" /> 点产生的磁场，再把这些磁场按矢量相加。在真空中，对恒定电流，每一小段的贡献由<strong>毕奥–萨伐尔定律</strong>给出。</p>
      <p><Katex tex="\mathrm d\vec B(P)=\frac{\mu_0}{4\pi}\,\frac{I\,\mathrm d\vec\ell\times\hat{\mathbf R}}{R^2}." display /></p>
    </div>
    <p>这里 <Katex tex="I" /> 取电流大小，<Katex tex="\mathrm d\vec\ell" /> 是沿电流方向的一小段导线。<Katex tex="R" /> 是从这一小段到 <Katex tex="P" /> 的距离，<Katex tex="\hat{\mathbf R}" /> 是从这一小段指向 <Katex tex="P" /> 的单位矢量。<Katex tex="\mu_0" /> 是真空磁导率，画板取 <Katex tex="\mu_0\approx4\pi\times10^{-7}\,\mathrm{T\,m/A}" />。</p>
    <p><strong>为什么画成圆？</strong> 对一根直导线，每一小段和 <Katex tex="P" /> 都在同一个平面内。右手四指从电流方向卷向该小段指向 <Katex tex="P" /> 的方向，拇指给出的磁场方向都垂直于这个平面，且指向同一侧。绕导线走一圈，这个方向始终沿圆的切线。图上可以直接用右手握住导线：拇指指电流，弯曲的四指就沿着磁感线。</p>
    <p><strong>测点的读数从哪里来？</strong> 把导线视为无限长细直导线，设 <Katex tex="r" /> 为 <Katex tex="P" /> 到导线轴的垂直距离。沿整根导线累加，磁场大小为</p>
    <p><Katex tex="B_P=\frac{\mu_0\,|I|}{2\pi r}." display /></p>
    <details>
      <summary>展开推导：把各小段的贡献加起来</summary>
      <p>以 <Katex tex="P" /> 在导线上的垂足为原点，沿电流方向取坐标 <Katex tex="z" />。坐标为 <Katex tex="z" /> 的小段到测点的距离为 <Katex tex="R=\sqrt{r^2+z^2}" />。设电流方向与该小段指向测点的方向夹角为 <Katex tex="\theta" />，由直角三角形可得 <Katex tex="\sin\theta=r/R" />。取叉乘的大小，得到</p>
      <p><Katex tex="\mathrm dB=\frac{\mu_0 |I|}{4\pi}\,\frac{r\,\mathrm dz}{(r^2+z^2)^{3/2}}." display /></p>
      <p>各小段产生的磁场同向，所以可以直接把大小相加。积分号表示沿导线从一端累加到另一端。先略去常数系数，距离这一项的积分为</p>
      <p><Katex tex="\int_{-\infty}^{+\infty}\frac{r\,\mathrm dz}{(r^2+z^2)^{3/2}}=\left[\frac{z}{r\sqrt{r^2+z^2}}\right]_{-\infty}^{+\infty}=\frac{2}{r}." display /></p>
      <p>乘回系数 <Katex tex="\mu_0|I|/(4\pi)" />，就得到上面的长直导线公式。对实际直导线，当测点到导线的垂距远小于垂足到两端的距离时，可以使用这个近似。</p>
    </details>
    <p>画板用电流的正负号表示方向。取 <Katex tex="I=4\,\mathrm A" />、<Katex tex="r=2\,\mathrm{cm}" />，读数为 <Katex tex="40\,\mu\mathrm T" />。只把距离调到 <Katex tex="4\,\mathrm{cm}" />，读数降到 <Katex tex="20\,\mu\mathrm T" />；保持这个距离，把电流调为 <Katex tex="-4\,\mathrm A" />，磁场大小仍为 <Katex tex="20\,\mu\mathrm T" />，各圈箭头同时反向。</p>

    <h3 class="sec" id="m1-B">磁感应强度</h3>
    <p>磁感线只能定性描述，要定量就得有数。把一小段长为 <Katex tex="L" /> 的直导线垂直放入磁场中，通以电流 <Katex tex="I" />，它受到的力 <Katex tex="F" /> 与电流、长度成正比，比值</p>
    <p style="text-align:center"><Katex tex="B=\frac{F}{IL}" display /></p>
    <p>只由磁场本身决定，与放入的导线无关。把这个比值定义为该点的<strong>磁感应强度</strong>。它与电场强度的定义方式一样，都是「力除以某个量」，都是比值定义。</p>
    <p>单位是特斯拉，<Katex tex="1\ \text{T}=1\ \text{N/(A}\cdot\text{m)}" />。常见磁场的磁感应强度：地磁场约 <Katex tex="5\times10^{-5}\ \text{T}" />，永磁体两极附近约 0.1～1 T，医院核磁共振的磁场可达 1～3 T。</p>
    <p>磁感应强度是矢量，方向就是该点的磁场方向，也就是小磁针 N 极的指向。各点磁感应强度大小与方向都相同的区域叫<strong>匀强磁场</strong>，画出来的磁感线是一族等间距的平行直线。下一章讲安培力时会看到，<Katex tex="F=BIL" /> 只在导线与磁场<strong>垂直</strong>时成立；若导线与磁场平行，受力为零。所以用上式定义 <Katex tex="B" /> 时，「垂直放入」这个前提不能省。</p>

    <PhysicsDemo :def="DEMO2" />
    <p class="cap">图 电8b · <b>磁感应强度</b>。让导线垂直于磁场，比较三组电流、导线长度和安培力的比值。</p>

    <h3 class="sec" id="m1-flux">磁通量</h3>
    <p>穿过某个面的磁感线的多少，用<strong>磁通量</strong> <Katex tex="\Phi" /> 描述。当磁场与面垂直时，</p>
    <p style="text-align:center"><Katex tex="\Phi=BS," display /></p>
    <p>其中 <Katex tex="S" /> 是面的面积，单位是平方米。磁通量的单位是韦伯（Wb），<Katex tex="1\ \text{Wb}=1\ \text{T}\cdot\text{m}^2" />。磁通量是标量，但它有正负：规定一个面的法线方向之后，磁场沿所选法线的分量为正时，磁通量为正；分量反向时，磁通量为负。</p>
    <p>若磁场与面不垂直，取面在垂直磁场方向上的有向投影面积 <Katex tex="S\cos\theta" />（<Katex tex="\theta" /> 是磁场与法线的夹角），得到 <Katex tex="\Phi=BS\cos\theta" />。当匀强磁场沿所选法线方向时，<Katex tex="B=\Phi/S" />，磁感应强度等于单位面积上的磁通量，所以它又叫<strong>磁通密度</strong>。</p>
    <p>磁通量是后面讲电磁感应的核心量：穿过闭合回路的磁通量一旦变化，回路里就会出现感应电动势。</p>

    <PhysicsDemo :def="DEMO3" />
    <p class="cap">图 电8c · <b>磁通量与有效面积</b>。金色线框是线圈，虚线是它在垂直于磁场的平面上的投影。把法线转到 90°，再继续转动，比较投影大小与磁通量符号。</p>

    <h3 class="sec" id="m1-calc">算一遍</h3>
    <p>一条通电直导线长 <Katex tex="L=0.60\ \text{m}" />、电流 <Katex tex="I=4.0\ \text{A}" />，垂直放在磁感应强度 <Katex tex="B=0.50\ \text{T}" /> 的匀强磁场中。它受到的安培力是</p>
    <p style="text-align:center"><Katex tex="F=BIL=0.50\times4.0\times0.60=1.2\ \text{N}." display /></p>
    <p>反过来，如果测得同一根导线受力 1.2 N，就能算出该处的磁感应强度 <Katex tex="B=F/(IL)=1.2/(4.0\times0.60)=0.50\ \text{T}" />，这正是磁场自身的性质，换一根导线去测，结果仍是这个值。</p>
    <p>再看磁通量。面积 <Katex tex="S=0.020\ \text{m}^2" /> 的线圈垂直放在同一个磁场里，穿过的磁通量</p>
    <p style="text-align:center"><Katex tex="\Phi=BS=0.50\times0.020=1.0\times10^{-2}\ \text{Wb}." display /></p>
    <p>把线圈转过 60°，磁通量变成 <Katex tex="BS\cos60°=5.0\times10^{-3}\ \text{Wb}" />，转过 90° 时为零。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：把磁感线当成真实存在的线。</strong>磁感线是人为画出来描述磁场的曲线，磁场本身充满空间。铁屑排成的线只是被磁化后的现象，不能据此说磁感线「存在」。</li>
        <li><strong>提示二：以为磁感线与电场线一样不闭合。</strong>磁感线是闭合曲线，磁体内部那一段从 S 极回到 N 极；电场线则从正电荷出发、终止于负电荷，两者不能类推。</li>
        <li><strong>提示三：用 <Katex tex="B=F/(IL)" /> 时漏掉「垂直」这个条件。</strong>导线与磁场平行时受力为零，此时 <Katex tex="F/(IL)" /> 算出来是零，并不等于该处的 <Katex tex="B" />。只有垂直放入时这条定义式才成立。</li>
        <li><strong>提示四：把磁通量与磁感应强度混为一谈。</strong><Katex tex="B" /> 是某一点的场，与面积无关；<Katex tex="\Phi" /> 是穿过某个面的总量，与面的大小、朝向都有关。同一个 <Katex tex="B" /> 下，面越大、越正对磁场，磁通量越大。</li>
      </ul>
    </div>
    <p>回收与预告：这一章给出磁场的两种描述——定性的磁感线与定量的磁感应强度，再加上穿过面的磁通量。磁场既然对放入的电流有力的作用，下一章就把这个力算出来：安培力的大小 <Katex tex="F=BIL" />、方向由左手定则判断，并处理通电导线在磁场中的平衡与运动。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('magnet');
const DEMO2 = demoOf('magnetDefine');
const DEMO3 = demoOf('flux');
</script>
