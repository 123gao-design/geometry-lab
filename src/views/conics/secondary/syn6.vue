<template>
  <ChPage class="conic-secondary-lecture" :cur="6" no="综6" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[5]" sub="从韦达定理求点积的定值，再用一对正交方向寻找斜边的公共点。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'product', t: '过轴上定点的弦，怎样找到恒定的点积' }, { id: 'triangle', t: '直角顶点在曲线上，斜边为何过定点' }, { id: 'foot', t: '直角顶点改在中心，垂足又走哪条曲线' }, { id: 'dual', t: '端点连线的轨迹和切线的对偶' }]">
    <TheoremReader :chapter="6" />
    <h3 class="sec" id="product">过轴上定点的弦，怎样找到恒定的点积</h3>
    <p>设 <Katex tex="\mathbf H=\operatorname{diag}(1/a^2,1/B)"/>，过固定点 <Katex tex="N=(n,0)"/> 的弦取单位方向 <Katex tex="\vec u=(u_x,u_y)"/>。两个弦端 <Katex tex="A,B"/> 的位置向量为 <Katex tex="\vec N+t_i\vec u"/>，其中 <Katex tex="t_1,t_2"/> 是从 <Katex tex="N"/> 量起的有向距离。要求轴上一点 <Katex tex="Q=(q,0)"/>，使两端对它的向量点积与方向无关（第 29 条）。将交点方程的二次项系数记为 <Katex tex="D=\vec{u}^{\mathsf T}\mathbf{H}\vec{u}"/>。韦达给出 <Katex tex="t_1+t_2=-2nu_x/(a^2D)"/> 与 <Katex tex="t_1t_2=(n^2/a^2-1)/D"/>。展开点积得</p>
    <Katex display tex="(n-q)^2+\frac{n^2/a^2-1-2n(n-q)u_x^2/a^2}{1/B+(1/a^2-1/B)u_x^2}."/>
    <p>分子、分母都关于 <Katex tex="u_x^2"/> 一次；当两者成比例时，分式才在所有实弦方向上恒定。先由常数项得倍数 <Katex tex="B(n^2/a^2-1)"/>，再比较一次项，化简为 <Katex tex="2nq=n^2(1+B/a^2)+a^2-B"/>。因此 <Katex tex="n\ne0"/> 时，</p>
    <Katex display tex="q=n(1-e^2/2)+\frac{c^2}{2n}"/>
    <Katex display tex="\overrightarrow{QA}\cdot\overrightarrow{QB}=q^2-a^2."/>
    <p>定值可代横轴弦核对。<Katex tex="n=0"/> 时点积变成 <Katex tex="q^2-|OA|^2"/>，非圆有心曲线上随方向改变。抛物线取其顶点为 <Katex tex="Q"/>：以 <Katex tex="y_1,y_2"/> 表示弦端纵坐标，弦方程满足 <Katex tex="2px-(y_1+y_2)y+y_1y_2=0"/>，过 <Katex tex="(n,0)"/> 即 <Katex tex="y_1y_2=-2pn"/>，所以点积为 <Katex tex="n^2-2pn"/>。</p>

    <h3 class="sec" id="triangle">直角顶点在曲线上，斜边为何过定点</h3>
    <p>写一般曲线为 <Katex tex="\vec{X}^{\mathsf T}\mathbf{H}\vec{X}+2\vec g^{\mathsf T}\vec X+k=0"/>，其中 <Katex tex="\vec X=(x,y)^{\mathsf T}"/> 是点的坐标列，矩阵 <Katex tex="\mathbf H"/> 收集二次项，<Katex tex="\vec g"/> 的分量是一次项系数的一半，<Katex tex="k"/> 是常数项。从曲线上固定的 <Katex tex="A"/> 沿两条正交单位方向 <Katex tex="\vec u,\vec v"/> 作弦，第二交点的位置向量是 <Katex tex="\vec A+r\vec u,\ \vec A+s\vec v"/>。代入第一条直线，因常数项为零，除去根零便得 <Katex tex="r=-2(\mathbf H\vec A+\vec g)\cdot\vec u/(\vec{u}^{\mathsf T}\mathbf{H}\vec{u})"/>，<Katex tex="s"/> 同理。两参数须非零且有限。</p>
    <ConicFigure head="bottom" number="综6" title="固定直角顶点，转动直角边" :factory="rightTriangle" :legend="[ ['mint','直角边'], ['violet','斜边'] ]">沿椭圆拖动直角顶点 <Katex tex="A"/>，再用滑条转动两条正交边，观察斜边和固定点。取 <Katex tex="45^\circ"/> 时，再比较斜边中点与固定点。</ConicFigure>
    <p>在以 <Katex tex="A"/> 为原点的正交坐标中，沿两直角边的坐标记为 <Katex tex="\xi,\eta"/>，斜边方程为 <Katex tex="\xi/r+\eta/s=1"/>。取 <Katex tex="\vec K=\vec A-2(\mathbf H\vec A+\vec g)/\operatorname{tr}\mathbf H"/>，代入左边恰得 <Katex tex="(\vec{u}^{\mathsf T}\mathbf{H}\vec{u}+\vec{v}^{\mathsf T}\mathbf{H}\vec{v})/\operatorname{tr}\mathbf H=1"/>。这证明第 31 条，并解释它为什么和综 2 的两中点问题只差一个因子 2。</p>
    <p>取与主轴成 <Katex tex="45^\circ"/> 的方向，两方向的二次型值都等于迹的一半。由此得 <Katex tex="\overrightarrow{AK}=(r\vec u+s\vec v)/2"/>，此时 <Katex tex="K"/> 就是斜边中点；退化时只能作极限。若直角顶点沿有心曲线运动，则 <Katex tex="K=\gamma(x_A,-y_A)"/>，其中 <Katex tex="\gamma=(1/B-1/a^2)/(1/B+1/a^2)"/>。非圆非等轴时产生相似曲线，圆时定点就是中心。对 <Katex tex="y^2=2px"/>，公式给出 <Katex tex="K=(x_A+2p,-y_A)"/>。迹为零时可由截距式直接验证斜边平行于 <Katex tex="\mathbf H\vec A+\vec g"/>，没有上述有限定点。</p>

    <h3 class="sec" id="foot">直角顶点改在中心，垂足又走哪条曲线</h3>
    <p>第 32 条中，<Katex tex="O"/> 是直角顶点，两直角边长 <Katex tex="r,s"/> 满足 <Katex tex="1/r^2=\vec{u}^{\mathsf T}\mathbf{H}\vec{u},\ 1/s^2=\vec{v}^{\mathsf T}\mathbf{H}\vec{v}"/>。若斜边上的高为 <Katex tex="h"/>，比较三角形面积给出 <Katex tex="h=rs/\sqrt{r^2+s^2}"/>，所以 <Katex tex="1/h^2=\operatorname{tr}\mathbf H"/>。椭圆垂足到中心的距离恒为 <Katex tex="ab/\sqrt{a^2+b^2}"/>。</p>
    <p>验证反向：在此圆上任取 <Katex tex="\overrightarrow{OK}=h\vec n"/>，过它作 <Katex tex="\vec X=h\vec n+t\vec v"/>，其中 <Katex tex="\vec n"/> 是半径方向的单位向量，<Katex tex="\vec v"/> 是与它垂直的单位向量，<Katex tex="t"/> 是沿斜边量起的有向参数。韦达给出 <Katex tex="t_1t_2=(h^2\vec{n}^{\mathsf T}\mathbf{H}\vec{n}-1)/(\vec{v}^{\mathsf T}\mathbf{H}\vec{v})=-h^2"/>，故两根实且异号；两交点的点积 <Katex tex="h^2+t_1t_2=0"/>，原直角确实能作出。双曲线须 <Katex tex="b>a"/> 才有正的迹，半径为 <Katex tex="ab/\sqrt{b^2-a^2}"/>，并删去斜边平行于两条渐近线所对应的四个点。</p>

    <h3 class="sec" id="dual">端点连线的轨迹和切线的对偶</h3>
    <p>第 34 条取一组明确的配对：竖弦端点为 <Katex tex="(x,y),(x,-y)"/>，分别连顶点 <Katex tex="(a,0),(-a,0)"/>。以 <Katex tex="(X,Y)"/> 表示两线的交点，联立得 <Katex tex="X=a^2/x,\ Y=-ay/x"/>。代入原曲线消去 <Katex tex="x,y"/>，得 <Katex tex="X^2/a^2-Y^2/B=1"/>；排除 <Katex tex="x=0"/>、切触和不能反作实弦的位置。交换配对只改变 <Katex tex="Y"/> 的符号。</p>
    <p>本讲称这组点轨迹所在的配对曲线为“对偶曲线”。椭圆和双曲线交换纵坐标平方项的符号，抛物线反转开口方向。射影对偶则把每条切线记成直线坐标 <Katex tex="\vec l"/>。非退化曲线中，用 <Katex tex="\vec X=(x,y,1)^{\mathsf T}"/> 表示切点，用 <Katex tex="\vec l=(l_1,l_2,l_3)^{\mathsf T}"/> 表示直线 <Katex tex="l_1x+l_2y+l_3=0"/> 的系数。把曲线写为 <Katex tex="\vec X^{\mathsf T}\mathbf C\vec X=0"/>，其对称系数矩阵为 <Katex tex="\mathbf C"/>，切点 <Katex tex="X"/> 对应 <Katex tex="\vec l=\mathbf C\vec X"/>。用逆矩阵 <Katex tex="\mathbf C^{-1}"/> 从直线系数还原切点，代回曲线，得到 <Katex tex="\vec{l}^{\mathsf T}\mathbf{C}^{-1}\vec{l}=0"/>。两种方程的坐标对象不同，想把它们对应起来，必须先指定点与直线之间的映射。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import ConicFigure from "../../../components/ConicFigure.vue";
import { rightTriangle } from "../../../boards/conics/secondary/constructions.js";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
