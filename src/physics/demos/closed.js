import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, plotLegend, probe } from './motion-display.js';
/* 电6 闭合电路欧姆定律。
   电源不只有电动势 ε，还有内阻 r。把外电阻 R 接上，电流 I = ε/(R+r)，
   路端电压 U = IR = ε − Ir，比电动势小一截。
   两档：① 路端电压——右栏画 U–I 直线，纵截距就是 ε、斜率是 −r，
        拖外电阻 R，工作点在直线上滑动；② 功率与效率——同轴比较归一化输出功率与效率随外电阻的变化。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';
import { flowPath, shareDial } from './circuit.js';

function wire(ctx, pts, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.stroke();
  ctx.restore();
}

/** 回路：电源（含内阻）在左、外电阻在右，导线上的点按电流快慢流动 */
function drawCircuit(ctx, w, h, pal, I, U, R, T) {
  const x0 = w * 0.12;
  const x1 = w * 0.425;
  const yT = h * 0.28;
  const yB = h * 0.72;
  const cyB = (yT + yB) / 2;
  const spd = clamp(28 + I * 20, 20, 130);

  const pts = [[x0, cyB - 15], [x0, yT], [x1, yT], [x1, yB], [x0, yB], [x0, cyB + 15]];
  wire(ctx, pts, pal.ink);
  flowPath(ctx, pts, pal.cyan, spd, T);

  // 电源极板：长板（正）在上、短板（负）在下
  ctx.save();
  ctx.strokeStyle = pal.orange;
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0 - 17, cyB - 15);
  ctx.lineTo(x0 + 17, cyB - 15);
  ctx.stroke();
  ctx.strokeStyle = pal.blue;
  ctx.beginPath();
  ctx.moveTo(x0 - 9, cyB + 15);
  ctx.lineTo(x0 + 9, cyB + 15);
  ctx.stroke();
  ctx.restore();
  label(ctx, '+', x0 - 26, cyB - 15, pal.orange, 'right', 16);
  label(ctx, '−', x0 - 20, cyB + 15, pal.blue, 'right', 16);

  // 内阻用虚线框圈在电源上
  ctx.save();
  ctx.strokeStyle = pal.mut;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.rect(x0 - 27, cyB - 30, 54, 60);
  ctx.stroke();
  ctx.restore();
  label(ctx, '内阻 r', x0, cyB + 46, pal.mut, 'center', 13);

  // 外电阻
  ctx.save();
  ctx.fillStyle = pal.bg2;
  ctx.strokeStyle = pal.ink;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.rect(x1 - 9, cyB - 23, 18, 46);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  label(ctx, 'R', x1 + 16, cyB - 14, pal.ink, 'left', 15);
  label(ctx, fmt(R, 1) + ' Ω', x1 + 16, cyB + 12, pal.mut, 'left', 13);
  label(ctx, `U = ${fmt(U, 2)} V`, x1 - 16, cyB, pal.green, 'right', 14);
  label(ctx, '路端电压', x1 - 16, cyB + 18, pal.faint, 'right', 12);

  arrow(ctx, x0 + 34, yT, x0 + 96, yT, pal.orange, 2.4);
  label(ctx, `I = ${fmt(I, 2)} A`, x0 + 65, yT - 17, pal.orange, 'center', 14);
}

