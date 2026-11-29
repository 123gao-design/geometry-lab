import { studyRecords, heat, groupedStudy, frequencyGrid, spatialTypes } from './spatial-data.js';
// 每项使用本地示例数据。交互图、离线示意图和数据表共用这些观测值。
export const days = ['周一', '周二', '周三', '周四', '周五'];
export const loans = [12, 18, 15, 24, 21];
export const categories = ['文学', '科学', '历史', '艺术'];
export const counts = [40, 30, 20, 10];
export const survey = categories.map((类别, i) => ({ 类别, 人数: counts[i] }));
export const daily = days.map((日期, i) => ({ 日期, 册数: loans[i] }));
export const samples = [
  [10, 13, 14, 15, 15, 16, 17, 18, 20, 24, 28],
  [12, 16, 18, 19, 20, 21, 21, 23, 26, 28, 32],
];
export const times = samples.flatMap((row, i) => row.map(分钟 => ({ 班级: ['甲班','乙班'][i], 分钟 })));
export const pairs = days.map((日期,i) => ({ 日期, 甲班: loans[i], 乙班: [15,12,19,20,18][i], 到馆率: [60,72,68,84,78][i] }));
export const facetData = pairs.flatMap(d => ['甲班','乙班'].map(班级 => ({ 班级, 日期: d.日期, 册数: d[班级] })));
export const categories2 = survey.map((d,i) => ({ 类别:d.类别, 甲班:d.人数, 乙班:[30,35,15,20][i] }));
export const stages = ['报名','到场','完赛'].map((阶段,i) => ({阶段, 人数:[100,80,60][i]}));
export const flows = [['甲班','阅读',6],['甲班','科学',4],['乙班','阅读',2],['乙班','科学',8]].map(([来源,去向,人数]) => ({来源,去向,人数}));
export const leaves = [{类别:'人文',书类:'文学',册数:40},{类别:'人文',书类:'历史',册数:20},{类别:'其他',书类:'科学',册数:30},{类别:'其他',书类:'艺术',册数:10}];
const tree = { name:'馆藏', children:['人文','其他'].map(name => ({name, children:leaves.filter(d=>d.类别===name).map(d=>({name:d.书类,value:d.册数}))})) };
export const candle = [[10,13,15,9],[13,12,14,11],[12,16,17,11],[16,14,18,13],[14,17,18,13]].map(([开盘,收盘,最高,最低],i)=>({日期:days[i],开盘,收盘,最高,最低}));
export const weekly = [{项目:'期初',变动:40},{项目:'归还',变动:18},{项目:'借出',变动:-12},{项目:'新增',变动:8}];
export const goals = [{项目:'阅读计划',实际:72,目标:90,总页数:100}];
export const sets = [{sets:['阅读'],size:40},{sets:['音乐'],size:30},{sets:['阅读','音乐'],size:10}];
export const boxes = samples.map((s,i)=>({班级:['甲班','乙班'][i],五数:[s[0],(s[2]+s[3])/2,s[5],(s[7]+s[8])/2,s[10]]}));
const options = {
  Line:{data:daily,xField:'日期',yField:'册数'}, Area:{data:daily,xField:'日期',yField:'册数'},
  Column:{data:survey,xField:'类别',yField:'人数'}, Bar:{data:survey,xField:'人数',yField:'类别'},
  TinyLine:{data:loans},TinyArea:{data:loans},TinyColumn:{data:loans},
  Stock:{data:candle,xField:'日期',yField:['开盘','收盘','最高','最低']},
  Waterfall:{data:weekly,xField:'项目',yField:'变动',total:{label:'期末'}},
  BidirectionalBar:{data:categories2,xField:'类别',yField:['甲班','乙班']},
  Radar:{data:survey,xField:'类别',yField:'人数',meta:{人数:{min:0,max:40}}},
  RadialBar:{data:survey,xField:'类别',yField:'人数',maxAngle:270},
  Rose:{data:survey,xField:'类别',yField:'人数',seriesField:'类别'},
  Pie:{data:survey,angleField:'人数',colorField:'类别'},
  Histogram:{data:times,binField:'分钟',binWidth:5},
  Box:{data:boxes,xField:'班级',yField:'五数'},
  Violin:{data:times,xField:'班级',yField:'分钟'},
  Scatter:{data:studyRecords,xField:'小时',yField:'分数',size:4,meta:{小时:{min:0,max:6.5,alias:'练习时间（小时）'},分数:{min:40,max:100}},tooltip:{fields:['编号','小时','分数']}},
  Heatmap:{data:heat,xField:'日期',yField:'时段',colorField:'人数',shape:'square'},
  WordCloud:{data:survey.map(d=>({关键词:d.类别,次数:d.人数})),wordField:'关键词',weightField:'次数',wordStyle:{rotation:0,fontSize:[18,52]}},
  Funnel:{data:stages,xField:'阶段',yField:'人数'},
  Treemap:{data:tree,colorField:'name'},Sunburst:{data:tree},CirclePacking:{data:tree,sizeField:'value',colorField:'name'},
  Sankey:{data:flows,sourceField:'来源',targetField:'去向',weightField:'人数'},
  Chord:{data:flows,sourceField:'来源',targetField:'去向',weightField:'人数'},
  Venn:{data:sets,setsField:'sets',sizeField:'size'},
  Progress:{percent:.72},RingProgress:{percent:.72},Liquid:{percent:.72},
  Gauge:{percent:.72,range:{ticks:[0,.6,.9,1]}},
  Bullet:{data:[{项目:'阅读计划',区间:[60,90,100],实际:[72],目标:90}],xField:'项目',rangeField:'区间',measureField:'实际',targetField:'目标'},
  DualAxes:{data:[daily,pairs],xField:'日期',yField:['册数','到馆率'],meta:{册数:{min:0,max:30},到馆率:{min:0,max:100,alias:'到馆率（%）'}},geometryOptions:[{geometry:'column'},{geometry:'line'}]},
  Facet:{data:facetData,type:'rect',fields:['班级']},
  Mix:{plots:[{type:'column',region:{start:{x:0,y:0},end:{x:.49,y:1}},options:{data:daily,xField:'日期',yField:'册数'}},
    {type:'pie',region:{start:{x:.53,y:0},end:{x:1,y:1}},options:{data:survey,angleField:'人数',colorField:'类别'}}]},
};

