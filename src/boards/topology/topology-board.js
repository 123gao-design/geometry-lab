import { SidebarChapterBoard } from '../grouped-chapter-board.js';

export class TopologyBoard extends SidebarChapterBoard {
  constructor(root, width, height) {
    super(root, width, height);
    this.proof.classList.add('compact-calculus-notes');
    this.values.classList.add('short-calculus-readings');
  }
}

// 同一道题的不同模型共用一行预设，亮点标明当前模型。
export function modelButtons(board, models, select) {
  const buttons = models.map(([key, label], i) => board.btnM(label, () => {
    buttons.forEach((button, j) => button.classList.toggle('on', i === j));
    select(key);
    board.render();
  }, { on: i === 0 }));
}
