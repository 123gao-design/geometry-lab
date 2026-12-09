// Format authored slash notation only inside TeX. Keep operand boundaries when
// descending into subscripts, brackets, absolute values and existing fractions.
const tokens = /\\[a-zA-Z]+|\\[\s\S]|[a-zA-Z]|\s+|[\s\S]/gu;
const symbols = /^\\(?:(?:var)?epsilon|Epsilon|alpha|beta|[Gg]amma|[Dd]elta|zeta|eta|[Tt]heta|vartheta|iota|kappa|[Ll]ambda|mu|nu|[Xx]i|[Pp]i|varpi|rho|varrho|[Ss]igma|varsigma|tau|[Uu]psilon|[Pp]hi|varphi|chi|[Pp]si|[Oo]mega|ell|hbar|partial|nabla|infty|imath|jmath|Re|Im|sin|cos|tan|cot|sec|csc|arcsin|arccos|arctan|sinh|cosh|tanh|ln|log|exp|det|dim|ker|gcd|min|max|arg|prime)$/;
const largeOperators = /^\\(?:sum|prod|int|iint|iiint|oint|lim|liminf|limsup|sup|inf|bigcup|bigcap)$/;
const fonts = /^\\(?:text[a-z]*|mathrm|mathbf|mathsf|mathit|mathcal|mathbb|mathfrak|operatorname)$/;
const accents = /^\\(?:sqrt|vec|hat|widehat|bar|overline|underline|overrightarrow|overleftarrow|boldsymbol|dot|ddot|tilde|widetilde)$/;
const smallSpace = /^(?:\s+|\\[,!:; ])$/;
const unitText = /^\\(?:text|mathrm)\s*\{(?:kg|g|mol|cm|km|mm|m|ms|s|h|A|V|C|W|T|F|H|Hz|rad|N|J|K|Pa|atm|L)(?:[}/])/;
const pairs = new Map([['{','}'],['(',')'],['[',']'],['|','|'],['\\|','\\|'],['\\lvert','\\rvert'],['\\lVert','\\rVert'],['\\langle','\\rangle'],['\\{','\\}']]);

function literalSlash(left, right) {
  // Quotient groups/spaces and conventional upright unit labels.
  const unit = /\\(?:text|mathrm)\{(?:kg|g|mol|cm|km|mm|m|ms|s|h|A|V|C|W|T|F|H|Hz|rad|N|J|K|Pa|atm|L)\}/;
  const unitSide = value => unit.test(value.replace(/_(?:\{[^{}]*\}|\\text\{[^}]*\})/g, ''));
  return (unitSide(left) && unitSide(right))
    || (unitSide(left) && right === '\\Omega')
    || (/\\mathbb/.test(left) && /\\mathbb/.test(right))
    || /^(?:G\/[HNK]|G\/\\ker|X\/(?:G|\{\\sim\})|V\/W)$/.test(left + '/' + right)
    || (left === 'G' && right.startsWith('\\ker'))
    || /^(?:km\/h|(?:[cmk]?m)\/s(?:\^.*)?|rad\/s|g\/mol)$/.test(left + '/' + right);
}

function formatLevel(nodes) {
  const result = [];
  const integral = nodes.some(n => n.type === 'operator' && /^\\(?:i{1,3}nt|oint)\b/.test(n.raw));
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    if (node.type !== 'slash') { result.push(node); continue; }
    let start = result.length;
    while (start && ['atom','space'].includes(result[start - 1].type)) start--;
    while (result[start]?.type === 'space') start++;
    let end = i + 1;
    while (nodes[end]?.type === 'space') end++;
    const first = end;
    if (nodes[end]?.type === 'operator' || nodes[end]?.type === 'sign') end++;
    while (end < nodes.length && ['atom','space'].includes(nodes[end].type)) {
      // A spaced unit after the value belongs to the result, e.g. 1/2 m.
      if (end > first && nodes[end - 1].type === 'space') {
        const raw = nodes[end].raw;
        if (unitText.test(raw) || (integral && /^(?:d|\\mathrm\s*(?:d|\{d\}))$/.test(raw))) break;
      }
      end++;
    }
    while (end > first && nodes[end - 1].type === 'space') end--;
    // A quotient of two sums has the first summation in the numerator.
    if (nodes[first]?.type === 'operator' && result[start - 1]?.type === 'operator') start--;
    const numerator = result.slice(start);
    while (numerator.at(-1)?.type === 'space') numerator.pop();
    const denominator = nodes.slice(first, end);
    const raw = list => list.map(n => n.raw).join('');
    const top = raw(numerator), bottom = raw(denominator);
    if (!top || !bottom || !denominator.some(n => n.type === 'atom') || literalSlash(top, bottom)) {
      result.push(node);
      continue;
    }
    const operand = (list, value) => list.length === 1 ? (list[0].inner ?? value) : value;
    result.length = start;
    result.push({type:'atom',raw:'\\frac{' + operand(numerator,top) + '}{' + operand(denominator,bottom) + '}'});
    i = end - 1;
  }
  return result.map(node => node.raw).join('');
}

