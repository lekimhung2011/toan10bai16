// Safe recursive-descent math expression parser and evaluator (no eval / no new Function)

type ASTNode =
  | { type: 'num'; value: number }
  | { type: 'var'; name: string }
  | { type: 'unary'; op: '+' | '-'; arg: ASTNode }
  | { type: 'binary'; op: '+' | '-' | '*' | '/' | '^'; left: ASTNode; right: ASTNode }
  | { type: 'call'; fn: string; arg: ASTNode };

type Token =
  | { type: 'num'; value: number }
  | { type: 'id'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/−/g, '-').trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') {
          dotCount++;
          if (dotCount > 1) break;
        }
        numStr += s[i++];
      }
      const val = Number(numStr);
      tokens.push({ type: 'num', value: Number.isFinite(val) ? val : NaN });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let id = '';
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) {
        id += s[i++];
      }
      tokens.push({ type: 'id', value: id });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    // Skip unknown characters gracefully
    i++;
  }

  // Insert implicit multiplication where needed:
  // e.g. 2x -> 2 * x, 2(x+1) -> 2 * (x+1), (x+1)(x-1) -> (x+1) * (x-1), x(x+1) -> x * (x+1)
  const out: Token[] = [];
  const fnNames = new Set(['sqrt', 'abs', 'sin', 'cos', 'tan']);
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsValue =
        prev.type === 'num' ||
        prev.type === 'rparen' ||
        (prev.type === 'id' && !fnNames.has(prev.value.toLowerCase()));
      const curStartsValue =
        cur.type === 'num' ||
        cur.type === 'lparen' ||
        cur.type === 'id';
      if (prevIsValue && curStartsValue) {
        out.push({ type: 'op', value: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

class Parser {
  private pos = 0;
  private tokens: Token[];
  constructor(tokens: Token[]) {
    this.tokens = tokens;
  }

  private peek(): Token | undefined {
    return this.tokens[this.pos];
  }

  private consume(): Token | undefined {
    return this.tokens[this.pos++];
  }

  parse(): ASTNode {
    if (this.tokens.length === 0) return { type: 'num', value: NaN };
    const node = this.parseAddSub();
    return node;
  }

  private parseAddSub(): ASTNode {
    let left = this.parseMulDiv();
    while (true) {
      const tok = this.peek();
      if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
        this.consume();
        const right = this.parseMulDiv();
        left = { type: 'binary', op: tok.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  private parseMulDiv(): ASTNode {
    let left = this.parseUnary();
    while (true) {
      const tok = this.peek();
      if (tok && tok.type === 'op' && (tok.value === '*' || tok.value === '/')) {
        this.consume();
        const right = this.parseUnary();
        left = { type: 'binary', op: tok.value, left, right };
      } else {
        break;
      }
    }
    return left;
  }

  private parseUnary(): ASTNode {
    const tok = this.peek();
    if (tok && tok.type === 'op' && (tok.value === '+' || tok.value === '-')) {
      this.consume();
      const arg = this.parseUnary();
      return { type: 'unary', op: tok.value, arg };
    }
    return this.parsePower();
  }

  private parsePower(): ASTNode {
    const left = this.parsePrimary();
    const tok = this.peek();
    if (tok && tok.type === 'op' && tok.value === '^') {
      this.consume();
      // Right-associative; handle unary minus in exponent like x^-2
      const right = this.parseUnary();
      return { type: 'binary', op: '^', left, right };
    }
    return left;
  }

  private parsePrimary(): ASTNode {
    const tok = this.peek();
    if (!tok) return { type: 'num', value: NaN };

    if (tok.type === 'num') {
      this.consume();
      return { type: 'num', value: tok.value };
    }

    if (tok.type === 'id') {
      this.consume();
      const name = tok.value.toLowerCase();
      if (name === 'pi') return { type: 'num', value: Math.PI };
      if (name === 'e') return { type: 'num', value: Math.E };
      const next = this.peek();
      if (next && next.type === 'lparen') {
        this.consume(); // '('
        const arg = this.parseAddSub();
        if (this.peek()?.type === 'rparen') this.consume();
        return { type: 'call', fn: name, arg };
      }
      return { type: 'var', name };
    }

    if (tok.type === 'lparen') {
      this.consume();
      const node = this.parseAddSub();
      if (this.peek()?.type === 'rparen') this.consume();
      return node;
    }

    this.consume();
    return { type: 'num', value: NaN };
  }
}

function evalAST(node: ASTNode, xVal: number): number {
  switch (node.type) {
    case 'num':
      return node.value;
    case 'var':
      return node.name === 'x' || node.name === 't' ? xVal : NaN;
    case 'unary': {
      const v = evalAST(node.arg, xVal);
      return node.op === '-' ? -v : v;
    }
    case 'binary': {
      const l = evalAST(node.left, xVal);
      const r = evalAST(node.right, xVal);
      switch (node.op) {
        case '+':
          return l + r;
        case '-':
          return l - r;
        case '*':
          return l * r;
        case '/':
          return r === 0 ? NaN : l / r;
        case '^':
          return Math.pow(l, r);
      }
    }
    case 'call': {
      const v = evalAST(node.arg, xVal);
      switch (node.fn) {
        case 'sqrt':
          return v < 0 ? NaN : Math.sqrt(v);
        case 'abs':
          return Math.abs(v);
        case 'sin':
          return Math.sin(v);
        case 'cos':
          return Math.cos(v);
        case 'tan':
          return Math.tan(v);
        default:
          return NaN;
      }
    }
  }
}

export function compileExpr(expr: string): (x: number) => number {
  const tokens = tokenize(expr);
  const ast = new Parser(tokens).parse();
  return (x: number) => evalAST(ast, x);
}

export function evaluateNumericInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
  if (!cleaned) return null;
  // Allow simple number or fraction a/b
  if (/^[+-]?\d+(\.\d+)?$/.test(cleaned)) {
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  }
  const fracMatch = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0 || !Number.isFinite(num) || !Number.isFinite(den)) return null;
    return num / den;
  }
  // Fallback to safe parser if expression has no variables
  const fn = compileExpr(cleaned);
  const val = fn(0);
  return Number.isFinite(val) ? val : null;
}

export function formatNum(n: number, lang: 'vi' | 'en', maxDecimals = 2): string {
  if (!Number.isFinite(n)) return '—';
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  const rounded = Number(clean.toFixed(maxDecimals));
  const str = Number.isInteger(rounded) ? String(rounded) : String(rounded);
  return lang === 'vi' ? str.replace('.', ',') : str;
}

export function formatNumTex(n: number, lang: 'vi' | 'en', maxDecimals = 2): string {
  if (!Number.isFinite(n)) return '?';
  const clean = Math.abs(n) < 1e-9 ? 0 : n;
  const rounded = Number(clean.toFixed(maxDecimals));
  const str = String(rounded);
  return lang === 'vi' ? str.replace('.', '{,}') : str;
}

// Format a quadratic ax^2 + bx + c cleanly in LaTeX
export function formatQuadraticTex(a: number, b: number, c: number, lang: 'vi' | 'en'): string {
  const parts: string[] = [];
  const fmtCoeff = (val: number) => formatNumTex(Math.abs(val), lang, 2);

  if (Math.abs(a) > 1e-9) {
    const sign = a < 0 ? '-' : '';
    const absStr = Math.abs(a - 1) < 1e-9 || Math.abs(a + 1) < 1e-9 ? '' : fmtCoeff(a);
    parts.push(`${sign}${absStr}x^2`);
  }

  if (Math.abs(b) > 1e-9) {
    const sign = b < 0 ? ' - ' : parts.length > 0 ? ' + ' : '';
    const absStr = Math.abs(Math.abs(b) - 1) < 1e-9 ? '' : fmtCoeff(b);
    parts.push(`${sign}${absStr}x`);
  }

  if (Math.abs(c) > 1e-9 || parts.length === 0) {
    const sign = c < 0 ? (parts.length > 0 ? ' - ' : '-') : parts.length > 0 ? ' + ' : '';
    parts.push(`${sign}${fmtCoeff(c)}`);
  }

  return `y = ${parts.join('')}`;
}
