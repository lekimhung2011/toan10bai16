import React from 'react';
import katex from 'katex';

export function normalizeTex(tex: string): string {
  return tex.replace(/\\lim(?!\\limits)\s*_/g, '\\lim\\limits_');
}

interface MathProps {
  tex: string;
  display?: boolean;
}

export const MathFormula: React.FC<MathProps> = ({ tex, display = false }) => {
  const normalized = normalizeTex(tex.trim());
  try {
    const html = katex.renderToString(normalized, {
      throwOnError: true,
      strict: false,
      displayMode: display,
    });
    if (display) {
      return (
        <div
          className="overflow-x-auto py-1 my-2 thin-scroll"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    }
    return <span dangerouslySetInnerHTML={{ __html: html }} />;
  } catch {
    if (display) {
      return (
        <div className="overflow-x-auto py-1 my-2 text-rose-500 dark:text-rose-400 font-mono text-sm">
          {tex}
        </div>
      );
    }
    return (
      <span className="text-rose-500 dark:text-rose-400 font-mono text-sm">
        {tex}
      </span>
    );
  }
};

type Segment =
  | { type: 'text'; content: string }
  | { type: 'inline'; content: string }
  | { type: 'block'; content: string };

function parseMathSegments(input: string): Segment[] {
  const segments: Segment[] = [];
  let i = 0;
  let textBuf = '';

  const flushText = () => {
    if (textBuf.length > 0) {
      segments.push({ type: 'text', content: textBuf });
      textBuf = '';
    }
  };

  while (i < input.length) {
    // Handle escaped \$
    if (input[i] === '\\' && input[i + 1] === '$') {
      textBuf += '$';
      i += 2;
      continue;
    }

    // Check $$...$$
    if (input[i] === '$' && input[i + 1] === '$') {
      const closeIdx = findClosingDelimiter(input, i + 2, '$$');
      if (closeIdx !== -1) {
        flushText();
        segments.push({ type: 'block', content: input.slice(i + 2, closeIdx) });
        i = closeIdx + 2;
        continue;
      }
    }

    // Check $...$
    if (input[i] === '$') {
      const closeIdx = findClosingDelimiter(input, i + 1, '$');
      if (closeIdx !== -1) {
        flushText();
        segments.push({ type: 'inline', content: input.slice(i + 1, closeIdx) });
        i = closeIdx + 1;
        continue;
      }
    }

    textBuf += input[i++];
  }

  flushText();
  return segments;
}

function findClosingDelimiter(str: string, start: number, delim: '$' | '$$'): number {
  let i = start;
  while (i < str.length) {
    if (str[i] === '\\' && str[i + 1] === '$') {
      i += 2;
      continue;
    }
    if (delim === '$$') {
      if (str[i] === '$' && str[i + 1] === '$') return i;
    } else {
      if (str[i] === '$' && str[i + 1] !== '$') return i;
    }
    i++;
  }
  return -1;
}

const InlineMixedLine: React.FC<{ line: string }> = ({ line }) => {
  const segments = parseMathSegments(line);
  return (
    <>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
        }
        if (seg.type === 'inline') {
          return <MathFormula key={idx} tex={seg.content} display={false} />;
        }
        return <MathFormula key={idx} tex={seg.content} display={true} />;
      })}
    </>
  );
};

function parseTableRow(line: string): string[] {
  const trimmed = line.trim();
  const inner = trimmed.startsWith('|') ? trimmed.slice(1) : trimmed;
  const endTrimmed = inner.endsWith('|') ? inner.slice(0, -1) : inner;
  return endTrimmed.split('|').map((cell) => cell.trim());
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.length > 0 && cells.every((c) => /^:?-+:?$/.test(c));
}

interface RichTextProps {
  text: string;
  className?: string;
}

export const RichText: React.FC<RichTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

  // Split by real newlines while keeping $$...$$ blocks intact across lines if any
  const lines = text.split('\n');
  const blocks: Array<{ type: 'line'; content: string } | { type: 'table'; rows: string[][] }> = [];

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const parsed = parseTableRow(lines[i]);
        if (!isSeparatorRow(parsed)) {
          rows.push(parsed);
        }
        i++;
      }
      if (rows.length > 0) {
        blocks.push({ type: 'table', rows });
      }
      continue;
    }

    // Handle multi-line $$...$$ if opened on this line and closed later
    const openCount = (lines[i].match(/(?<!\\)\$\$/g) || []).length;
    if (openCount % 2 === 1) {
      let combined = lines[i];
      i++;
      while (i < lines.length) {
        combined += '\n' + lines[i];
        const nextCount = (lines[i].match(/(?<!\\)\$\$/g) || []).length;
        i++;
        if (nextCount % 2 === 1) break;
      }
      blocks.push({ type: 'line', content: combined });
      continue;
    }

    blocks.push({ type: 'line', content: lines[i] });
    i++;
  }

  return (
    <div className={`space-y-2 leading-[1.75] ${className}`}>
      {blocks.map((block, idx) => {
        if (block.type === 'table') {
          const [header, ...body] = block.rows;
          return (
            <div key={idx} className="overflow-x-auto my-3 thin-scroll rounded-lg border border-slate-200 dark:border-slate-700">
              <table className="min-w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
                    {header.map((cell, cIdx) => (
                      <th
                        key={cIdx}
                        className="px-3 py-2 text-left font-semibold text-slate-800 dark:text-slate-100 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap"
                      >
                        <InlineMixedLine line={cell} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {body.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b last:border-b-0 border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900/60"
                    >
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className="px-3 py-2 text-slate-700 dark:text-slate-200 border-r last:border-r-0 border-slate-200 dark:border-slate-700 whitespace-nowrap"
                        >
                          <InlineMixedLine line={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.content.trim() === '') {
          return <div key={idx} className="h-1" />;
        }

        return (
          <div key={idx} className="leading-[1.75] break-words">
            <InlineMixedLine line={block.content} />
          </div>
        );
      })}
    </div>
  );
};
