import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, sceneHeading, probe } from './motion-display.js';
/* 电8 磁场与磁感应强度。
   两档：① 磁感线——条形磁铁两端的磁场按两个磁极叠加（B = Σ q·r/|r|³）数值积分，
        画出从 N 极出发、回到 S 极的一族曲线；小磁针放在滑块指定的位置，针身沿该点的
        磁场方向，红色一端指 N。磁场线越密的地方，小磁针受的力矩越大。
        ② 磁感应强度——一台测量装置而不是再讲一遍安培力：通电导线垂直放进匀强
        磁场，下栏摆三行试验（I 与 L 各取参照值与当前值），F 随导线变，
        而 F/(IL) 一栏三行都是同一个 B，这就是磁感应强度的定义式。 */
import { makeOrbit } from './orbit.js';
import { fieldAt, trace, drawBarField } from './bar-magnet.js';
import { drawWireField } from './wire-field.js';
import { mixColor } from './lathe3d.js';
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';

/** 在折线的 frac 处画一枚小箭头，交代磁感线的走向 */
function headAt(ctx, pts, frac, color) {
  const i = Math.max(1, Math.min(pts.length - 1, Math.round((pts.length - 1) * frac)));
  const a = pts[i - 1];
  const b = pts[i];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const s = 5.5;
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(b[0], b[1]);
  ctx.lineTo(b[0] - s * Math.cos(ang - 0.45), b[1] - s * Math.sin(ang - 0.45));
  ctx.lineTo(b[0] - s * Math.cos(ang + 0.45), b[1] - s * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function create(st) {
  const orbit=makeOrbit({yaw:-.52,pitch:.46,ylim:Math.PI,pmin:.16,pmax:1.34});
  orbit.active=()=>['bar3d','wire'].includes(st.params.mode);
  let geometryKey='', lines=[];

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, (st.params.mode === 'define' ? 0.53 : 0), '磁场中的导线', '安培力与电流');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = q.mode === 'define' ? 'define' : 'lines';
    const B = clamp(fn(q.B, 0.5), 0.1, 1.5);
    const I = clamp(fn(q.I, 4), 1, 10);
    const L = clamp(fn(q.L, 0.6), 0.2, 1.2);
    const px = clamp(fn(q.px, 0.5), -1, 1);


    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    if(q.mode==='bar3d') {drawBarField(st,pal,orbit);return;}
    if(q.mode==='wire') {drawWireField(st,pal,orbit);return;}
    panels.scene();
    if (mode === 'lines') sceneHeading(ctx, 18, 22, '条形磁铁与小磁针', pal.ink, pal.indigo);

    /* ── ① 条形磁铁周围的磁感线 ─────────────────────── */
    if (mode === 'lines') {
      const mx = w * .5;
      const my = h * 0.54;
      const hl = Math.min(w * 0.11, h * 0.22);
      const ht = hl*.22;
      const poles = [
        { x: mx + hl * 0.72, y: my, q: 1 },
        { x: mx - hl * 0.72, y: my, q: -1 },
      ];
      const bounds=w+'x'+h;
      if(bounds!==geometryKey) {
        geometryKey=bounds;lines=[];
        // 从磁体表面沿外场追踪。在中垂线处反射可得到精确对称的另一半。
        const stop=(x,y)=>x<=mx || x>w-10 || y<37 || y>h-38;
        for(const side of [-1,1]) {
          const seeds=[.22,.39,.58,.78,.98].map(f=>[mx+f*hl,my+side*ht]);
          for(const f of [.18,.53,.83]) seeds.push([mx+hl,my+side*ht*f]);
          for(const [x,y] of seeds) {
            const path=trace(poles,x,y,stop);
            const mirror=path.map(([u,v])=>[2*mx-u,v]).reverse();
            if(path.at(-1)[0]<=mx) {
              path.at(-1)[0]=mx;
              lines.push([...path,...mirror.slice(1)]);
            } else lines.push(path,mirror);
          }
        }
        lines.push([[mx+hl,my],[w-10,my]],[[10,my],[mx-hl,my]]);
      }
      ctx.save();
      const ink=ctx.createLinearGradient(mx-hl*1.6,0,mx+hl*1.6,0);
      ink.addColorStop(0,pal.blue);ink.addColorStop(.5,pal.cyan);ink.addColorStop(1,pal.orange);
      ctx.strokeStyle=ink;ctx.lineWidth=1.05;ctx.lineJoin='round';
      for(const [i,path] of lines.entries()) {
        ctx.globalAlpha=.58;
        ctx.beginPath();path.forEach(([x,y],k)=>k?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();
        ctx.globalAlpha=.92;
        if(path.length>4 && i%2===0) headAt(ctx,path,.37,pal.cyan);
      }
      ctx.restore();
      for(const [x,color,sign] of [[mx-hl,pal.blue,'S'],[mx,pal.orange,'N']]) {
        const metal=ctx.createLinearGradient(0,my-ht,0,my+ht);
        metal.addColorStop(0,mixColor(color,pal.paper,.24));
        metal.addColorStop(.22,color);
        metal.addColorStop(1,mixColor(color,pal.paper,.58));
        ctx.fillStyle=metal;ctx.fillRect(x,my-ht,hl,2*ht);
        label(ctx,sign,x+hl/2,my,pal.paper,'center',17);
      }

      // 小磁针：位置由滑块定，针身沿该点磁场方向
      const nx = mx + px * hl * 1.55;
      const ny = my - hl*.88;
      const [bx, by] = fieldAt(nx, ny, poles);
      const ang = Math.atan2(by, bx);
      const mag = Math.hypot(bx, by);
      const ref = Math.hypot(...fieldAt(mx, my - hl*.88, poles));
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(ang);
      const nl = 26;
      ctx.fillStyle = pal.sienna;
      ctx.beginPath();
      ctx.moveTo(nl, 0);
      ctx.lineTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = pal.indigo;
      ctx.beginPath();
      ctx.moveTo(-nl, 0);
      ctx.lineTo(0, -7);
      ctx.lineTo(0, 7);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, ny, 30, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      label(ctx, 'N', nx+35*Math.cos(ang), ny+35*Math.sin(ang),pal.orange,'center',12);
      label(ctx, '小磁针', nx, ny - 43, pal.mut, 'center', 14);
      label(ctx, '磁铁外部的磁感线由 N 极指向 S 极', mx, h - 22, pal.mut, 'center', 13);

      panels.close();
      st.readout([
        ['小磁针位置（相对磁铁中心）', fmt(px * 1.55, 2), '', "\\text{倍半长}", 'indigo'],
        ['磁场与正轴夹角', fmt(Math.abs(ang)*180/Math.PI, 1), '', "{}^\\circ", 'orange'],
        ['相对强弱 |B|/B₀', fmt(mag / ref, 2), '', "", 'green'],
        ['磁感线疏密', mag / ref > 1.4 ? '密（磁场强）' : mag / ref > 0.6 ? '中' : '疏（磁场弱）'],
        ['图像判读', '小磁针北极指向当地磁场方向。'],
      ]);
      return;
    }

    /* ── ② 磁感应强度：把 F/(IL) 量出来 ─────────────────
       这一档是「测量」而不是再讲一遍安培力：下栏摆三行试验，I 与 L 各取
       一组参照值与当前值，F 随导线变，F/(IL) 一栏三行都是 B。 */
    const fx0 = w * 0.055;
    const FW = w * 0.47;
    const fx1 = fx0 + FW;
    const fy0 = h * 0.10;
    const fy1 = h * 0.58;
    const wy = h * 0.34;
    const wx0 = fx0 + FW * 0.16;
    const wx1 = wx0 + FW * 0.66 * (0.35 + 0.65 * ((L - 0.2) / 1));
    const F = B * I * L;
    const mx = (wx0 + wx1) / 2;

    // 匀强磁场：一排小叉表示垂直纸面向里
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.4;
    ctx.globalAlpha = 0.65;
    for (let gx = fx0 + 14; gx < fx1 - 10; gx += 30) {
      for (let gy = fy0 + 14; gy < fy1 - 10; gy += 30) {
        ctx.beginPath();
        ctx.moveTo(gx - 4, gy - 4);
        ctx.lineTo(gx + 4, gy + 4);
        ctx.moveTo(gx + 4, gy - 4);
        ctx.lineTo(gx - 4, gy + 4);
        ctx.stroke();
      }
    }
    ctx.restore();
    label(ctx, '× 表示磁场垂直纸面向里', fx0 + 2, fy0 - 8, pal.mut, 'left', 13);

    // 通电导线与电流方向
    ctx.save();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(wx0, wy);
    ctx.lineTo(wx1, wy);
    ctx.stroke();
    ctx.restore();
    const al = Math.max(16, Math.min(40, (wx1 - wx0) * 0.45));
    arrow(ctx, wx0 + 3, wy, wx0 + 3 + al, wy, pal.sienna, 2.4);
    label(ctx, `I = ${fmt(I, 1)} A`, wx0, wy + 18, pal.sienna, 'left', 14);

    // L 的量线（挂在导线下侧，避开向上的力箭头）
    const dy = wy + 40;
    ctx.save();
    ctx.strokeStyle = pal.mut;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(wx0, dy);
    ctx.lineTo(wx1, dy);
    ctx.stroke();
    ctx.restore();
    arrow(ctx, mx, dy, wx0, dy, pal.mut, 1.4);
    arrow(ctx, mx, dy, wx1, dy, pal.mut, 1.4);
    label(ctx, `L = ${fmt(L, 2)} m`, mx, dy + 16, pal.mut, 'center', 14);

    // 安培力：B 垂直纸面、I 沿纸面，所以 F 落在纸面内且垂直导线，竖直向上
    const Fl = clamp(18 + F * 20, 22, Math.max(26, wy - fy0 - 30));
    arrow(ctx, mx, wy, mx, wy - Fl, pal.indigo, 3);
    label(ctx, `F = ${fmt(F, 2)} N`, mx + 9, wy - Fl - 8, pal.indigo, 'left', 14);
    label(ctx, `B = ${fmt(B, 2)} T（垂直纸面向里）`, fx0 + 2, fy1 + 7, pal.ink, 'left', 14);

    // 三行试验：I 与 L 各不相同，F 也各不相同，最后一栏三行相同
    const rowY = [h * 0.70, h * 0.76, h * 0.82, h * 0.88];
    const colX = [0, 0.16, 0.32, 0.50, 0.72].map(f => fx0 + FW * f);
    ['试验', 'I / A', 'L / m', 'F / N', 'F /(IL)'].forEach((s, i) =>
      label(ctx, s, colX[i], rowY[0], pal.mut, 'left', 13));
    [
      ['参照一', 2, 0.4, B * 2 * 0.4, pal.faint],
      ['当前', I, L, F, pal.ink],
      ['参照二', 8, 1.2, B * 8 * 1.2, pal.faint],
    ].forEach((t, k) => {
      const y = rowY[k + 1];
      label(ctx, t[0], colX[0], y, t[4], 'left', 13);
      label(ctx, fmt(t[1], 1), colX[1], y, t[4], 'left', 13);
      label(ctx, fmt(t[2], 2), colX[2], y, t[4], 'left', 13);
      label(ctx, fmt(t[3], 2), colX[3], y, t[4], 'left', 13);
      label(ctx, fmt(t[3] / (t[1] * t[2]), 2), colX[4], y, t[4], 'left', 13);
    });
    label(ctx, '三次测量的 F/(IL) 相同', fx0 + 2, h * 0.945, pal.mut, 'left', 13);

    panels.chart();
    /* 右栏：F 随 I 的直线，斜率 BL */
    const rc = { x: w * 0.60, y: h * 0.16, w: w * 0.36, h: h * 0.60 };
    const iMax = 10;
    const fMax = B * iMax * L;
    const g = panel(ctx, rc, [0, iMax], [0, fMax * 1.08], pal, { xlab: 'I/A', ylab: 'F/N', nx: 5, ny: 4 });
    poly(ctx, g.X, g.Y, [[0, 0], [iMax, fMax]], pal.indigo, 2.2);
    probe(ctx, g.X(I), g.Y(F), pal.sienna, 5);
    // 纵轴名「F/N」占着框内左上角，图例从它下面一行起
    label(ctx, 'F = BIL', rc.x + 8, h*.89, pal.indigo, 'left', 14);

    panels.close();
    st.readout([
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['电流 I', fmt(I, 1), '', "A", 'orange'],
      ['导线长度 L', fmt(L, 2), '', "m", 'green'],
      ['安培力 F = BIL', fmt(F, 2), '', "N", 'purple'],
      ['F/(IL)', fmt(F / (I * L), 2), '', "T", 'indigo'],
      ['图像判读', '导线垂直于磁场，改变电流或长度，测出的磁感应强度相同。'],
    ]);
  }

  return {frame,orbit};
}
