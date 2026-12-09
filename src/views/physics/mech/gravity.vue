<template>
  <PhysicsCh id="gravity"
    sub="力是物体与物体之间的相互作用，既有大小又有方向。中学阶段先处理两种最常见的力：重力来自地球的吸引，弹力来自接触面的形变。前者与质量成正比，后者在弹性限度内与形变量成正比。"
    :toc="[
      { id: 'g-weight', t: '重力' },
      { id: 'g-elastic', t: '形变与弹力' },
      { id: 'g-hooke', t: '胡克定律' },
      { id: 'g-tips', t: '读题时的几点' },
    ]">
    <div class="note good">
      重力由地球的吸引产生，大小 <Katex tex="G=mg" />，方向竖直向下，作用点可以看作在重心。弹力由接触面的形变产生，方向总与形变方向相反。在弹性限度内，弹簧的弹力与形变量成正比：
      <Katex tex="F=kx" />，式中的 <Katex tex="x" /> 是形变量，不是弹簧的长度。
    </div>

    <h3 class="sec" id="g-weight">重力</h3>
    <p>地面附近的物体都受到地球的吸引，这个力叫重力。重力的大小跟质量成正比：</p>
    <p style="text-align:center"><Katex tex="G=mg." display /></p>
    <p>式中的 <Katex tex="g" /> 叫重力加速度，取 <Katex tex="9.8\ \text{m/s}^2" />，粗略计算时取 <Katex tex="10\ \text{m/s}^2" />。质量是物体的固有属性，不随位置改变；重量随 <Katex tex="g" /> 改变，同一物体搬到高山上会略轻一些。</p>
    <p>重力的方向是<strong>竖直向下</strong>。这个说法与「垂直于接触面」是两件事：放在斜面上的物块，重力竖直向下，而斜面给它的支持力垂直于斜面，两者并不在同一直线上。严格地说，除赤道与两极之外，重力的方向并不精确指向地心，因为地球自转使物体还需要一部分指向地轴的力，重力的方向因此略有偏离。</p>
    <p>处理物体的受力时，可以把整个物体所受的重力看成作用在一点上，这一点叫<strong>重心</strong>。质量分布均匀、形状规则的物体，重心在几何中心上。重心不一定落在物体内部：一只均匀圆环的重心在圆心，那里并没有材料。把物体悬挂起来，静止时悬线的延长线必过重心，这也是实验中确定重心的办法。</p>

    <h3 class="sec" id="g-elastic">形变与弹力</h3>
    <p>物体在力的作用下形状或体积发生改变，叫形变。撤去外力后能恢复原状的叫<strong>弹性形变</strong>；不能恢复的叫塑性形变。弹性形变有一个限度，超过它就发生永久变形，这个限度叫<strong>弹性限度</strong>。</p>
    <p>发生了弹性形变的物体，由于要恢复原状，会对与它接触并使它形变的物体产生力的作用，这个力叫<strong>弹力</strong>。产生弹力必须同时满足两个条件：相互接触，并且发生弹性形变。只接触而不挤压，两物体之间没有弹力。</p>
    <p>形变常常很小，肉眼看不见。书放在桌面上，桌面被压下极微小的一段，正是这个微小形变给书提供了支持力。判断弹力是否存在，通常用假设法：假设撤去接触面，看物体能否保持原来的状态，若不能，说明该处有弹力。</p>
    <p>弹力的方向总与<strong>形变方向相反</strong>，可以按接触方式来定：</p>
    <ul>
      <li>两个面接触时，压力与支持力垂直于接触面，指向被压或被支持的物体；点与面接触时，垂直于面；球与球接触时，沿两球心的连线。</li>
      <li>绳的拉力沿绳，指向绳收缩的方向，只能拉不能推。</li>
      <li>轻杆的弹力不一定沿杆。杆既能拉又能推，方向要由物体的平衡条件或运动状态确定，只有在两端受力的特定情形下才沿杆。</li>
    </ul>

    <h3 class="sec" id="g-hooke">胡克定律</h3>
    <div class="physics-law">
      <p>把不同质量的物块依次挂在同一根弹簧下面，可以看到弹簧的伸长量随所挂物体一起增大，而且伸长量跟拉力成正比。这个规律由胡克总结，叫<strong>胡克定律</strong>：</p>
      <p style="text-align:center"><Katex tex="F=kx." display /></p>
    </div>
    <p>其中 <Katex tex="k" /> 叫劲度系数，单位是 <Katex tex="\text{N/m}" />，由弹簧本身的材料、粗细、匝数与长度决定，与所挂物体无关；<Katex tex="x" /> 是形变量，即伸长或压缩的长度。弹簧被压缩时同样适用，只是 <Katex tex="x" /> 指压缩量，弹力方向改为向外推。</p>
    <p>需要留意的是，<Katex tex="x" /> 不是弹簧的长度。一根原长 <Katex tex="l_0" /> 的弹簧拉到长 <Katex tex="l" /> 时，形变量是 <Katex tex="x=l-l_0" />；把 <Katex tex="l" /> 直接代进公式，得到的就不是弹力。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 力6 · <b>挂在弹簧下的物块</b>。缓慢加载到物块静止悬挂。改变弹簧或质量，观察直线 <Katex tex="F=kx" /> 与水平线 <Katex tex="F=mg" /> 的交点如何移动。</p>

    <h3 class="sec" id="g-tips">读题时的几点</h3>
    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：把重力方向说成垂直向下。</strong>竖直向下是以铅垂线为准的方向；垂直于接触面是另一回事，只有水平面两者才一致。</li>
        <li><strong>提示二：认为接触就有弹力。</strong>弹力要求接触<em>并且</em>挤压。两个物体恰好挨在一起而相互间没有压力时，它们之间没有弹力。</li>
        <li><strong>提示三：把弹簧长度当形变量。</strong>公式里的 <Katex tex="x" /> 是伸长量或压缩量。题目给的是总长时，先用 <Katex tex="x=|l-l_0|" /> 换算。</li>
        <li><strong>提示四：认为杆的弹力一定沿杆。</strong>绳只能沿绳拉，杆既能拉又能推，方向由平衡条件定。铰链连接的轻杆与两端受力的轻杆是两种不同的模型。</li>
        <li><strong>提示五：忽略弹性限度。</strong>胡克定律只在弹性限度内成立。拉得过长，弹簧不再恢复原长，比例关系也不再成立。</li>
      </ul>
    </div>
    <p>回收与预告：有了重力与弹力这两条确定的规律，接下来要看的是第三种力——摩擦力。它的大小不但与接触面的粗糙程度有关，还取决于物体是静止还是滑动，是下一章的主角。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('hooke');
</script>