export function stackedFractions(tex) {
  if (typeof tex !== 'string' || (!tex.includes('/') && !tex.includes('\\div'))) return tex;
  // Paths, verbatim text, user-defined macros and TeX comments have their own grammar.
  if (/\\(?:url|href|verb|includegraphics|def|newcommand|renewcommand)\b|https?:\/\/|%[^\n]*\//.test(tex)) return tex;
  const parts = tex.match(tokens);
  let pos = 0;

  function group(end, depth, interval = false) {
    if (depth > 80) throw new RangeError('nested formula');
    const nodes = [];
    while (pos < parts.length && parts[pos] !== end) {
      if (interval && [')',']'].includes(parts[pos]) && nodes.some(node => node.raw === ',')) break;
      nodes.push(read(depth));
    }
    if (end && pos >= parts.length) throw new Error('open delimiter');
    return formatLevel(nodes);
  }

  function argument(depth, literal = false) {
    let spaces = '';
    while (pos < parts.length && /^\s+$/.test(parts[pos])) spaces += parts[pos++];
    if (pos >= parts.length) throw new Error('missing argument');
    if (parts[pos] !== '{') return spaces + parts[pos++];
    if (!literal) return spaces + read(depth).raw;
    const start = pos++;
    let level = 1;
    while (level && pos < parts.length) {
      const t = parts[pos++];
      if (t === '{') level++;
      if (t === '}') level--;
    }
    if (level) throw new Error('open argument');
    return spaces + parts.slice(start,pos).join('');
  }

  function read(depth) {
    const token = parts[pos++];
    let raw = token, type = 'atom', inner;
    if (token === '\\left' || /^\\(?:big|Big|bigg|Bigg)l$/.test(token)) {
      const open = parts[pos++];
      const closingCommand = token === '\\left' ? '\\right' : token.slice(0,-1) + 'r';
      const body = group(closingCommand,depth+1);
      pos++;
      const close = parts[pos++];
      if (!close) throw new Error('open scalable delimiter');
      raw += open + body + closingCommand + close;
      if (open === '(' && close === ')' && !body.includes(',')) inner = body;
    } else if (pairs.has(token) && (token !== '|' || parts.indexOf('|',pos) >= 0)) {
      const close = pairs.get(token);
      const body = group(close,depth+1,token === '(' || token === '[');
      const actualClose = parts[pos++];
      raw += body + actualClose;
      if ((token === '(' && actualClose === ')' && !body.includes(',')) || token === '{') inner = body;
    } else if (fonts.test(token) || accents.test(token)) {
      if (token === '\\sqrt' && parts[pos] === '[') raw += read(depth).raw;
      raw += argument(depth,fonts.test(token));
    } else if (/^\\(?:[dt]?frac|binom)$/.test(token)) {
      raw += argument(depth) + argument(depth);
    } else if (largeOperators.test(token)) {
      type = 'operator';
      if (parts[pos] === '\\limits') raw += parts[pos++];
    } else if (token === '\\begin' || token === '\\end') {
      raw += argument(depth,true); type = 'boundary';
    } else if (smallSpace.test(token)) type = 'space';
    else if (token === '/' || token === '\\div') type = 'slash';
    else if (token === '-' || token === '+') type = 'sign';
    else if (token === '.' && !/\d/.test(parts[pos] ?? '')) type = 'boundary';
    else if (!symbols.test(token) && !/^[a-zA-Z0-9.'!]$/.test(token)) type = 'boundary';
    if (type === 'atom' || type === 'operator') {
      while (parts[pos] === '^' || parts[pos] === '_') {
        inner = undefined;
        raw += parts[pos++] + argument(depth);
      }
    }
    return {type,raw,inner};
  }

  try { return group(null,0); }
  catch { return tex; } // Leave unusual or incomplete input to KaTeX's normal diagnostics.
}
