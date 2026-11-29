<template>
  <ChPage :cur="3" title="完全四边形与调和构造" sub="从对边交点作出调和点列，再看对角三角形如何确定极点与极线。"
    :toc="[{ id: 'c3-quad', t: '完全四边形' }, { id: 'c3-fixed', t: '固定曲线的自极三角形' }, { id: 'c3-special', t: '椭圆中的特殊自极三角形' }, { id: 'c3-ab', t: '内外角平分线' }, { id: 'c3-ap', t: '阿波罗尼奥斯圆' }]">
    <h3 class="sec" id="c3-quad">完全四边形</h3>
    <p>四条直线两两相交且无三线共点，它们与六个交点组成<strong>完全四边形</strong>。下面使用它的对偶构型<strong>完全四点形</strong>来作图。取四个无三点共线的点 <Katex tex="A,B,C,D" />，两两连出六条直线。让三对对边分别相交，得到<strong>对角三角形</strong>的三个顶点。</p>
    <Katex tex="P_1=AB\cap CD,\qquad P_2=AC\cap BD,\qquad P_3=AD\cap BC." display />
    <p>在边 <Katex tex="AB" /> 上取 <Katex tex="S_1=AB\cap P_2P_3" />，便有 <Katex tex="(A,B;P_1,S_1)=-1" />。在其余五条边上也可以作同样的构造。</p>
    <p>相对于任一条经过四个顶点的非退化圆锥曲线，对角三角形都是<strong>自配极三角形</strong>。每个顶点的极线都是另外两个顶点的连线。例如，<Katex tex="P_1" /> 的极线是 <Katex tex="P_2P_3" />，它与 <Katex tex="AB" /> 相交于调和共轭点 <Katex tex="S_1" />。</p>
    <ConicFigure head="bottom" number="3" title="从对边交点读出调和点列与极线" :factory="createBoard"
      :legend="[['blue', '所选边'], ['gold', '调和共轭点', 'point'], ['mint', '极点与极线（开启后）', 'dashed'], ['violet', '过四点的圆锥曲线（开启后）']]">
      点「显示极点与极线」叠加圆锥曲线和配极关系，再切换 <Katex tex="AB,AC,AD" /> 比较三组极点与极线。试试「AB 与 CD 平行」，观察 <Katex tex="P_1" /> 到无穷远时，<Katex tex="S_1" /> 落在 <Katex tex="AB" /> 的中点。拖动顶点时视野固定，读数会提示交点的位置。
    </ConicFigure>
    <p><strong>为什么是 −1？</strong> 选取射影坐标，把前三个顶点放在三个坐标方向上，再利用坐标的比例自由把第四个顶点写成 <Katex tex="D=[1:1:1]" />。因为无三点共线，这三个坐标都可以分别缩放到 1。于是 <Katex tex="AB" /> 是 <Katex tex="W=0" />，直接求交得到 <Katex tex="P_1=[1:1:0],\ P_2=[1:0:1],\ P_3=[0:1:1]" />。<Katex tex="P_2P_3" /> 的方程是 <Katex tex="X+Y=W" />，所以 <Katex tex="S_1=[1:-1:0]" />。在 <Katex tex="AB" /> 上用 <Katex tex="[X:Y]" /> 看，两个点恰好只差第二个坐标的符号。这就是 §2 的调和判据。</p>
    <p>这个证明也说明了作图的自由度。只要固定 <Katex tex="A,B,P_1" />，就可以换一条过 <Katex tex="P_1" /> 的对边 <Katex tex="CD" />。构造出的 <Katex tex="S_1" /> 始终相同，因为 <Katex tex="P_1" /> 的调和共轭唯一。</p>

    <h3 class="sec" id="c3-fixed">在固定曲线上构造自极三角形</h3>
    <p>选定一条曲线，固定其上的 <Katex tex="A,B,C" />，让第四点 <Katex tex="D" /> 沿曲线移动。蓝色四条边线 <Katex tex="AB,BC,CD,DA" /> 构成完全四边形：除四个曲线上的点外，还能看到两对对边的交点 <Katex tex="P=AB\cap CD" /> 和 <Katex tex="R=AD\cap BC" />。再画橙色对角线 <Katex tex="AC,BD" />，它们交于 <Katex tex="Q" />。把 <Katex tex="P,Q,R" /> 连起来，就得到自配极三角形，每条边都是其对面顶点的极线。</p>
    <ConicFigure head="bottom" number="3d" title="由四条边线构造自配极三角形" :factory="createSelfPolar">
      拖动金点 <Katex tex="D" />，先看 <Katex tex="Q" />：它沿 <Katex tex="AC" /> 移动，同色的极线 <Katex tex="PR" /> 绕带圆环的定点 <Katex tex="T_{AC}" /> 转动。另外两组也同时显示。直接拖动 <Katex tex="P,Q,R" /> 中任一点，或点击「核对下一条极线」，可切换读数和两条灰色参考极线。
    </ConicFigure>
    <p><strong>为什么 <Katex tex="PR" /> 总过同一个点？</strong> 固定 <Katex tex="A,C" /> 后，曲线在这两点的切线交于定点 <Katex tex="T_{AC}" />，它的极线就是 <Katex tex="AC" />。因为 <Katex tex="Q=AC\cap BD" /> 落在这条定直线上，由配极互易性，<Katex tex="Q" /> 的极线必过 <Katex tex="T_{AC}" />。而在自配极三角形中，<Katex tex="Q" /> 的极线正是直线 <Katex tex="PR" />。</p>
    <p>同理，<Katex tex="P\in AB" /> 给出 <Katex tex="T_{AB}\in QR" />，<Katex tex="R\in BC" /> 给出 <Katex tex="T_{BC}\in PQ" />。每组极线都经过各自的定点。三种预设都采用有限的切线交点；一般构形中，若一对切线平行，相应定点就在无穷远处，对应的一族极线彼此平行。</p>
    <p><strong>拖动时什么保持不变？</strong> 令绿点 <Katex tex="S=AB\cap QR" />。完全四点形的调和性质给出 <Katex tex="(A,B;P,S)=-1" />。同理，<Katex tex="QR" /> 在割线 <Katex tex="CD" /> 上也截出 <Katex tex="P" /> 的调和共轭点。这两个共轭点确定了 <Katex tex="P" /> 关于固定曲线的极线，所以它始终是 <Katex tex="QR" />。轮换三对连线，就得到另外两组对应 <Katex tex="Q\leftrightarrow RP,\ R\leftrightarrow PQ" />。三个顶点的坐标会变，这三组配极关系和交比保持不变。</p>

    <h3 class="sec" id="c3-special">椭圆中的特殊自极三角形</h3>
    <p>沿用图 3d 的记号，取 <Katex tex="P=AB\cap CD,\ Q=AC\cap BD,\ R=AD\cap BC" />。当两条对边平行时，它们的交点是这个方向的无穷远点。这样，即使在纸面上只看得到一个或两个顶点，仍然可以找到三组极点与极线。固定椭圆 <Katex tex="x^2/9+y^2/4=1" />，比较下面三个构形。</p>
    <ConicFigure head="bottom" number="3e" id="symmetric-self-polar" title="从内接矩形到三个有限的对角点" :factory="createSymmetricSelfPolar">
      拖动金色顶点改变四边形。参数角从椭圆的参数式 <Katex tex="(3\cos\theta,2\sin\theta)" /> 读出。带无穷下标的箭头表示一组平行边的公共方向。观察矩形宽高改变时哪些极点保持不动，再切换到梯形和风筝形，看对应极线通过哪些点。
    </ConicFigure>

    <p><strong>内接矩形：椭圆中心与两个无穷远点。</strong>设半轴为 <Katex tex="a,b" />，依次取四个顶点 <Katex tex="A=(u,v),\ B=(-u,v),\ C=(-u,-v),\ D=(u,-v)" />。两条对角线交于椭圆中心 <Katex tex="Q=O" />。上下两边平行，交于水平方向的 <Katex tex="P=[1:0:0]" />；左右两边平行，交于竖直方向的 <Katex tex="R=[0:1:0]" />。</p>
    <p>用齐次坐标可以一次核对三条极线。椭圆上的配极把点 <Katex tex="[x_0:y_0:w_0]" /> 对应到直线 <Katex tex="x_0X/a^2+y_0Y/b^2-w_0W=0" />。逐点代入：</p>
    <table><thead><tr><th>极点</th><th>极线</th><th>几何意义</th></tr></thead><tbody>
      <tr><td><Katex tex="P=[1:0:0]" /></td><td><Katex tex="QR:\ X=0" /></td><td>过中心的竖直轴</td></tr>
      <tr><td><Katex tex="Q=O=[0:0:1]" /></td><td><Katex tex="PR:\ W=0" /></td><td>连接两个方向点的无穷远直线</td></tr>
      <tr><td><Katex tex="R=[0:1:0]" /></td><td><Katex tex="PQ:\ Y=0" /></td><td>过中心的水平轴</td></tr>
    </tbody></table>
    <p>矩形变宽、变窄，甚至变成正方形，这个自极三角形始终相同，因为中心和两组对边的方向都固定。</p>

    <p><strong>等腰梯形：一个方向点，两个有限点。</strong>保持 <Katex tex="A=(u,v),\ B=(-u,v)" />，把另一底边取为长轴直径 <Katex tex="C=(-a,0),\ D=(a,0)" />。两底平行，所以 <Katex tex="P" /> 仍在水平无穷远处。对角线的交点 <Katex tex="Q" /> 和两腰延长线的交点 <Katex tex="R" /> 都在对称轴上。它们的纵坐标可分别由直线 <Katex tex="AC" /> 和 <Katex tex="AD" /> 在纵轴上的截距读出：</p>
    <Katex tex="y_Q=\frac{av}{a+u},\qquad y_R=\frac{av}{a-u},\qquad y_Q y_R=\frac{a^2v^2}{a^2-u^2}=b^2." display />
    <p>最后一步用了 <Katex tex="u^2/a^2+v^2/b^2=1" />。于是 <Katex tex="Q=(0,y_Q)" /> 的极线是 <Katex tex="y=b^2/y_Q=y_R" />：它经过 <Katex tex="R" />，方向水平，正是连接 <Katex tex="R" /> 和方向点 <Katex tex="P" /> 的直线。交换 <Katex tex="Q,R" /> 即得另一条水平极线。</p>

    <p><strong>轴对称风筝形：三个顶点都能画出。</strong>固定长轴端点 <Katex tex="A=(a,0),\ C=(-a,0)" />，另两点取 <Katex tex="B=(u,v),\ D=(u,-v)" />，其中 <Katex tex="0&lt;u&lt;a" />。两对角线交于 <Katex tex="Q=(u,0)" />。两对边交点 <Katex tex="P,R" /> 关于横轴对称，直线 <Katex tex="PR" /> 恰是 <Katex tex="Q" /> 的极线：</p>
    <Katex tex="PR:\quad \frac{ux}{a^2}=1\quad\Longrightarrow\quad x_P=x_R=\frac{a^2}{u}." display />
    <p>这给出了一个求交点的捷径。只要知道 <Katex tex="Q" /> 的横坐标，就能直接求出两对边交点所在的竖线。例如图中 <Katex tex="a=3" />，取 <Katex tex="\theta=60^\circ" /> 时 <Katex tex="u=3/2" />，便得 <Katex tex="x_P=x_R=6" />。</p>
    <p>上述三种构形都来自内接完全四点形的对角三角形定理。<a href="https://voutsadakis.com/TEACH/LECTURES/PROJECTIVE/Chapter8_9.pdf">Voutsadakis《射影几何》：圆锥曲线诱导的配极</a></p>

    <h3 class="sec" id="c3-ab">内外角平分线</h3>
    <p>设三角形 <Katex tex="ABC" /> 的内、外角平分线分别交直线 <Katex tex="BC" /> 于 <Katex tex="D,E" />。当 <Katex tex="AB\ne AC" /> 时，两个角平分线定理分别给出 <Katex tex="|BD|/|DC|=|BE|/|EC|=|AB|/|AC|" />。内分比和外分比的绝对值相同、符号相反，所以 <Katex tex="(B,C;D,E)=-1" />。若 <Katex tex="AB=AC" />，则 <Katex tex="D" /> 为中点，外角平分线平行于 <Katex tex="BC" />，<Katex tex="E" /> 在无穷远。</p>
    <ConicFigure head="bottom" number="3b" title="内分与外分取同一个距离比" :factory="createAngleBisect"
      :legend="[['mint', '内角平分线'], ['gold', '外角平分线', 'dashed']]">
      拖动 <Katex tex="A" /> 改变两边的长度比，看内分点 <Katex tex="D" /> 与外分点 <Katex tex="E" /> 如何响应。点「等腰三角形」比较 <Katex tex="AB=AC" /> 的情况。
    </ConicFigure>

    <h3 class="sec" id="c3-ap">阿波罗尼奥斯圆</h3>
    <p>对定点 <Katex tex="B,C" />，满足 <Katex tex="|PB|/|PC|=k" /> 的点 <Katex tex="P" /> 在 <Katex tex="k>0,\ k\ne 1" /> 时构成一个圆。设三角形 <Katex tex="PBC" /> 的两条角平分线交 <Katex tex="BC" /> 于 <Katex tex="D,E" />，那么 <Katex tex="D,E" /> 是同一距离比确定的内分点与外分点，又因为 <Katex tex="PD\perp PE" />，所以 <Katex tex="P" /> 落在以 <Katex tex="DE" /> 为直径的圆上。<Katex tex="D,E" /> 自身也是距离比方程的解。<Katex tex="k=1" /> 时轨迹为 <Katex tex="BC" /> 的垂直平分线。</p>
    <p>当 <Katex tex="k\ne1" /> 时，代数上也能检验反方向。令 <Katex tex="B=(0,0),C=(1,0)" />，把距离比等式平方。将结果按 <Katex tex="x" /> 因式分解，得到 <Katex tex="(x-d)(x-e)+y^2=0" />，其中 <Katex tex="d,e" /> 是两个分点的横坐标。这个方程等价于以 <Katex tex="DE" /> 为直径的圆的方程，所以整个圆都是所求轨迹。</p>
    <ConicFigure head="bottom" number="3c" title="从比值圆过渡到垂直平分线" :factory="createApollonius"
      :legend="[['mint', '等比轨迹'], ['gold', '分点', 'point']]">
      调节 <Katex tex="k" />，看两个调和共轭点 <Katex tex="D,E" /> 如何移动。拖动 <Katex tex="P" /> 验证距离比，再将 <Katex tex="k" /> 调到 1，观察外分点走向无穷远。
    </ConicFigure>
    <p>下一节会说明，固定极点后，沿不同割线作出的调和共轭点为什么都落在它的极线上。</p>
  </ChPage>
</template>
<script setup>
import ChPage from '../../../components/ChPage.vue';
import ConicFigure from '../../../components/ConicFigure.vue';
import Katex from '../../../components/Katex.vue';
import { createBoard as createSymmetricSelfPolar } from '../../../boards/conics/projective/symmetricSelfPolar.js';
import { createBoard as createSelfPolar } from '../../../boards/conics/projective/fixedSelfPolar.js';
import { createBoard } from '../../../boards/conics/projective/quad.js';
import { createBoard as createAngleBisect } from '../../../boards/conics/projective/anglebisect.js';
import { createBoard as createApollonius } from '../../../boards/conics/projective/apollonius.js';
</script>
