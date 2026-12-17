// Convert LaTeX expressions and mixed math prose into natural spoken English

const ONES = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen',
];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

function intToWords(n: number): string {
  if (!Number.isFinite(n) || n < 0) return String(n);
  if (n < 20) return ONES[n];
  if (n < 100) {
    const t = Math.floor(n / 10);
    const o = n % 10;
    return o === 0 ? TENS[t] : `${TENS[t]}-${ONES[o]}`;
  }
  if (n < 1000) {
    const h = Math.floor(n / 100);
    const rem = n % 100;
    return rem === 0 ? `${ONES[h]} hundred` : `${ONES[h]} hundred ${intToWords(rem)}`;
  }
  return String(n);
}

function decimalToWords(numStr: string): string {
  const parts = numStr.split('.');
  if (parts.length !== 2) return numStr;
  const intPart = Number(parts[0]);
  const intWords = Number.isInteger(intPart) && intPart < 1000 ? intToWords(intPart) : parts[0];
  const fracDigits = parts[1].split('').map((d) => ONES[Number(d)] ?? d).join(' ');
  return `${intWords} point ${fracDigits}`;
}

function findMatchingBrace(s: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function replaceFractions(tex: string): string {
  let out = tex;
  const regex = /\\d?frac\s*\{/;
  let guard = 0;
  while (regex.test(out) && guard++ < 40) {
    const match = out.match(regex);
    if (!match || match.index === undefined) break;
    const open1 = match.index + match[0].length - 1;
    const close1 = findMatchingBrace(out, open1);
    if (close1 === -1) break;
    const num = out.slice(open1 + 1, close1).trim();
    let restIdx = close1 + 1;
    while (restIdx < out.length && /\s/.test(out[restIdx])) restIdx++;
    if (out[restIdx] !== '{') break;
    const close2 = findMatchingBrace(out, restIdx);
    if (close2 === -1) break;
    const den = out.slice(restIdx + 1, close2).trim();

    let replacement: string;
    if (num === '1' && den === '2') {
      replacement = ' one half ';
    } else {
      replacement = ` ${latexFormulaToSpeech(num)} over ${latexFormulaToSpeech(den)} `;
    }
    out = out.slice(0, match.index) + replacement + out.slice(close2 + 1);
  }
  return out;
}

function replaceSqrt(tex: string): string {
  let out = tex;
  const regex = /\\sqrt\s*\{/;
  let guard = 0;
  while (regex.test(out) && guard++ < 30) {
    const match = out.match(regex);
    if (!match || match.index === undefined) break;
    const open = match.index + match[0].length - 1;
    const close = findMatchingBrace(out, open);
    if (close === -1) break;
    const inner = out.slice(open + 1, close);
    const replacement = ` the square root of ${latexFormulaToSpeech(inner)} `;
    out = out.slice(0, match.index) + replacement + out.slice(close + 1);
  }
  return out;
}

function replaceSets(tex: string): string {
  let out = tex;
  const regex = /\\\{/;
  let guard = 0;
  while (regex.test(out) && guard++ < 20) {
    const m = out.match(regex);
    if (!m || m.index === undefined) break;
    const endIdx = out.indexOf('\\}', m.index + 2);
    if (endIdx === -1) break;
    const inner = out.slice(m.index + 2, endIdx).replace(/;/g, ' and ');
    out = out.slice(0, m.index) + ` the set containing ${latexFormulaToSpeech(inner)} ` + out.slice(endIdx + 2);
  }
  return out;
}

export function latexFormulaToSpeech(rawTex: string): string {
  let s = rawTex.trim();
  if (!s) return '';

  // Normalize Vietnamese brace decimal comma e.g. 2{,}26 -> 2.26
  s = s.replace(/(\d)\{,\}(\d)/g, '$1.$2');
  // Normalize 1\,000 -> 1000
  s = s.replace(/(\d)\\,(\d)/g, '$1$2');

  // Remove \left and \right
  s = s.replace(/\\left\s*/g, '').replace(/\\right\s*/g, '');
  s = s.replace(/\\quad|\\qquad|\\,|\\;|\\!/g, ' ');

  // Units
  s = s.replace(/\\mu\s*\\text\{g\/m\}\^3/g, ' micrograms per cubic meter ');
  s = s.replace(/\\text\{kWh\}/g, ' kilowatt hours ');
  s = s.replace(/\\text\{m\/s\}\^2/g, ' meters per second squared ');
  s = s.replace(/\\text\{m\/s\}/g, ' meters per second ');
  s = s.replace(/\\text\{m\}\^2/g, ' square meters ');
  s = s.replace(/\\text\{m\}/g, ' meters ');
  s = s.replace(/\\text\{km\}/g, ' kilometers ');
  s = s.replace(/\\text\{s\}/g, ' seconds ');

  // General \text{...}
  s = s.replace(/\\text\{([^}]*)\}/g, ' $1 ');

  // Piecewise cases
  s = s.replace(/\\begin\{cases\}([\s\S]*?)\\end\{cases\}/g, (_, body: string) => {
    const parts = body
      .split('\\\\')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const amp = line.split('&');
        if (amp.length >= 2) {
          return `${latexFormulaToSpeech(amp[0])}, if ${latexFormulaToSpeech(amp[1])}`;
        }
        return latexFormulaToSpeech(line);
      });
    return ' defined piecewise: ' + parts.join('; ') + ' ';
  });

  // Sets \{ ... \}
  s = replaceSets(s);

  // Fractions & Square roots recursively
  s = replaceFractions(s);
  s = replaceSqrt(s);

  // Vectors \overrightarrow{OI}
  s = s.replace(/\\overrightarrow\{([^}]*)\}/g, (_, v: string) => ` vector ${v.split('').join(' ')} `);

  // Trig powers like \cos^2 \alpha
  s = s.replace(/\\cos\^2/g, ' cosine squared ');
  s = s.replace(/\\sin\^2/g, ' sine squared ');
  s = s.replace(/\\cos/g, ' cosine ');
  s = s.replace(/\\sin/g, ' sine ');
  s = s.replace(/\\tan/g, ' tangent ');

  // Special symbols
  s = s.replace(/\\mathbb\{R\}/g, ' the set of real numbers ');
  s = s.replace(/\\setminus/g, ' excluding ');
  s = s.replace(/\+\\infty/g, ' plus infinity ');
  s = s.replace(/-\\infty/g, ' minus infinity ');
  s = s.replace(/\\infty/g, ' infinity ');
  s = s.replace(/\\Delta/g, ' delta ');
  s = s.replace(/\\alpha/g, ' alpha ');
  s = s.replace(/y_\{\\min\}/g, ' y minimum ');
  s = s.replace(/y_\{\\max\}/g, ' y maximum ');

  // Intervals: [a; b], (a; b), [a; b), (a; b]
  // Note: points like I(2; 1) or A(0; 4) have a capital letter right before '('
  s = s.replace(/([A-Z])\s*\(\s*([^;()]+)\s*;\s*([^;()]+)\s*\)/g, (_, pt, a, b) => {
    return ` ${pt} with coordinates ${latexFormulaToSpeech(a)} and ${latexFormulaToSpeech(b)} `;
  });

  s = s.replace(/([[(])\s*([^;()[\]]+?)\s*;\s*([^;()[\]]+?)\s*([\])])/g, (_, openB, a, b, closeB) => {
    const aSpoken = latexFormulaToSpeech(a);
    const bSpoken = latexFormulaToSpeech(b);
    if (openB === '[' && closeB === ']') {
      return ` the closed interval from ${aSpoken} to ${bSpoken} `;
    }
    if (openB === '(' && closeB === ')') {
      return ` the open interval from ${aSpoken} to ${bSpoken} `;
    }
    const aInc = openB === '[' ? 'included' : 'excluded';
    const bInc = closeB === ']' ? 'included' : 'excluded';
    return ` the interval from ${aSpoken}, ${aInc}, to ${bSpoken}, ${bInc} `;
  });

  // Function calls like f(x), S(x), g(x), R(x), y(t)
  s = s.replace(/\b([a-zA-Z])\s*\(\s*([a-zA-Z0-9-]+)\s*\)/g, (_, fn, arg) => {
    return ` ${fn} of ${arg} `;
  });

  // Exponents & subscripts
  s = s.replace(/\^2\b/g, ' squared ');
  s = s.replace(/\^3\b/g, ' cubed ');
  s = s.replace(/\^\{([^}]+)\}/g, (_, exp) => ` to the power ${latexFormulaToSpeech(exp)} `);
  s = s.replace(/\^([a-zA-Z0-9])/g, (_, exp) => ` to the power ${exp} `);
  s = s.replace(/_\{([^}]+)\}/g, (_, sub) => ` sub ${intToWords(Number(sub)) || sub} `);
  s = s.replace(/_([0-9]+)/g, (_, sub) => ` sub ${intToWords(Number(sub))} `);
  s = s.replace(/_([a-zA-Z])/g, (_, sub) => ` sub ${sub} `);

  // Relations & logic
  s = s.replace(/\\iff/g, ' if and only if ');
  s = s.replace(/\\Rightarrow/g, ' implies ');
  s = s.replace(/\\to/g, ' goes to ');
  s = s.replace(/\\notin/g, ' does not belong to ');
  s = s.replace(/\\in/g, ' belongs to ');
  s = s.replace(/\\forall/g, ' for all ');
  s = s.replace(/\\exists/g, ' there exists ');
  s = s.replace(/\\ne/g, ' is not equal to ');
  s = s.replace(/\\le/g, ' is less than or equal to ');
  s = s.replace(/\\ge/g, ' is greater than or equal to ');
  s = s.replace(/\\approx/g, ' is approximately ');
  s = s.replace(/\\pm/g, ' plus or minus ');
  s = s.replace(/\\cdot|\\times/g, ' times ');
  s = s.replace(/=/g, ' equals ');
  s = s.replace(/</g, ' is less than ');
  s = s.replace(/>/g, ' is greater than ');
  s = s.replace(/\+/g, ' plus ');

  // Minus vs negative
  s = s.replace(/(^|[(=;,:\s])-/g, (full, prefix, offset) => {
    const before = s.slice(0, offset).trim();
    const isUnary =
      offset === 0 ||
      /[(=;,]$/.test(before) ||
      /\b(equals|from|to|plus|minus|over|times|and|is|of|at)$/.test(before);
    return `${prefix}${isUnary ? 'negative ' : 'minus '}`;
  });
  s = s.replace(/-/g, ' minus ');

  // Implicit multiplication spacing like 4ac -> 4 a c, 2a -> 2 a
  s = s.replace(/\b(\d+)([a-zA-Z])([a-zA-Z])\b/g, '$1 $2 $3');
  s = s.replace(/\b(\d+)([a-zA-Z])\b/g, '$1 $2');

  // Decimal numbers
  s = s.replace(/\b(\d+\.\d+)\b/g, (_, dec) => decimalToWords(dec));

  // Strip remaining unknown commands silently without reading "backslash"
  s = s.replace(/\\[a-zA-Z]+/g, ' ');
  s = s.replace(/[{}]/g, ' ');

  return s.replace(/\s+/g, ' ').trim();
}

export function latexToSpeech(text: string): string {
  if (!text) return '';
  let out = text;

  // Replace special symbols outside math too
  out = out.replace(/✓/g, ' correct ');
  out = out.replace(/✗/g, ' incorrect ');
  out = out.replace(/•/g, ', ');
  out = out.replace(/⇒/g, ' implies ');
  out = out.replace(/⇔/g, ' if and only if ');

  // Handle $$...$$ and $...$
  out = out.replace(/\$\$([\s\S]*?)\$\$/g, (_, tex) => ` ${latexFormulaToSpeech(tex)} `);
  out = out.replace(/(?<!\\)\$([^$]+?)\$/g, (_, tex) => ` ${latexFormulaToSpeech(tex)} `);
  out = out.replace(/\\\$/g, ' dollars ');

  // Standalone decimals like 57.9 outside $...$
  out = out.replace(/\b(\d+\.\d+)\b/g, (_, dec) => decimalToWords(dec));

  return out.replace(/\s+/g, ' ').trim();
}

export function textToSpeechParagraphs(text: string): string[] {
  const lines = text.split('\n');
  const paragraphs: string[] = [];

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i++;
      continue;
    }

    if (trimmed.startsWith('|')) {
      const tableRows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const raw = lines[i].trim().replace(/^\|/, '').replace(/\|$/, '');
        const cells = raw.split('|').map((c) => c.trim());
        const isSep = cells.every((c) => /^:?-+:?$/.test(c));
        if (!isSep) tableRows.push(cells);
        i++;
      }
      if (tableRows.length > 0) {
        const headers = tableRows[0];
        if (tableRows.length === 1) {
          paragraphs.push(latexToSpeech(headers.join(', ')));
        } else {
          for (let r = 1; r < tableRows.length; r++) {
            const row = tableRows[r];
            const rowDesc = row
              .map((cell, cIdx) => {
                const label = headers[cIdx] ? latexToSpeech(headers[cIdx]) : `column ${cIdx + 1}`;
                return `${label}: ${latexToSpeech(cell)}`;
              })
              .join(', ');
            paragraphs.push(rowDesc);
          }
        }
      }
      continue;
    }

    // Normal line
    paragraphs.push(latexToSpeech(trimmed));
    i++;
  }

  return paragraphs.filter(Boolean);
}