options.GroupedScatter = { ...options.Scatter, data: groupedStudy, colorField: '分组',
  tooltip: { fields: ['编号', '小时', '睡眠时长', '分数'] } };
options.BinnedHeatmap = { ...options.Heatmap, data: frequencyGrid, xField: '练习区间', yField: '分数段' };
const engines = { GroupedScatter: 'Scatter', BinnedHeatmap: 'Heatmap' };

const groups = {
  '变化与比较': [
    ['Line','折线图','图书馆一周借阅量','连续记录按时间相连，观察变化方向。','周三从 18 册降到 15 册，随后在周四升至 24 册。'],
    ['Area','面积图','一周借阅量的起伏','从零基线填色，突出量的高低和趋势。','周四达到最高点。各日册数可相加，五天合计 90 册。'],
    ['Column','柱形图','100 人的阅读偏好','比较同口径类别的数量，柱高从零起算。','文学有 40 人，是历史的两倍。'],
    ['Bar','条形图','100 人的阅读偏好','沿共同的水平基线比较长度，适合较长的类别名。','科学比历史多 10 人。'],
    ['BidirectionalBar','对称条形图','两个班的阅读偏好','从中线向两侧读同一类别的两组数量。','科学在甲班为 30 人、乙班为 35 人，两侧都表示正数。'],
    ['Radar','雷达图','四类阅读偏好','各辐射轴使用相同刻度，比较各维度的轮廓。','文学轴最长。调换类别顺序会改变轮廓面积。'],
    ['RadialBar','玉珏图','沿圆弧比较读者人数','从共同起点比较各圈转过的角度。','文学人数最多。跨圈比较时应看角度，外圈半径较大。'],
    ['Stock','K 线图','五日模拟价格（元）','每根蜡烛记录开、收、最高和最低四个值。','周一开盘 10 元、收盘 13 元，上下影线延伸到 15 元和 9 元。'],
    ['Waterfall','瀑布图','书架库存如何变成 54 册','每段从前一步的总量出发，展示增减对结果的贡献。','期初 40 册，加 18、减 12、再加 8，期末为 54 册。'],
  ],
  '分布与关联': [
    ['Histogram','直方图','22 名学生的用时（分钟）','连续数值先分组，相邻柱共享区间边界。本例等组距，纵轴为人数。','本地图每 5 分钟一组。读频率时用该组人数除以 22；组距不等时应比较面积。'],
    ['Box','箱线图','两班的作答用时（分钟）','箱体覆盖中间一半的数据，箱内线是中位数。本例须线取样本极值。','甲班中位数 16 分钟，乙班 21 分钟。箱体长短描述四分位距。'],
    ['Violin','小提琴图','两班作答用时的分布','在同一高度比较轮廓宽度，较宽表示该用时附近样本较密。','甲班集中在 15 至 18 分钟附近。样本较少时轮廓会受平滑设置影响。'],
    ['Scatter','散点图','72 名学生的练习时间与测验分数','每个点保留一个人的两项观测，沿横纵轴读出一对数。','每列是练习时间相同的 6 名学生。顺着横轴能看到总体上升的趋势，沿同一列则能看到同样时长下的分数差异。'],
    ['Heatmap','热力图','图书馆一周的 56 次到访计数','每格记录当天从标注时刻起 30 分钟内的到访人数，沿同一行可以比较不同日期。','工作日的高峰都在 18:00，周末则提前到 14:00。周六 14:00 的 48 人是全周最高值。'],
    ['GroupedScatter','分组散点图','按睡眠时长区分同一批学生','沿用散点图的位置，用两种颜色区分睡眠不足 7 小时和至少 7 小时的学生。','每组各有 36 名学生。在同一练习时长上比较两种颜色的高度，再看两组分布重叠在哪里。'],
    ['BinnedHeatmap','分箱热力图','把 72 个散点按区间计数','横轴每小时分一组，纵轴每 10 分分一组。格内数字表示落在两个区间交集中的人数。','各格人数合计为 72。第一列包含练习半小时和一小时的学生，颜色最浓的格子对应人数最多的组合。'],
    ['Venn','韦恩图','阅读与音乐社团的成员','重叠区表示同时属于两个集合的人。','阅读 40 人，音乐 30 人，两者都有 10 人，至少参加一项的有 60 人。'],
    ['WordCloud','词云图','问卷关键词的出现次数','字号随词频增大，用于快速浏览高频词。','文学出现 40 次、艺术 10 次。精确比较可查数据表。'],
  ],
  '构成与流向': [
    ['Pie','饼图','四类读者的构成','圆心角表示各部分在同一总体中的份额。','文学占 40%，其扇形圆心角为 144°。'],
    ['Rose','玫瑰图','不同阅读类别的人数','本例给每类相同角宽，以扇形半径表示数值。','文学半径是历史的两倍，因此扇形面积约为四倍。'],
    ['Funnel','漏斗图','从报名到完赛','各阶段宽度表示同一批人依次通过流程后的剩余人数。','报名 100 人、到场 80 人、完赛 60 人。到场后的完赛率为 75%。'],
    ['Treemap','矩形树图','两大门类下的馆藏','用嵌套矩形表示从属关系，叶子面积表示册数。','人文有文学 40 册和历史 20 册，合占总面积的 60%。'],
    ['Sunburst','旭日图','从门类到具体书类','从内向外读层级，同一父节点的扇区继续向外细分。','人文扇区向外分成文学和历史，二者数量比为 2∶1。'],
    ['CirclePacking','圆形打包图','馆藏类别的包含关系','小圆位于所属门类的大圆内，比较叶子圆的面积。','文学有 40 册，艺术有 10 册，前者叶子圆的半径是后者的两倍。'],
    ['Sankey','桑基图','两个班流向两个社团','从左向右跟随带状流，带宽表示人数。','甲班 6 人选阅读、4 人选科学，乙班分别为 2 人和 8 人。'],
    ['Chord','弦图','班级与社团间的联系','沿圆周找类别，再沿带状弦追踪配对关系和大小。','乙班与科学社团之间的带最宽，对应 8 人。'],
  ],
  '目标与进度': [
    ['Progress','进度条','百页阅读计划','在固定总量上比较已完成和剩余的长度。','已读 72 页，占全书 72%，还剩 28 页。'],
    ['RingProgress','环形进度图','百页阅读计划','环的整周表示 100%，高亮弧表示完成比例。','高亮弧超过半圈，还未达到四分之三圈。'],
    ['Liquid','水波图','百页阅读计划','容器中的水位编码一个比例。','水位位于 72% 处，波纹只辅助辨认液面。'],
    ['Gauge','仪表盘','百页阅读计划','通过指针看一个指标落在哪个阈值区间。','72% 落在 60% 到 90% 的区间，距离 90% 目标还差 18 个百分点。'],
    ['Bullet','子弹图','进度与阶段目标','背景条给出区间，前景条表示实绩，短线标出目标。','已读 72 页，高于 60 页的阶段线，距 90 页的目标还差 18 页。'],
  ],
  '紧凑与组合': [
    ['TinyLine','迷你折线图','一周借阅走势','在表格或紧凑卡片里用一条小线概括趋势。','周三短暂回落，周四达到局部峰值。'],
    ['TinyArea','迷你面积图','一周借阅走势','用紧凑的填色轮廓概括一组连续观测。','前半周低于后半周，可展开数据查看具体册数。'],
    ['TinyColumn','迷你柱形图','五个独立日期的借阅量','在很小的空间内对比几个离散观测。','五根柱按周一至周五排列，第四根最高。'],
    ['DualAxes','双轴图','借阅量与到馆率','同一日期对齐两个指标，分别按册数和百分比刻度读图。','周四有 24 册、到馆率 84%。两条刻度不同，高度相近不表示数值相等。'],
    ['Facet','分面图','按班级拆开借阅记录','用同一种图和同一把标尺，分别画出各组数据。','甲班峰值在周四，乙班周四也最高，但只有 20 册。'],
    ['Mix','组合图','借阅趋势与读者构成','把回答不同问题的图放在一起，各图保留自己的分母和单位。','左图按日期汇总借阅册数，右图按类别汇总受访人数。'],
  ],
  '三维统计图': [
    ['Scatter3D','三维散点图','练习、睡眠与测验分数','平面散点图中的每名学生再增加一项睡眠记录。旋转点云，可观察在练习时长相同时，分数如何随睡眠时长分布。','底面记录两种时长，高度表示分数。移动样本滑块可核对同一名学生的三个数值。'],
    ['Column3D','三维柱形图','从热力图到一周到访高峰','日期与时刻确定柱子的位置，高度与热力图的颜色表示同一次计数。','从零刻度向上读柱高。周六 14:00 的柱子最高，为 48 人。转动视角可看到被前排遮住的柱子。'],
    ['Surface3D','三维曲面图','金属板上 99 个位置的温度','在连续的空间坐标上采样温度，把相邻测点连成曲面，可以观察热点位置以及温度下降最快的方向。','横向 6 cm、纵向 5 cm 处的测点为 38 ℃。网格交点是模拟测量值，网格之间的表面表示插值估计。'],
  ],
};

export const gallery = Object.entries(groups).flatMap(([group,entries]) =>
  entries.map(([type,name,title,use,reading]) => ({group,type,name,title,use,reading,engine:engines[type] ?? type,options:options[type]})));
export const groupNames = Object.keys(groups);

export function tablesFor(type) {
  if (spatialTypes[type]) return [spatialTypes[type].data];
  if (['TinyLine','TinyArea','TinyColumn'].includes(type)) return [daily];
  if (['Treemap','Sunburst','CirclePacking'].includes(type)) return [leaves];
  if (['Progress','RingProgress','Liquid','Gauge','Bullet'].includes(type)) return [goals];
  if (type==='DualAxes') return [pairs.map(({日期,甲班,到馆率})=>({日期,册数:甲班,'到馆率（%）':到馆率}))];
  if (type==='Mix') return [daily,survey];
  if (type==='Venn') return [sets.map(d=>({社团:d.sets.join(' ∩ '),人数:d.size}))];
  return [options[type].data];
}

