import { instrumentPalette } from './electric-display.js';
import { observationPaper, stackedPanels, strokePath, probe } from './motion-display.js';
/* 电9 安培力。四档并排看：
   ① 磁场在纸面内——匀强磁场水平向右，导线绕中点转过 θ（0°–360°），
      安培力 F = I L × B 垂直于纸面：0° < θ < 180° 时指向纸面里（⊗），
      180° < θ < 360° 时指向纸面外（⊙），大小 BIL|sinθ|，θ = 90°/270° 取最大；
   ②③ 磁场垂直纸面——导线在纸面内转过 φ，安培力落在纸面内、垂直于导线，
      大小恒为 BIL，与 φ 无关；⊗ 与 ⊙ 两档的力方向相差 180°；
   ④ 三维视角——B、I、F 三支向量画进同一幅正交投影，按住画面拖动可转视角
      （双击复原），夹角弧线与导线位于同一物理平面。
   力一律由叉乘 F = I L × B 算方向，它与左手定则给出同一个结果，
   画面不再靠「约定画成某朝向」的箭头交代方向。 */
import { label, clamp, fmt, arrow } from '../gfx.js';
import { panel, poly } from './axes.js';
import { projector, drawAngle } from './magnetic-view.js';
import { makeOrbit } from './orbit.js';

/** 三维叉乘：x 向右、y 向上、z 指向纸面外 */
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

// 两条射线共顶点。四指从电流正向沿较小角转向磁场，弧中箭头标出卷曲方向。
function currentToFieldArc(ctx, projectArc, currentAngle, color) {
  const fromCurrent = turn => projectArc(currentAngle - turn);
  drawAngle(ctx, fromCurrent, currentAngle, color);
  const size = Math.abs(currentAngle);
  if (size < 1e-8 || Math.PI - size < 1e-8) return;
  const a = fromCurrent(.37 * currentAngle), b = fromCurrent(.63 * currentAngle);
  const dx = b[0]-a[0], dy = b[1]-a[1], length = Math.hypot(dx, dy);
  if (length < 3) return;
  const tip = fromCurrent(.56 * currentAngle);
  const ux=dx/length, uy=dy/length, head=Math.min(6,length*.75);
  ctx.save();
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.moveTo(...tip);
  ctx.lineTo(tip[0]-head*(ux+.52*uy),tip[1]-head*(uy-.52*ux));
  ctx.lineTo(tip[0]-head*(ux-.52*uy),tip[1]-head*(uy+.52*ux));
  ctx.closePath();ctx.fill();ctx.restore();
}

