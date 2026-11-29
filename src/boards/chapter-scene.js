// Keep painter's depth ordering when drawing chapter labels and small projected points.
import { Scene } from '../lib/solid3d.js';

export class ChapterScene extends Scene {
  fitPoints(points, padding = 24) {
    // 投影中心跟随可见顶点，保留旋转角度以及用户设置的画板缩放。
    this.cam = { ...this.cam, cx: 0, cy: 0, s: 1 };
    const projected = points.map(point => this.P(point));
    const xs = projected.map(point => point.x), ys = projected.map(point => point.y);
    const left = Math.min(...xs), right = Math.max(...xs), top = Math.min(...ys), bottom = Math.max(...ys);
    const scale = Math.min((this.B.w - 2 * padding) / Math.max(right - left, 1e-9),
      (this.B.h - 2 * padding) / Math.max(bottom - top, 1e-9));
    this.cam.s = scale;
    this.cam.cx = (this.B.w - scale * (left + right)) / 2;
    this.cam.cy = (this.B.h - scale * (top + bottom)) / 2;
  }

  dot(point, radius, options = {}) {
    if (radius > 8 || options.op != null) return super.dot(point, radius, options);
    const p = this.P(point);
    this.push(p.d + (options.bias || 0), () => {
      const core = this.B.dot(p, Math.min(radius, 3.8), { fill: options.fill || '#ffd166' });
      if (radius >= 4) this.B.halo(p, core.getAttribute('fill'));
    });
  }

  label(point, value, options = {}) {
    const p = this.P(point);
    this.push(Infinity, () => this.B.text({ x: p.x + (options.dx ?? 0), y: p.y + (options.dy ?? 0) }, value, {
      fill: options.fill, 'font-size': options.size ?? 13, 'text-anchor': options.anchor || 'middle',
      'font-weight': options.bold ?? 700,
    }));
  }
}
