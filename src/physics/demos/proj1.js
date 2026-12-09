// 俯视渡河，地面坐标和速度图各自等比绘制；角度从顺流河岸起算。
import { observationPaper, pairedPlots, plotLegend, probe, strokePath } from './motion-display.js';
import { label, arrow, fmt } from '../gfx.js';

const D = 20;

export function create(st) {
  let t = 0, previous = '';
  const reset = () => { t = 0; };
  function frame(dt, skyTime) {
    const {ctx, pal, w, h, params} = st;
    if (!w || !h) return;
    const vb = Number(params.vb), vw = Number(params.vw), degrees = Number(params.th);
    const settings = [vb, vw, degrees].join(',');
    if (settings !== previous) { reset(); previous = settings; }
    const angle = degrees * Math.PI/180;
    const bx = vb*Math.cos(angle), vy = vb*Math.sin(angle);
    const vx = bx + vw;
    const T = D/vy, drift = vx*T, still = bx*T;
    t = (t+dt) % (T+1);
    const progress = Math.min(t/T, 1);
    ctx.clearRect(0,0,w,h);
    observationPaper(ctx,w,h,pal,true,skyTime);
    const {sceneW, sceneH, chart} = pairedPlots(ctx,w,h,pal,'两岸之间的航迹','速度平行四边形');
    const xmin = Math.min(0, drift, still), xmax = Math.max(0, drift, still);
    const scale = Math.min((sceneW-59)/Math.max(D*.85,xmax-xmin), (sceneH-99)/D);
    const ox = (sceneW-(xmin+xmax)*scale)/2;
    const waterMid = (sceneH+4)/2;
    const bottom = waterMid + D*scale/2, top = waterMid - D*scale/2;
    const left = 15, right = sceneW-15;
    ctx.save();
    const water = ctx.createLinearGradient(0,top,0,bottom);
    water.addColorStop(0,pal.cyan); water.addColorStop(1,pal.indigo);
    ctx.globalAlpha = .12; ctx.fillStyle = water;
    ctx.fillRect(left,top,right-left,bottom-top); ctx.restore();
    for (const y of [top,bottom]) strokePath(ctx,[[left,y],[right,y]],pal.graphite,1.4);
    if (vw > 0) {
      ctx.save(); ctx.globalAlpha = .35;
      for (const k of [.25,.66]) {
        for (const f of [.18,.55,.84]) {
          const x = left+f*(right-left), y = top+k*(bottom-top);
          arrow(ctx,x-9,y,x+9,y,pal.blue,1.1);
        }
      }
      ctx.restore();
    }
    const end = ox+drift*scale, ghost = ox+still*scale;
    const x = ox + (end-ox)*progress, y = bottom - D*scale*progress;
    strokePath(ctx,[[ox,bottom],[ghost,top]],pal.orange,1.5,[5,4]);
    strokePath(ctx,[[ox,bottom],[end,top]],pal.green,1.3,[2,4]);
    strokePath(ctx,[[ox,bottom],[x,y]],pal.green,2.5);
    const gx = ox+(ghost-ox)*progress;
    if (Math.abs(x-gx)>7) {
      strokePath(ctx,[[x,y],[gx,y]],pal.graphite,1,[3,4]);
      probe(ctx,gx,y,pal.orange,2.5);
    }
    // 船首指向相对水的速度，船身的位置沿对地航线更新。
    ctx.save(); ctx.translate(x,y); ctx.rotate(-angle);
    ctx.fillStyle=pal.paper; ctx.strokeStyle=pal.orange; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.moveTo(11,0); ctx.quadraticCurveTo(5,-6,-8,-5);
    ctx.lineTo(-8,5); ctx.quadraticCurveTo(5,6,11,0); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.fillStyle=pal.orange; ctx.fillRect(-4,-2,6,4); ctx.restore();
    plotLegend(ctx,0,sceneW,sceneH-13,[['静水航线',pal.orange,true],['对地航线',pal.green]]);

    const {x:cx,y:cy,w:cw,h:ch} = chart;
    const minX = Math.min(0,bx,vx), maxX = Math.max(vw,bx,vx,0);
    const k = Math.min((cw-34)/Math.max(maxX-minX,vb*.8),(ch-46)/vy);
    const x0 = cx + (cw-(minX+maxX)*k)/2, y0 = cy+(ch+vy*k)/2-8;
    const A=[x0+vw*k,y0], B=[x0+bx*k,y0-vy*k], C=[x0+vx*k,B[1]];
    strokePath(ctx,[[cx,y0],[cx+cw,y0]],pal.faint,1,[3,5]);
    strokePath(ctx,[A,C,B],pal.graphite,1.2,[4,4]);
    arrow(ctx,x0,y0,...A,pal.blue,2.5);
    arrow(ctx,x0,y0,...B,pal.orange,2.5);
    arrow(ctx,x0,y0,...C,pal.green,2.5);
    probe(ctx,x0,y0,pal.graphite,2);
    const chartLeft = w<600 ? 0 : sceneW;
    plotLegend(ctx,chartLeft,w-chartLeft,h-16,[['水速',pal.blue],['船对水',pal.orange],['船对地',pal.green]]);
    st.readout([
      ['渡河时间',fmt(T,2),'T','s','graphite'],
      ['静水船速',fmt(vb,1),'v_b','m/s','orange'],
      ['水速',fmt(vw,1),'v_w','m/s','indigo'],
      ['航向角',fmt(degrees,0),'\\theta','°','graphite'],
      ['对地速率',fmt(Math.hypot(vx,vy),2),'v','m/s','green'],
      ['沿岸位移',fmt(Math.abs(drift)<1e-8?0:drift,1),'x','m','green'],
      ['图像判读', vw===0 ? '静水中，两条航线重合。' : Math.abs(vx)<1e-8 ? '船头偏向上游，沿岸速度恰好抵消，小船到达正对岸。' : '两条航线上同一时刻的船距出发岸一样远，水流只改变沿岸位移。'],
    ]);
  }
  return {frame,reset};
}
