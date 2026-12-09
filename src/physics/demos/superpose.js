import { chargeGlyph, electricPalette, scientificTex } from './electric-display.js';
import { observationPaper, plotLegend, probe, stackedPanels, strokePath } from './motion-display.js';
/* 电1／电2 共用：多个电荷的叠加。
   两个场源电荷 A（q₁）、B（q₂）固定在一水平线上，考察点 P 在连线的中垂线上，
   离连线的高度由滑块 hp 给。
   ① 库仑力的合成档：P 上放一个试探电荷 q₀，两支库仑力 F₁ = q₀E₁、F₂ = q₀E₂ 与它们的合力 F；
   ② 场强的合成档：A、B 各自在 P 点产生的场强 E₁、E₂ 与合场强 E。
   左栏画出两个电荷与 P 点上的三支矢量，右栏把三支矢量平移到同一起点作平行四边形；
   读数栏给出两支分量、夹角与合成量，最后一行把「矢量直接相加」与「余弦定理」两算法相减，
   滑到哪儿都为零——叠加原理的算术核对。 */
import { label, clamp, fmt, arrow } from '../gfx.js';

const K = 9e9;

// 对所有顶点取同一个像素比例，既能放大细长的构图，又能保留夹角和长度比。
function fitPoints(points, left, top, width, height) {
  const xs = points.map(([x]) => x), ys = points.map(([,y]) => y);
  const xmin = Math.min(...xs), xmax = Math.max(...xs);
  const ymin = Math.min(...ys), ymax = Math.max(...ys);
  const scale = Math.min(xmax > xmin ? width / (xmax-xmin) : Infinity, ymax > ymin ? height / (ymax-ymin) : Infinity);
  const k = Number.isFinite(scale) ? scale : 1;
  return ([x,y]) => [
    left + width/2 + (x-(xmin+xmax)/2) * k,
    top + height/2 - (y-(ymin+ymax)/2) * k,
  ];
}

