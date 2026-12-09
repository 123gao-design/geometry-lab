<template>
  <ChPage :cur="4" no="D4" base="/conics/def" :chapters="DEF_CHAPTERS"
    title="统一定义：离心率决定曲线类型" sub="|PF| / d(P, l) = e —— 一个比值 e，区分全部三种曲线。"
    :toc="[{ id: 'd4-def', t: '第二定义（统一定义）' }, { id: 'd4-board', t: 'e 的连续变形（图 D4）' }, { id: 'd4-cartesian', t: '以焦点为原点的统一方程' }, { id: 'd4-board2', t: '三曲线同屏对比（图 D4b）' }, { id: 'd4-board3', t: 'e 如何塑形（图 D4c）' }, { id: 'd4-deriv1', t: '推导一 · 从第一定义长出第二定义' }, { id: 'd4-deriv2', t: '推导二 · 极坐标下的统一方程' }]">
    <p>到现在为止三种曲线各有各的定义：椭圆管和、双曲线管差、抛物线管等距。能否用<strong>同一个定义</strong>统一全部三种？可以 —— 把抛物线的定义松开一格："距离相等"改成"距离成定比"，三种曲线立刻统一进同一个定义。</p>
    <div class="note good" id="d4-def"><strong>圆锥曲线的统一定义（第二定义）</strong>：平面内到定点 F 与定直线 l（F 不在 l 上）的距离之比为正常数 e 的点的轨迹，称为圆锥曲线。<strong>0 &lt; e &lt; 1 为椭圆，e = 1 为抛物线，e &gt; 1 为双曲线</strong>。e 即离心率，l 即准线。</div>

    <h3 class="sec" id="d4-board">固定焦点与准线</h3>
    <ConicFigure head="bottom" number="D4" title="固定焦点与准线，改变离心率" :factory="createUniDef"
      :legend="[['mint', '曲线'], ['guide', '准线', 'dashed'], ['orange', '到焦点的距离'], ['blue', '到准线的距离', 'dashed']]">
      拖动曲线上的 P，比较橙色实线 PF 和蓝色虚线 PQ。两段线的长度随 P 改变，比值始终等于当前离心率 e。
    </ConicFigure>
    <p>固定焦点和准线，令 e 从 1 的两侧趋近于 1。在固定的有限视窗中，可见曲线趋近抛物线。椭圆的远端顶点向左移出视窗，双曲线远支的顶点在 e 刚超过 1 时位于右侧视窗之外。</p>

    <h3 class="sec" id="d4-cartesian">以焦点为原点的统一方程</h3>
    <p>看图 D4 中的两段距离。把焦点 <Katex tex="F=(0,0)"/> 取作原点，正横轴从焦点垂直指向准线。设焦点到准线的距离为 <Katex tex="d>0"/>，准线的方程就是 <Katex tex="x=d"/>。曲线上一点 <Katex tex="P=(x,y)"/> 水平投影到准线上，垂足是图中的 <Katex tex="Q=(d,y)"/>。</p>
    <Katex display tex="|PF|=\sqrt{x^2+y^2}"/>
    <Katex display tex="|PQ|=|x-d|"/>
    <p>离心率 <Katex tex="e"/> 规定了这两段距离的比。把 <Katex tex="|PF|=e|PQ|"/> 写成坐标，再将非负的两边平方：</p>
    <Katex display tex="\sqrt{x^2+y^2}=e|x-d|"/>
    <Katex display tex="\boxed{x^2+y^2=e^2(x-d)^2}"/>
    <p>两边取非负平方根就能回到距离等式，所以准线两侧的点都已正确计入。将平方项按次数整理，得到</p>
    <Katex display tex="(1-e^2)x^2+y^2+2e^2dx-e^2d^2=0."/>
    <p>当 <Katex tex="0&lt;e&lt;1"/> 时，两项平方的系数同号，对应椭圆。当 <Katex tex="e=1"/> 时，横坐标的平方项消去，得 <Katex tex="y^2=-2d(x-d/2)"/>，抛物线向左开口。当 <Katex tex="e>1"/> 时，两个平方项异号，对应双曲线。保留含 <Katex tex="(x-d)^2"/> 的形式，还可以直接读出<router-link to="/conics/ch4#c4-polar-equation">焦点与准线的配极关系</router-link>。</p>

    <h3 class="sec" id="d4-board2">三种曲线同屏对比</h3>
    <p>如果只盯着默认画面，统一定义容易给人留下"椭圆专场"的印象。把三个 e 值并排摆开，用<strong>同一条极坐标法则、同一条扫描线</strong>同时作画，就能比较曲线闭合、伸向无穷和分成两支的区别。</p>
    <ConicFigure head="bottom" number="D4b" title="同一方向在三种曲线上有几个交点" :factory="createTriConic"
      :legend="[['mint', '圆锥曲线'], ['guide', '准线', 'dashed'], ['orange', '焦半径'], ['blue', '到准线的距离']]">
      拖动方向角 θ，三张图用同一个方向发射射线。对双曲线分别点「朝向准线」「垂直于极轴」「背向准线」，对照两个、一个、零个有限交点。读数同时检验每个交点的焦准距离比。
    </ConicFigure>

    <h3 class="sec" id="d4-board3">半轴比例与极限形状</h3>
    <p>离心率也决定半轴之比。由 <Katex tex="b^2 = a^2 - c^2" />（椭圆）与 <Katex tex="b^2 = c^2 - a^2" />（双曲线）得到</p>
    <Katex tex="\text{椭圆：}\ \dfrac{b}{a}=\sqrt{1-e^2}\ ;\qquad \text{双曲线：}\ \dfrac{b}{a}=\sqrt{e^2-1}" display />
    <p>固定椭圆的长半轴 a 时，<Katex tex="e=0" /> 给出半径为 a 的圆，<Katex tex="e\to1^-" /> 时短半轴趋于零，椭圆收缩为长轴线段。双曲线的渐近线沿特征矩形 <Katex tex="2a \times 2b" /> 的对角线方向。固定实半轴 a 时，e 越大，右支对应的两条渐近射线之间的角越大。</p>
    <ConicFigure head="bottom" number="D4c" title="离心率对曲线形状的影响" :factory="createEShape"
      :legend="[['mint', '当前曲线'], ['gold', '焦点', 'point'], ['guide', '形状参照', 'dashed']]">
      点击「对照 e → 1」，用同一个 e 比较两种固定条件。虚线分别标出有限视窗内的极限抛物线和固定长半轴时的极限线段。
    </ConicFigure>

    <h3 class="sec" id="d4-deriv1">推导一：从第一定义长出第二定义</h3>
    <p>第二定义不是新来的外人 —— 它就藏在 D1 推导的中间步骤里。椭圆那行 <Katex tex="a\sqrt{(x-c)^2+y^2}=a^2-cx" />，把左边的根号还原成 <Katex tex="|PF_2|" />，右边提出 <Katex tex="c/a" />：</p>
    <Katex tex="|PF_2|=a-ex_0=\dfrac{c}{a}\left(\dfrac{a^2}{c}-x_0\right)=e\cdot d\!\left(P,\ x=\dfrac{a^2}{c}\right)" display />
    <p>读出来：<strong>椭圆上每一点到右焦点的距离，等于 e 倍到直线 <Katex tex="x = a^2/c" /> 的距离</strong>。这条直线就是椭圆的右准线（由对称性，<Katex tex="x = -a^2/c" /> 配左焦点）。双曲线同理可得：准线同样是 <Katex tex="x = \pm a^2/c" />，只是 <Katex tex="e > 1" /> —— 注意 <Katex tex="a^2/c < a" />，准线夹在中心与顶点之间。抛物线则干脆把"<Katex tex="e = 1" />"当作自己的原始定义。三种曲线全部满足第二定义，证毕。</p>

    <h3 class="sec" id="d4-deriv2">推导二：极坐标下的统一方程</h3>
    <p>以焦点为极点，令极轴指向准线，焦点与准线相距 <Katex tex="d" />。半直线上的点用实际距离 <Katex tex="r\ge0" /> 表示。焦准定义给出 <Katex tex="r=e|d-r\cos\theta|" />。取绝对值时必须区分准线两侧，因此有两个候选式。</p>
    <Katex tex="r_1=\frac{ed}{1+e\cos\theta},\qquad r_2=\frac{ed}{e\cos\theta-1}." display />
    <p>只接受分母为正的解。椭圆每个方向都有一个有限点。抛物线在背向准线的方向上没有有限点。对双曲线，若 <Katex tex="\cos\theta>1/e" />，同一条射线会穿过两支，各得到一个点。若 <Katex tex="\cos\theta\le -1/e" />，这条射线没有有限交点。分母趋于零，正对应渐近方向。</p>
    <p><strong>两个不同的圆极限。</strong> 固定焦准距 <Katex tex="d" />，<Katex tex="e\to0" /> 会使 <Katex tex="ed\to0" />，曲线缩到焦点。若想保留半径，则固定椭圆的长半轴 <Katex tex="a" />，相应地让 <Katex tex="d=a(1-e^2)/e" /> 增大。这时 <Katex tex="ed\to a" />，准线远去，曲线趋向半径为 <Katex tex="a" /> 的圆。图 D4 与图 D4c 固定的量不同，实验所得的形变也不同。</p>
    <p>有符号的极径可以用一个式子覆盖双曲线的两支，详见 <router-link to="/conics/par4">P4 极坐标方程</router-link>。两种写法都把 <Katex tex="ed" /> 读作半通径。</p>
    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <p><strong>使用说明</strong>：第二定义处理"到焦点距离"类问题极为顺手 —— 见到 |PF| 与到某直线距离的比值条件，先想统一定义；见到距离之和/之差，回到第一定义。定义之间的切换本身就是解题工具。</p>
    </div>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import ConicFigure from '../../../components/ConicFigure.vue';
import Katex from '../../../components/Katex.vue';
import { createBoard as createUniDef } from '../../../boards/conics/definitions/unidef.js';
import { createBoard as createTriConic } from '../../../boards/conics/definitions/triconic.js';
import { createBoard as createEShape } from '../../../boards/conics/definitions/eshape.js';
import { DEF_CHAPTERS } from './defnav.js';
</script>
