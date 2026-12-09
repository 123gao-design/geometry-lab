// 侧视图：绳不可伸长，岸上定滑轮等效为定点，船的系绳点沿水平线运动。
import { observationPaper, pairedPlots, plotLegend, probe, strokePath } from './motion-display.js';
import { arrow, label, fmt } from '../gfx.js';

export function create(st) {
  let t=0, previous='';
  const reset=()=>{t=0;};
  function frame(dt, skyTime) {
    const {ctx,pal,w,h,params}=st;
    if (!w || !h) return;
    const u=Number(params.u), H=Number(params.H), start=Number(params.gap);
    const key=[u,H,start].join(',');
    if (key!==previous) { previous=key; reset(); }
    const initial=Math.hypot(start,H);
    const end=1.5; // 离岸尚有余地即结束演示，无需在滑轮正下方取极限。
    const T=(initial-Math.hypot(end,H))/u;
    t=(t+dt)%(T+1);
    const time=Math.min(t,T), L=initial-u*time;
    const x=Math.sqrt((L-H)*(L+H));
    const cos=x/L, sin=H/L, v=u/cos, perp=v*sin;
    ctx.clearRect(0,0,w,h); observationPaper(ctx,w,h,pal,true,skyTime);
    const {sceneW,sceneH,chart}=pairedPlots(ctx,w,h,pal,'岸上收绳 · 侧视','船速的两个分量');
    const k=Math.min((sceneW-85)/start,(sceneH-110)/H);
    const dock=40, water=(sceneH+H*k)/2, pulley=water-H*k, boat=dock+x*k;
    ctx.save(); ctx.fillStyle=pal.cyan; ctx.globalAlpha=.12;
    ctx.fillRect(14,water,sceneW-28,Math.min(24,sceneH-water-24)); ctx.restore();
    strokePath(ctx,[[14,water],[sceneW-14,water]],pal.cyan,1.5);
    strokePath(ctx,[[16,pulley-4],[dock,pulley-4],[dock,water]],pal.graphite,3);
    strokePath(ctx,[[dock-9,pulley+20],[dock-9,pulley],[dock,pulley],[boat,water]],pal.orange,2);
    ctx.save(); ctx.fillStyle=pal.card; ctx.strokeStyle=pal.graphite; ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(dock,pulley,5,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.restore();
    arrow(ctx,dock-15,pulley+7,dock-15,pulley+23,pal.orange,1.6);
    label(ctx,'定滑轮',dock,pulley-14,pal.mut,'center',12);
    ctx.save();ctx.fillStyle=pal.indigo;
    ctx.beginPath();ctx.moveTo(boat,water);ctx.lineTo(boat+30,water);
    ctx.lineTo(boat+24,water+7);ctx.lineTo(boat+7,water+7);ctx.closePath();ctx.fill();
    ctx.fillRect(boat+10,water-5,12,5);ctx.restore();
    const r=Math.min(28,x*k*.48);
    ctx.save();ctx.strokeStyle=pal.orange;ctx.beginPath();ctx.arc(boat,water,r,Math.PI,Math.PI+Math.atan2(H,x));ctx.stroke();ctx.restore();
    label(ctx,'θ',boat-r-7,water-8,pal.orange,'center',12);
    // 绳长、水平距离与高度差直接对应正文中的直角三角形。
    const midX=(dock+boat)/2, midY=(pulley+water)/2;
    label(ctx,'L',midX+3,midY-10,pal.orange,'left',13);
    label(ctx,'h',dock-7,midY+6,pal.mut,'right',13);
    const rulerY=water+15;
    strokePath(ctx,[[dock,rulerY-3],[dock,rulerY],[boat,rulerY],[boat,rulerY-3]],pal.graphite,1);
    label(ctx,'x',midX,rulerY+9,pal.mut,'center',12);
    plotLegend(ctx,0,sceneW,Math.min(sceneH-12,rulerY+36),[['绷紧的绳',pal.orange],['水面',pal.cyan]]);

    // 速度三角形：船速向左，先沿绳向左上，再沿垂绳方向向左下。
    // 以演示终点的最大船速定标，同一组条件下橙色沿绳箭头始终等长。
    const endLength=Math.hypot(end,H);
    const size=Math.min((chart.w-24)/(u*endLength/end), chart.h*.52/(u*H/endLength));
    const sx=chart.x+(chart.w+v*size)/2, sy=chart.y+(chart.h+u*sin*size)/2;

    const foot=[sx-u*cos*size,sy-u*sin*size], tip=[sx-v*size,sy];
    arrow(ctx,sx,sy,...tip,pal.green,2.8);
    arrow(ctx,sx,sy,...foot,pal.orange,2.4);
    arrow(ctx,...foot,...tip,pal.purple,2.4);
    const mark=Math.min(6,u*size/4,perp*size/4);
    const [a,b]=foot;
    strokePath(ctx,[[a+cos*mark,b+sin*mark],[a+(cos-sin)*mark,b+(sin+cos)*mark],[a-sin*mark,b+cos*mark]],pal.graphite);
    probe(ctx,sx,sy,pal.green,2.5);
    const chartLeft=w<600?0:sceneW;
    plotLegend(ctx,chartLeft,w-chartLeft,Math.min(h-16,sy+36),[['船速',pal.green],['沿绳',pal.orange],['垂直绳',pal.purple]]);
    st.readout([
      ['时间',fmt(time,2),'t','s','graphite'],
      ['离岸距离',fmt(x,2),'x','m','indigo'],['斜绳长度',fmt(L,2),'L','m','orange'],
      ['绳与水面夹角',fmt(Math.atan2(H,x)*180/Math.PI,1),'\\theta','°','graphite'],
      ['水平船速',fmt(v,2),'v','m/s','green'],['沿绳分速',fmt(u,2),'u','m/s','orange'],
      ['垂绳分速',fmt(perp,2),'v_\\perp','m/s','purple'],
      ['图像判读','越靠岸，绳与水面的夹角越大。保持沿绳分速不变，水平船速就会增大。'],
    ]);
  }
  return {frame,reset};
}
