// 轻量 SVG 例图在桌面离线模式和打印时也可阅读。
import { defineComponent, h } from 'vue';
import { days, loans, samples, counts, categories, categories2, candle, pairs, stages, flows, leaves, boxes, weekly } from './examples.js';

import { studyRecords, week, slots, heat, heatMax, heatFill, hourBins, scoreBins, frequencyGrid, sleepGroup } from './spatial-data.js';

const colors = ['var(--blue)','var(--cyan)','var(--orange)','var(--purple)'];
const ink = 'var(--ink)', muted = 'var(--mut)', rule = 'var(--line)';
const rect = (x,y,width,height,fill,attrs={}) => h('rect',{x,y,width,height,fill,...attrs});
const line = (x1,y1,x2,y2,stroke=rule,width=1) => h('line',{x1,y1,x2,y2,stroke,'stroke-width':width});
const path = (d,fill,stroke='none',width=1) => h('path',{d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round'});
const circle = (cx,cy,r,fill,attrs={}) => h('circle',{cx,cy,r,fill,...attrs});
const label = (x,y,content,anchor='middle',size=14,fill=ink) => h('text',{x,y,'text-anchor':anchor,style:{fontSize:size+'px',fill}},String(content));
const mark = (title,...children) => h('g',{},[h('title',title),...children]);
const xy = (cx,cy,r,a) => [cx+r*Math.sin(a),cy-r*Math.cos(a)];
const tau = 2*Math.PI;
function sector(cx,cy,outer,inner,a,b) {
  const p=xy(cx,cy,outer,a),q=xy(cx,cy,outer,b),large=b-a>Math.PI?1:0;
  const edge=`M${p} A${outer},${outer} 0 ${large},1 ${q}`;
  return inner ? `${edge} L${xy(cx,cy,inner,b)} A${inner},${inner} 0 ${large},0 ${xy(cx,cy,inner,a)} Z` : `${edge} L${cx},${cy} Z`;
}
function axes(ticks,max,x0=48,x1=480,y0=216,y1=36) {
  return ticks.flatMap(v=>{
    const y=y0-(y0-y1)*v/max;
    return [line(x0,y,x1,y),label(x0-7,y+4,v,'end',12,muted)];
  });
}
function series(type,values=loans,names=days) {
  const tiny=type.startsWith('Tiny'), x=i=>66+i*97, y=v=>212-6*v;
  const bars=['Column','TinyColumn','DualAxes'].includes(type);
  const nodes=tiny?[]:axes([0,10,20,30],30,44,476,212,32);
  const pts=values.map((v,i)=>[x(i),y(v)]);
  if(bars) values.forEach((v,i)=>nodes.push(mark(`${names[i]} · ${v}`,rect(x(i)-24,y(v),48,212-y(v),colors[0],{rx:3}))));
  else {
    const curve='M'+pts.join(' L');
    if(type.endsWith('Area'))nodes.push(path(curve+` L${x(values.length-1)},212 L${x(0)},212 Z`,'color-mix(in srgb, var(--blue) 28%, transparent)'));
    nodes.push(path(curve,'none',colors[0],3));
    pts.forEach(([px,py],i)=>nodes.push(mark(`${names[i]} · ${values[i]} 册`,circle(px,py,4,colors[0]))));
  }
  if(!tiny)names.forEach((s,i)=>nodes.push(label(x(i),234,s)));
  if(type==='DualAxes'){
    const points=pairs.map((r,i)=>[x(i),212-1.8*r.到馆率]);
    nodes.push(path('M'+points.join(' L'),'none',colors[2],3));
    points.forEach(([px,py],i)=>nodes.push(mark(`到馆率 ${pairs[i].到馆率}%`,circle(px,py,4,colors[2]))));
    [0,50,100].forEach(v=>nodes.push(label(480,216-1.8*v,v+'%','start',11,colors[2])));
    nodes.push(label(46,22,'借阅量（册）','start',13,colors[0]),label(477,22,'到馆率','end',13,colors[2]));
  }else if(!tiny)nodes.push(label(44,21,'借阅量（册）','start',13,muted));
  return nodes;
}
function comparison(type){
  if(type==='Bar')return surveyBars();
  if(type==='Column')return [label(42,22,'人数','start'),...axes([0,10,20,30,40],40),...counts.flatMap((v,i)=>[
    rect(76+103*i,216-v*4.5,48,v*4.5,colors[i],{rx:3}),label(100+103*i,236,categories[i]),label(100+103*i,210-v*4.5,v)])];
  if(type==='BidirectionalBar')return [label(145,24,'甲班（人）'),label(370,24,'乙班（人）'),...categories2.flatMap((d,i)=>{
    const y=48+48*i;return [rect(236-d.甲班*4,y,d.甲班*4,18,colors[0]),rect(272,y,d.乙班*4,18,colors[2]),
      label(254,y+14,d.类别,'middle',12),label(228-d.甲班*4,y+14,d.甲班,'end'),label(280+d.乙班*4,y+14,d.乙班,'start')];})];
  if(type==='Stock'){
    const y=v=>218-(v-8)*16;
    return [label(45,20,'价格（元）','start'),...[8,12,16,20].flatMap(v=>[line(44,y(v),480,y(v)),label(35,y(v)+4,v,'end',12)]),
      ...candle.flatMap((d,i)=>{const x=85+i*88,color=d.收盘>d.开盘?colors[0]:colors[2];return [mark(`开 ${d.开盘}，收 ${d.收盘}，高 ${d.最高}，低 ${d.最低}`,
        line(x,y(d.最高),x,y(d.最低),color,2),rect(x-16,y(Math.max(d.开盘,d.收盘)),32,16*Math.abs(d.开盘-d.收盘),color)),label(x,239,d.日期)];})];
  }
  let sum=0;
  return [...axes([0,20,40,60],60),...[...weekly,{项目:'期末',变动:54}].flatMap((d,i)=>{
    const start=i===4?0:sum,end=start+d.变动,x=64+85*i;sum=end;
    return [rect(x,216-3*Math.max(start,end),52,3*Math.abs(end-start),i===4?colors[1]:d.变动<0?colors[2]:colors[0]),
      label(x+26,210-3*Math.max(start,end),(i>0&&i<4&&d.变动>0?'+':'')+d.变动),label(x+26,237,d.项目),
      i<4?line(x+52,216-3*end,x+85,216-3*end,muted):null];})];
}
function surveyBars(){
  return counts.flatMap((v,i)=>[label(90,55+i*51,categories[i],'end'),rect(104,38+i*51,7.7*v,23,colors[i],{rx:3}),label(112+7.7*v,55+i*51,v+' 人','start')]);
}
function distributions(type){
  if (type === 'Scatter' || type === 'GroupedScatter') {
    const grouped = type === 'GroupedScatter';
    const x = hours => 48 + hours * 69;
    const y = value => 248 - (value - 40) * 3.5;
    return [
      label(48, 20, '测验分数', 'start'),
      ...(grouped ? [circle(208, 15, 3.7, colors[0]), label(217, 20, '睡眠不足 7 小时', 'start', 12),
        circle(355, 15, 3.7, colors[2]), label(364, 20, '睡眠至少 7 小时', 'start', 12)] : []),
      ...[40, 50, 60, 70, 80, 90, 100].flatMap(v => [
        line(48, y(v), 489, y(v)), label(40, y(v) + 4, v, 'end', 12, muted),
      ]),
      ...[0, 1, 2, 3, 4, 5, 6].map(v => label(x(v), 268, v)),
      label(485, 292, '练习时间（小时）', 'end'),
      ...studyRecords.map(d => mark(`学生 ${d.编号} · ${d.小时} 小时 · ${d.分数} 分${grouped ? " · " + sleepGroup(d) : ""}`,
        circle(x(d.小时), y(d.分数), 3.7, grouped && d.睡眠时长 >= 7 ? colors[2] : colors[0], { opacity: 0.86 }))),
    ];
  }
  if (type === 'Heatmap' || type === 'BinnedHeatmap') {
    const binned = type === 'BinnedHeatmap';
    const columns = binned ? hourBins : week, rows = binned ? scoreBins.slice().reverse() : slots;
    const data = binned ? frequencyGrid : heat;
    const colKey = binned ? '练习区间' : '日期', rowKey = binned ? '分数段' : '时段';
    const max = binned ? Math.max(...data.map(d => d.人数)) : heatMax;
    const left = 62, top = 29, cellWidth = 434 / columns.length, cellHeight = 208 / rows.length;
    return [
      ...data.map(d => {
        const x = left + columns.indexOf(d[colKey]) * cellWidth;
        const y = top + rows.indexOf(d[rowKey]) * cellHeight;
        return mark(`${d[colKey]} ${d[rowKey]} · ${d.人数} 人`,
          rect(x, y, cellWidth - 2, cellHeight - 2, heatFill(d.人数, max), { rx: 3 }),
          label(x + cellWidth / 2, y + cellHeight/2 + 4, d.人数, 'middle', 12, d.人数 > max * .65 ? 'var(--bg2)' : ink));
      }),
      ...(binned ? [label(left, 19, '测验分数', 'start', 12), label(495, 277, '练习（小时）', 'end', 11)] : []),
      ...rows.map((slot, i) => label(left - 8, top + (i + .5) * cellHeight + 4, slot, 'end', 12)),
      ...columns.map((day, i) => label(left + (i + .5) * cellWidth, 256, day, 'middle', 13)),
      label(64, 286, binned ? '学生人数' : '到访人数', 'start', 12),
      ...[0, .25, .5, .75, 1].map(f => Math.round(f * max)).flatMap((v, i) => [
        rect(142 + i * 65, 275, 17, 12, heatFill(v, max), { rx: 2 }),
        label(165 + i * 65, 286, v, 'start', 12),
      ]),
    ];
  }
  if(type==='Histogram'){
    const bins=[10,15,20,25,30].map(lo=>samples.flat().filter(v=>v>=lo&&v<lo+5).length);
    return [label(48,21,'人数','start'),...axes([0,2,4,6,8,10],10),...bins.map((v,i)=>mark(`[${10+i*5}, ${15+i*5}) · ${v} 人`,rect(56+83*i,216-18*v,82,18*v,colors[0]),label(97+83*i,210-18*v,v))),
      ...[10,15,20,25,30,35].map((v,i)=>label(56+83*i,235,v)),label(476,254,'用时（分钟）','end')];
  }
  const y=v=>215-v*5;
  return [label(40,19,'用时（分钟）','start'),...axes([0,10,20,30],36,48,480,215,35),...samples.flatMap((data,i)=>{
    const x=160+214*i,col=colors[i], [lo,q1,median,q3,hi]=boxes[i].五数;
    const marks=[label(x,239,boxes[i].班级)];
    if(type==='Violin'){
      const density=v=>data.reduce((sum,s)=>sum+Math.exp(-.5*((v-s)/2)**2),0);
      const domain=Array.from({length:57},(_,j)=>6+j*.5), widths=domain.map(v=>density(v)*9);
      const a=domain.map((v,j)=>[x-widths[j],y(v)]),b=domain.map((v,j)=>[x+widths[j],y(v)]).reverse();
      marks.push(path('M'+[...a,...b].join(' L')+' Z','color-mix(in srgb, '+col+' 30%, transparent)',col,1.5),line(x-9,y(median),x+9,y(median),ink,2));
    }else marks.push(line(x,y(lo),x,y(hi),col,2),line(x-14,y(lo),x+14,y(lo),col,2),line(x-14,y(hi),x+14,y(hi),col,2),
      rect(x-38,y(q3),76,y(q1)-y(q3),col,{rx:2}),line(x-38,y(median),x+38,y(median),'var(--bg)',3));
    return marks;
  })];
}
function radial(type){
  const cx=254,cy=129,R=86;
  if(type==='RadialBar')return counts.flatMap((v,i)=>{
    const r=100-20*i,a=0,b=1.5*Math.PI*v/40;
    return [path(sector(cx,cy,r,r-12,a,1.5*Math.PI),rule),path(sector(cx,cy,r,r-12,a,b),colors[i]),label(cx-5,cy-r+10,categories[i]+' '+v,'end',12)];});
  if(type==='Radar'){
    const pts=(ratio)=>counts.map((v,i)=>xy(cx,cy,R*ratio(i,v),tau*i/4));
    return [...[.25,.5,.75,1].map(n=>path('M'+pts(()=>n).join(' L')+' Z','none',muted,.6)),
      ...pts(()=>1).map(([x,y])=>line(cx,cy,x,y)),path('M'+pts((_,v)=>v/40).join(' L')+' Z','color-mix(in srgb, var(--blue) 27%, transparent)',colors[0],2),
      ...pts(()=>1.27).map(([x,y],i)=>label(x,y+4,`${categories[i]} ${counts[i]}`))];
  }
  let a=0;
  return counts.flatMap((v,i)=>{
    const b=a+(type==='Pie'?v/100:.25)*tau,r=type==='Pie'?R:R*v/40;
    const wedge=path(sector(cx,cy,r,0,a,b),colors[i]);
    const [x,y]=xy(cx,cy,R+24,(a+b)/2);a=b;
    return [wedge,label(x,y+4,categories[i]+(type==='Pie'?v+'%':' '+v),'middle',13)];
  });
}
function hierarchy(type){
  const values=leaves.map(d=>d.册数);
  if(type==='Sunburst'){
    let a=0;const parts=values.map((v,i)=>{const b=a+tau*v/100;const [x,y]=xy(255,128,89,(a+b)/2);const shape=path(sector(255,128,110,62,a,b),colors[i]);a=b;return [shape,label(x,y+4,leaves[i].书类,'middle',12,'var(--bg)')];});
    return [path(sector(255,128,60,22,0,.6*tau),colors[0]),path(sector(255,128,60,22,.6*tau,tau),colors[2]),
      ...[.3,.8].map((f,i)=>{const [x,y]=xy(255,128,42,f*tau);return label(x,y+4,i?'其他':'人文','middle',12,'var(--bg)');}),...parts.flat()];
  }
  if(type==='CirclePacking'){
    return [0,1].flatMap(g=>{
      const r1=Math.sqrt(values[2*g])*7.9,r2=Math.sqrt(values[2*g+1])*7.9,cx=g?365:154;
      return [circle(cx,125,r1+r2+5,'none',{stroke:muted}),label(cx,235,g?'其他':'人文'),
        ...[r1,r2].flatMap((r,j)=>{const x=cx+(j?r1:-r2);return [circle(x,125,r,colors[2*g+j]),label(x,131,leaves[g*2+j].书类,'middle',14,'var(--bg)')];})];});
  }
  return [0,1].flatMap(g=>{
    const x=g?288:30,w=g?172:258,total=g?40:60;
    let y=49;
    return [label(x+w/2,33,g?'其他 · 40 册':'人文 · 60 册'),...values.slice(g*2,g*2+2).flatMap((v,j)=>{
      const height=174*v/total,top=y;y+=height;return [rect(x,top,w,height,colors[g*2+j],{stroke:'var(--bg)','stroke-width':2}),label(x+w/2,top+height/2+5,leaves[g*2+j].书类+' '+v,'middle',15,'var(--bg)')];})];});
}
function connections(type){
  if(type==='Sankey'){
    const starts=[36,144],ends=[36,126],nodes=[];
    flows.forEach((d,k)=>{const from=k>>1,to=k%2,w=d.人数*8,a=starts[from],b=ends[to];starts[from]+=w;ends[to]+=w;
      nodes.push(mark(`${d.来源} → ${d.去向} · ${d.人数} 人`,path(`M110,${a} C240,${a} 270,${b} 400,${b} v${w} C270,${b+w} 240,${a+w} 110,${a+w} Z`,colors[from])));});
    return [...nodes,label(99,80,'甲班 10','end'),label(99,190,'乙班 10','end'),label(409,70,'阅读 8','start'),label(409,179,'科学 12','start')];
  }
  const names=['甲班','乙班','阅读','科学'],totals=[10,10,8,12],unit=(tau-.28)/40;
  let a=0;const offsets=[],nodes=[];
  totals.forEach((v,i)=>{const b=a+unit*v;offsets.push(a);nodes.push(path(sector(255,130,96,87,a,b),colors[i]));
    const [x,y]=xy(255,130,115,(a+b)/2);nodes.push(label(x,y+4,names[i]+' '+v));a=b+.07;});
  const bands=flows.map((d,k)=>{
    const src=k>>1,dst=2+k%2,w=d.人数*unit,a=offsets[src],b=offsets[dst];offsets[src]+=w;offsets[dst]+=w;
    const pt=t=>xy(255,130,85,t);
    return mark(`${d.来源} · ${d.去向} · ${d.人数} 人`,h('path',{d:`M${pt(a)} A85,85 0 0,1 ${pt(a+w)} Q255,130 ${pt(b)} A85,85 0 0,1 ${pt(b+w)} Q255,130 ${pt(a)}Z`,fill:colors[src],opacity:.65}));
  });
  return [...bands,...nodes];
}
function goals(type){
  const p=.72;
  if(type==='Liquid'){
    // 将正弦波裁在圆的边界内，水位高度直接编码完成比例。
    const level=216-172*p;
    const wave=Array.from({length:61},(_,i)=>[168+3*i,level+3*Math.sin(i*.24)]);
    return [h('defs',{},[h('clipPath',{id:'atlas-liquid-clip'},[circle(255,130,86,'white')])]),circle(255,130,86,'none',{stroke:colors[0],'stroke-width':3}),
      h('g',{'clip-path':'url(#atlas-liquid-clip)'},[path('M'+wave.join(' L')+' L350,220 H165 Z',colors[0])]),label(255,145,'72%','middle',30,ink)];
  }
  if(type==='Gauge'){
    const a=-Math.PI*.68,span=Math.PI*1.36;
    const end=xy(255,147,79,a+span*p);
    return [...[[0,.6],[.6,.9],[.9,1]].map(([lo,hi],i)=>path(sector(255,147,102,88,a+lo*span,a+hi*span),colors[i])),
      ...[0,.6,.9,1].map(v=>{const [x,y]=xy(255,147,118,a+span*v);return label(x,y+4,v*100+'%','middle',12);}),
      line(255,147,...end,ink,3),circle(255,147,5,ink),label(255,190,'72%','middle',26)];
  }
  if(type==='RingProgress')return [circle(255,127,82,'none',{stroke:rule,'stroke-width':15}),path(sector(255,127,89.5,74.5,0,p*tau),colors[0]),label(255,137,'72%','middle',32)];
  const x=v=>50+4.1*v;
  if(type==='Bullet')return [...[[0,60],[60,90],[90,100]].map(([lo,hi],i)=>rect(x(lo),97,(hi-lo)*4.1,43,colors[0],{opacity:.12+.14*i})),
    rect(50,111,72*4.1,15,colors[0]),line(x(90),90,x(90),150,colors[2],4),label(x(90),78,'目标 90'),label(x(72),172,'实际 72'),
    ...[0,60,100].map(v=>label(x(v),201,v+' 页'))];
  return [rect(50,107,410,26,rule,{rx:10}),rect(50,107,410*p,26,colors[0],{rx:10}),label(255,83,'72 / 100 页','middle',23),label(50,160,'0','start'),label(460,160,'100','end')];
}
function render(type){
  if(['Area','Line','TinyLine','TinyArea','TinyColumn','DualAxes'].includes(type))return series(type);
  if(['Bar','Column','BidirectionalBar','Waterfall','Stock'].includes(type))return comparison(type);
  if(['Pie','Radar','Rose','RadialBar'].includes(type))return radial(type);
  if(['Box','Violin','Histogram','Scatter','Heatmap','GroupedScatter','BinnedHeatmap'].includes(type))return distributions(type);
  if(['Treemap','Sunburst','CirclePacking'].includes(type))return hierarchy(type);
  if(['Sankey','Chord'].includes(type))return connections(type);
  if(['Gauge','Progress','Bullet','Liquid','RingProgress'].includes(type))return goals(type);
  if(type==='Funnel')return stages.flatMap((d,i)=>{
    const w=d.人数*3.6,next=(stages[i+1]?.人数??d.人数)*3.6,y=32+i*62;
    return [path(`M${255-w/2},${y}h${w}L${255+next/2},${y+58}H${255-next/2}Z`,colors[i]),label(255,y+35,d.阶段+' '+d.人数,'middle',17,'var(--bg)')];});
  if(type==='WordCloud')return [[218,105],[320,160],[185,182],[330,70]].map(([x,y],i)=>label(x,y,categories[i],'middle',14+counts[i],colors[i]));
  if(type==='Venn')return [circle(215,124,80,colors[0],{opacity:.46}),circle(304.014,124,Math.sqrt(30/40)*80,colors[2],{opacity:.46}),
    label(186,128,'仅阅读 30'),label(258,129,'10'),label(329,128,'仅音乐 20'),label(255,231,'相交部分 · 同时参加两个社团')];
  if(type==='Facet')return ['甲班','乙班'].flatMap((name,i)=>[label(133+i*248,30,name),h('g',{transform:`translate(${i*248+9} 47) scale(.48 .72)`},[
    ...axes([0,10,20,30],30,44,476,212,32),...pairs.map((d,j)=>rect(52+j*86,212-d[name]*6,52,d[name]*6,colors[i])),
    ...days.map((day,j)=>label(78+j*86,234,day,'middle',18))])]);
  if(type==='Mix')return [label(138,39,'每日借阅（册）'),label(379,39,'阅读偏好（人）'),
    h('g',{transform:'translate(10 61) scale(.48 .64)'},[...axes([0,10,20,30],30,44,476,212,32),...loans.map((v,i)=>rect(52+i*86,212-v*6,52,v*6,colors[0])),...days.map((s,i)=>label(78+i*86,235,s,'middle',19))]),
    h('g',{transform:'translate(201 46) scale(.69)'},radial('Pie'))];
  throw new Error('缺少本地图型 '+type);
}
export default defineComponent({
  name:'LocalChart', props:{example:{type:Object,required:true}},
  setup(props){return ()=>h('svg',{class:['gallery-svg',{'gallery-sparkline':props.example.type.startsWith('Tiny')}],viewBox: ['Scatter', 'Heatmap', 'GroupedScatter', 'BinnedHeatmap'].includes(props.example.type) ? '0 0 520 302' : '0 0 520 260',role:'img','aria-label':props.example.title+'。'+props.example.reading},render(props.example.type));},
});

