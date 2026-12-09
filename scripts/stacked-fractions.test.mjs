import assert from 'node:assert/strict';
import katex from 'katex';
import { stackedFractions } from '../src/lib/stacked-fractions.js';

const examples = [
  ['x^2/a^2+y^2/b^2=1', '\\frac{x^2}{a^2}+\\frac{y^2}{b^2}=1'],
  ['(a+b)/(c-d)', '\\frac{a+b}{c-d}'],
  ['|AF_1|/|F_1B|', '\\frac{|AF_1|}{|F_1B|}'],
  ['a/b/c', '\\frac{\\frac{a}{b}}{c}'],
  ['x\\div y', '\\frac{x}{y}'],
  ['a/(-b)', '\\frac{a}{-b}'],
  ['\\frac{x}{1+1/n}', '\\frac{x}{1+\\frac{1}{n}}'],
  ['(-\\infty,-1/2]', '(-\\infty,-\\frac{1}{2}]'],
  ['\\sum_{i=1}^n x_i/n', '\\sum_{i=1}^n \\frac{x_i}{n}'],
  ['\\sin x/\\cos x', '\\frac{\\sin x}{\\cos x}'],
  ['R_\\text{A}/R_\\text{x}', '\\frac{R_\\text{A}}{R_\\text{x}}'],
  ['1/2\\,\\text{m/s}', '\\frac{1}{2}\\,\\text{m/s}'],
  ['\\int x/y\\,dx', '\\int \\frac{x}{y}\\,dx'],
  ['\\bigl(x+1\\bigr)/2', '\\frac{x+1}{2}'],
  ['a/\\|v\\|', '\\frac{a}{\\|v\\|}'],
  ['G/H', 'G/H'],
  ['X/{\\sim}', 'X/{\\sim}'],
  ['\\text{km/h}', '\\text{km/h}'],
  ['\\url{https://example.org/a/b}', '\\url{https://example.org/a/b}'],
];
for (const [source, expected] of examples) {
  const output = stackedFractions(source);
  assert.equal(output, expected, source);
  assert.equal(stackedFractions(output), output, source);
  katex.renderToString(output, { throwOnError: true, strict: 'ignore' });
}