/** ⊗ / ⊙ 记号：into 为真画叉（指向纸面里），否则画点（指向纸面外） */
function sym(ctx, x, y, r, into, color, bg) {
  if (bg) {
    ctx.save();
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(x, y, r + 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  if (into) {
    const d = r * 0.62;
    ctx.beginPath();
    ctx.moveTo(x - d, y - d);
    ctx.lineTo(x + d, y + d);
    ctx.moveTo(x + d, y - d);
    ctx.lineTo(x - d, y + d);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1.5, r * 0.28), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function create(st) {
  let T = 0;

  /* 三维档的相机：默认从正前方略俯视，与原来的斜投影观感一致 */
  const orb = makeOrbit({ yaw: -.58, pitch: 0.46, fullRotation: true });
  /* 只有「三维视角」这一档要转视角，其余三档是纸面内的图，按住拖动仍是平移 */
  orb.active = () => st.params.mode === 'space';

  function frame(dt, skyTime) {
    if (!st.w || !st.h) return;
    const { ctx } = st;
    const pal=instrumentPalette(st.pal);
    const panels = stackedPanels(st, 0.54, '导线与安培力', '转角与受力');
    const { w, h } = panels;
    const q = st.params;
    const fn = (v, d) => (Number.isFinite(Number(v)) ? Number(v) : d);
    const mode = ['in', 'out', 'space'].includes(q.mode) ? q.mode : 'plane';
    const B = clamp(fn(q.B, 0.5), 0.1, 1.5);
    const I = clamp(fn(q.I, 4), 1, 10);
    const L = clamp(fn(q.L, 0.6), 0.2, 1.2);
    const th = clamp(fn(q.th, 90), 0, 360);
    const ph = clamp(fn(q.ph, 0), 0, 180);
    const rad = (th * Math.PI) / 180;
    const signedAngle=th<=180 ? rad : rad-2*Math.PI;
    const theta=Math.min(th,360-th);
    const prad = (ph * Math.PI) / 180;

    if (dt > 0) T += dt;
    ctx.clearRect(0, 0, st.w, st.h);
    observationPaper(ctx, st.w, st.h, pal, true, skyTime);
    panels.scene();

    const BLI = B * I * L;
    const sTh = Math.sin(rad);

    const ox = w * 0.30;
    const oy = h * 0.50;
    const x0 = w * 0.07;
    const x1 = w * 0.53;

    /** 导线里的自由电荷：沿电流方向匀速流动，速率随 I 变 */
    const flow = (ax, ay, bx, by, skipR) => {
      const GAPD = 26;
      const SPD = clamp(18 + I * 15, 22, 170);
      const segL = Math.hypot(bx - ax, by - ay) || 1;
      const off = (T * SPD) % GAPD;
      ctx.save();
      ctx.fillStyle = pal.sienna;
      ctx.globalAlpha = 0.85;
      for (let dd = off; dd < segL; dd += GAPD) {
        const px = ax + ((bx - ax) * dd) / segL;
        const py = ay + ((by - ay) * dd) / segL;
        if (skipR && Math.hypot(px - ox, py - oy) < skipR) continue;
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    /* ── ① 磁场在纸面内：安培力垂直于纸面 ───────────── */
    if (mode === 'plane') {
      for (let k = 0; k < 4; k++) {
        const yy = h * (0.22 + 0.2 * k);
        ctx.save();
        ctx.strokeStyle = pal.mut;
        ctx.lineWidth = 1.6;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(x0, yy);
        ctx.lineTo(x1 - 10, yy);
        ctx.stroke();
        ctx.restore();
        arrow(ctx, x1 - 12, yy, x1, yy, pal.mut, 1.6);
      }
      label(ctx, `B = ${fmt(B, 2)} T（沿纸面向右）`, x0, h * 0.15, pal.mut, 'left', 14);

      // 导线：绕中点 O 转过 θ（屏幕坐标里正角朝上，所以取 −sin）
      const Lw = Math.min(w * 0.15, h * 0.20) * (0.45 + 0.55 * ((L - 0.2) / 1.0));
      const ux = Math.cos(rad);
      const uy = -Math.sin(rad);
      const ax = ox - ux * Lw;
      const ay = oy - uy * Lw;
      const bx = ox + ux * Lw;
      const by = oy + uy * Lw;

      const Fmag = BLI * Math.abs(sTh);
      const into = sTh > 0;
      const rr = clamp(7 + Fmag * 1.5, 9, 21);

      ctx.save();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();

      for (const f of [0.22, 0.78]) {
        const cx2 = ax + (bx - ax) * f;
        const cy2 = ay + (by - ay) * f;
        arrow(ctx, cx2 - ux * 8, cy2 - uy * 8, cx2 + ux * 8, cy2 + uy * 8, pal.sienna, 2.2);
      }
      label(ctx, 'I = '+fmt(I,1)+' A',x1-3,h*.08,pal.sienna,'right',14);

      flow(ax, ay, bx, by, rr + 8);

      // 两条边共用导线中点：青色为 B 正向，金色为 I 正向。
      const radius=Math.min(.78*Lw,Math.max(rr+4,Lw*.55));
      arrow(ctx,ox,oy,ox+Lw+14,oy,pal.cyan,1.8);
      arrow(ctx,ox,oy,bx,by,pal.sienna,2.2);
      label(ctx,'B',ox+Lw+14,oy+12,pal.cyan,'center',13);
      currentToFieldArc(ctx,t=>[ox+radius*Math.cos(t),oy-radius*Math.sin(t)],signedAngle,pal.purple);
      label(ctx,'θ = '+fmt(theta,0)+'°',x0,h*.08,pal.purple,'left',14);

      // 安培力：垂直于纸面，用 ⊗ / ⊙ 交代方向，圆的大小交代大小
      if (Math.abs(sTh) > 0.02) {
        sym(ctx, ox, oy, rr, into, pal.indigo, pal.paper);
      } else {
        probe(ctx, ox, oy, pal.alert, 3);
      }

      label(ctx, '⊗ 向里　⊙ 向外', x0, h * 0.84, pal.faint, 'left', 13);
      const stTxt =
        Math.abs(sTh) < 0.02
          ? '导线与磁场平行，安培力为零'
          : `此刻 F = ${fmt(Fmag, 2)} N，${into ? '⊗ 指向纸面里' : '⊙ 指向纸面外'}`;
      label(ctx, stTxt, x0, h * 0.90, pal.indigo, 'left', 14);

      panels.chart();
      /* 右栏：F 随 θ 的正弦曲线，带符号 —— 负的一半就是方向反过来 */
      const rc = { x: w * 0.60, y: h * 0.18, w: w * 0.35, h: h * 0.58 };
      const g = panel(ctx, rc, [0, 360], [-BLI * 1.1, BLI * 1.1], pal,
        { xlab: 'α/°', ylab: 'F/N', nx: 6, ny: 4 });
      const pts = [];
      for (let a = 0; a <= 360.001; a += 1.5) pts.push([a, BLI * Math.sin((a * Math.PI) / 180)]);
      poly(ctx, g.X, g.Y, pts, pal.indigo, 2.2);
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rc.x, g.Y(0));
      ctx.lineTo(rc.x + rc.w, g.Y(0));
      ctx.stroke();
      ctx.restore();
      probe(ctx, g.X(th), g.Y(BLI * sTh), pal.sienna, 5);
      // 图例放在图框下面：曲线在 45°–135° 那一段贴着框顶，写在框里会被压住
      label(ctx, '向里为正：F入 = BIL sinα', rc.x + 8, rc.y + rc.h + 30, pal.indigo, 'left', 14);
      label(ctx, '上半 ⊗ 向里，下半 ⊙ 向外', rc.x + 8, rc.y + rc.h + 50, pal.faint, 'left', 13);

      panels.close();
      st.readout([
        ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
        ['电流 I', fmt(I, 1), '', "A", 'orange'],
        ['导线长度 L', fmt(L, 2), '', "m", 'green'],
        ['与磁场的夹角 θ', fmt(theta, 0), '', "{}^\\circ", 'purple'],
        ['安培力大小 F = BIL|sinθ|', fmt(Fmag, 2), '', "N", 'indigo'],
        ['方向', Math.abs(sTh) < 0.02 ? '与磁场平行，为零' : into ? '垂直纸面向里 ⊗' : '垂直纸面向外 ⊙'],
        ['F/(BIL)', fmt(Math.abs(sTh), 3), '', "", 'orange'],
        ['|sinθ|', fmt(Math.abs(sTh), 3), '', "", 'green'],
        ['图像判读', '导线与磁场垂直时受力最大，平行时受力为零。'],
      ]);
      return;
    }

    /* ── ②③ 磁场垂直纸面：安培力落在纸面内 ─────────── */
    if (mode === 'in' || mode === 'out') {
      const into = mode === 'in';
      const bz = into ? -1 : 1;

      ctx.save();
      ctx.globalAlpha = 0.5;
      for (let gx = x0 + 18; gx < x1 - 8; gx += 36) {
        for (let gy = h * 0.16; gy < h * 0.82; gy += 36) {
          sym(ctx, gx, gy, 5, into, pal.mut);
        }
      }
      ctx.restore();
      label(ctx, `磁场 ${into ? '⊗' : '⊙'} 垂直纸面${into ? '向里' : '向外'}，B = ${fmt(B, 2)} T`,
        x0, h * 0.10, pal.mut, 'left', 14);

      const Lw = Math.min(w * 0.16, h * 0.23) * (0.5 + 0.5 * ((L - 0.2) / 1.0));
      const ux = Math.cos(prad);
      const uy = -Math.sin(prad);
      const ax = ox - ux * Lw;
      const ay = oy - uy * Lw;
      const bx = ox + ux * Lw;
      const by = oy + uy * Lw;

      // F = I L × B：屏幕坐标的 y 朝下，先换回数学坐标再换回来
      const fv = cross([ux, -uy, 0], [0, 0, bz]);
      const nl = Math.hypot(fv[0], fv[1]) || 1;
      const Fx = fv[0] / nl;
      const Fy = -fv[1] / nl;
      const F = BLI;

      ctx.save();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      ctx.restore();

      for (const f of [0.20, 0.80]) {
        const cx2 = ax + (bx - ax) * f;
        const cy2 = ay + (by - ay) * f;
        arrow(ctx, cx2 - ux * 8, cy2 - uy * 8, cx2 + ux * 8, cy2 + uy * 8, pal.sienna, 2.2);
      }
      label(ctx, `I = ${fmt(I, 1)} A`, bx + ux * 14, by + uy * 14, pal.sienna,
        ux >= 0 ? 'left' : 'right', 14);

      flow(ax, ay, bx, by, 0);

      // 安培力：大小恒为 BIL，方向垂直于导线落在纸面内
      const Fl = clamp(24 + F * 16, 26, Math.min(w * 0.16, h * 0.30));
      const fx = ox + Fx * Fl;
      const fy = oy + Fy * Fl;
      arrow(ctx, ox, oy, fx, fy, pal.indigo, 3);
      label(ctx, `F = ${fmt(F, 2)} N`, fx + Fx * 12, fy + Fy * 12, pal.indigo,
        Fx >= 0 ? 'left' : 'right', 14);

      // 力与导线的直角记号，画在 O 点的另一侧，免得压在力的箭头上
      const h2 = 11;
      ctx.save();
      ctx.strokeStyle = pal.faint;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ox + ux * h2, oy + uy * h2);
      ctx.lineTo(ox + ux * h2 + Fx * h2, oy + uy * h2 + Fy * h2);
      ctx.lineTo(ox + Fx * h2, oy + Fy * h2);
      ctx.stroke();
      ctx.restore();

      label(ctx, '安培力在纸面内，垂直于导线', x0, h * 0.86, pal.faint, 'left', 13);
      label(ctx, `F = BIL = ${fmt(F, 2)} N`, x0, h * 0.92, pal.indigo, 'left', 14);

      panels.chart();
      /* 右栏：F 不随 φ 变，一条水平的直线 */
      const rc = { x: w * 0.60, y: h * 0.18, w: w * 0.35, h: h * 0.58 };
      const g = panel(ctx, rc, [0, 180], [0, BLI * 1.08], pal,
        { xlab: 'φ/°', ylab: 'F/N', nx: 6, ny: 4 });
      poly(ctx, g.X, g.Y, [[0, BLI], [180, BLI]], pal.indigo, 2.2);
      probe(ctx, g.X(ph), g.Y(BLI), pal.sienna, 5);
      label(ctx, 'F = BIL（三个因子都不变）', rc.x + 8, rc.y + rc.h + 30, pal.indigo, 'left', 14);
      label(ctx, '这正是 θ = 90° 时的那条最大线', rc.x + 8, rc.y + rc.h + 50, pal.faint, 'left', 13);

      panels.close();
      st.readout([
        ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
        ['电流 I', fmt(I, 1), '', "A", 'orange'],
        ['导线长度 L', fmt(L, 2), '', "m", 'green'],
        ['导线方向角 φ', fmt(ph, 0), '', "{}^\\circ", 'purple'],
        ['导线与磁场夹角', '90°（垂直）'],
        ['安培力 F = BIL', fmt(F, 2), '', "N", 'indigo'],
        ['F/(BIL)', '1.000'],
        ['方向', into ? '在纸面内，由 ⊗ 场定' : '在纸面内，由 ⊙ 场定'],
        ['图像判读', '导线始终垂直于磁场，转动只改变受力方向。'],
      ]);
      return;
    }

    const width=.54*w, P=projector(orb,width,h,[1.32,1.07,.98]);
    const cos=Math.cos(rad), absSin=Math.abs(sTh);
    const origin=P(0,0,0), toField=P(1.19,0,0);
    const length=.56+.47*(L-.2);
    const onWire=u=>P(u*cos,u*sTh,0);
    const plane=[P(-1.19,-.92,0),P(1.19,-.92,0),P(1.19,.92,0),P(-1.19,.92,0)];
    ctx.save();ctx.fillStyle=pal.cyan;ctx.globalAlpha=.07;
    ctx.beginPath();plane.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
    ctx.globalAlpha=.35;
    for(const y of [-.88,-.44,.44,.88]) arrow(ctx,...P(-1.18,y,0),...P(1.18,y,0),pal.cyan,1);
    ctx.restore();
    strokePath(ctx,[onWire(-length),onWire(length)],pal.graphite,4);
    const phase=(T*(.18+.03*I))%1;
    for(let j=0;j<4;j++){
      const u=length*(2*((phase+j/4)%1)-1);
      probe(ctx,...onWire(u),pal.orange,1.6);
    }
    arrow(ctx,...origin,...toField,pal.cyan,2.1);
    const tip=onWire(length);
    arrow(ctx,...origin,...tip,pal.orange,2.6);
    label(ctx,'B',toField[0],toField[1]+13,pal.cyan,'center',14);
    label(ctx,'I',tip[0],tip[1]-12,pal.orange,'center',14);
    currentToFieldArc(ctx,t=>P(.37*Math.cos(t),.37*Math.sin(t),0),signedAngle,pal.purple);
    probe(ctx,...origin,pal.graphite,2.6);
    const forceDir = cross([cos,sTh,0], [1,0,0]);
    if (absSin > 1e-8) {
      const force = P(0,0,.96*forceDir[2]);
      const eyeZ = Math.cos(orb.yaw()) * Math.cos(orb.pitch());
      if (Math.abs(eyeZ) > .997) {
        // 沿力方向看时，屏幕上的箭头退化为一点。按当前观察方向判别点或叉。
        sym(ctx,...origin,8,forceDir[2]*eyeZ < 0,pal.indigo,pal.paper);
      } else {
        arrow(ctx,...origin,...force,pal.indigo,2.8);
      }
      const dx=force[0]-origin[0], dy=force[1]-origin[1], length=Math.hypot(dx,dy);
      const alongSight = Math.abs(eyeZ) > .997 || length < 1;
      label(ctx,'F',force[0]+(alongSight ? 13 : 12*dx/length),
        force[1]+(alongSight ? 10 : 12*dy/length),pal.indigo,'center',14);
    }
    label(ctx,'夹角 θ = '+fmt(theta,0)+'°',width/2,14,pal.purple,'center',14);
    label(ctx,absSin<1e-8?'电流与磁场共线，F = 0':'F = '+fmt(BLI*absSin,2)+' N，垂直于导线与磁场所在平面',width/2,h-13,pal.ink,'center',13);

    panels.chart();
    /* 右栏：|F| 随 θ 变化，90° 与 270° 两处各有一个峰 */
    const rc = { x: w * 0.60, y: h * 0.18, w: w * 0.35, h: h * 0.58 };
    const g = panel(ctx, rc, [0, 360], [0, BLI * 1.08], pal,
      { xlab: 'α/°', ylab: 'F/N', nx: 6, ny: 4 });
    const pts = [];
    for (let a = 0; a <= 360.001; a += 1.5) pts.push([a, BLI * Math.abs(Math.sin((a * Math.PI) / 180))]);
    poly(ctx, g.X, g.Y, pts, pal.indigo, 2.2);
    probe(ctx, g.X(th), g.Y(BLI * absSin), pal.sienna, 5);
    label(ctx, 'F = BIL sinθ', rc.x + 8, rc.y + rc.h + 30, pal.indigo, 'left', 14);
    label(ctx, 'α = 90°、270° 时力最大', rc.x + 8, rc.y + rc.h + 50, pal.faint, 'left', 13);

    panels.close();
    st.readout([
      ['磁感应强度 B', fmt(B, 2), '', "T", 'indigo'],
      ['电流 I', fmt(I, 1), '', "A", 'orange'],
      ['导线长度 L', fmt(L, 2), '', "m", 'green'],
      ['导线与磁场夹角 θ', fmt(theta, 0), '', "{}^\\circ", 'purple'],
      ['安培力 F = BIL|sinθ|', fmt(BLI * absSin, 2), '', "N", 'indigo'],
      ['方向', absSin < 1e-8 ? '共线，力为零' : sTh > 0 ? '沿 −z（导线平面背面）' : '沿 +z（导线平面正面）'],
      ['F/(BIL)', fmt(absSin, 3), '', "", 'orange'],
      ['图像判读', '右手四指沿较小角从电流转向磁场，拇指指向安培力。电流与磁场共线时力为零。'],
    ]);
  }

  return { reset() { T = 0; }, frame, orbit: orb };
}
