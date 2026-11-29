import { Board, hEl, mk, texMix } from '../lib/board.js';
import { glowDot, setPalette } from '../lib/diagram-palette.js';
import { paperHalo } from '../lib/diagram-paper.js';
import './info-readings.css';
import './light-readings.css';
import './chapter-board.css';
import chapterCSS from './chapter-board.css?inline';
import infoCSS from './info-readings.css?inline';
import lightCSS from './light-readings.css?inline';

// 早期章节以同一批色号标记构图对象。绘制时换成当前纸面的实色，保留原来的对象配对。
const tones = {
  '#5cadff': 'blue', '#ffd166': 'gold', '#ff9e4a': 'orange', '#4ade80': 'green',
  '#7ee787': 'green', '#c084fc': 'violet', '#67e8f9': 'mint', '#ff7b8a': 'red',
  '#ff7b72': 'red', '#e8eefc': 'ink', '#fff': 'ink', '#0a0d14': 'paper', '#12161f': 'paper',
  '#93a1b5': 'guide', '#8fa3bd': 'guide', '#5c6a80': 'guide', '#2b3b53': 'axis',
  '#2b4260': 'axis', '#3f5f8f': 'rule', '#aebdd2': 'guide', '#22314a': 'axis',
  '#e8eef7': 'ink', '#c8d4e4': 'ink',
};
function palette(board, background, scheme) {
  setPalette(board, background, scheme);
  board.drawingColors = Object.fromEntries(Object.entries(tones).map(([code, role]) => [code, board.diagramColors[role]]));
}

// 旧图的短标签有 F₁、Sₙ、e^{iθ} 等记法。已有的 LaTeX 段原样保留。
function mathLabel(text) {
  return String(text).split('$').map((part, index) => {
    if (index % 2) return '$' + part + '$';
    return part.replace(/[A-Za-z0-9α-ωΑ-Ω∑∠√∞|(+−-][A-Za-z0-9α-ωΑ-Ω₀-₉ₙₖ⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ∑∠√∞·×÷=+−/^_{}()[\]|<>≤≥≠≈±°.′-]*/gu, token => {
      if (!/[A-Za-z0-9α-ωΑ-Ω∞]/u.test(token) || /[A-Za-z]{4,}/.test(token)) return token;
      // 单独一个不配对的上下标运算符仍是正文标点。
      if (/[_^]$/.test(token)) return token;
      const math = token.replace(/′/g, "'").replace(/[₀-₉ₙₖ]+/gu, s => '_{' + s.normalize('NFKC') + '}')
        .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹ⁿ]+/gu, s => '^{' + s.normalize('NFKC') + '}')
        .replace(/(sin|cos|tan|cot|log|ln)/g, '\\$1 ')
        .replace(/√([a-zA-Z0-9α-ω])/gu, '\\sqrt{$1}');
      return '$' + math + '$';
    });
  }).join('');
}

export class ChapterBoard extends Board {
  constructor(root, width, height, { side = false, proof = false } = {}) {
    super(root, width, height, { onAppearanceChange: palette, preciseSliders: true });
    root.classList.add('fn-board', 'chapter-board');
    if (side || proof) root.classList.add('chapter-side');
    this.song = getComputedStyle(root).getPropertyValue('--font-song').trim() || 'serif';
    paperHalo(this);
    this.chipRow.classList.add('fn-chapter-readings');
    this.chipRow.dataset.readingStyle = 'info';
    this.values = hEl('div', { class: 'fn-reading-group', role: 'group', 'aria-label': '公式与读数' }, this.chipRow);
    if (side) root.insertBefore(this.values, this.chipRow);
    if (proof) {
      root.classList.add('chapter-proof-board');
      this.proof = hEl('div', { class: 'fn-reading-group chapter-proof', role: 'group', 'aria-label': '推导过程' });
      root.insertBefore(this.proof, this.chipRow);
    }
    this.legend = hEl('div', { class: 'chapter-legend', role: 'group', 'aria-label': '图例' });
    root.insertBefore(this.legend, this.chipRow);
    this._hint = hEl('p', { class: 'fn-board-guide' }, root);
  }

  // 每项读数的章内用途由创建处指定。判读沿用 chipM，推导用 formula，数值用 readout。
  readout(label, tone) {
    const role = tone ?? ['blue', 'gold', 'mint'][this.values.childElementCount % 3];
    const update = super.readout(label, role);
    update.el.style.setProperty('--reading-color', 'var(--pj-' + role + ')');
    this.values.appendChild(update.el);
    return update;
  }
  formula(label) {
    const update = super.chipM(mathLabel(label));
    update.el.dataset.readingStyle = 'light';
    return update;
  }
  sideFormula(label) {
    const update = this.formula(label);
    (this.proof ?? this.values).appendChild(update.el);
    return update;
  }
  chip(label) { return this.chipM(label); }
  chipM(label) {
    const update = super.chipM(mathLabel(label));
    const set = (value, state) => update(mathLabel(value), state);
    return Object.assign(set, { el: update.el, pulse: update.pulse });
  }

