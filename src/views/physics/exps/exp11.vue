<template>
  <PhysicsCh id="exp11"
    sub="两条狭缝被同一束单色光照明，就成了两个频率相同、相位差恒定的相干光源。屏上每一点的亮度由两束光的路程差决定，路程差随位置线性变化，于是明暗条纹等间距排开。量出相邻两条亮纹的间距、双缝间距与屏到双缝的距离，波长就可反算出来——这个数是光自己的长度，用尺子无论如何量不到。"
    :toc="[
      { id: 'e11-prin', t: '原理：路程差与明暗条纹的位置' },
      { id: 'e11-step', t: '器材与步骤：调共轴、找条纹、量间距' },
      { id: 'e11-data', t: '数据处理：Δx = λL/d 与反算波长' },
      { id: 'e11-err', t: '误差：条纹读数与三个量的精度' },
    ]">
    <div class="note good">
      光通过双缝后分成两束，屏上某点 <Katex tex="P" /> 的亮度取决于两束光到该点的路程差 <Katex tex="\Delta r" />：<Katex tex="\Delta r = k\lambda" /> 时两束同相、叠加加强，是亮纹；<Katex tex="\Delta r = (k+\tfrac12)\lambda" /> 时反相、叠加减弱，是暗纹。屏上的位置 <Katex tex="y" /> 与路程差由相似三角形连起来，<Katex tex="\Delta r \approx d\,y/L" />，于是亮纹落在 <Katex tex="y = k\dfrac{\lambda L}{d}" />，<strong>相邻两条亮纹的间距</strong>为 <Katex tex="\Delta x=\dfrac{L}{d}\lambda" />——条纹等间距，间距与波长、屏距成正比，与双缝间距成反比。<Katex tex="\Delta x" />、<Katex tex="d" />、<Katex tex="L" /> 三个量都能在实验台上量出来，波长随之定出。
    </div>

    <h3 class="sec" id="e11-prin">原理：路程差与明暗条纹的位置</h3>
    <p>相干光源在实验室里不容易直接得到，双缝解决了这一点。让一束单色光先照到一条单缝上，单缝成为点状光源；它发出的光再照到两条靠得很近的狭缝，这两条缝就相当于两个光源——它们由同一束光分出，频率相同，相位差始终不变，是相干光源。</p>
    <p>设两条缝的距离为 <Katex tex="d" />，屏到双缝的距离为 <Katex tex="L" />，屏上一点 <Katex tex="P" /> 到屏中央（中线）的距离为 <Katex tex="y" />。从两条缝到 <Katex tex="P" /> 的两条光线长度不等，差值记为 <Katex tex="\Delta r" />。实验中 <Katex tex="L" /> 远大于 <Katex tex="d" /> 与 <Katex tex="y" />，两条光线几乎平行，与中线的夹角记作 <Katex tex="\theta" />，则</p>
    <p style="text-align:center"><Katex tex="\Delta r = d\sin\theta \approx d\tan\theta = d\,\frac{y}{L}" display /></p>
    <p>叠加的结果只由路程差决定：<Katex tex="\Delta r = k\lambda" />（<Katex tex="k=0,\pm1,\pm2,\dots" />）处两束光同相，光强最大，屏上是亮纹；<Katex tex="\Delta r = (k+\tfrac12)\lambda" /> 处相差半个波长，光强最小，是暗纹。把亮纹条件代回上式，得到亮纹的位置</p>
    <p style="text-align:center"><Katex tex="y_k=k\frac{\lambda L}{d}" display /></p>
    <p>各条亮纹的位置与级数 <Katex tex="k" /> 成正比，相邻两条相隔 <Katex tex="\Delta x = y_{k+1}-y_k = \lambda L/d" />，与 <Katex tex="k" /> 无关——这正是屏上看到的那一排等间距的条纹。条纹关于中线对称，正中的 <Katex tex="k=0" /> 处路程差为零，是最亮的中央亮纹。</p>
    <p>把公式反过来读，就是这台实验的全部意义：<Katex tex="\lambda = d\,\Delta x/L" />。波长在 <Katex tex="10^{-7}" /> m 量级，任何尺子都直接量不到；而 <Katex tex="\Delta x" /> 在毫米量级、<Katex tex="d" /> 与 <Katex tex="L" /> 也各有现成的量法，于是波长变成了一次厘米尺与游标卡尺的读数。双缝干涉因此第一次给出光的波长的实测值，也是光具有波动性的直接证据。</p>

    <h3 class="sec" id="e11-step">器材与步骤：调共轴、找条纹、量间距</h3>
    <p>器材：双缝干涉实验仪（光源、滤光片、单缝、双缝、遮光筒、测量头）、米尺。光源装在最前，其后依次是滤光片、单缝、双缝，最后是遮光筒与光屏；测量头装在遮光筒的观察端，可以沿垂直于光轴的方向平移，并带刻度读出移动的距离。</p>
    <p>第一步，调共轴。让光源、单缝、双缝与遮光筒的中心在同一条直线上，视线从目镜里看过去各件应当同轴。各件的高度与水平位置都要调，偏了以后条纹不在视野中央，甚至看不到。</p>
    <p>第二步，调单缝与双缝平行。单缝的缝宽可以调，调得太宽条纹对比度变差、太窄则亮度不足；转动单缝的调节螺钉使它与双缝严格平行，否则两条缝照到光的相位关系不再对应同一时刻，条纹会模糊成一片。</p>
    <p>第三步，装上双缝、透过目镜观察。先不装滤光片时看到的是彩色条纹，各色条纹互相错开叠在一起，测不出间距；换上单色滤光片，屏上就出现一组等间距的明暗条纹，中央最亮，向两侧逐渐变暗而间距不变。</p>
    <p>第四步，量条纹间距。旋动测量头的手轮，让分划板的十字线对准某一条亮纹的中心，记下读数；再让十字线依次移过若干条亮纹，数出移动过的条纹数 <Katex tex="n" />，记下总读数。两读数之差 <Katex tex="a" /> 是 <Katex tex="n" /> 个条纹间距，于是</p>
    <p style="text-align:center"><Katex tex="\Delta x=\frac{a}{n}" display /></p>
    <p>这一步是整台实验的关键。只测相邻两条亮纹的间距时，间距本身只有一两毫米，读数误差在结果里的比重很大；改成测十条、二十条再除，同样的读数误差被摊薄到十分之一、二十分之一。注意数条纹时要数「间隔数」而不是「条纹数」：从第一条亮纹移到第十一条亮纹，跨越的是十个间距。</p>
    <p>第五步，量 <Katex tex="d" /> 与 <Katex tex="L" />。双缝间距 <Katex tex="d" /> 是仪器的标称值，一般印在双缝的支架上；<Katex tex="L" /> 用米尺量双缝到光屏的距离，且要在装上遮光筒之后再量。</p>
    <p>为了检验结果，可以换一块不同 <Katex tex="d" /> 的双缝重做，或者改变 <Katex tex="L" /> 再测一次。多组数据既可以取平均，也可以作 <Katex tex="\Delta x" />–<Katex tex="L" /> 图：由 <Katex tex="\Delta x = (\lambda/d)L" />，各点落在一条过原点的直线上，斜率是 <Katex tex="\lambda/d" />，由此求出的波长不受单次 <Katex tex="L" /> 读数误差的影响。</p>

    <h3 class="sec" id="e11-data">数据处理：<Katex tex="\Delta x=\lambda L/d" /> 与反算波长</h3>
    <p>把每组数据先算出条纹间距 <Katex tex="\Delta x = a/n" />，再由</p>
    <p style="text-align:center"><Katex tex="\lambda=\frac{d\,\Delta x}{L}" display /></p>
    <p>求出波长。若换用不同 <Katex tex="d" /> 或不同 <Katex tex="L" /> 做了几组，波长应当基本一致，取其平均值作为结果。</p>
    <p>作图的版本是：横轴取 <Katex tex="L" />，纵轴取 <Katex tex="\Delta x" />，各点应落在一条过原点的直线上，斜率 <Katex tex="k = \Delta x/L = \lambda/d" />，于是 <Katex tex="\lambda = k d" />。作图的好处与前面几章相同：单点的误差被整条直线平摊，偏离直线的点也容易发现——若某组点整体偏高，先回查那一组的条纹计数是否多数或少数了一条。</p>
    <p>结果的量级值得记住。红光波长约 700 nm，紫光约 400 nm，可见光落在 400 到 700 nm 之间；实验中 <Katex tex="\Delta x" /> 通常是一两毫米，<Katex tex="d" /> 是零点几毫米，<Katex tex="L" /> 是 1 m 上下，代进公式算出的正是几百纳米。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 实11 · <b>用双缝干涉测波长</b>：左栏是俯视的光路——紫色圆点是单色光源，中间画着两条缝的竖直挡板是双缝、缝距标为 d，右端是屏，屏上橙色的明暗条带就是干涉条纹，颜色越浓处光强越大；橙色细线从两条缝连到屏上的 P 点，紫色短杠量出该处相邻两条亮纹的距离 Δx，底部双箭头量屏距 L。右栏是屏上的光强分布，纵轴是屏上位置（以中线为零，单位 mm，视场取 ±12 mm），横轴是相对光强 <Katex tex="I/I_0" />；曲线是一串等宽的峰，绿色小点标出每条亮纹的位置。看点一：默认 <Katex tex="\lambda=550\,\mathrm{nm}" />、<Katex tex="d=0.20\,\mathrm{mm}" />、<Katex tex="L=1.00\,\mathrm{m}" />，读数栏给 <Katex tex="\Delta x=2.75\,\mathrm{mm}" />，±12 mm 内共 9 条亮纹，反算波长仍是 550 nm。看点二：把 λ 拖到 700 nm（红光），Δx 增到 3.50 mm，条纹变稀、变宽；拖到 400 nm（紫光）则降到 2.00 mm，条纹变密。看点三：把 d 拖到 0.40 mm，Δx 降为 1.38 mm，条纹成倍变密——缝距越大，两束光的相位差随位置变化越快。看点四：把 L 拖到 2.0 m，Δx 增到 5.50 mm；右栏的峰仍然等间距，只是变稀，证实间距只由 <Katex tex="\lambda L/d" /> 决定、与级数无关。</p>

    <p>顺带说明一件事：白光做这个实验时，屏中央是白色亮纹，两侧出现由紫到红的彩色条纹，而第二级以后各色互相重叠，整片就成了白色。原因就在 <Katex tex="\Delta x = \lambda L/d" />：同一级条纹中紫光的间距最小、红光最大，条纹越往外错开越多，最终彼此交叠。所以测波长必须用单色光。</p>

    <h3 class="sec" id="e11-err">误差：条纹读数与三个量的精度</h3>
    <p>三个量里，<Katex tex="\Delta x" /> 的测量是主要误差来源，但它也是三者中唯一能通过「多数几条」来改进的量。</p>
    <p>条纹中心的判定靠分划板的十字线对准，人眼判断亮纹中心有一定的不确定度。<Katex tex="\Delta x" /> 只有一两毫米，若只测相邻两条，这个不确定度在结果里占的比重相当大；测 <Katex tex="n" /> 条后除以 <Katex tex="n" />，绝对误差被缩小 <Katex tex="n" /> 倍。但这只对「对准同一条纹时的随机误差」有效，若第一个读数的条纹数就数错了一条，误差会成倍地带进结果——所以计数的准确性比重复次数更重要，测完应回测一次核对。</p>
    <p><Katex tex="L" /> 的测量误差来自「双缝到光屏」这一段的认定。装遮光筒之后再量，两端要对准双缝所在的平面与光屏所在的平面，不要量到遮光筒的外壳或目镜的位置上。<Katex tex="d" /> 用标称值，其误差由仪器的加工精度决定，通常远小于 <Katex tex="\Delta x" /> 与 <Katex tex="L" /> 的相对误差，可以不计。</p>
    <p>按相对误差的传递，<Katex tex="\lambda" /> 的相对误差约等于三项相对误差之和：<Katex tex="\dfrac{\Delta\lambda}{\lambda} = \dfrac{\Delta d}{d}+\dfrac{\Delta(\Delta x)}{\Delta x}+\dfrac{\Delta L}{L}" />。三项中哪一项的影响最大，就看哪一项的相对误差最大——多数情况下是参量 <Katex tex="\Delta x" />。</p>
    <p>还有几条系统性因素：单缝与双缝不平行、各件不共轴时，条纹本身就已经变形，读数再准也没有意义；单缝过宽时条纹对比度下降，峰变得平缓，中心反而更难对准；测量过程中若碰动了仪器，<Katex tex="L" /> 与条纹的位置都会变，必须重新调共轴。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：只量相邻两条亮纹的间距。</strong>一两毫米的间距配上游标尺的读数误差，相对误差可达百分之几甚至更高。应当让十字线跨过十条以上亮纹，用总距离除以跨越的间隔数，误差被同一比例缩小。</li>
        <li><strong>提示二：把跨越的条纹数当成间隔数。</strong>从第一条亮纹移到第 <Katex tex="n" /> 条亮纹，跨越的是 <Katex tex="n-1" /> 个间距；多数一条或少除一个，结果就偏出 <Katex tex="1/(n-1)" />。计数时把第一条数作零，一条一条数「跨过了几个间距」。</li>
        <li><strong>提示三：用白光做实验去测波长。</strong>白光的各色条纹间距不同，中央亮纹之外各色立刻错开重叠，很少能看到清晰的彩色以外的条纹，更没有单一条纹中心可对准。测波长必须加单色滤光片。</li>
        <li><strong>提示四：单缝与双缝不平行、或各件不共轴。</strong>条纹会变得模糊、歪斜甚至消失。装上双缝后要先调共轴再调平行，确认视野中央有一组清晰的等间距条纹，之后才开始读数。</li>
        <li><strong>提示五：把 <Katex tex="L" /> 量成双缝到目镜的距离。</strong>公式里的 <Katex tex="L" /> 是双缝到光屏的距离。遮光筒内部有透镜与光屏，量尺要量到光屏所在的位置，不能拿筒长或到目镜的距离顶替。</li>
      </ul>
    </div>
    <p>回收与预告：本章与测折射率、测电动势同属一类实验——把一个测不到的量，换成几个能量得的量的组合。区别在于这一次被换掉的是「光的波长」这件东西本身：它既不是长度也不是时间，而是一列波的空间周期，只有让它自己与自己干涉才有办法读出来。下一章暂时离开具体的仪器，讲这些读数最终要怎么记录：误差从哪里来、有效数字该留几位、什么时候多留一位是假精确。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('doubleslit');
</script>
