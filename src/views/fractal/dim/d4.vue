<template>
  <ChPage :cur="4" no="维4" base="/fractal/d" :chapters="FS_CHAPTERS"
    title="豪斯多夫维数"
    sub="盒维数把尺子固定成网格，换一种摆法数出来的盒子数就不一样，收敛性也不总有保证。豪斯多夫的办法更彻底：允许覆盖用任意多、任意小的区间，只要求所有直径不超过 δ，然后看「直径的 s 次方之和」随 δ 收窄时飞向无穷还是落向零，把两个区域的分界点定义成维数。"
    :toc="[{ id: 'd4-def', t: '从覆盖到测度' }, { id: 'd4-crit', t: '临界指数' }, { id: 'd4-cantor', t: '康托集的计算' }, { id: 'd4-cmp', t: '与盒维数比较' }, { id: 'd4-pit', t: '四条提示' }]">
    <div class="note good">对 <Katex tex="s\ge0" /> 与 <Katex tex="\delta>0" />，令 <Katex tex="\mathcal{H}^s_\delta(E)=\inf\left\{\sum_i(\operatorname{diam}U_i)^s\right\}" />，下确界取遍所有直径不超过 <Katex tex="\delta" /> 的覆盖；再令 <Katex tex="\delta\to0" /> 得 <Katex tex="\mathcal{H}^s(E)" />。存在唯一的临界值 <Katex tex="s_0" />，使 <Katex tex="s<s_0" /> 时测度为无穷、<Katex tex="s>s_0" /> 时测度为零，这个 <Katex tex="s_0" /> 就是豪斯多夫维数。</div>

    <div class="board-wrap">
      <BoardMount :factory="createHausdorff" />
      <div class="cap">图 维4 · <b>豪斯多夫维数</b>。左图选中的一行对应右图的一条直线。打开“取临界值”后改变层数，各层覆盖和均为 <Katex tex="1" />，因此直线在 <Katex tex="(D,0)" /> 相交。</div>
    </div>

    <h3 class="sec" id="d4-def">从覆盖到测度</h3>
    <p>把「长度」推广到分数阶，想法是把一维的长度 <Katex tex="|U|" /> 换成 <Katex tex="|U|^{s}" />。用直径不超过 <Katex tex="\delta" /> 的一族集合把 <Katex tex="E" /> 盖住，把各块的 <Katex tex="|U_i|^{s}" /> 加起来，再对所有这样的覆盖取下确界：</p>
    <p style="text-align:center"><Katex display tex="\mathcal{H}^s_\delta(E)=\inf\left\{\sum_i|U_i|^{s}:\ E\subseteq\bigcup_iU_i,\ |U_i|\le\delta\right\}." /></p>
    <p><Katex tex="\delta" /> 变小，可用的覆盖变少，下确界只增不减，因此 <Katex tex="\delta\to0" /> 时的极限（允许取 <Katex tex="+\infty" />）存在：</p>
    <p style="text-align:center"><Katex display tex="\mathcal{H}^s(E)=\lim_{\delta\to0}\mathcal{H}^s_\delta(E)." /></p>
    <p>它满足测度的几条要求：空集为零、可数可加、单调。值得注意的是「直径」而不是「边长」，因为覆盖用的集合不必是方块，圆、线段、任何有界集都可以参与，只要直径够小。这一点比盒计数宽松得多。</p>

    <h3 class="sec" id="d4-crit">临界指数</h3>
    <p>固定 <Katex tex="E" />，把 <Katex tex="s" /> 当变量看。若 <Katex tex="s" /> 增大，每个 <Katex tex="|U_i|^{s}" /> 都变小，因为 <Katex tex="|U_i|\le\delta" /> 可能小于 1；一旦某个 <Katex tex="s_1" /> 使测度有限，更大的 <Katex tex="s" /> 只会更小，直接为零。反过来也一样。所以 <Katex tex="\mathcal{H}^s" /> 关于 <Katex tex="s" /> 是一个阶梯：先是无穷，跨过一点后变成零。</p>
    <p style="text-align:center"><Katex display tex="\dim_H E=\inf\{s:\mathcal{H}^s(E)=0\}=\sup\{s:\mathcal{H}^s(E)=\infty\}." /></p>
    <p>在临界值上测度可以是零、可以是正有限、也可以是无穷，得看具体集合。画板展示康托集的自然覆盖。取 <Katex tex="D=\log2/\log3" /> 时，每层的覆盖和都是 <Katex tex="1" />，所以在对数坐标下，各层的直线都经过 <Katex tex="(D,0)" />。要由这个交点确定维数，还需要估计任意覆盖的代价。</p>

    <h3 class="sec" id="d4-cantor">康托集的计算</h3>
    <p>第 <Katex tex="k" /> 层的 <Katex tex="2^{k}" /> 条闭区间是一族自然覆盖，每条直径 <Katex tex="3^{-k}" />，代入定义：</p>
    <p style="text-align:center"><Katex display tex="\mathcal{H}^s_{\delta_k}(C)\le 2^{k}\cdot3^{-ks}=\left(\frac{2}{3^{s}}\right)^{k},\qquad \delta_k=3^{-k}." /></p>
    <p>这个上界在 <Katex tex="2<3^{s}" />，即 <Katex tex="s>\log2/\log3" /> 时随 <Katex tex="k" /> 指数衰减，于是 <Katex tex="\mathcal{H}^s(C)=0" />。要估计下界，可以在康托集上分配总质量 <Katex tex="1" />，每次把每段的质量均分给留下的两个子区间。这样第 <Katex tex="k" /> 层每段的质量恰为 <Katex tex="2^{-k}" />。</p>
    <p>给定长度在 <Katex tex="0<|I|\le1" /> 之间的区间，选取 <Katex tex="k" /> 使 <Katex tex="3^{-(k+1)}<|I|\le3^{-k}" />。第 <Katex tex="k" /> 层相邻两段之间至少隔着 <Katex tex="3^{-k}" />，所以 <Katex tex="I" /> 最多碰到其中两段，其质量满足 <Katex tex="\mu(I)\le2\cdot 2^{-k}\le4|I|^D" />。覆盖整个康托集的区间必须合计承载至少一单位质量，因此 <Katex tex="\sum_i|I_i|^D\ge1/4" />。实轴上每个覆盖块都可用同直径的闭区间包住，这个估计也适用于任意覆盖。</p>
    <p>若 <Katex tex="s<D" /> 且覆盖直径至多为 <Katex tex="\delta" />，就有 <Katex tex="\sum_i|I_i|^s\ge\delta^{s-D}/4" />。让 <Katex tex="\delta\to0" />，下界趋向无穷。结合前面的上界便得到</p>
    <p style="text-align:center"><Katex display tex="\dim_H C=\frac{\log2}{\log3}\approx0.6309." /></p>
    <p>同一条路子给出另外两个熟数：科赫曲线 <Katex tex="\dim_H=\dfrac{\log4}{\log3}\approx1.2619" />，谢尔宾斯基三角形 <Katex tex="\dim_H=\dfrac{\log3}{\log2}\approx1.5850" />。自相似集若满足开集条件，维数就由 <Katex tex="\sum r_i^{s}=1" /> 唯一确定，这条定理让大量计算变成解一个方程。</p>

    <h3 class="sec" id="d4-cmp">与盒维数比较</h3>
    <p>盒维数与豪斯多夫维数大体同阶，但不总相等。一般有</p>
    <p style="text-align:center"><Katex display tex="\dim_H E\le\underline{\dim}_B E\le\overline{\dim}_B E." /></p>
    <p>原因是盒计数只允许用同一种尺子，而豪斯多夫允许不同大小的块混搭，能挑最省的一种盖法，所以它的数只会更小。对自相似集两者相同，对某些靠得很近的集合，盒维数会被「靠近」这件事虚增，豪斯多夫维数则不受影响。</p>
    <p>两条基本事实值得记住：可数集的豪斯多夫维数为零（单个点维数为零，可数个零维集之并仍为零）；<Katex tex="\mathbb{R}^{n}" /> 中任何集合的维数不超过 <Katex tex="n" />。所以维数介于零与所在空间的维数之间，分数维意味着集在每一层尺度上都有结构，而不是稀稀落落几个点。</p>

    <h3 class="sec" id="d4-pit">四条提示</h3>
    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：覆盖的直径要一致地小。</strong>定义里要求所有 <Katex tex="|U_i|\le\delta" />，一块大区间混进来，整族覆盖就作废。这与盒计数里「边长固定」是同一个精神，只是豪斯多夫更灵活。</li>
        <li><strong>提示二：临界维数处的测度取决于集合。</strong>临界指数上的测度可以是零、有限或无穷，三种情形都合法。说「<Katex tex="D" /> 维测度」时必须先说明是哪个集合、归一化到多少。</li>
        <li><strong>提示三：算上界用自然覆盖，算下界要另想办法。</strong>把 <Katex tex="k" /> 层区间直接代进去只给出上界。下界通常靠质量分布原理：在集合上放一个测度，若每块直径 <Katex tex="r" /> 的集合质量不超过 <Katex tex="r^{s}" />，就能压出 <Katex tex="\mathcal{H}^s>0" />。</li>
        <li><strong>提示四：盒维数可能偏大。</strong>两者相等的条件要单独验证，自相似集满足开集条件时可以放心用相似维数的公式，一般集合不能直接套。</li>
      </ul>
    </div>
    <p>回收与预告：三章把「维数」这件事从比例、从网格、从覆盖三个角度各说了一遍，分形的度量基础到此齐了。下一章从康托集开始，逐个看具体的自相似集：它们由一条替换规则长出来，规则一经给定，图形就被完全锁死。</p>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import BoardMount from '../../../components/BoardMount.vue';
import Katex from '../../../components/Katex.vue';
import { createBoard as createHausdorff } from '../../../boards/fractal/dim/hausdorff.js';
import { FS_CHAPTERS } from './fsnav.js';
</script>
