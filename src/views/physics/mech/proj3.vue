<template>
  <PhysicsCh id="proj3"
    sub="以斜向上的初速度抛出、只受重力的运动叫斜抛运动。水平方向匀速、竖直方向竖直上抛，两条分运动合成出对称的抛物线：飞行时间 T = 2v₀sinθ/g，射高 H = v₀²sin²θ/(2g)，射程 R = v₀²sin2θ/g。同一初速下，抛射角 45° 射程最大，互余的两个抛射角射程相同。"
    :toc="[
      { id: 'p3-cond', t: '斜抛运动的定义与分解' },
      { id: 'p3-formula', t: '飞行时间、射高与射程' },
      { id: 'p3-best', t: '45° 的最大射程' },
      { id: 'p3-sym', t: '斜抛的对称性' },
      { id: 'p3-incline', t: '斜交分解与斜坡落点' },
      { id: 'p3-midpoint', t: '相似三角形与反向中点' },
      { id: 'p3-envelope', t: '轨迹族的包络线' },
    ]">
    <div class="note good">
      以与水平方向成 <Katex tex="\theta" /> 角的初速度 <Katex tex="v_0" /> 抛出、抛出后只受重力，这是<strong>斜抛运动</strong>。水平方向初速度为 <Katex tex="v_0\cos\theta" />、不受力，做匀速直线运动；竖直方向初速度为 <Katex tex="v_0\sin\theta" />、只受重力，做竖直上抛。两相结合得到三个常用结论（落回抛出高度时）：飞行时间 <Katex tex="T=\dfrac{2v_0\sin\theta}{g}" />，射高 <Katex tex="H=\dfrac{v_0^2\sin^2\theta}{2g}" />，射程 <Katex tex="R=\dfrac{v_0^2\sin 2\theta}{g}" />。射程在 <Katex tex="\theta=45^\circ" /> 时取最大值 <Katex tex="v_0^2/g" />。
    </div>

    <h3 class="sec" id="p3-cond">斜抛运动的定义与分解</h3>
    <p>斜抛与平抛的差别只在一处：初速度不沿水平方向，而是与水平方向成 <Katex tex="\theta" /> 角。抛出后同样只受重力，所以两个方向的性质不变，变的只是竖直方向有了向上的初速度。</p>
    <p>以抛出点为原点，水平向右为 <Katex tex="x" /> 轴、竖直向上为 <Katex tex="y" /> 轴，初速度分解为</p>
    <p style="text-align:center"><Katex tex="v_{x}=v_0\cos\theta,\qquad v_{y0}=v_0\sin\theta." display /></p>
    <p>于是任一时刻</p>
    <p style="text-align:center"><Katex tex="x=v_0\cos\theta\cdot t,\qquad y=v_0\sin\theta\cdot t-\tfrac12gt^2,\qquad v_y=v_0\sin\theta-gt." display /></p>
    <p>竖直方向是标准的竖直上抛：速度随时间均匀减小，到最高点减为零，此后变为负值，物体落回原高度。水平方向的速度保持不变。消去时间可得轨迹方程</p>
    <p style="text-align:center"><Katex tex="y=x\tan\theta-\frac{g}{2v_0^2\cos^2\theta}\,x^2," display /></p>
    <p>是顶点在最高点、关于过顶点的竖直线对称的抛物线。射高处的竖直分速为零，这是把最高点作为分段的依据。</p>

    <h3 class="sec" id="p3-formula">飞行时间、射高与射程</h3>
    <p><strong>飞行时间</strong>。落回抛出高度时竖直位移为零（取向上为正）：<Katex tex="v_0\sin\theta\cdot T-\tfrac12gT^2=0" />，解得</p>
    <p style="text-align:center"><Katex tex="T=\frac{2v_0\sin\theta}{g}." display /></p>
    <p>上升与下落各占一半。斜抛水平方向也不影响竖直方向，所以这个时间与平抛同高时的结论一致：竖直分运动的初速度是 <Katex tex="v_0\sin\theta" />，飞行时间就是它「上去再下来」所用的时间。</p>
    <p><strong>射高</strong>。最高点的竖直分速为零，由 <Katex tex="v_y^2=v_{y0}^2-2gH" /> 得</p>
    <p style="text-align:center"><Katex tex="H=\frac{v_0^2\sin^2\theta}{2g}." display /></p>
    <p><strong>射程</strong>。把飞行时间代入水平位移：</p>
    <p style="text-align:center"><Katex tex="R=v_0\cos\theta\cdot T=\frac{2v_0^2\sin\theta\cos\theta}{g}=\frac{v_0^2\sin 2\theta}{g}." display /></p>
    <p>三个式子都只含 <Katex tex="v_0" /> 与 <Katex tex="\theta" />，与质量无关。同一初速下，抛射角越大，射高越大、飞行时间越长；射程先增后减，中间有一个极大值。</p>

    <PhysicsDemo :def="DEMO" />
    <p class="cap">图 力15a · <b>斜抛运动</b>。紫色虚线是相同初速下余角的轨迹，两条轨迹共用起点和落点。最高点处竖直分速为零，速率最小；落回出发高度时，速率恢复为 <Katex tex="v_0" />。</p>

    <h3 class="sec" id="p3-best">45° 的最大射程</h3>
    <p>射程式里的变量只剩 <Katex tex="\sin2\theta" />。它的最大值为 1，在 <Katex tex="2\theta=90^\circ" /> 即 <Katex tex="\theta=45^\circ" /> 时取到，此时</p>
    <p style="text-align:center"><Katex tex="R_{\max}=\frac{v_0^2}{g}." display /></p>
    <p>这一结论对落回同一高度的抛体成立。若抛出点与落地点不等高（例如从高台向地面斜抛、斜面上抛），最省力的角度会偏向一侧，射程式要另行推导，45° 的说法不再适用。</p>
    <p>射程关于 <Katex tex="\theta=45^\circ" /> 对称，源于 <Katex tex="\sin2\theta=\sin(180^\circ-2\theta)" />。设两个抛射角之和为 <Katex tex="90^\circ" />，例如 30° 与 60°，则 <Katex tex="\sin 60^\circ=\sin120^\circ" />，两者射程相同。射高与飞行时间并不相同：抛射角大的那个上得更高、飞得更久，只是横向走得一样远。</p>
    <p>在图中对照两条互余抛角的小球轨迹，它们在抛出点与落点重合，中间各处则是较陡的轨迹更高。</p>

    <h3 class="sec" id="p3-sym">斜抛的对称性</h3>
    <p>斜抛的轨迹关于过最高点的竖直线对称，运动也随之成对：</p>
    <p><strong>时间对称</strong>。上升到最高点用时 <Katex tex="\dfrac{v_0\sin\theta}{g}" />，与从最高点落回原高度用时相等，合计即飞行时间 <Katex tex="T" />。</p>
    <p><strong>速率对称</strong>。最高点的竖直分速为零，此处合速度最小，等于 <Katex tex="v_0\cos\theta" />。轨迹上同一高度的两点，速率相等、水平分速度相同，竖直分速度等大反向，因此两个速度矢量关于水平方向对称。全过程中合速度的大小从 <Katex tex="v_0" /> 减小到 <Katex tex="v_0\cos\theta" /> 再回升到 <Katex tex="v_0" />。</p>
    <p><strong>速度偏角对称</strong>。最高点两侧同一高度处，速度偏角的大小相同、符号相反。合速度的方向在最高点由斜向上转为斜向下，转折是连续的，因为水平分速始终存在，方向不会突变。</p>
    <p>落点如果位于上坡，球提前与坡面相遇，飞行时间也随之改变。此时把一个分运动取在坡面上，可以直接从另一个分运动读出落点条件。</p>

    <h3 class="sec" id="p3-incline">斜交分解与斜坡落点</h3>
    <p>设坡角为 <Katex tex="\beta" />，小球从坡面向上抛，初速度与水平的夹角为 <Katex tex="\theta" />，与坡面的夹角为 <Katex tex="\delta=\theta-\beta>0" />。从起点先沿坡向上走 <Katex tex="s" />，再竖直向上走 <Katex tex="z" /> 就到达小球。这里 <Katex tex="z" /> 是球和它正下方坡面之间的<strong>竖直间距</strong>。坡角大于零时，这两个坐标方向斜交。</p>
    <PhysicsDemo :def="OBLIQUE" />
    <p class="cap">图 力15b · <b>斜交分解</b>。蓝边沿坡、绿边竖直，紫色对角线给出从抛出点到小球的位移，橙色曲线是实际轨迹。选「定格最大间距」，可以对照左图的完整平行四边形与右图的顶点。继续播放，竖直间距再次降到零时，小球落回坡面。</p>
    <p><strong>为什么沿坡坐标匀速增加？</strong>设初速度在上述两个方向的系数分别为 <Katex tex="u,w" />。竖直分运动没有水平分量，只有沿坡分运动贡献水平速度，故 <Katex tex="u\cos\beta=v_0\cos\theta" />。再比较竖直分量，得到 <Katex tex="u\sin\beta+w=v_0\sin\theta" />，因此</p>
    <p><Katex tex="u=\frac{v_0\cos\theta}{\cos\beta},\qquad w=\frac{v_0\sin(\theta-\beta)}{\cos\beta}." display /></p>
    <p>重力加速度已沿竖直坐标方向，所以两个斜交坐标的加速度系数分别为零和 <Katex tex="-g" />。这也解释了为什么沿坡系数 <Katex tex="u" /> 保持不变。若求速度在坡面上的<strong>正交投影</strong>，得到的是 <Katex tex="v_0\cos\delta" />，它与这里的斜交系数是两个量。</p>
    <p><strong>何时落坡？</strong>由 <Katex tex="s=ut" />、<Katex tex="z=wt-\tfrac12gt^2" />，第二次取 <Katex tex="z=0" /> 就得到飞行时间 <Katex tex="T=2w/g" />。竖直间距在 <Katex tex="T/2" /> 最大，为 <Katex tex="w^2/(2g)" />。此时球的竖直速度恰好等于它正下方那一点坡面高度的增长率，而小球本身在上坡情形下仍有向上的速度。</p>
    <p><strong>什么抛角沿坡最远？</strong>把飞行时间代入 <Katex tex="S=uT" />，再用积化和差，得到</p>
    <p><Katex tex="S=\frac{v_0^2}{g\cos^2\beta}\big[\sin(2\theta-\beta)-\sin\beta\big]." display /></p>
    <p>固定初速与坡角，正弦项取到 1 时沿坡距离最大，即 <Katex tex="\theta=45^\circ+\beta/2" />。代回并用 <Katex tex="\cos^2\beta=(1-\sin\beta)(1+\sin\beta)" /> 化简，得到 <Katex tex="S_{\max}=v_0^2/[g(1+\sin\beta)]" />。例如上坡 <Katex tex="20^\circ" /> 时，应与水平成 <Katex tex="55^\circ" />、与坡面成 <Katex tex="35^\circ" />；把坡放平，就回到熟悉的 <Katex tex="45^\circ" />。</p>

    <h3 class="sec" id="p3-midpoint">相似三角形与速度反向延长线</h3>
    <p>换一种斜交分解，把两个方向取为<strong>初速度方向和竖直向下</strong>。从抛出点 <Katex tex="O" /> 沿初速度画到 <Katex tex="A" />，使 <Katex tex="OA=v_0t" />。没有重力时，球会在时刻 <Katex tex="t" /> 到达这里。再从 <Katex tex="A" /> 竖直向下画 <Katex tex="AP=gt^2/2" />，就得到球的实际位置 <Katex tex="P" />。请先猜一猜：沿 <Katex tex="P" /> 处的速度箭头反向延长，它会落在 <Katex tex="OA" /> 的哪里？</p>
    <PhysicsDemo :def="MIDPOINT" />
    <p class="cap">图 力15c · <b>位移构图与速度三角形</b>。两道短刻痕标出 <Katex tex="OM=MA" />。选「最高点」时，绿色切线变为水平；选「上升段」或「下降段」，交点仍平分初速度方向上的 <Katex tex="OA" />。图中截取的是空中运动的一段。</p>
    <p><strong>用两条边证明。</strong>先取 <Katex tex="OA" /> 的中点 <Katex tex="M" />。在速度图中，沿初速度画 <Katex tex="\overrightarrow{UV}=\vec v_0" />，再竖直向下画 <Katex tex="\overrightarrow{VW}=\vec g\,t" />。首尾相接，<Katex tex="\overrightarrow{UW}" /> 就是瞬时速度。比较两图中的橙边和蓝边：</p>
    <p><Katex tex="\frac{MA}{UV}=\frac{v_0t/2}{v_0}=\frac t2,\qquad \frac{AP}{VW}=\frac{gt^2/2}{gt}=\frac t2." display /></p>
    <p>两组边分别同向，夹角相等，因此由两边成比例且夹角相等，<Katex tex="\triangle MAP\sim\triangle UVW" />。把速度三角形的三条边同时乘以 <Katex tex="t/2" /> 再平移，恰好得到位移图中的三条边。所以 <Katex tex="\overrightarrow{MP}=(t/2)\vec v(t)" />。这就证明了<strong>从球所在的点逆着瞬时速度画直线，必经过 <Katex tex="OA" /> 的中点</strong>。</p>
    <p>做题时，已知 <Katex tex="P" /> 和初速度方向，从 <Katex tex="P" /> 作竖直线便可找到 <Katex tex="A" />；取 <Katex tex="OA" /> 中点，连 <Katex tex="MP" /> 即得速度方向。平抛时 <Katex tex="OA" /> 恰好水平，结论就成为「反向延长线经过水平位移中点」。</p>

    <h3 class="sec" id="p3-envelope">轨迹族的包络线</h3>
    <p>回到水平地面。从同一点以相同速率向右上方抛球，只改变抛角。在距原点 <Katex tex="x" /> 处竖起一把尺，每条经过这里的轨迹都在尺上留下一个高度。沿水平方向移动尺子，把每处最高的刻度连起来，就得到这族轨迹的上边界，称为<strong>包络线</strong>。</p>
    <PhysicsDemo :def="ENVELOPE" />
    <p class="cap">图 力15d · <b>抛球轨迹族的上边界</b>。拖动截面，橙色轨迹与绿色包络线的接触位置也随之移动。选择「正上方」和「地面边界」能分别读出最大上升高度和同高最大射程。</p>
    <p><strong>用配方证明。</strong>对 <Katex tex="x>0" />，令 <Katex tex="q=\tan\theta" />。利用 <Katex tex="1/\cos^2\theta=1+q^2" />，轨迹方程可写成 <Katex tex="y=xq-\frac{gx^2}{2v_0^2}(1+q^2)" />。固定 <Katex tex="x" /> 后，这是关于 <Katex tex="q" /> 的二次式，配方得到</p>
    <p><Katex tex="Y(x)=\frac{v_0^2}{2g}-\frac{gx^2}{2v_0^2}," display /></p>
    <p><Katex tex="Y(x)-y=\frac{g}{2v_0^2}\left(xq-\frac{v_0^2}{g}\right)^2\ge 0." display /></p>
    <p>因此所有轨迹都在这条抛物线下方或与它接触。在给定的正截面上，当 <Katex tex="xq=v_0^2/g" /> 时等号成立。反过来固定这个抛角，高度差关于 <Katex tex="x" /> 恰有一个二重零点，两条曲线在该处相切。切点是同一截面上不同轨迹的最高位置，通常与橙色轨迹自身的顶点不同。</p>
    <p>图中只画水平地面以上的部分。<Katex tex="x=0" /> 处由竖直上抛达到 <Katex tex="v_0^2/(2g)" />；令 <Katex tex="Y(x)=0" /> 得右端点 <Katex tex="x=v_0^2/g" />，此时等号条件给出 <Katex tex="\tan\theta=1" />。这样从同一条边界也能读出 <Katex tex="45^\circ" /> 时同高射程最大的结论。</p>

    <div class="note warn tip">
      <div class="tip-t"><span class="tip-ic">💡</span>提示</div>
      <ul class="tip-list">
        <li><strong>提示一：认为抛射角越大射程越远。</strong>射程按 <Katex tex="\sin2\theta" /> 变化，45° 最大；超过 45° 后射程反而减小，垂直上抛（90°）的射程为零。</li>
        <li><strong>提示二：把 45° 最大射程用到不等高的情形。</strong>该结论以上升与下落同高为前提。从高处向低处抛、在斜面上抛，最远的角度另有其值，需要按落点高度重新列式。</li>
        <li><strong>提示三：认为最高点的速度为零。</strong>最高点只有竖直分速为零，水平分速 <Katex tex="v_0\cos\theta" /> 照旧存在，合速度最小但不为零。竖直上抛的结论不能直接搬过来。</li>
        <li><strong>提示四：把飞行时间写成上升时间。</strong>从抛出到落回原高度是完整的往返，<Katex tex="T=\dfrac{2v_0\sin\theta}{g}" />；只到最高点的时间是它的一半。用错一处，射程与水平位移都会差一倍。</li>
      </ul>
    </div>
    <p>回收与预告：从运动的描述到抛体运动，力与运动的关系在「恒力 + 曲线初速」这一情形里走完了一轮：分解、分方向用一维规律、再合成。抛体运动的加速度始终指向地面，而速度方向不断改变，下一组把这一情形推到极致——加速度大小不变、方向时刻垂直速度、指向一个定点，那就是圆周运动。</p>
  </PhysicsCh>
</template>

<script setup>
import PhysicsCh from '../../../components/PhysicsCh.vue';
import PhysicsDemo from '../../../components/PhysicsDemo.vue';
import Katex from '../../../components/Katex.vue';
import { demoOf } from '../../../physics/demos/index.js';

const DEMO = demoOf('proj3');
const OBLIQUE = demoOf('oblique');
const MIDPOINT = demoOf('obliquemidpoint');
const ENVELOPE = demoOf('envelope');
</script>
