import { SidebarChapterBoard } from '../grouped-chapter-board.js';
import { ChapterScene } from '../chapter-scene.js';
import { arrow3, view, v3, mul3, makeCam } from '../../lib/solid3d.js';

// 避开常用法向量与初始视线重合，初始画面就能看见垂足、投影和向量长度。
const initialView = { yaw: -0.97, pitch: 0.48 };

export class SpaceBoard extends SidebarChapterBoard {
  constructor(root) {
    super(root, 660, 430);
    this.camera = makeCam(initialView);
    this.proof.classList.add('compact-space-notes');
  }

  resetView() {
    const reset = this.btn('重置视角', () => {
      Object.assign(this.camera, initialView);
      this.render();
    }, { preset: false });
    this.switchGroup.appendChild(reset);
  }
}

// 先收集世界坐标，再对当前投影取景。箭头、刻度和点名在取景后以屏幕像素排版。
export class SpaceScene {
  constructor(board, cam) {
    this.scene = new ChapterScene(board, cam);
    this.cam = cam;
    this.points = [];
    this.commands = [];
    this.labels = [];
  }

  P(p) { return view(p, this.cam); }

  path(points, options) {
    this.points.push(...points);
    this.commands.push(s => s.path(points, options));
  }
  line(a, b, options) { this.path([a, b], options); }
  poly(points, options) {
    this.points.push(...points);
    this.commands.push(s => s.poly(points, options));
  }
  dot(point, radius, options) {
    this.points.push(point);
    this.commands.push(s => s.dot(point, radius, options));
  }
  arrow(a, b, options) {
    this.points.push(a, b);
    this.commands.push(s => arrow3(s, a, b, options));
    const from = this.P(a), to = this.P(b);
    const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy) || 1;
    return { ux: dx / length, uy: dy / length };
  }
  axes(length) {
    const origin = v3(0, 0, 0);
    for (const [name, tip, color] of [
      ['x', v3(length, 0, 0), '#ff7b8a'],
      ['y', v3(0, length, 0), '#67e8f9'],
      ['z', v3(0, 0, length), '#ffd166'],
    ]) {
      this.line(mul3(tip, -0.32), origin, { stroke: color, w: 1, op: 0.55 });
      const { ux, uy } = this.arrow(origin, tip, { stroke: color, w: 1.5, op: 0.8 });
      this.label(tip, name, { dx: ux * 17, dy: uy * 17 + 4, size: 14, fill: color });
    }
  }
  tick(point, nx, ny, color) {
    this.commands.push(s => {
      const q = s.P(point);
      s.push(q.d + 0.5, () => s.B.seg({ x: q.x - nx * 3.6, y: q.y - ny * 3.6 },
        { x: q.x + nx * 3.6, y: q.y + ny * 3.6 }, { stroke: color, 'stroke-width': 1.3 }));
    });
  }
  label(point, value, options = {}) {
    this.points.push(point);
    this.labels.push({ point, value, options });
  }

  flush() {
    const s = this.scene;
    s.fitPoints(this.points, 38);
    Object.assign(this.cam, s.cam); // WebGL 的实体与 SVG 的截痕共用本次取景。
    for (const draw of this.commands) draw(s);
    const occupied = [];
    // 轴名与几何点优先占位，密集投影中可以省略次要的数字刻度。
    this.labels.sort((a, b) => Number(!!a.options.tick) - Number(!!b.options.tick));
    for (const { point, value, options } of this.labels) {
      const q = s.P(point), size = options.size ?? 13;
      const width = [...value].reduce((w, ch) => w + (ch.charCodeAt(0) > 0x2e00 ? 1 : 0.65) * size, 4);
      const wantedX = q.x + (options.dx ?? 0), wantedY = q.y + (options.dy ?? 0);
      const shifts = options.tick ? [[0, 0]] : [[0, 0], [0, -size - 3], [0, size + 3], [width, 0], [-width, 0]];
      for (const [index, [dx, dy]] of shifts.entries()) {
        const x = Math.max(width / 2 + 4, Math.min(s.B.w - width / 2 - 4, wantedX + dx));
        const y = Math.max(size + 4, Math.min(s.B.h - 5, wantedY + dy));
        const overlaps = occupied.some(r => Math.abs(r.x - x) < (width + r.width) / 2 + 2 && Math.abs(r.y - y) < (size + r.size) / 2);
        if (overlaps && (options.tick || index < shifts.length - 1)) continue;
        occupied.push({ x, y, width, size });
        s.label(point, value, { ...options, dx: x - q.x, dy: y - q.y });
        break;
      }
    }
    s.flush();
  }
}
