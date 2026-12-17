import React, { useMemo } from 'react';
import { compileExpr, formatNum } from '../utils/mathParser';
import type { Curve } from '../data/lessonData';

interface PlotCanvasProps {
  xRange: [number, number];
  yRange: [number, number];
  curves: Curve[];
  lang: 'vi' | 'en';
  height?: number;
  highlightVertex?: boolean;
}

function niceStep(span: number): number {
  const raw = span / 7;
  const pow10 = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1e-6))));
  const norm = raw / pow10;
  if (norm < 1.5) return 1 * pow10;
  if (norm < 3.5) return 2 * pow10;
  if (norm < 7.5) return 5 * pow10;
  return 10 * pow10;
}

export const PlotCanvas: React.FC<PlotCanvasProps> = ({
  xRange,
  yRange,
  curves,
  lang,
  height = 280,
  highlightVertex = true,
}) => {
  const width = 480;
  const pad = { top: 20, right: 24, bottom: 28, left: 38 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const [xMin, xMax] = xRange;
  const [yMin, yMax] = yRange;

  const toPxX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * plotW;
  const toPxY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * plotH;

  const xStep = useMemo(() => niceStep(xMax - xMin), [xMin, xMax]);
  const yStep = useMemo(() => niceStep(yMax - yMin), [yMin, yMax]);

  const xTicks = useMemo(() => {
    const arr: number[] = [];
    const start = Math.ceil(xMin / xStep) * xStep;
    for (let v = start; v <= xMax + 1e-9; v += xStep) {
      arr.push(Number(v.toFixed(6)));
    }
    return arr;
  }, [xMin, xMax, xStep]);

  const yTicks = useMemo(() => {
    const arr: number[] = [];
    const start = Math.ceil(yMin / yStep) * yStep;
    for (let v = start; v <= yMax + 1e-9; v += yStep) {
      arr.push(Number(v.toFixed(6)));
    }
    return arr;
  }, [yMin, yMax, yStep]);

  const compiledCurves = useMemo(() => {
    return curves.map((c) => {
      const fn = compileExpr(c.expr);
      const samples = 160;
      const pts: Array<{ x: number; y: number }> = [];
      for (let i = 0; i <= samples; i++) {
        const x = c.from + ((c.to - c.from) * i) / samples;
        const y = fn(x);
        if (Number.isFinite(y)) {
          pts.push({ x, y });
        }
      }
      const d = pts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toPxX(p.x).toFixed(2)} ${toPxY(p.y).toFixed(2)}`)
        .join(' ');

      // Check if parabola by numerical second derivative
      const mid = (c.from + c.to) / 2;
      const h = 0.05;
      const y0 = fn(mid - h);
      const y1 = fn(mid);
      const y2 = fn(mid + h);
      const secondDiff = (y2 - 2 * y1 + y0) / (h * h);
      const firstDiff = (y2 - y0) / (2 * h);
      let vertex: { x: number; y: number } | null = null;
      if (highlightVertex && Math.abs(secondDiff) > 1e-6 && Number.isFinite(secondDiff)) {
        const vx = mid - firstDiff / secondDiff;
        const vy = fn(vx);
        if (Number.isFinite(vy) && vx >= xMin - 0.5 && vx <= xMax + 0.5 && vy >= yMin - 5 && vy <= yMax + 5) {
          vertex = { x: vx, y: vy };
        }
      }

      const startPt = { x: c.from, y: fn(c.from) };
      const endPt = { x: c.to, y: fn(c.to) };

      return { curve: c, d, vertex, startPt, endPt };
    });
  }, [curves, xMin, xMax, yMin, yMax, highlightVertex]);

  const colors = ['#0284c7', '#d97706', '#059669', '#dc2626'];
  const axisX = Math.min(Math.max(0, yMin), yMax);
  const axisY = Math.min(Math.max(0, xMin), xMax);
  const originInView = xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 select-none"
      role="img"
      aria-label={lang === 'vi' ? 'Đồ thị hàm số' : 'Function graph'}
    >
      <defs>
        <clipPath id="plot-clip">
          <rect x={pad.left} y={pad.top} width={plotW} height={plotH} />
        </clipPath>
      </defs>

      {/* Grid lines */}
      {xTicks.map((x) => (
        <line
          key={`gx-${x}`}
          x1={toPxX(x)}
          y1={pad.top}
          x2={toPxX(x)}
          y2={pad.top + plotH}
          className="stroke-slate-200/70 dark:stroke-slate-800"
          strokeWidth={1}
        />
      ))}
      {yTicks.map((y) => (
        <line
          key={`gy-${y}`}
          x1={pad.left}
          y1={toPxY(y)}
          x2={pad.left + plotW}
          y2={toPxY(y)}
          className="stroke-slate-200/70 dark:stroke-slate-800"
          strokeWidth={1}
        />
      ))}

      {/* Axes */}
      <line
        x1={pad.left}
        y1={toPxY(axisX)}
        x2={pad.left + plotW}
        y2={toPxY(axisX)}
        className="stroke-slate-500 dark:stroke-slate-400"
        strokeWidth={1.4}
      />
      <line
        x1={toPxX(axisY)}
        y1={pad.top}
        x2={toPxX(axisY)}
        y2={pad.top + plotH}
        className="stroke-slate-500 dark:stroke-slate-400"
        strokeWidth={1.4}
      />

      {/* Tick labels */}
      {xTicks.map((x) =>
        Math.abs(x) < 1e-6 ? null : (
          <text
            key={`tx-${x}`}
            x={toPxX(x)}
            y={Math.min(toPxY(axisX) + 14, height - 6)}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
          >
            {formatNum(x, lang, 1)}
          </text>
        )
      )}
      {yTicks.map((y) =>
        Math.abs(y) < 1e-6 ? null : (
          <text
            key={`ty-${y}`}
            x={Math.max(toPxX(axisY) - 6, pad.left - 4)}
            y={toPxY(y) + 3}
            textAnchor="end"
            className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono-num"
          >
            {formatNum(y, lang, 1)}
          </text>
        )
      )}

      {originInView && (
        <text
          x={toPxX(0) - 6}
          y={toPxY(0) + 13}
          textAnchor="end"
          className="fill-slate-600 dark:fill-slate-300 text-[10px] font-semibold"
        >
          O
        </text>
      )}

      <text
        x={pad.left + plotW - 4}
        y={toPxY(axisX) - 6}
        textAnchor="end"
        className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold italic"
      >
        x
      </text>
      <text
        x={toPxX(axisY) + 8}
        y={pad.top + 12}
        className="fill-slate-700 dark:fill-slate-200 text-[11px] font-semibold italic"
      >
        y
      </text>

      {/* Curves */}
      <g clipPath="url(#plot-clip)">
        {compiledCurves.map((item, idx) => {
          const color = colors[idx % colors.length];
          return (
            <g key={idx}>
              <path d={item.d} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" />
              {item.curve.openFrom && Number.isFinite(item.startPt.y) && (
                <circle
                  cx={toPxX(item.startPt.x)}
                  cy={toPxY(item.startPt.y)}
                  r={4.5}
                  className="fill-white dark:fill-slate-900"
                  stroke={color}
                  strokeWidth={2}
                />
              )}
              {item.curve.openTo && Number.isFinite(item.endPt.y) && (
                <circle
                  cx={toPxX(item.endPt.x)}
                  cy={toPxY(item.endPt.y)}
                  r={4.5}
                  className="fill-white dark:fill-slate-900"
                  stroke={color}
                  strokeWidth={2}
                />
              )}
              {item.vertex && (
                <g>
                  <line
                    x1={toPxX(item.vertex.x)}
                    y1={pad.top}
                    x2={toPxX(item.vertex.x)}
                    y2={pad.top + plotH}
                    stroke={color}
                    strokeWidth={1}
                    strokeDasharray="4 4"
                    opacity={0.55}
                  />
                  <circle cx={toPxX(item.vertex.x)} cy={toPxY(item.vertex.y)} r={4.5} fill={color} />
                  <text
                    x={toPxX(item.vertex.x) + 7}
                    y={toPxY(item.vertex.y) - 6}
                    className="fill-slate-800 dark:fill-slate-100 text-[10px] font-semibold font-mono-num"
                  >
                    I({formatNum(item.vertex.x, lang, 2)}; {formatNum(item.vertex.y, lang, 2)})
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>
    </svg>
  );
};