// 10 automated checks for latexToSpeech (logs quietly to console.debug when run)
export function runLatexToSpeechTests(): boolean {
  const r = String.raw;
  const cases: Array<[string, RegExp]> = [
    [r`$\Delta = b^2 - 4ac$`, /delta.*b squared.*4 a c/i],
    [r`$\dfrac{-b}{2a}$`, /negative b over 2 a/i],
    [r`$f(x) = x^2$`, /f of x.*equals.*x squared/i],
    [r`$\mathbb{R} \setminus \{1\}$`, /real numbers excluding/i],
    [r`$(-\infty; -\dfrac{1}{2})$`, /open interval from minus infinity to negative one half/i],
    [r`$[0; 2]$`, /closed interval from 0 to 2/i],
    [r`$x \ge 2$`, /is greater than or equal to 2/i],
    [r`$\sqrt{x + 1}$`, /the square root of x plus 1/i],
    [r`57.9`, /fifty-seven point nine/i],
    [r`$\mu\text{g/m}^3$`, /micrograms per cubic meter/i],
  ];
  let allPassed = true;
  cases.forEach(([input, pattern], idx) => {
    const output = latexToSpeech(input);
    const ok = pattern.test(output);
    if (!ok) {
      allPassed = false;
      console.warn(`[latexToSpeech test #${idx + 1}] failed:`, input, '->', output);
    }
  });
  console.debug(`[latexToSpeech] ${cases.length} checks completed, passed=${allPassed}`);
  return allPassed;
}