  tex(p, text, options) {
    const node = super.tex(p, mathLabel(text), options);
    node.firstElementChild.style.fontFamily = this.song;
    return node;
  }
  text(p, value, attrs = {}) {
    // 坐标轴刻度沿用 grid 的基线和对齐点，数字与几何点名用真正的 KaTeX 排版。
    return this.textM(p, String(value), attrs);
  }
  hint(text) {
    this._hintT = text;
    this._hint.innerHTML = texMix(mathLabel(text));
    this._hint.style.display = text && this._foot ? '' : 'none';
  }
  hintM(text) { this.hint(text); }

  slider(label, min, max, step, value, onChange, key, format) {
    return super.slider(label, min, max, step, value, onChange, key,
      format ?? (number => mathLabel(label + ' ' + number)));
  }
  btn(label, action, options) { return this.btnM(label, action, options); }
  btnM(label, action, options) {
    const btn = super.btnM(mathLabel(label), action, options);
    if (/^[①-⑳]/.test(label)) {
      this.presets ??= hEl('div', { class: 'chapter-presets', role: 'group', 'aria-label': '例题预设' }, this.ctrl);
      this.presets.appendChild(btn);
    }
    return btn;
  }

  setLegend(entries) {
    const key = JSON.stringify(entries);
    if (key === this.legendKey) return;
    this.legendKey = key;
    this.legend.replaceChildren();
    for (const [tone, label, kind = 'solid'] of entries) {
      const item = hEl('span', { class: 'chapter-key' }, this.legend);
      item.style.color = 'var(--pj-' + tone + ')';
      hEl('i', { class: kind, 'aria-hidden': 'true' }, item);
      hEl('span', {}, item).innerHTML = texMix(mathLabel(label));
    }
  }

  handle(options) {
    const handle = super.handle({ ...options, r: options.thin ? 3 : 3.8 });
    handle.setAttribute('stroke', 'transparent');
    handle.setAttribute('stroke-width', '15');
    return handle;
  }
  dot(point, radius, attrs = {}) {
    // 透明填充的圈表示排除值、包络或参照，须保留原来的半径和描边。
    const filled = attrs.fill && !['none', 'transparent', 'var(--pj-paper)', '#0a0d14'].includes(attrs.fill);
    if (!filled || radius > 10 || attrs['fill-opacity'] != null) return super.dot(point, radius, attrs);
    const core = super.dot(point, Math.min(radius, 3.8), { ...attrs, stroke: 'none' });
    if (radius >= 5 || (radius >= 4 && attrs.stroke === 'var(--pj-paper)')) this.halo(point, core.getAttribute('fill'));
    return core;
  }
  halo(point, color) {
    if (this.glowing.some(p => Math.hypot(point.x - p.x, point.y - p.y) < 1)) return;
    this.glowing.push(point);
    glowDot(this, point, color, 8);
  }
  render() {
    this.glowing = [];
    super.render();
    this.syncPaperHalo?.();
    for (const { c, st } of this.handles) {
      if (c.style.display === 'none' || c.getAttribute('visibility') === 'hidden') continue;
      const color = this.drawingColors[st.color] || st.color || this.diagramColors.gold;
      c.setAttribute('fill', color);
      this.halo(st.get(), color);
    }
  }

  async _svgXML() {
    const xml = await super._svgXML();
    // 导出独立排版，在图下保留当前的图例与核验，长公式按实际高度分配空间。
    const plot = new DOMParser().parseFromString(xml, 'image/svg+xml').documentElement;
    const sheet = hEl('div', { class: 'board fn-board chapter-print' });
    for (const [name, color] of Object.entries(this.diagramColors)) sheet.style.setProperty('--pj-' + name, color);
    sheet.style.setProperty('--font-song', this.song);
    sheet.style.width = this.w + 'px';
    const footer = this.chipRow.cloneNode(true);
    if (this.values.parentElement === this.root) footer.prepend(this.values.cloneNode(true));
    if (this.proof) footer.prepend(this.proof.cloneNode(true));
    sheet.append(this.legend.cloneNode(true), footer);
    sheet.style.position = 'absolute';
    sheet.style.left = '-100000px';
    document.body.appendChild(sheet);
    let footerHeight, legendHeight;
    try {
      footerHeight = Math.ceil(sheet.getBoundingClientRect().height) + 4;
      legendHeight = sheet.firstElementChild.offsetHeight;
    }
    finally { sheet.remove(); }
    sheet.style.removeProperty('position');
    sheet.style.removeProperty('left');
    const height = this.h + footerHeight;
    const page = mk('svg', { width: this.w, height, viewBox: '0 0 ' + this.w + ' ' + height });
    mk('rect', { width: this.w, height, fill: this.diagramColors.paper }, page);
    page.appendChild(plot);
    const style = mk('style', {}, page);
    style.textContent = infoCSS + lightCSS + chapterCSS;
    mk('foreignObject', { y: this.h, width: this.w, height: footerHeight }, page).appendChild(sheet);
    mk('rect', { x: 2, y: 2, width: this.w - 4, height: this.h + legendHeight,
      rx: 12, fill: 'none', stroke: this.diagramColors.axis, 'stroke-dasharray': '7 6' }, page);
    return new XMLSerializer().serializeToString(page);
  }
}