export function create(st) {
  let T = 0;
  let last = '';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.54, st.params.mode==='eff'?'每秒输出与内耗':'内外电路', st.params.mode==='eff'?'负载与效率':'电源的工作状态');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'eff' ? 'eff' : 'vi';
    const E = clamp(fn(q.E, 6), 1.5, 12);
    const r = clamp(fn(q.r, 1), 0.5, 5);
    const R = clamp(fn(q.R, 5), 1, 20);

    const key = [mode, E, r, R].join('|');
    if (key !== last) {
      last = key;
      T = 0;
    }
    if (dt > 0) T += dt;

    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    const I = E / (R + r);
    const U = I * R;
    const Pt = E * I;
    const Po = U * I;
    const Pi = I * I * r;

    if (mode === 'vi') {
      drawCircuit(ctx, w, h, pal, I, U, R, T);
      panels.chart();
      /* 右栏：U = ε − Ir，纵截距 ε、斜率 −r */
      const rc = { x: w * 0.60, y: h * 0.16, w: w * 0.36, h: h * 0.62 };
      const iMax = E / r;
      const g = panel(ctx, rc, [0, iMax * 1.06], [0, E * 1.1], pal,
        { xlab: 'I/A', ylab: 'U/V', nx: 5, ny: 4 });
      poly(ctx, g.X, g.Y, [[0, E], [iMax, 0]], pal.cyan, 2.2);
      const end=Math.min(iMax,E*1.1/R);
      poly(ctx,g.X,g.Y,[[0,0],[end,R*end]],pal.orange,1.6,[4,3]);
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(g.X(I), g.Y(U));
      ctx.lineTo(g.X(I), g.Y(0));
      ctx.moveTo(g.X(I), g.Y(U));
      ctx.lineTo(g.X(0), g.Y(U));
      ctx.stroke();
      ctx.restore();
      probe(ctx, g.X(I), g.Y(U), pal.orange, 5);
      // 纵截距处只点一枚小点；框内左上角是纵轴名 U/V，说明文字一律挪到横轴下方两行
      probe(ctx, g.X(0), g.Y(E), pal.orange, 4.5);
      label(ctx, 'ε', g.X(0) + 12, g.Y(E) + 20, pal.orange, 'left', 13);
      label(ctx, 'U = ε − Ir', rc.x + 8, h*.87, pal.cyan, 'left', 14);
      label(ctx, '纵截距 ε，斜率 −r', rc.x + 8, h*.95, pal.faint, 'left', 13);
      label(ctx, '负载线 U = IR', rc.x + rc.w, h*.87, pal.orange, 'right', 12);

      panels.close();
      st.readout([
        ['电动势 ε', fmt(E, 2), '', "V", 'indigo'],
        ['内阻 r', fmt(r, 1), '', "\\Omega", 'orange'],
        ['外电阻 R', fmt(R, 1), '', "\\Omega", 'green'],
        ['电流 I = ε/(R+r)', fmt(I, 2), '', "A", 'purple'],
        ['路端电压 U = IR', fmt(U, 2), '', "V", 'indigo'],
        ['U = ε − Ir', fmt(E - I * r, 2), '', "V", 'orange'],
        ['I(R + r)', fmt(I * (R + r), 2), '', "V", 'green'],
        ['图像判读', '工作电流增大，内电压增大，路端电压降低。'],
      ]);
      return;
    }

    shareDial(ctx,pal,{x:w*.035,y:h*.05,w:w*.47,h:h*.88},[
      {name:'外电路输出',value:Po,ink:pal.orange},{name:'电源内耗',value:Pi,ink:pal.blue},
    ],Pt,'W','总功率 = 外电路输出 + 电源内耗');
    panels.chart();
    const rc={x:w*.62,y:h*.14,w:w*.32,h:h*.57};
    const g=panel(ctx,rc,[0,20],[0,1.12],pal,{xlab:'R / Ω',ylab:'相对值',ny:4});
    const loads=Array.from({length:201},(_,i)=>i/10);
    const relativePower=load=>4*r*load/(r+load)**2;
    poly(ctx,g.X,g.Y,loads.map(load=>[load,relativePower(load)]),pal.orange,2);
    poly(ctx,g.X,g.Y,loads.map(load=>[load,load/(load+r)]),pal.cyan,1.8,[4,3]);
    poly(ctx,g.X,g.Y,[[r,0],[r,1]],pal.faint,.9,[2,4]);
    probe(ctx,g.X(R),g.Y(relativePower(R)),pal.orange,3.8);
    probe(ctx,g.X(R),g.Y(U/E),pal.cyan,3.8);
    plotLegend(ctx,rc.x,rc.w,h*.84,[['P出 / P最大',pal.orange],['效率 η',pal.cyan,true]],13);
    label(ctx,'R = r 时，输出最大，效率为 50%',rc.x+rc.w/2,h*.93,pal.mut,'center',13);

    panels.close();
    st.readout([
      ['电动势 ε', fmt(E, 2), '', "V", 'indigo'],
      ['内阻 r', fmt(r, 1), '', "\\Omega", 'orange'],
      ['外电阻 R', fmt(R, 1), '', "\\Omega", 'green'],
      ['电流 I = ε/(R+r)', fmt(I, 2), '', "A", 'purple'],
      ['总功率 P总 = εI', fmt(Pt, 2), '', "W", 'indigo'],
      ['输出功率 P出 = UI', fmt(Po, 2), '', "W", 'orange'],
      ['内耗功率 P内 = I²r', fmt(Pi, 2), '', "W", 'green'],
      ['效率 η = P出/P总', fmt((Po / Pt) * 100, 1), '', "\\%", 'purple'],
      ['图像判读', '外电阻等于内阻时输出功率最大，继续增大外电阻，效率仍会提高。'],
    ]);
  }

  return { frame, reset() { last = ''; } };
}
