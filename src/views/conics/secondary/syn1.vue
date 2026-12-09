<template>
  <ChPage class="conic-secondary-lecture" :cur="1" no="综1" :base="BASE" :chapters="CHAPTERS" :title="CHAPTERS[0]" sub="折叠定圆构造曲线，用反射证明垂足、内心和两焦点到切线的距离关系。"
    :toc="[{ id: 'abstract', t: '摘要' }, { id: 'lecture-notation', t: '本讲符号约定' }, { id: 'discussion', t: '讨论：如何选择消元顺序' }]">
    <TheoremReader :chapter="1">
      <template #notation>
        <p>有心曲线写成 <Katex tex="x^2/a^2+y^2/B=1"/>，椭圆取 <Katex tex="B=b^2"/>，双曲线取 <Katex tex="B=-b^2"/>，均有 <Katex tex="c^2=a^2-B"/>。将坐标竖排成一列称为列向量，本讲用 <Katex tex="|AB|"/> 表示两点间的长度，用 <Katex tex="\overline{AB}"/> 表示指定正向后的有向长度。向量带箭头，矩阵用粗体大写字母。转置是将这一列横着排，记为 <Katex tex="\vec x^{\mathsf T}"/>。记点的坐标列为 <Katex tex="\vec x=(x,y)^{\mathsf T}"/>。坐标下标如 <Katex tex="x_M,y_M"/> 表示点 <Katex tex="M"/> 的横、纵坐标。对角矩阵分别伸缩两个坐标。若 <Katex tex="\mathbf H=\operatorname{diag}(1/a^2,1/B)"/>，则 <Katex tex="\vec x^{\mathsf T}\mathbf H\vec x=x^2/a^2+y^2/B"/>。</p>
      </template>
    </TheoremReader>

    <h3 class="sec" id="discussion">讨论：如何选择消元顺序</h3>
    <p>共线条件先用来选未知数。 第 1 条沿半径设 <Katex tex="\overrightarrow{OX}=t\vec u"/>，第 3 条沿法向设 <Katex tex="\overrightarrow{F_1J}=\lambda\vec n"/>。两式都自动满足一个几何条件，留下的一个标量只须代入另一个方程。</p>
    <p>遇到两个距离，先试作差或配对。 第 6 条把两个距离平方相减，再以已知的和或差拆开乘积。第 22 条先利用反射保持长度，再从两个等距式中消去模平方。第 4 条甚至只需求两个圆心的距离，就能由半径的和差判定相切。</p>
    <p>题目只问切线的性质时，可以先消去切点。 第 36 条把直线方向作为已知量，令交点方程有重根，直接求出截距平方。若把焦点换成焦轴上的其他对称点，证明末尾保留下来的方向项正好说明距离积何时会改变。</p>
  </ChPage>
</template>
<script setup>
import TheoremReader from "./TheoremReader.vue";
import ChPage from "../../../components/ChPage.vue";
import Katex from "../../../components/Katex.vue";
import { BASE, CHAPTERS } from "./synnav.js";
</script>
