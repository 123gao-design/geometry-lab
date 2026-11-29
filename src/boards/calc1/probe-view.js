// 保留各预设的基础视野，只在探针超出时扩展。纵轴等比例调整刻度密度。
export function probeView(board, xr, yr, x, heights, grid = {}) {
  const finite = heights.filter(Number.isFinite);
  const lo = Math.min(yr[0], ...finite), hi = Math.max(yr[1], ...finite);
  const m = board.mapFit(Math.min(xr[0], x), Math.max(xr[1], x), lo, hi, [46, 32, 550, 320], 14);
  const target = (hi - lo) / 7;
  const unit = 10 ** Math.floor(Math.log10(target));
  const step = [1, 2, 5, 10].find(n => n * unit >= target) * unit;
  const ticks = lo < yr[0] || hi > yr[1] ? undefined : grid.yt;
  board.grid({ ...m, sx: 1, lx: 1, ...grid, sy: step, ly: step, yt: ticks });
  return m;
}

/** 在靠近右边框时，把探针读数放在点的左侧。坐标为画板像素。 */
export function probeLabel(board, point, text, options) {
  if (point.y < 0 || point.y > board.h) return;
  const onLeft = point.x > board.w - 100;
  board.tex({ x: point.x + (onLeft ? -8 : 8), y: point.y }, text,
    { ...options, anchor: onLeft ? 'end' : 'start' });
}
