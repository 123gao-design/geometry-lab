<template>
  <ChPage :cur="6" no="D6" base="/conics/def" :chapters="DEF_CHAPTERS"
    title="丹德林模型" sub="从切球确定焦点，到用旋转双曲面的母线证明 Pascal 与 Brianchon 定理。"
    :toc="[{ id: 'd6-cut', t: '倾斜截平面（图 D7a）' }, { id: 'd6-balls', t: '双球与等长切线（图 D7b）' }, { id: 'd6-directrix', t: '抛物线的准线' }, { id: 'd6-calc', t: '从模型算出标准方程' },
      { id: 'd6-apices', t: '固定椭圆，寻找锥顶' }, { id: 'd6-rulings', t: '旋转双曲面的两族母线' },
      { id: 'd6-hyperboloid', t: '双曲面上的切球与截线' }, { id: 'd6-hexagon', t: '空间六边形的九个交点' },
      { id: 'd6-pascal', t: '用截面证明 Pascal 定理' }, { id: 'd6-brianchon', t: '用投影证明 Brianchon 定理' }]">
    <p>前几节从焦点、距离和方程认识了三种曲线。现在反过来：只给一个直圆锥和一张斜放的平面，怎样在截线上找到焦点？丹德林在 1826 年的论文中用切球回答了这个问题，接着追问：如果让一条直线绕轴扫出双曲面，截线和焦点的关系还成立吗？文章最后用这张曲面上的六条直线证明了 Pascal 与 Brianchon 两个六边形定理。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf">丹德林《旋转双曲面与 Pascal、Brianchon 六边形》英译本</a></p>

    <h3 class="sec" id="d6-cut">让截平面从水平转到竖直</h3>
    <p>把圆锥沿锥轴向上、向下都延长。锥顶到截平面的垂直距离固定为 <Katex tex="h>0" />，所以截面始终避开锥顶。设母线与锥轴的夹角为 <Katex tex="\alpha" />，截平面与水平面的夹角为 <Katex tex="\beta" />。半顶角 <Katex tex="\alpha" /> 可以是任意锐角。固定圆锥后，母线与水平面的夹角就确定为 <Katex tex="90^\circ-\alpha" />。本节画板选取 <Katex tex="\alpha=30^\circ" /> 作演示，对应的夹角为 <Katex tex="60^\circ" />。</p>
    <ConicFigure head="bottom" id="dandelin-cut" number="D7a" title="同一截线的两个视角" :factory="createCutBoard">
      调节倾角。左图看平面穿过哪一半锥面，右图沿垂直于截面的方向看曲线的真实形状。两图均只显示有限范围，开放曲线还会继续延伸。
    </ConicFigure>
    <p>从水平开始，先截出圆，再截出逐渐拉长的椭圆。截面恰好平行于一条母线时，截线沿一个方向无限延伸，成为抛物线。继续转动，平面也会穿过另一半锥面，上、下锥面各贡献双曲线的一支。临界倾角是 <Katex tex="\beta=90^\circ-\alpha" />。</p>

    <h3 class="sec" id="d6-balls">为什么球与截平面的切点恰好是焦点？</h3>
    <p>在锥内放一个同时与锥面、截平面相切的球。它接触截平面于一点 <Katex tex="F_1" />，接触锥面于一整圈。取截线上一点 <Katex tex="P" />，过它的母线与切触圆的交点记作 <Katex tex="T_1" />。从 <Katex tex="P" /> 到球有两条切线段，一条沿截平面到 <Katex tex="F_1" />，一条沿母线到 <Katex tex="T_1" />。</p>
    <p>读原文第 1 段的构图时，可以先过锥轴作一个垂直于截平面的剖面。它把圆锥剖成两条母线，把球剖成圆，把截平面剖成一条与两圆相切的直线；两个焦点都在这条直线上。任取的动点却可以离开这个剖面。图 D7b 的空间视图保留了过动点的母线，下方正视图方便量取截面内的真实长度。</p>
    <div class="note good" aria-live="polite" aria-atomic="true">
      <strong>等长的理由 · {{ sphereCurve }}</strong>
      <template v-if="sphereCurve === '抛物线'">
        <p>先在上图找到锥顶 <Katex tex="O" />。动点 <Katex tex="P" /> 在圆锥面上，从 <Katex tex="O" /> 经过 <Katex tex="P" /> 的射线就是过它的母线。这条母线与球的切触圆交于 <Katex tex="T" />，图中加粗的 <Katex tex="PT" /> 正是这条母线的一段。移动滑块，可以看到 <Katex tex="T" /> 沿切触圆移动，而 <Katex tex="O,T,P" /> 始终共线。</p>
        <p>从 <Katex tex="P" /> 向唯一的切球引两条切线段。直角三角形 <Katex tex="PSF" /> 和 <Katex tex="PST" /> 共用斜边 <Katex tex="PS" />，又有 <Katex tex="SF=ST" />，所以 <Katex tex="PF=PT" />。
        设 <Katex tex="H" /> 是 <Katex tex="P" /> 在截平面内到准线的垂足。由刚才的母线构造，<Katex tex="PT" /> 与水平面成 <Katex tex="90^\circ-\alpha" />。<Katex tex="PH" /> 垂直于水平准线，沿截平面的最陡方向，与水平面成 <Katex tex="\beta" />。截出抛物线时恰有 <Katex tex="\beta=90^\circ-\alpha" />，所以两段的倾角相同。
        两段都从 <Katex tex="P" /> 到达切触圆所在的水平面，故 <Katex tex="PT\sin\beta=PH\sin\beta" />。约去相同的正因子便得 <Katex tex="PF=PT=PH" />。</p>
      </template>
      <template v-else>
        <p>对每个球，从 <Katex tex="P" /> 沿截平面到 <Katex tex="F_i" />、沿母线到 <Katex tex="T_i" />，都是这个球的切线段。两个直角三角形共用斜边 <Katex tex="PS_i" />，又有半径 <Katex tex="S_iF_i=S_iT_i" />，故 <Katex tex="PF_i=PT_i\quad(i=1,2)" />。</p>
        <p v-if="sphereCurve === '椭圆'">
          <Katex tex="P" /> 在两切点之间，两段首尾相接：<Katex tex="PF_1+PF_2=PT_1+PT_2=T_1T_2" />。两切触圆固定，沿任一母线量出的这段长度相同。
        </p>
        <p v-else-if="sphereBranch === 1">
          当前在上锥面的一支。从 <Katex tex="P" /> 出发沿母线先遇到 <Katex tex="T_1" />，再遇到 <Katex tex="T_2" />，所以第二条焦半径较长：<Katex tex="PF_2-PF_1=PT_2-PT_1=T_1T_2" />。
        </p>
        <p v-else>
          当前在下锥面的一支。从 <Katex tex="P" /> 出发沿母线先遇到 <Katex tex="T_2" />，再遇到 <Katex tex="T_1" />，所以第一条焦半径较长：<Katex tex="PF_1-PF_2=PT_1-PT_2=T_1T_2" />。
        </p>
      </template>
    </div>
    <ConicFigure head="bottom" id="dandelin-spheres" number="D7b" title="用切线段量焦半径" :factory="mountSphereBoard">
      点击「相切侧视」，截平面 <Katex tex="\Pi" /> 侧看成一条直线，在焦点 <Katex tex="F_i" /> 处贴住球的轮廓。从球心 <Katex tex="S_i" /> 到焦点的虚线是半径，直角标记表示 <Katex tex="S_iF_i\perp\Pi" />。拖动上图可从其他方向观察，移动滑块可在下图对照焦半径。双曲线可换支，抛物线只显示一个球及其准线。
    </ConicFigure>
    <p><strong>椭圆取和。</strong> 两球在同一半锥面内，截平面夹在两球之间。沿母线依次遇到 <Katex tex="T_1,P,T_2" />，所以</p>
    <Katex tex="PF_1+PF_2=PT_1+PT_2=T_1T_2=2a." display />
    <p>移动 <Katex tex="P" /> 会换一条母线，但绕锥轴旋转就能把原母线转到新母线，两条切触圆各自回到自身。因此两圈之间沿母线量出的长度固定，两个截面切点就满足椭圆的焦点定义。</p>
    <p><strong>双曲线取差。</strong> 两个球分别在上、下锥面。把过 <Katex tex="P" /> 的母线延长穿过锥顶，两个切点便落在这条直线上，而 <Katex tex="P" /> 在区间 <Katex tex="T_1T_2" /> 外。较长的切线段减去较短的，正好剩下两切点间的距离。换到另一支，长短对调，两支共用同一个常数：</p>
    <Katex tex="\left|PF_1-PF_2\right|=\left|PT_1-PT_2\right|=T_1T_2=2a." display />

    <h3 class="sec" id="d6-directrix">只剩一个球时，准线从哪里来？</h3>
    <p>当截面转到平行于母线的位置，另一球的球心趋于无穷远，只剩一个有限的切球。过它的<strong>切触圆作水平面</strong>，这个水平面与截平面的交线 <Katex tex="\ell" /> 就是准线。在截平面内，由 <Katex tex="P" /> 向 <Katex tex="\ell" /> 作垂线，垂足为 <Katex tex="H" />。母线切点 <Katex tex="T" /> 和垂足 <Katex tex="H" /> 等高。</p>
    <p><strong>为什么沿 <Katex tex="PH" /> 能量到截平面的倾角？</strong>想象沿水平准线 <Katex tex="\ell" /> 的方向看过去，它会缩成一个点。更具体地说，过 <Katex tex="H" /> 作垂直于 <Katex tex="\ell" /> 的竖直剖面：它与截平面的交线就是 <Katex tex="PH" />，与水平面的交线是一条水平直线。两条交线都垂直于 <Katex tex="\ell" />，所以它们的夹角正是两平面的倾角 <Katex tex="\beta" />。</p>
    <p>再沿同一方向看圆锥，锥的两条轮廓母线都与水平面成 <Katex tex="90^\circ-\alpha" />。截出抛物线时，侧视图里的截平面恰好平行于其中一条轮廓母线，因此 <Katex tex="\beta=90^\circ-\alpha" />。过动点的母线 <Katex tex="PT" /> 可以朝别的方向，但圆锥的每条母线与竖直锥轴都成 <Katex tex="\alpha" />，所以 <Katex tex="PT" /> 和 <Katex tex="PH" /> 对水平面的倾角相同。可在图 D7b 的抛物线预设中点击「相切侧视」，观察截平面与轮廓母线的方向。</p>
    <p>从 <Katex tex="P" /> 到这个水平面有同一段高度差。沿母线走 <Katex tex="PT" />，高度变化为 <Katex tex="PT\cos\alpha" />；沿截面最大坡度方向走 <Katex tex="PH" />，高度变化为 <Katex tex="PH\sin\beta" />。结合切线等长，就得到焦点与准线的距离比：</p>
    <Katex tex="PT\cos\alpha=PH\sin\beta,\qquad \frac{PF}{PH}=\frac{\sin\beta}{\cos\alpha}=e." display />
    <p>抛物线的 <Katex tex="\sin\beta=\cos\alpha" />，所以 <Katex tex="PF=PH" />。这个高度差论证也适用于倾斜的椭圆、双曲线截面，图 D7a 中的离心率正是这样算出的。</p>

    <h3 class="sec" id="d6-calc">从球的位置算出三条标准方程</h3>
    <p>以锥顶为原点，锥轴为 <Katex tex="z" /> 轴。球心在轴上，高度记作有正负的 <Katex tex="z" />。在含锥轴的剖面内，从球心向母线作垂线，得到球半径 <Katex tex="r=|z|\sin\alpha" />。锥轴在截平面单位法向上的投影因子为 <Katex tex="\cos\beta" />，故球心到截平面的距离是 <Katex tex="|h-z\cos\beta|" />。令它等于半径，解得</p>
    <Katex tex="z_1=\frac{h}{\cos\beta+\sin\alpha},\qquad z_2=\frac{h}{\cos\beta-\sin\alpha}." display />
    <p>第二个分母从正变零、再变负，恰好解释了第二个球为什么从同一半锥面移向无穷远，又出现在另一半锥面。对于有两个球的情形，把球心分别正投影到同一条母线和截平面，即得</p>
    <Katex tex="2a=T_1T_2=|z_2-z_1|\cos\alpha,\qquad 2c=F_1F_2=|z_2-z_1|\sin\beta." display />
    <p>取截面内两个焦点的中点为原点，焦点连线为 <Katex tex="x" /> 轴。椭圆用 <Katex tex="b^2=a^2-c^2" />，双曲线用 <Katex tex="b^2=c^2-a^2" />。下面直接代入图 D7b 的参数 <Katex tex="h=1,\ \alpha=30^\circ" />。</p>
    <table><thead><tr><th>截面</th><th>由球心求半轴</th><th>截面内的标准方程</th></tr></thead><tbody>
      <tr><td>椭圆 <Katex tex="\beta=30^\circ" /></td><td><Katex tex="z_2-z_1=2" /><br/><Katex tex="a=\sqrt3/2,\ c=1/2,\ b^2=1/2" /></td><td><Katex tex="\dfrac{x^2}{3/4}+\dfrac{y^2}{1/2}=1" /></td></tr>
      <tr><td>双曲线 <Katex tex="\beta=90^\circ" /></td><td><Katex tex="z_1=2,\ z_2=-2" /><br/><Katex tex="a=\sqrt3,\ c=2,\ b^2=1" /></td><td><Katex tex="\dfrac{x^2}{3}-y^2=1" /></td></tr>
    </tbody></table>
    <p><strong>抛物线单独量焦点到准线的距离。</strong> 在图中的临界角 <Katex tex="\beta=60^\circ" />，有 <Katex tex="z_1=1,\ r=1/2" />。从球心沿截面法向走到焦点，上升 <Katex tex="r\cos60^\circ=1/4" />；从球心沿垂直母线的半径走到切触圆，下降 <Katex tex="r\sin30^\circ=1/4" />。焦点比准线高 <Katex tex="1/2" />，所以在截面内量得焦点到准线的垂距 <Katex tex="p=(1/2)/\sin60^\circ=1/\sqrt3" />。</p>
    <p>取焦点与其在准线上垂足的中点为顶点，设为原点，<Katex tex="x" /> 轴指向焦点。此时焦点为 <Katex tex="(p/2,0)" />，准线为 <Katex tex="x=-p/2" />。把等距条件平方即可读出第三条方程：</p>
    <Katex tex="(x-p/2)^2+y^2=(x+p/2)^2\quad\Longrightarrow\quad y^2=2px=\frac{2}{\sqrt3}\,x." display />
    <h3 class="sec" id="d6-apices">反过来：同一个椭圆可以是谁的截线？</h3>
    <p>图 D7a 固定圆锥、改变截面。原文第 2–3 段把条件倒过来：把一个非圆椭圆画在纸上，此后始终固定这张纸和椭圆，让锥顶移动。设长轴端点为 <Katex tex="A,B" />，两焦点为 <Katex tex="F_1,F_2" />，其中 <Katex tex="F_1" /> 靠近 <Katex tex="A" />。在过长轴且垂直纸面的平面里，可以用直尺和圆规作出一个锥顶。</p>
    <ol>
      <li>在长轴的一侧画一个与 <Katex tex="AB" /> 相切于 <Katex tex="F_1" /> 的小圆。分别从 <Katex tex="A,B" /> 向它作另一条切线，两线交于 <Katex tex="S" />。可先选小半径，使切点 <Katex tex="U,V" /> 分别位于线段 <Katex tex="AS,BS" /> 内。</li>
      <li>让两条切线绕经过 <Katex tex="S" /> 和圆心的角平分线旋转。两线扫出同一个直圆锥，圆扫出它的内切球。球还在 <Katex tex="F_1" /> 处与纸面相切，因此纸面截线的一个焦点就是 <Katex tex="F_1" />。轴截面的对称性给出截线的轴 <Katex tex="AB" />，两端点和一个焦点已经决定了这个椭圆。</li>
      <li>现在改变圆的半径。由等长切线得 <Katex tex="AU=AF_1,\ BV=BF_1,\ SU=SV" />。于是锥顶到两个长轴端点的距离之差等于 <Katex tex="BF_1-AF_1=F_1F_2" />。改用另一焦点或反向标记端点，用绝对值就能统一表示。</li>
    </ol>
    <Katex tex="|SA-SB|=2c,\qquad AB=2a." display />
    <p>所以这些锥顶落在另一条<strong>双曲线</strong>上。它在垂直于纸面的长轴平面内，以原椭圆的两个<strong>顶点</strong>为焦点，实半轴长为原椭圆的半焦距 <Katex tex="c" />。例如，沿用上面图 D7b 的椭圆，以 <Katex tex="AB" /> 为 <Katex tex="X" /> 轴、纸面法线方向为 <Katex tex="Z" /> 轴、长轴中点为原点，锥顶满足 <Katex tex="4X^2-2Z^2=1" />。原文在此提到凯特勒（Quetelet）此前对锥顶轨迹的研究。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf#page=1">原文第 2–3 段</a></p>

    <h3 class="sec" id="d6-rulings">把母线移开锥轴：一张曲面上有两族直线</h3>
    <p>圆锥由直线绕一条与它相交的轴旋转得到。现在把直线移开，使它与转轴既不平行也不相交，再旋转一周，得到<strong>单叶旋转双曲面</strong>。它可以用直线搭成。以下用一个具体模型验证原文第 4–9 段的几何结论。</p>
    <p>取 <Katex tex="z" /> 轴为转轴。腰圆上的点 <Katex tex="(1,0,0)" /> 有两条不同的直线经过。沿一条上升，<Katex tex="y" /> 随之增大；沿另一条上升，<Katex tex="y" /> 随之减小：</p>
    <Katex tex="g_+(t)=(1,t,t),\qquad g_-(t)=(1,-t,t)." display />
    <p>在高度 <Katex tex="z=t" />，两点到转轴的距离同为 <Katex tex="\sqrt{1+t^2}" />。各自绕轴旋转后，每一高度上都扫出同一个圆，于是这两条直线扫出同一曲面 <Katex tex="x^2+y^2-z^2=1" />。曲面上任一点都在一条这样的水平圆上，两种旋转各给出一条过它的母线。这就是原文所谓的正、反两族。</p>
    <p>要判断两条母线相不相交，只需比较它们在同一高度上的位置。设它们从腰圆上的方位角 <Katex tex="\theta,\varphi" /> 出发。在高度 <Katex tex="t" />，正族线上的点转到了 <Katex tex="\theta+\arctan t" />，反族线上的点转到了 <Katex tex="\varphi-\arctan t" />，这是由水平坐标 <Katex tex="(1,\pm t)" /> 读出的。两条同族线的方位角差始终不变，因此不会相遇，而且它们的上升方向不同。对于两条异族线，令方位角相同，得到交点的高度 <Katex tex="t=\tan((\varphi-\theta)/2)" />。</p>
    <p>上式有一个值得留意的例外：当两个起点在腰圆上相对，半角是直角，就没有有限交点。例如，把 <Katex tex="g_-" /> 绕轴转半圈得 <Katex tex="(-1,t,t)" />，它与 <Katex tex="g_+" /> 平行。原文第 8 段的“相交”在射影空间中包括这个无穷远交点。后面先选交点都在有限处的一般位置。</p>

    <h3 class="sec" id="d6-hyperboloid">没有锥顶，为什么还能用切球找焦点？</h3>
    <p>图 D7b 的距离证明只用到了两件事：从同一点向球引切线段等长，两切触圆在母线上截出的线段等长。单叶旋转双曲面也具备这两条性质。以刚才的模型为例，在轴上取球心 <Katex tex="O_s=(0,0,s)" />，它到母线 <Katex tex="g_+" /> 上一点的距离平方为</p>
    <Katex tex="1+t^2+(t-s)^2=2(t-s/2)^2+1+s^2/2." display />
    <p>最短距离在 <Katex tex="t=s/2" /> 处取得。以这段距离为半径作球，它与母线相切；绕轴旋转后，切点扫出高度为 <Katex tex="s/2" /> 的切触圆。换一个球心就得到另一圈。由于旋转保持长度，两圈在各条同族母线上截出的长度相同。</p>
    <p><strong>从曲面到截线（原文第 10–11 段）。</strong>取两个这样的球和它们的一个公切平面，切点为 <Katex tex="F_1,F_2" />。在所得非退化截线上取一点 <Katex tex="P" />，沿过它的一条母线找到两个球的切点 <Katex tex="T_1,T_2" />。这时可以逐项复用图 D7b 的等长关系。<Katex tex="P" /> 在两切点之间时，<Katex tex="PF_1+PF_2=T_1T_2" />；在区间外时，<Katex tex="|PF_1-PF_2|=T_1T_2" />。英译本第 10 段把两种情形都印成了减号，可用三点的次序核对。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf#page=2">原文第 4–11 段</a></p>
    <p>一个有限切球的抛物线情形也能在这个模型上算出来。用平面 <Katex tex="z=x+1" /> 去截，代入曲面得 <Katex tex="y^2=2(x+1)" />。交线顶点是 <Katex tex="(-1,0,0)" />。沿截面内的轴前进时，<Katex tex="x,z" /> 的增量相等，所以从顶点量起的有向轴坐标是 <Katex tex="u=\sqrt2(x+1)" />。在截面本身的直角坐标中，方程就是 <Katex tex="y^2=\sqrt2\,u" />。用上式的球半径与球心到平面的距离比较，<Katex tex="1+s^2/2=(s-1)^2/2" /> 只有一解 <Katex tex="s=-1/2" />，确实只剩一个切球。</p>
    <p><strong>从截线造回曲面（原文第 12 段）。</strong>以给定椭圆为例，过长轴一端引一条离开纸面的斜线。在两个焦点处各放一个与纸面相切、也与斜线相切的球，选取使斜线与两球心连线异面的构形。以两球心连线为轴旋转斜线，便得到同时与两球相切的旋转双曲面。它截纸面所得的曲线有给定的两个焦点，又通过给定的长轴端点，因而恢复了原椭圆。原文还讨论了把一个焦点移远的极限；按本书的定义，抛物线的无量纲离心率是 <Katex tex="e=1" />。</p>
    <p>另两类曲线也可以直接造出来。给定双曲线 <Katex tex="X^2/a^2-Y^2/b^2=1" />，只需绕虚轴 <Katex tex="Y" /> 旋转，得到 <Katex tex="(X^2+Z^2)/a^2-Y^2/b^2=1" />，再取 <Katex tex="Z=0" /> 就回到原曲线。给定抛物线 <Katex tex="Y^2=2pX" />，将刚才产生 <Katex tex="y^2=\sqrt2\,u" /> 的曲面和截面一同放大或缩小 <Katex tex="\sqrt2\,p" /> 倍，再把顶点和轴对齐，即得到指定的抛物线。这两个计算给出了第 12 段结论的坐标验证。</p>
    <p>第 12 段末尾还给出一种<strong>从锥顶找焦点</strong>的构造。在两个焦点均有限的一般构形中，取一个与双曲面相切、又被截平面切开的球，并作过原截线且与此球相切的两个直圆锥。取球上垂直于截平面的直径的一个端点 <Katex tex="N" />，两锥顶分别与 <Katex tex="N" /> 连线，和截平面的交点就是两焦点。可以用位似理解这个步骤：以一个锥顶为位似中心，把球在 <Katex tex="N" /> 处的切平面移到与它平行的截平面，球仍与同一个锥面相切；<Katex tex="N" /> 的像恰是新球接触截平面的焦点。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf#page=3">原文第 12 段及其推广</a></p>

    <h3 class="sec" id="d6-hexagon">六条母线、九个交点：怎样读空间六边形？</h3>
    <p>现在保留双曲面，把球暂时移开。选三条正族母线 <Katex tex="d_1,d_2,d_3" /> 和三条反族母线 <Katex tex="i_1,i_2,i_3" />。下表中每格是行、列两条母线的交点。按 <Katex tex="V_1,V_2,\ldots,V_6,V_1" /> 连起来，每走一步都沿一条母线，得到一个通常不在同一平面内的六边形。余下的三个交点记作 <Katex tex="K_1,K_2,K_3" />。</p>
    <table class="incidence"><caption>同一行的三个点在同一条正族母线上，同一列的三个点在同一条反族母线上</caption>
      <thead><tr><th scope="col">母线</th><th scope="col"><Katex tex="i_1" /></th><th scope="col"><Katex tex="i_2" /></th><th scope="col"><Katex tex="i_3" /></th></tr></thead>
      <tbody>
        <tr><th scope="row"><Katex tex="d_1" /></th><td><Katex tex="V_1" /></td><td class="opposite"><Katex tex="K_1" /></td><td><Katex tex="V_6" /></td></tr>
        <tr><th scope="row"><Katex tex="d_2" /></th><td><Katex tex="V_2" /></td><td><Katex tex="V_3" /></td><td class="opposite"><Katex tex="K_2" /></td></tr>
        <tr><th scope="row"><Katex tex="d_3" /></th><td class="opposite"><Katex tex="K_3" /></td><td><Katex tex="V_4" /></td><td><Katex tex="V_5" /></td></tr>
      </tbody>
    </table>
    <p>六边形的每个顶点都有两条邻边，它们张成一个平面，记作 <Katex tex="\tau_j" />。例如 <Katex tex="\tau_1" /> 由 <Katex tex="d_1,i_1" /> 张成，也是双曲面在 <Katex tex="V_1" /> 处的切平面。现在把编号相差三的两个顶点配成一对，分别来看它们的平面与连线。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf#page=3">原文第 13–15 段</a></p>

    <h3 class="sec" id="d6-pascal">用平面去截：Pascal 的三个点为什么共线？</h3>
    <p>先看一对相对顶点 <Katex tex="V_1,V_4" />。平面 <Katex tex="\tau_1" /> 含有表中第一行和第一列，平面 <Katex tex="\tau_4" /> 含有第三行和第二列。因此 <Katex tex="K_1,K_3" /> 都在这两个平面内，它们的连线就是两平面的交线。同样读出其余两对：</p>
    <div class="plane-intersections">
      <Katex tex="\tau_1\cap\tau_4=K_1K_3" />
      <Katex tex="\tau_2\cap\tau_5=K_3K_2" />
      <Katex tex="\tau_3\cap\tau_6=K_2K_1" />
    </div>
    <p>这三条交线是三角形 <Katex tex="K_1K_2K_3" /> 的三条边，因而在同一平面 <Katex tex="\Omega" /> 内。再用一个平面 <Katex tex="\Pi" /> 截双曲面。每条选定母线在 <Katex tex="\Pi" /> 上留下一个点，相邻两条母线的两个截点都在相应的 <Katex tex="\tau_j" /> 中，所以平面六边形的第 <Katex tex="j" /> 条边就是 <Katex tex="\Pi\cap\tau_j" />。一对对边的交点同时在 <Katex tex="\Pi" /> 中，也在上面列出的那条空间交线上。三对对边因此给出三个点，全部落在 <Katex tex="\Pi\cap\Omega" /> 这条直线上。</p>
    <p>为什么这就证明了<strong>任意内接六边形</strong>的情形？先用第 12 段让双曲面通过给定圆锥曲线，再按六个给定点的次序，交替选取过它们的正、反族母线，就还原了上面的构造。原文第 17 段强调，最后这步只用到点、线、面的相交关系。可以在专题的图 9 中移动六个顶点，核对这条交线的平面结论。<router-link to="/conics/ch6">查看 Pascal 与 Brianchon 交互构图</router-link></p>

    <h3 class="sec" id="d6-brianchon">从切锥顶点看：Brianchon 的三条线为什么共点？</h3>
    <p>回到同一张九交点表。把每个 <Katex tex="K_j" /> 所在的行、列看成两条直线，它们张成平面 <Katex tex="\sigma_j" />。例如 <Katex tex="\sigma_1" /> 含第一行与第二列，<Katex tex="\sigma_3" /> 含第三行与第一列，两者都含 <Katex tex="V_1,V_4" />。这一次，两两相交得到的是空间六边形的三条主对角线：</p>
    <div class="plane-intersections">
      <Katex tex="\sigma_1\cap\sigma_3=V_1V_4" />
      <Katex tex="\sigma_3\cap\sigma_2=V_2V_5" />
      <Katex tex="\sigma_2\cap\sigma_1=V_3V_6" />
    </div>
    <p>在一般位置，这三个平面像一个三面角的三个面，有同一个顶点 <Katex tex="Q" />。三条主对角线就是三面角的棱，所以都经过 <Katex tex="Q" />。这是空间里的共点，还要说明它为什么会变成平面<strong>外切</strong>六边形的共点。</p>
    <p>沿截线给双曲面作切锥，以锥顶 <Katex tex="E" /> 为视点，把空间图形投影到截平面 <Katex tex="\Pi" />。设某条母线在 <Katex tex="M" /> 处穿过 <Katex tex="\Pi" />。双曲面在 <Katex tex="M" /> 处的切平面同时含有这条母线和切锥的母线 <Katex tex="EM" />。因此，从 <Katex tex="E" /> 看过去，整条母线的影像是切平面与 <Katex tex="\Pi" /> 的交线，恰好是截线在 <Katex tex="M" /> 处的<strong>切线</strong>。</p>
    <p>例如，用平面 <Katex tex="z=1" /> 截模型 <Katex tex="x^2+y^2-z^2=1" />，截线是半径为 <Katex tex="\sqrt2" /> 的圆。圆上一点 <Katex tex="M=(x_0,y_0,1)" /> 处的曲面切平面是 <Katex tex="x_0 x+y_0 y-z=1" />。无论取圆上哪一点，这个平面都经过同一个视点 <Katex tex="E=(0,0,-1)" />；令 <Katex tex="z=1" /> 又得到圆在 <Katex tex="M" /> 处的切线 <Katex tex="x_0 x+y_0 y=2" />。于是从这个视点看，穿过圆上各点的母线正好投成各点的切线。</p>
    <p>这样，六条空间母线投成六条切线，相邻母线的交点投成外切六边形的顶点，三条空间主对角线投成它的三条主对角线。由于原来的三线都经过 <Katex tex="Q" />，它们的影像也都经过同一个像点。这就是 Brianchon 定理。若遇到平行线或无穷远视点，可在射影平面中理解，也可从一般位置取极限。<a href="https://personal.math.ubc.ca/~cass/courses/java/pascal/dandelin.pdf#page=4">原文第 18–20 段</a></p>
  </ChPage>
</template>
<script setup>
import { ref } from 'vue';
import ChPage from '../../../components/ChPage.vue';
import ConicFigure from '../../../components/ConicFigure.vue';
import Katex from '../../../components/Katex.vue';
import { createCutBoard, createSphereBoard } from '../../../boards/conics/definitions/dandelin.js';
import { DEF_CHAPTERS } from './defnav.js';

const sphereCurve = ref('椭圆');
const sphereBranch = ref(1);
function mountSphereBoard(root) {
  return createSphereBoard(root, (curve, branch) => {
    sphereCurve.value = curve;
    sphereBranch.value = branch;
  });
}
</script>

<style scoped>
.plane-intersections { display: flex; justify-content: center; flex-wrap: wrap; gap: .35em 1.5em; margin: .8em 0; }
.incidence caption { text-align: left; color: var(--mut); padding-bottom: .5em; }
.incidence :is(th, td) { text-align: center; }
.incidence .opposite { color: var(--blue); background: color-mix(in srgb, var(--blue) 9%, transparent); }
</style>
