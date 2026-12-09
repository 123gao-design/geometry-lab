import { mountAnalytic } from './analyticScene.js';
import { focal, crossing } from './focalFigures.js';
import { contactChord, chordDirection } from './chordFigures.js';

const focalIds=[2,5,7,8,9,10,15,16,38];
const crossingIds=[11,12,13,14,17,18,21,35,37];
const centralOnly=[20,24,25,32,33,37,38];
export const figureKinds=id=>centralOnly.includes(id)?[0,1]:[0,1,2];

function legend(id,kind) {
  const guide=name=>['guide',name,'dashed'];
  const accent=(name,dashed=true)=>['violet',name,dashed?'dashed':'solid'];
  const mint=name=>['mint',name];
  const gold=name=>['gold',name];
  const keys={
    2:[mint('切线 $PQ$'),guide('垂线 $FQ$'),gold('$Q$ 的极线 $FP$'),accent('准线')],
    5:[mint('焦点弦'),accent('直径圆与准线')],7:[gold('$|FA|$'),accent('$|FB|$',false)],
    8:[mint('正交弦'),accent('中点连线',false)],9:[mint('焦点弦'),accent('中垂线')],
    10:[guide('投影线'),accent('过定点的连线',false)],
    11:[guide('顶点连线'),accent('极线')],12:[gold('观察方向'),accent('准线')],
    13:[mint('两条割线'),guide('交叉边'),accent('极线')],
    14:[mint('两条焦点弦'),gold('角平分方向')],15:[mint('焦点弦'),accent('横截线')],
    16:kind===2?[mint('焦点弦'),accent('准线')]:[mint('第一条弦'),guide('第二条弦')],
    17:[guide('$AC,BD$'),accent('横截线')],18:[guide('$AD,BC$'),accent('横截线')],
    19:[mint('两条切线段'),accent('切点弦',false)],20:[gold('端点切线'),accent('切点弦',false)],
    21:[gold('垂足到弦端的连线'),accent('极线')],23:[mint('两条割线'),accent('第二交点连线',false)],
    24:[mint('弦'),accent('中心与中点的连线')],25:[mint('切点半径'),accent('切线',false)],
    26:[mint('弦'),accent('中垂线')],27:[mint('平行弦'),accent('可达中点')],
    28:kind===0?[guide('候选椭圆'),accent('可达中点')]:[mint('割线'),accent('可达中点')],
    29:[mint('过定点的弦'),['guide','从 $Q$ 到弦端']],
    30:[gold('原切线'),accent('第二交点连线',false)],31:[mint('直角边'),accent('斜边所在直线',false)],
    32:[mint('直角边'),gold('斜边上的高'),accent('垂足所在圆')],
    33:[guide('直径'),mint('$DP$'),accent('$D′P$',false)],34:[mint('竖弦'),accent('交点轨迹')],
    35:[gold('观察线'),accent('极线')],37:[guide('反射连线'),accent('过定点的直线',false)],
    38:kind===1?[accent('辅助圆与准线'),gold('可达部分')]:[accent('辅助圆与准线'),guide('圆的切线')],
  };
  return [['blue','圆锥曲线'],...keys[id]];
}

