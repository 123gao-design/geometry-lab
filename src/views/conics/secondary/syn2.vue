<template>
  <ChPage class="conic-secondary-lecture" :cur="2" no="综2" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[1]" sub="从带符号的焦半径推导弦长，并判断换一个内点后哪些定值依然成立。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'two', t: '先把弦端放到同一条有向数轴上' }, { id: 'circle', t: '从弦长和中点读出圆、比例与定点' }, { id: 'mid', t: '推广一：正交弦中点的连线也适用于一般点' }, { id: 'only', t: '推广二：倒数和对所有方向恒定，能否反过来认出焦点' }, { id: 'parabolic', t: '抛物线与双曲线的逆命题' }]">
    <TheoremReader :chapter="2" />
    <h3 class="sec" id="two">先把弦端放到同一条有向数轴上</h3>
    <p>先回顾<router-link to="/conics/par4">焦点极坐标</router-link>。以焦点 <Katex tex="F"/> 为原点，把朝向对应准线的方向取为横轴正向。设准线为 <Katex tex="x=d"/>，半通径 <Katex tex="\ell=ed"/>。取单位弦方向 <Katex tex="\vec u=(q,\sin\theta)"/>，令 <Katex tex="\theta"/> 为弦正向与正横轴的夹角，其中 <Katex tex="q=\cos\theta"/>。以 <Katex tex="s"/> 为沿弦的有向距离，直线上 <Katex tex="\overrightarrow{FX}=s\vec u"/> 到焦点的距离为 <Katex tex="|s|"/>，到准线的距离为 <Katex tex="|d-sq|"/>。焦准定义给出 <Katex tex="s^2=e^2(d-sq)^2"/>。分解平方差，两个有向参数为</p>
    <Katex display tex="s_+=\frac{\ell}{1+eq}"/>
    <Katex display tex="s_-=-\frac{\ell}{1-eq}."/>
    <p>记 <Katex tex="D=1-e^2q^2"/>。取差的绝对值得弦长 <Katex tex="L=2\ell/|D|"/>；取半和得中点 <Katex tex="\overrightarrow{FM}=-\ell eq\,\vec u/D"/>。<Katex tex="D=0"/> 时只有一个有限端点，以下凡涉及两个有限端点的公式均须排除该方向。</p>
    <p>把有向坐标为 <Katex tex="s_+,s_-"/> 的弦端分别记作 <Katex tex="A,B"/>。下标用来区分两个解，坐标的正负由弦端的位置决定。只要两个端点都有限，把上面两式分别取倒数再相减，就得到第 7 条的有向式</p>
    <Katex display tex="\frac{1}{s_+}-\frac{1}{s_-}=\frac{1+eq}{\ell}-\frac{eq-1}{\ell}=\frac{2}{\ell}."/>
    <p>求普通长度的倒数和时，要先取绝对值。若 <Katex tex="D>0"/>，则 <Katex tex="s_+>0>s_-"/>，两端分居焦点两侧，两种算法给出同一个数。若 <Katex tex="D<0"/>，两端同侧，普通长度倒数和便随弦的方向变化：</p>
    <Katex display tex="\frac{1}{|FA|}+\frac{1}{|FB|}=\frac{|1+eq|+|eq-1|}{\ell}=\frac{2e|q|}{\ell}\qquad(D<0)."/>

    <ConicFigure head="bottom" number="综2a" id="focal-chord" title="焦点弦两端同侧时，倒数和怎样变化？" :factory="conicChord" :legend="[['blue','圆锥曲线'],['mint','有向弦线与端点 $A$'],['violet','端点 $B$']]">图中取半通径 <Katex tex="\ell=1"/>，从焦点 <Katex tex="F"/> 指向可拖动的点 <Katex tex="R"/> 为正向。选双曲线，当 <Katex tex="q=0.5"/> 时，两端分居两侧，两个读数都是 <Katex tex="2"/>。调到 <Katex tex="q=0.8"/> 时，只剩有限交点 <Katex tex="A"/>。继续调到 <Katex tex="q=1"/>，两端都在正向，有向倒数差仍是 <Katex tex="2"/>，普通长度倒数和变为 <Katex tex="2.5"/>。</ConicFigure>
    <h3 class="sec" id="circle">从弦长和中点读出圆、比例与定点</h3>
    <p>取以弦为直径的圆（第 5 条）。中点横坐标为 <Katex tex="-\ell eq^2/D"/>，故圆心到准线的距离是 <Katex tex="|d-M_x|=\ell/(e|D|)"/>。除以半径 <Katex tex="L/2"/> 恰得 <Katex tex="1/e"/>。这一个比值依次给出椭圆相离、抛物线相切、双曲线相交。</p>
    <p>第 9 条中，弦的中垂线满足 <Katex tex="\overrightarrow{MX}\cdot\vec u=0"/>。令 <Katex tex="X=(t,0)"/>，则 <Katex tex="tq=-\ell eq/D"/>，故在 <Katex tex="q\ne0"/> 时 <Katex tex="|XF|/L=e/2"/>。通径的中垂线与焦轴重合，这时交点不唯一。</p>
    <p>第 10 条取 <Katex tex="\overrightarrow{FA}=s_+\vec u,\ \overrightarrow{FB}=s_-\vec u"/>，<Katex tex="A'=(d,s_+\sin\theta)"/> 是 <Katex tex="A"/> 在准线上的投影。直线 <Katex tex="BA'"/> 与横轴交点的横坐标为 <Katex tex="s_-(q s_+-d)/(s_+-s_-)"/>。由 <Katex tex="q s_+-d=-d/(1+eq)"/> 和 <Katex tex="s_+-s_-=2\ell/D"/>，这个横坐标化为 <Katex tex="d/2"/>。故换动弦或交换端点，连线恒过焦点与准线轴截点的中点；轴向重合的构图取极限。</p>
    <p>取互相垂直的两条焦点弦（第 8 条），以下标区分两弦，分别用 <Katex tex="L_i,q_i"/> 表示第 <Katex tex="i"/> 条弦的全长和单位方向的横分量。于是 <Katex tex="q_1^2+q_2^2=1"/>。若两弦都夹住焦点，便有 <Katex tex="1/L_1+1/L_2=(2-e^2)/(2\ell)"/>。一般应为 <Katex tex="(|1-e^2q_1^2|+|1-e^2q_2^2|)/(2\ell)"/>，混合符号时未必恒定。</p>

    <h3 class="sec" id="mid">推广一：正交弦中点的连线也适用于一般点</h3>
    <p>现在改用中心为原点的坐标。以椭圆为例，令 <Katex tex="\mathbf H=\operatorname{diag}(1/a^2,1/b^2)"/>，即 <Katex tex="\vec{X}^{\mathsf T}\mathbf{H}\vec{X}=1"/>。弦经过任意固定点 <Katex tex="T"/>，沿单位向量 <Katex tex="\vec u"/> 写作 <Katex tex="\vec T+s\vec u"/>。二次方程的一次项系数是 <Katex tex="2\vec{T}^{\mathsf T}\mathbf{H}\vec{u}"/>，故两根的半和为 <Katex tex="m_u=-\vec{T}^{\mathsf T}\mathbf{H}\vec{u}/(\vec{u}^{\mathsf T}\mathbf{H}\vec{u})"/>。中点在从 <Katex tex="T"/> 出发的有向距离 <Katex tex="m_u"/> 处。</p>
    <ConicFigure head="bottom" id="chordMids" number="综2b" title="两条正交弦的中点连线" :factory="chordMids" :legend="[ ['mint','正交弦'], ['violet','中点连线'] ]">拖动交点 <Katex tex="T"/>，或用预设精确选中焦点，再转动一对正交弦。观察两个中点的连线及每一条弦的焦半径式倒数和。</ConicFigure>
    <p>以 <Katex tex="\vec T,\vec K"/> 表示两点相对于中心的位置向量，<Katex tex="\operatorname{tr}\mathbf H"/> 为对角元之和。设单位向量 <Katex tex="\vec v"/> 与 <Katex tex="\vec u"/> 垂直，取 <Katex tex="\vec K=\vec T-\mathbf H\vec T/\operatorname{tr}\mathbf H"/>。在以 <Katex tex="T"/> 为原点的正交坐标中，两中点分别为 <Katex tex="(m_u,0),(0,m_v)"/>。把 <Katex tex="K"/> 代入它们的截距式，得到</p>
    <Katex display tex="\frac{\overrightarrow{TK}\cdot\vec u}{m_u}+\frac{\overrightarrow{TK}\cdot\vec v}{m_v}=\frac{\vec{u}^{\mathsf T}\mathbf{H}\vec{u}+\vec{v}^{\mathsf T}\mathbf{H}\vec{v}}{\operatorname{tr}\mathbf H}=1."/>
    <p>所以只要两中点互异，转动两弦时，中点连线恒过 <Katex tex="K"/>。某个截距为零时用连续性或向量式；若 <Katex tex="T"/> 就是中心，两中点同时等于中心，连线无唯一方向。对右焦点，化简得中心坐标 <Katex tex="x_K=c/(2-e^2)"/>。对双曲线将 <Katex tex="b^2"/> 换成 <Katex tex="-b^2"/>，并要求两弦均为实弦。等轴双曲线的迹为零：此时截距式的法向量与 <Katex tex="\mathbf H\vec T"/> 垂直，各条中点连线平行于 <Katex tex="\mathbf H\vec T"/>。对含线性项 <Katex tex="2\vec g^{\mathsf T}\vec X"/> 的二次曲线，向量 <Katex tex="\vec g"/> 的分量是两个一次项系数的一半。上述证明只需把 <Katex tex="\mathbf H\vec T"/> 改为 <Katex tex="\mathbf H\vec T+\vec g"/>，也包含抛物线。</p>

    <h3 class="sec" id="only">推广二：倒数和对所有方向恒定，能否反过来认出焦点</h3>
    <p>设非圆椭圆 <Katex tex="a>b>0"/>，<Katex tex="T=(x,y)"/> 在内部，令 <Katex tex="k=1-\vec{T}^{\mathsf T}\mathbf{H}\vec{T}>0"/>。上面的直线方程为 <Katex tex="ws^2+2ds-k=0"/>，其中 <Katex tex="w=\vec{u}^{\mathsf T}\mathbf{H}\vec{u},\ d=\vec{T}^{\mathsf T}\mathbf{H}\vec{u}"/>。两根异号，由根差和根积得到</p>
    <Katex display tex="\frac1{|TA|}+\frac1{|TB|}=\frac{2}{k}\sqrt{(\vec{T}^{\mathsf T}\mathbf{H}\vec{u})^2+k\,\vec{u}^{\mathsf T}\mathbf{H}\vec{u}}."/>
    <p>这里 <Katex tex="|TA|,|TB|"/> 表示到两个弦端的普通距离。根号内是方向 <Katex tex="\vec u"/> 的二次型。对单位向量恒定，当且仅当交叉项为零且两个平方项系数相等：考察水平、竖直及 <Katex tex="45^\circ"/> 方向就能看出。展开两条件，依次得到 <Katex tex="xy=0"/> 与 <Katex tex="x^2-y^2=a^2-b^2"/>。由于右侧为正，只能有 <Katex tex="y=0,\ x=\pm c"/>。</p>
    <div class="note good">因此，两条正交弦的中点连线过定点可以推广到一般内点；一条弦的两段长度倒数和对所有方向相同，则恰好刻画非圆椭圆的两个焦点。作为第 16 条的一种明确应用，若 <Katex tex="AF_1B,AF_2C"/> 是椭圆的两条焦点弦，则 <Katex tex="|AF_1|/|F_1B|=2|AF_1|/\ell-1"/>。两式相加，用 <Katex tex="|AF_1|+|AF_2|=2a"/> 得 <Katex tex="|AF_1|/|F_1B|+|AF_2|/|F_2C|=4a/\ell-2"/>。</div>
    <h3 class="sec" id="parabolic">抛物线与双曲线也能用倒数和认出焦点吗？</h3>
    <p>对抛物线 <Katex tex="y^2=2px"/>，取内部点 <Katex tex="T=(x_0,y_0)"/>，令 <Katex tex="k=2px_0-y_0^2>0"/>。沿单位方向 <Katex tex="\vec u=(u_x,u_y)"/> 的交点方程是 <Katex tex="u_y^2s^2+2(y_0u_y-pu_x)s-k=0"/>。当 <Katex tex="u_y\ne0"/> 时两端都有限，且两根异号。沿用上面的根差除以根积，倒数和等于 <Katex tex="2/k"/> 乘以下式的平方根：</p>
    <Katex display tex="p^2u_x^2-2py_0u_xu_y+2px_0u_y^2."/>
    <p>若对所有这些方向都是常数，比较 <Katex tex="(u_x,u_y)"/> 与 <Katex tex="(u_x,-u_y)"/> 先得 <Katex tex="y_0=0"/>；再比较两个平方项的系数，得 <Katex tex="x_0=p/2"/>。反过来代入，倒数和确实恒为 <Katex tex="2/p"/>。平行于对称轴的直线始终只给出一个有限端点。</p>
    <p>对双曲线，问题应限定为<strong>固定点位于两个有限弦端之间</strong>的割线。写 <Katex tex="T=(x_0,y_0),\ k=1-\vec{T}^{\mathsf T}\mathbf{H}\vec{T}\ne0"/>，同一计算给出倒数和为 <Katex tex="2\sqrt{\vec{u}^{\mathsf T}\mathbf{G}\vec{u}}/|k|"/>，其中 <Katex tex="\mathbf G=(\mathbf H\vec T)(\mathbf H\vec T)^\mathsf T+k\mathbf H"/>。若它在一段开区间的方向上恒定，令 <Katex tex="\vec u=(\cos\theta,\sin\theta)"/>，展开式中 <Katex tex="\sin 2\theta,\cos 2\theta"/> 的系数都必须为零。代入 <Katex tex="\mathbf H=\operatorname{diag}(1/a^2,-1/b^2)"/>，两条件化为 <Katex tex="x_0y_0=0,\ x_0^2-y_0^2=a^2+b^2"/>，故仍只有两个焦点。图综 2a 的同侧端点则应使用另一条普通长度公式。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import ConicFigure from "../../../components/ConicFigure.vue";
import { chordMids, conicChord } from "../../../boards/conics/secondary/constructions.js";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
