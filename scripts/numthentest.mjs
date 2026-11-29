// 在项目目录运行 node scripts/numthentest.mjs。通过 Vite 加载含样式的真实画板入口。
import assert from 'node:assert/strict';
import { createServer as createHttpServer } from 'node:http';
import { createServer } from 'vite';
import { audit, click, install, rootEl, setSlider } from './boardmock.mjs';

install();
const server = await createServer({
  configFile: false, appType: 'custom', optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, watch: null, hmr: { server: createHttpServer() } },
});

const cases = {
  'basic/divmodlab': [
    [[], { '商 $q$': '$6$', '余数 $r$': '$5$' }],
    [[17, 5], { '商 $q$': '$3$', '余数 $r$': '$2$' }],
    [[60, 2], { '商 $q$': '$30$', '余数 $r$': '$0$' }],
    [[0, 12], { '商 $q$': '$0$' }],
  ],
  'basic/gcdlab': [
    [[], { 最大公约数: '$6$', 除法步数: '$3$', 裴蜀等式: /\(-1\).*\(2\)=6/ }],
    [[40, 15], { 最大公约数: '$5$' }], [[8, 24], { 最大公约数: '$8$' }],
  ],
  'basic/conglab': [
    [[], { '$a-b$': '$21$', 判读: /两针同刻度/ }], [[7, 47, 30], { 判读: /两针异刻度/ }],
  ],
  'basic/linearcong': [
    [[], { 解个数: '$4$', 模内解集: '$2$，$5$，$8$，$11$' }],
    [[4, 5, 12], { 解个数: '$0$' }], [[12, 0, 12], { 解个数: '$12$' }],
  ],
  'theorem/primelab': [
    [[], { 素数个数: /60\)=17/, 最后一个素数: '$59$' }],
    [[10], { 最后一个素数: '$7$' }], [[13], { 最后一个素数: '$13$' }],
  ],
  'theorem/philab': [
    [[], { 互素格数: '$8$', '$\\varphi(n)$': '$8$' }],
    [[36], { 互素格数: '$12$' }], [[7], { 互素格数: '$6$' }],
  ],
  'theorem/fermatlab': [
    [[], { 阶: '$6$' }], [[12, 5], { 阶: '$2$' }],
    [[12, 6], { 阶: '未定义', 判读: /余数 \$0\$/ }],
  ],
  'theorem/crtlab': [
    [[], { 第一余数: '$1$', 第二余数: '$2$', 解的周期: '$15$' }],
    [[4, 6, 20], { 解的周期: '$12$', 最小非负解: '$8$' }],
  ],
  'theorem/mobius': [
    [[], { '$\\tau(n)$': '$6$', '$\\sigma(n)$': '$28$', '除数上的 $\\mu$ 和': '$0$' }],
    [[1], { '除数上的 $\\mu$ 和': '$1$' }], [[36], { '$\\tau(n)$': '$9$', '除数上的 $\\mu$ 和': '$0$' }],
  ],
  'residue/quadres': [
    [[], { 二次剩余个数: '$3$', 平方根: /3,.*4/ }],
    [[0, 3], { '判别值（模 $p$）': '$6$', 平方根: /无解/ }],
    [[5, 22], { 二次剩余个数: '$11$' }],
  ],
  'residue/primroot': [
    [[], { 阶: '$6$', 原根个数: /6\)=2/ }], [[0, 2], { 阶: '$3$' }],
  ],
  'residue/diophant': [
    [[], { 特解: '$(2,1)$' }], [[4, 6, 15], { 特解: '无' }],
    [[6, 5, 1], { 特解: '$(1,-1)$' }],
  ],
  'residue/rsalab': [
    [[], { '公钥 $(n,e)$': '$(35,5)$', '私钥指数 $d$': '$5$', 判读: /还原 \$7/ }],
    [[0, 1, 3, 12], { 判读: /还原 \$12/ }], [[2, 2], { '私钥指数 $d$': '—' }],
    [[0, 1, 5, 35], { 判读: /还原 \$0/ }],
  ],
};

function inspect(board) {
  assert.deepEqual(audit(board.dyn), []);
  assert.equal(board.values.parentElement, board.proof);
  assert(board.legend.childElementCount > 0);
  function walk(el) {
    assert(!el.innerHTML.includes('katex-error'), el.textContent);
    if (el.tagName === 'CIRCLE') {
      assert(+el.attrs.cx >= 0 && +el.attrs.cx <= board.w);
      assert(+el.attrs.cy >= 0 && +el.attrs.cy <= board.h);
    }
    el.children.forEach(walk);
  }
  walk(board.root);
}

try {
  for (const [path, scenarios] of Object.entries(cases)) {
    const { createBoard } = await server.ssrLoadModule('/src/boards/numtheory/' + path + '.js');
    const board = createBoard(rootEl());
    for (const [inputs, expected] of scenarios) {
      inputs.forEach((v, i) => setSlider(board.sliders[i].s, v));
      for (const [label, value] of Object.entries(expected)) {
        const actual = board.chips.find(c => c.label === label)?.text;
        if (value instanceof RegExp) assert.match(actual, value, path + ' ' + label);
        else assert.equal(actual, value, path + ' ' + label);
      }
      inspect(board);
    }
    if (board.presets) for (const btn of board.presets.children) {
      click(btn);
      assert(btn.classList.contains('on'));
      inspect(board);
    }
    for (const [bg, scheme] of [['#fff8ec', 'sand'], ['#142032', 'abyss']]) {
      board._onAppearanceChange(board, bg, scheme);
      board.render();
      inspect(board);
    }
  }
  console.log('初等数论 13 幅画板的交互、公式、数值与主题检查通过。');
} finally {
  await server.close();
}
