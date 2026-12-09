<template>
  <PhysicsCh id="opt1"
    sub="光从一种介质进入另一种介质时，在界面上分成反射与折射两支。折射光的方向由折射定律决定；当光从光密介质射向光疏介质、入射角足够大时，折射光消失，只剩反射光。"
    :toc="[
      { id: 'o1-law', t: '折射定律' },
      { id: 'o1-speed', t: '折射率与光速' },
      { id: 'o1-tir', t: '全反射与临界角' },
      { id: 'o1-app', t: '全反射的用场与常见现象' },
    ]">
    <div class="note good">
      光从折射率 <Katex tex="n_1" /> 的介质射入折射率 <Katex tex="n_2" /> 的介质，入射角 <Katex tex="\theta_1" /> 与折射角 <Katex tex="\theta_2" /> 都从法线量起，满足 <Katex tex="n_1\sin\theta_1=n_2\sin\theta_2" />。折射率与光速的关系为 <Katex tex="n=c/v" />。光从光密介质射向光疏介质且入射角超过临界角 <Katex tex="\theta_c=\arcsin(n_2/n_1)" /> 时，折射光消失，入射光全部反射——这就是全反射。
    </div>

    <h3 class="sec" id="o1-law">折射定律</h3>
    <p>把一束光斜射到平静水面上，可以看到两件事：水面反射出一束光，同时水下另有一束光折向深处。前者是反射，后者是折射。折射光不是沿着原方向直行，而是在界面处改变了方向。</p>
    <div class="physics-law">
      <p>做实验记录入射角与折射角，会发现两组数满足一个简单关系。入射角的正弦与折射角的正弦之比是一个常数，与入射角的大小无关，只由两种介质决定：</p>
      <p style="text-align:center"><Katex tex="\dfrac{\sin\theta_1}{\sin\theta_2}=\dfrac{n_2}{n_1}\quad\Longleftrightarrow\quad n_1\sin\theta_1=n_2\sin\theta_2" display /></p>
    </div>
    <p>两条光线的偏折方向可以这样记：光线<strong>进入光密介质（折射率较大的一侧）时向法线偏折</strong>，<strong>进入光疏介质时偏离法线</strong>。水中的鱼看起来比实际位置浅，筷子插在水里像是折断了，都是同一个偏折方向的结果。</p>
    <p>公式里的两个角都从<strong>法线</strong>量起，不是从界面量起。这一点在画图与代入数值时最容易出错。另外，反射与折射同时存在，折射定律并不排斥反射：入射光的能量按一定比例分给两支，入射角越大，反射的那一份越多。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 光1 · <b>折射与全反射：一条界面上的三种去向</b>。</p>

    <h3 class="sec" id="o1-speed">折射率与光速</h3>
    <p>折射率有两种写法。光从真空射入某种介质时的折射率叫该介质的<strong>绝对折射率</strong>，通常直接简称为折射率；两种介质之间的比值叫<strong>相对折射率</strong>。本章里的 <Katex tex="n_1" />、<Katex tex="n_2" /> 都指绝对折射率。</p>
    <p>折射率与光在介质中的传播速度由下面的关系联系起来：</p>
    <p style="text-align:center"><Katex tex="n=\dfrac{c}{v}" display /></p>
    <p>其中 <Katex tex="c=3.0\times10^8\ \mathrm{m/s}" /> 是真空中的光速。介质的折射率越大，光在其中走得越慢。玻璃的折射率约 1.5，光在玻璃中的速度约为 <Katex tex="2.0\times10^8\ \mathrm{m/s}" />；水的折射率约 1.33，光在水中的速度约为 <Katex tex="2.25\times10^8\ \mathrm{m/s}" />。</p>
    <p>把这一条与折射定律合起来看，就得到另一个等价的写法：</p>
    <p style="text-align:center"><Katex tex="\dfrac{\sin\theta_1}{\sin\theta_2}=\dfrac{v_1}{v_2}" display /></p>
    <p>光速大的那一侧角度大，光速小的那一侧角度小。折射定律的实质是光在两种介质中传播速度不同，在界面处必须改变方向才能保持波前的连续——这一点在波动光学一节还会遇到。</p>
    <p>频率在折射过程中不改变，改变的是波长与速度：<Katex tex="\lambda_1/\lambda_2=v_1/v_2" />。这一条下一节讲色散时要用：不同颜色的光在玻璃中速度不同，折射率也就不同，于是同一束白光经棱镜后分开。</p>

    <h3 class="sec" id="o1-tir">全反射与临界角</h3>
    <p>光从光疏介质射向光密介质时，无论入射角多大，折射角都小于 90°，折射光始终存在。反过来，光从光密介质射向光疏介质时，折射角大于入射角；入射角增大到某个值时，折射角正好达到 90°，折射光贴着界面走。再增大入射角，折射定律给出的 <Katex tex="\sin\theta_2" /> 大于 1，无解——折射光不再存在，入射光的能量全部回到原介质。</p>
    <p>这个临界情形由 <Katex tex="n_1\sin\theta_c=n_2\sin 90^\circ" /> 解出：</p>
    <p style="text-align:center"><Katex tex="\theta_c=\arcsin\dfrac{n_2}{n_1}\qquad(n_1>n_2)" display /></p>
    <p>全反射的两个条件缺一不可：<strong>光从光密介质射向光疏介质</strong>，且<strong>入射角不小于临界角</strong>。第一条不满足时临界角根本不存在；第二条不满足时折射光依然存在。判断一道题有没有全反射，先看方向，再看角度。</p>
    <p>几种常见界面的临界角：水到空气约 48.8°，玻璃（<Katex tex="n=1.5" />）到空气约 41.8°，钻石到空气约 24.4°。折射率越大，临界角越小，越容易发生全反射——这解释了钻石为什么格外亮：进入钻石的光在内部反复全反射，最后才从少数几个面射出。</p>

    <h3 class="sec" id="o1-app">全反射的用场与常见现象</h3>
    <p>光导纤维是全反射最直接的应用。纤维由内芯与外套两层玻璃组成，内芯折射率大、外套折射率小。光从端面射入后，在内芯与外套的界面上以大于临界角的角度反复全反射，几乎不损失能量地沿着弯曲的纤维传下去。通信用的光纤正是靠这一点把光信号送上千公里。</p>
    <p>全反射棱镜用来改变光路。等腰直角棱镜的临界角约 41.8°，光垂直射入一个直角边后在内侧面上以 45° 入射，大于临界角，发生全反射，方向转过 90°；两块这样的棱镜组合可以把像倒转。与镀银的反射镜相比，全反射没有金属吸收，效率更高。</p>
    <p>自然界的例子也不少。沙漠中的海市蜃楼是空气层温度不同、折射率随高度变化，光线在近地面的热空气层中连续弯折，最后发生全反射而折回观察者的眼睛。夏日柏油路面上的「水面」是同一机制：远处的景物经全反射映入眼中，看上去像倒影。</p>
    <p>反过来，光从空气射入水中时永远不会发生全反射，看到的只是折射与部分反射。水中的潜水员向上看，视野被限制在一个圆锥里，锥外的水面像镜子一样映出水下的景象——那正是从水射向空气的全反射。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：角度从界面量起。</strong>折射定律中的入射角、折射角都是光线与<strong>法线</strong>的夹角。题目若给的是光线与界面的夹角，先换成 90° 减去它再代入。</li>
        <li><strong>提示二：把比值写反。</strong><Katex tex="\sin\theta_1/\sin\theta_2=n_2/n_1" />，右侧的分子是<strong>第二</strong>种介质的折射率。记不住时用「角大的一侧折射率小」验一下：从空气到玻璃，入射角大，比值大于 1，故 <Katex tex="n_2>n_1" />。</li>
        <li><strong>提示三：认为只要入射角大就会全反射。</strong>光从光疏射向光密时没有临界角，入射角再大也只是折射光越来越贴近法线。方向反了，后面全错。</li>
        <li><strong>提示四：把临界角公式写成 <Katex tex="\arcsin(n_1/n_2)" />。</strong>临界角对应折射角等于 90°，代进 <Katex tex="n_1\sin\theta_c=n_2" /> 得 <Katex tex="\sin\theta_c=n_2/n_1" />，分子是光疏介质的折射率。此时 <Katex tex="n_2/n_1<1" />，反正弦才有意义。</li>
      </ul>
    </div>
    <p>回收与预告：本章给出了光线在一条界面上的去向。下一章把界面增加到两条、三条：光线穿过三棱镜时在两个面上各折射一次，不同颜色的光偏折程度不同，一束白光因此散成一条彩带——色散现象。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('refract');
</script>
