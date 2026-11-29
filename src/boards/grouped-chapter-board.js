import { ChapterBoard } from './chapter-board.js';
import { hEl } from '../lib/board.js';

export class GroupedChapterBoard extends ChapterBoard {
  constructor(...args) {
    super(...args);
    this.root.classList.add('grouped-chapter-board', 'single-preset-row');
    const row = hEl('div', { class: 'coordinate-controls' }, this.ctrl);
    this.rangeGroup = hEl('div', { class: 'coordinate-ranges' }, row);
    this.switchGroup = hEl('div', { class: 'coordinate-switches', role: 'group', 'aria-label': '画板控制' }, row);
  }

  wash(tone, opacity) {
    const alpha = Math.round(opacity * 255).toString(16).padStart(2, '0');
    return this.diagramColors[tone] + alpha;
  }

  slider(...args) {
    const input = super.slider(...args);
    this.rangeGroup.appendChild(input.parentElement);
    return input;
  }

  _toggle(...args) {
    const toggle = super._toggle(...args);
    this.switchGroup.appendChild(toggle.button);
    return toggle;
  }
}

// 主图与右侧说明框等高。公式先于实时读数，底部仍用 chipM 放置判读。
export class SidebarChapterBoard extends GroupedChapterBoard {
  constructor(root, width, height) {
    super(root, width, height, { proof: true });
    this.proof.classList.add('chapter-readout-panel');
    this.proof.setAttribute('aria-label', '公式与实时结果');
    this.values.classList.add('side-readouts');
    this.proof.appendChild(this.values);
  }

  sideInfo(label) {
    this.results ??= hEl('div', { class: 'fn-reading-group side-results', 'data-reading-style': 'info' }, this.proof);
    const update = this.chipM(label);
    this.results.appendChild(update.el);
    return update;
  }

  sideFormula(label) {
    const update = this.formula(label);
    this.proof.insertBefore(update.el, this.values);
    return update;
  }
}

// 并排比较几何图和数据图，图下先核对读数，再读公式。
export class PairedPlotBoard extends GroupedChapterBoard {
  constructor(root) {
    super(root, 740, 350, { proof: true });
    root.classList.add('chapter-notes-below');
    this.proof.classList.add('chapter-readout-panel', 'compact-calculus-notes');
    this.proof.setAttribute('aria-label', '实时读数与公式');
    this.values.classList.add('side-readouts', 'single-reading-row');
    this.proof.appendChild(this.values);
    this.leftPlot = [28, 18, 320, 302];
    this.rightPlot = [392, 18, 320, 302];
  }

  plotTitles(left, right) {
    for (const [frame, title] of [[this.leftPlot, left], [this.rightPlot, right]]) {
      const [x, y, width, height] = frame;
      this.tex({ x: x + width / 2, y: y + height + 15 }, title,
        { anchor: 'mid', size: 13, color: this.diagramColors.ink, w: width });
    }
  }
}

export function presets(board, names, select) {
  const digits = '①②③④⑤⑥⑦⑧';
  const buttons = names.map((name, i) => board.btnM(digits[i] + ' ' + name, () => {
    select(i);
    board.render();
  }));
  return index => buttons.forEach((button, i) => {
    button.classList.toggle('on', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}