export function create(st) {

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx, pal } = st;
    const panels = stackedPanels(st, 0.5, '场源与观察点', '矢量的平行四边形');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'force' ? 'force' : 'field';
    const q1 = clamp(fn(q.q1, 3), -5, 5);
    const q2 = clamp(fn(q.q2, 3), -5, 5);
    const d = clamp(fn(q.d, 0.3), 0.2, 0.6);
    const hp = clamp(fn(q.hp, 0.2), 0.1, 0.4);
    const q0 = clamp(fn(q.q0, 1), -5, 5);

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    // P 点相对中点的坐标（m）：A = (−d/2, 0)、B = (+d/2, 0)、P = (0, hp)
    const r1 = Math.hypot(d / 2, hp);
    const r2 = r1;
    const P = [0, hp];
    const A = [-d / 2, 0];
    const Bp = [d / 2, 0];

    // 每个电荷在 P 点的场强矢量（N/C）：E = k q (P − r)/|P − r|³
    const ev = (Q, S) => {
      const dx = P[0] - S[0];
      const dy = P[1] - S[1];
      const r = Math.hypot(dx, dy) || 1e-6;
      const kk = (K * Q * 1e-6) / (r * r * r);
      return [kk * dx, kk * dy];
    };
    const E1 = ev(q1, A);
    const E2 = ev(q2, Bp);
    const Es = [E1[0] + E2[0], E1[1] + E2[1]];
    // 力的合成档把场强乘上试探电荷与它的电荷量
    const sc = mode === 'force' ? q0 * 1e-6 : 1;
    const V1 = [E1[0] * sc, E1[1] * sc];
    const V2 = [E2[0] * sc, E2[1] * sc];
    const Vs = [Es[0] * sc, Es[1] * sc];
    const M1 = Math.hypot(V1[0], V1[1]);
    const M2 = Math.hypot(V2[0], V2[1]);
    const Ms = Math.hypot(Vs[0], Vs[1]);
    const isF = mode === 'force';
    const largest = Math.max(M1, M2, Ms);
    const milliNewtons = isF && largest > 0 && largest < 1;
    const unit = isF ? (milliNewtons ? 'mN' : 'N') : 'kN/C';
    const factor = isF ? (milliNewtons ? 1000 : 1) : .001;
    const magnitude = value => String(Number((value * factor).toPrecision(2)));
    const name = isF ? 'F' : 'E';
    const sub1 = name + '₁';
    const sub2 = name + '₂';

    // 夹角与余弦定理核对
    let cosT = 1;
    if (M1 > 1e-30 && M2 > 1e-30) {
      cosT = (V1[0] * V2[0] + V1[1] * V2[1]) / (M1 * M2);
      cosT = clamp(cosT, -1, 1);
    }
    const theta = (Math.acos(cosT) * 180) / Math.PI;
    const theo = Math.sqrt(Math.max(0, M1 * M1 + M2 * M2 + 2 * M1 * M2 * cosT));
    const rms = Math.max(Ms, theo, 1e-30);
    const resid = Math.abs(Ms - theo) / rms;

    const colors = electricPalette(pal);
    const width = w / 2;
    const vectors = [V1,V2,Vs];
    const vectorInks = [colors.gold,colors.violet,colors.marker];
    const both = M1 > 0 && M2 > 0;

    // 左图把矢量放回受力点；连线与箭头一起取景，变号后仍能看见箭尖。
    const localScale = largest ? .52 * Math.max(d,hp) / largest : 0;
    const tips = vectors.map(([x,y]) => [P[0]+x*localScale, P[1]+y*localScale]);
    const place = fitPoints([A,Bp,P,...tips], 40, 28, width-80, h-96);
    const a = place(A), b = place(Bp), p = place(P), mid = place([0,0]);
    strokePath(ctx,[a,p,b,a],pal.graphite,1,[4,5]);
    strokePath(ctx,[p,mid],pal.graphite,.8,[2,5]);
    for (const [i,v] of [q1,q2].entries()) {
      const [x,y] = i ? b : a;
      chargeGlyph(ctx,x,y,12,v,pal,colors);
      label(ctx,i ? 'q₂' : 'q₁',x+(i ? 15 : -15),y+14,pal.ink,i ? 'left' : 'right',14);
    }
    // 单个分矢量与合矢量重合时，用一根箭头表示。
    tips.forEach((tip,i) => {
      if ((i === 2 && !both) || Math.hypot(...vectors[i]) === 0) return;
      arrow(ctx,...p,...place(tip),vectorInks[i],i === 2 ? 2.4 : 1.7);
    });
    if (isF) chargeGlyph(ctx,...p,7,q0,pal,colors);
    else probe(ctx,...p,colors.marker,3.7);
    label(ctx,'P',p[0]+11,p[1]+9,pal.ink,'left',14);
    label(ctx,`d = ${fmt(d*100,0)} cm`,mid[0],mid[1]+28,pal.mut,'center',13);

    panels.chart();
    const origin = [0,0];
    const project = fitPoints([origin,...vectors], width+23, 16, width-46, h-60);
    const [o,u,v,s] = [origin,...vectors].map(project);
    if (both) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(...o); ctx.lineTo(...u); ctx.lineTo(...s); ctx.lineTo(...v); ctx.closePath();
      const wash = ctx.createLinearGradient(u[0],u[1],v[0],v[1]);
      wash.addColorStop(0,colors.gold); wash.addColorStop(1,colors.violet);
      ctx.globalAlpha = .085; ctx.fillStyle = wash; ctx.fill();
      ctx.restore();
      strokePath(ctx,[u,s],colors.violet,1.3,[5,5]);
      strokePath(ctx,[v,s],colors.gold,1.3,[5,5]);
      const start = Math.atan2(u[1]-o[1],u[0]-o[0]);
      const end = Math.atan2(v[1]-o[1],v[0]-o[0]);
      const sweep = Math.atan2(Math.sin(end-start),Math.cos(end-start));
      const radius = Math.min(31,Math.hypot(u[0]-o[0],u[1]-o[1])*.32,Math.hypot(v[0]-o[0],v[1]-o[1])*.32);
      ctx.save();
      ctx.beginPath(); ctx.arc(...o,radius,start,start+sweep,sweep<0);
      ctx.strokeStyle = pal.graphite; ctx.lineWidth = 1; ctx.stroke();
      ctx.restore();
    }
    if (M1) arrow(ctx,...o,...u,colors.gold,2.3);
    if (M2) arrow(ctx,...o,...v,colors.violet,2.3);
    if (both) arrow(ctx,...o,...s,colors.marker,2.7);
    probe(ctx,...o,colors.marker,3.1);
    if (!largest) label(ctx,isF ? '两支分力均为零' : '两支分场强均为零',o[0],o[1]+22,pal.mut,'center',14);
    const result = both ? name : largest ? name+' = '+(M1 ? sub1 : sub2) : name+' = 0';
    const legend = [[sub1,colors.gold],[sub2,colors.violet],[result,both || !largest ? colors.marker : M1 ? colors.gold : colors.violet]];
    if (both) legend.push(['θ = '+fmt(theta,1)+'°',pal.graphite]);
    plotLegend(ctx,width,width,h-20,legend,14);
    panels.close();
    st.readout([
      ['场源电荷 q₁', fmt(q1, 1), '', "\\mu C", 'indigo'],
      ['场源电荷 q₂', fmt(q2, 1), '', "\\mu C", 'orange'],
      ['两电荷间距 d', fmt(d * 100, 1), '', "cm", 'green'],
      ['P 到 q₁ 距离 r₁', fmt(r1 * 100, 1), '', "cm", 'purple'],
      ['P 到 q₂ 距离 r₂', fmt(r2 * 100, 1), '', "cm", 'indigo'],
      [isF ? '试探电荷 q₀' : 'P 点位置', isF ? fmt(q0, 1) + ' μC' : `h = ${fmt(hp * 100, 1)} cm`],
      [sub1, magnitude(M1), '', unit, 'orange'],
      [sub2, magnitude(M2), '', unit, 'purple'],
      [isF ? '合力 F' : '合场强 E', magnitude(Ms), '', unit, 'cyan'],
      ['两矢量夹角 θ', M1 && M2 ? fmt(theta, 1) : '—', '', "{}^\\circ", 'orange'],
      ['余弦定理合成', magnitude(theo), '', unit, 'green'],
      ['两种算法之差', resid < 1e-9 ? '0' : scientificTex(resid), '', '', 'green'],
      ['图像判读', Ms === 0 ? '合矢量为零。' : !both ? '只有一支非零分矢量，合矢量与它重合。' : '合矢量由两支箭头的共同起点指向平行四边形对角。'],
    ]);
  }

  return { frame };
}
