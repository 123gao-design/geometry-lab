import { GroupedChapterBoard } from './grouped-chapter-board.js';
import { mk } from '../lib/board.js';

export class CoordinateBoard extends GroupedChapterBoard {
  constructor(...args) {
    super(...args);
    this.root.classList.add('coordinate-board');
  }
}

// 只裁几何线段，轴箭头、刻度和点名仍保留各自的留白。
export class LineCircleBoard extends CoordinateBoard {
  grid(map) {
    this.plotClip = null;
    super.grid(map);
    const id = this.uid + '-axes';
    const clip = mk('clipPath', { id }, this.dyn);
    const x = map.px(map.X0), y = map.py(map.Y1);
    mk('rect', { x, y, width: map.px(map.X1) - x, height: map.py(map.Y0) - y }, clip);
    this.plotClip = 'url(#' + id + ')';
  }

  seg(start, end, attrs) {
    return super.seg(start, end, this.plotClip ? { ...attrs, 'clip-path': this.plotClip } : attrs);
  }
}