const captions={
  2:'拖动切点 $P$，比较 $Q$ 与准线的横坐标。沿 $FP$ 找它与准线的交点 $R$，观察 $F,Q,R$ 各自的极线。画板用中心坐标（抛物线用顶点坐标），极点极线证明改以 $F$ 为原点。',
  5:'以动弦 $AB$ 为直径作圆，$M$ 是圆心，$H$ 是它在准线上的垂足。比较 $|MH|$ 与半径。',
  7:'沿曲线拖动 $A$，弦始终经过 $F$。分别量取 $|FA|,|FB|$ 后计算普通长度的倒数和。',
  8:'以 $F$ 为原点、朝准线为横轴正向。弦 $AB,CD$ 正交，$M,N$ 分别是它们的中点。转动弦，观察直线 $MN$ 与焦轴相交的位置。',
  9:'在中点 $M$ 处作弦的垂线，交焦轴于 $X$。转动弦，比较 $|XF|$ 与整条弦的长度。',
  10:'过 $A$ 向准线作垂线得到 $A′$，连接 $BA′$。$D$ 是焦轴与准线的交点，$K$ 平分 $FD$。',
  11:'跟随 $A$ 找到截点 $N$，再从 $N$ 看另一端 $B$；交换弦端便得到 $M$。抛物线中，过无穷远顶点的连线画成水平线。',
  12:'分别从焦点连至准线上的 $N,M$。两方向的单位向量点积为零，表示夹角是直角。',
  13:'两弦交于固定点 $T$，两组交叉边分别相交于 $U,V$。比较两点横坐标，看极线如何由 $T$ 确定。',
  14:'转动经过 $F$ 的第一条弦，两组交叉边确定 $U,V$。从 $F$ 观察两个交叉方向与原弦的夹角。',
  15:'焦点弦交横截线于 $M$。转动弦，比较普通长度比之和与有向比之和，观察 $M$ 何时越过弦端。',
  16:'椭圆与双曲线中，分别沿 $AF_1,AF_2$ 寻找第二交点 $B,C$。抛物线中，$P$ 是焦点弦所在直线与准线的交点。',
  17:'取 $AC,BD$ 这组交叉边，与过 $T$ 的横截线交于 $N,M$。比较 $|TN|$ 和 $|TM|$。',
  18:'将交叉边换成 $AD,BC$，再找横截点 $N,M$。比较同一组内的两段长度。',
  19:'拖动 $P$，使切点 $A,B$ 移动。观察极线与直径或轴平行线的交点 $Q$，比较 $|QA|,|QB|$。',
  20:'直径 $OP$ 在 $N$ 处交曲线。比较 $N$ 处切线与切点弦 $AB$ 的方向。',
  21:'$S$ 是 $T$ 在极线上的垂足。从 $S$ 看两弦端，比较 $SA,SB$ 与 $ST$ 的较小夹角。',
  23:'固定曲线上的 $P$，拖动方向点 $R$。两条斜率相反的直线各有一个已知交点 $P$，只连接它们的第二交点。',
  24:'拖动 $A$ 平移弦 $AB$，连接中心 $O$ 和中点 $M$，比较两条直线的斜率。',
  25:'让切点 $P$ 沿曲线移动，同时观察切线和直线 $OP$ 的方向。',
  26:'作 $AB$ 的中垂线交焦轴于 $X$。读出 $M$ 和 $X$ 的横坐标，对照证明中的范围。',
  27:'保持弦方向不变，拖动弦端 $A$。中点 $M$ 沿紫色轨迹移动；退化弦的中点只作为边界。',
  28:'固定 $T$，拖动 $A$ 转动实弦。$M$ 是实际中点，紫色轨迹表示实弦可达的中点。',
  29:'弦过轴上定点 $N$。从计算所得的 $Q$ 向两端连线，比较点积与理论定值。',
  30:'动弦 $AB$ 经过切段 $PD$ 的中点 $M$。沿 $PA,PB$ 找到第二交点 $A′,B′$，比较新弦与切线。',
  31:'固定直角顶点 $A$，拖动 $R$ 转动两条直角边。$K$ 是斜边上的定点，$M$ 是当下的斜边中点。',
  32:'让垂足 $K$ 在圆上移动，过 $K$ 作垂直于 $OK$ 的直线，反作斜边 $AB$，核验 $OA$ 与 $OB$ 正交。',
  33:'固定直径 $DD′$，从动点 $P$ 连向两端，观察两条直线的斜率积。',
  34:'分别从竖弦上下端 $A,B$ 连向两个顶点，记交点为 $P=(X,Y)$。抛物线的第二条连线平行于轴。',
  35:'$P$ 取在 $T$ 的极线上。从 $P$ 分别连向 $A,T,B$，比较两端斜率的均值与中间斜率。',
  37:'把 $A$ 关于焦轴反射到 $A′$，作直线 $A′B$ 交焦轴于 $P$。图下读数使用普通长度。',
  38:'在半径为 $a$ 的辅助圆上拖动 $Q$。从中心 $O$ 向直线 $F_1Q$ 作垂线，垂足为 $H$；$OH$ 与圆在 $Q$ 处的切线交于 $P$。',
};
export function lectureFigure(entry,kind) {
  const id=entry.id;
  const draw=focalIds.includes(id)?focal:crossingIds.includes(id)?crossing:[19,20,30].includes(id)?contactChord:chordDirection;
  return {title:entry.title,caption:captions[id],legend:legend(id,kind),
    factory:root=>mountAnalytic(root,id,kind,draw)};
}
