import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, Play, Pause, AlertCircle, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { MathFormula, RichText } from './RichText';
import { formatNum, formatNumTex, formatQuadraticTex } from '../utils/mathParser';

interface CanvasProps {
  lang: 'vi' | 'en';
}

// ---------------------------------------------------------------------
// 1. CANVAS: COEFF (Mục 1 - Khái niệm hàm số bậc hai)
// ---------------------------------------------------------------------
const QUICK_EXPRESSIONS = [
  {
    tex: 'y = x^4 + 3x^2 + 2',
    isQuad: false,
    reason: {
      vi: 'Không phải hàm số bậc hai vì có luỹ thừa $x^4$ (bậc 4).',
      en: 'Not quadratic because it contains $x^4$ (degree 4).',
    },
  },
  {
    tex: 'y = \\dfrac{1}{x^2}',
    isQuad: false,
    reason: {
      vi: 'Không phải hàm số bậc hai vì biến $x$ nằm ở mẫu số.',
      en: 'Not quadratic because the variable $x$ is in the denominator.',
    },
  },
  {
    tex: 'y = -3x^2 + 1',
    isQuad: true,
    reason: {
      vi: 'Là hàm số bậc hai với $a = -3 \\ne 0$, $b = 0$, $c = 1$.',
      en: 'Quadratic with $a = -3 \\ne 0$, $b = 0$, $c = 1$.',
    },
  },
  {
    tex: 'y = (x - 1)(2 - 3x)',
    isQuad: true,
    reason: {
      vi: 'Khai triển: $y = 2x - 3x^2 - 2 + 3x = -3x^2 + 5x - 2$. Vậy là hàm số bậc hai với $a = -3$, $b = 5$, $c = -2$.',
      en: 'Expand: $y = 2x - 3x^2 - 2 + 3x = -3x^2 + 5x - 2$. So it is quadratic with $a = -3$, $b = 5$, $c = -2$.',
    },
  },
  {
    tex: 'y = 2x + 1',
    isQuad: false,
    reason: {
      vi: 'Không phải hàm số bậc hai vì hệ số của $x^2$ bằng $0$ (đây là hàm số bậc nhất).',
      en: 'Not quadratic because the coefficient of $x^2$ is $0$ (it is linear).',
    },
  },
];

export const CoeffCanvas: React.FC<CanvasProps> = ({ lang }) => {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(20);
  const [c, setC] = useState(0);
  const [xStart, setXStart] = useState(0);
  const [answers, setAnswers] = useState<Record<number, boolean>>({});

  const reset = () => {
    setA(-2);
    setB(20);
    setC(0);
    setXStart(0);
  };

  const xValues = Array.from({ length: 11 }, (_, i) => xStart + i);
  const yValues = xValues.map((x) => a * x * x + b * x + c);

  // Determine plot window
  const xMin = xStart - 1;
  const xMax = xStart + 11;
  const sampleYs: number[] = [];
  for (let i = 0; i <= 80; i++) {
    const x = xMin + ((xMax - xMin) * i) / 80;
    sampleYs.push(a * x * x + b * x + c);
  }
  const rawMinY = Math.min(...sampleYs, 0);
  const rawMaxY = Math.max(...sampleYs, 0);
  const padY = Math.max((rawMaxY - rawMinY) * 0.12, 2);
  const yMin = rawMinY - padY;
  const yMax = rawMaxY + padY;

  const W = 440;
  const H = 220;
  const pad = { top: 14, right: 16, bottom: 24, left: 40 };
  const pW = W - pad.left - pad.right;
  const pH = H - pad.top - pad.bottom;
  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * pW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * pH;

  const pathD = Array.from({ length: 100 }, (_, i) => {
    const x = xMin + ((xMax - xMin) * i) / 99;
    const y = a * x * x + b * x + c;
    return `${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`;
  }).join(' ');

  const isNotQuad = Math.abs(a) < 1e-9;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
          <MathFormula tex={formatQuadraticTex(a, b, c, lang)} />
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      {isNotQuad && (
        <div className="flex items-center gap-2 rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-sm font-medium text-rose-800 dark:text-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>
            {lang === 'vi'
              ? 'Không phải hàm số bậc hai (a phải khác 0) — đồ thị trở thành đường thẳng!'
              : 'Not a quadratic function (a must be nonzero) — the graph becomes a straight line!'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-5 space-y-3">
          {[
            { label: 'a', val: a, set: setA, min: -10, max: 10 },
            { label: 'b', val: b, set: setB, min: -20, max: 20 },
            { label: 'c', val: c, set: setC, min: -20, max: 20 },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>
                  {lang === 'vi' ? `Hệ số ${ctrl.label}` : `Coefficient ${ctrl.label}`}:{' '}
                  <strong className="font-mono-num text-sky-700 dark:text-sky-400">
                    {formatNum(ctrl.val, lang, 1)}
                  </strong>
                </span>
                <input
                  type="number"
                  step={0.5}
                  min={ctrl.min}
                  max={ctrl.max}
                  value={ctrl.val}
                  aria-label={`${ctrl.label} value`}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    if (Number.isFinite(v)) ctrl.set(v);
                  }}
                  className="w-20 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num text-right"
                />
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={0.5}
                value={ctrl.val}
                aria-label={`${ctrl.label} slider`}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>
          ))}

          <div className="pt-1">
            <label className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              <span>{lang === 'vi' ? 'Bắt đầu bảng giá trị từ x =' : 'Table starts at x ='}</span>
              <span className="font-mono-num font-semibold">{xStart}</span>
            </label>
            <input
              type="range"
              min={-5}
              max={5}
              step={1}
              value={xStart}
              onChange={(e) => setXStart(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            {/* Zero axes if in range */}
            {yMin <= 0 && yMax >= 0 && (
              <line x1={pad.left} y1={toY(0)} x2={pad.left + pW} y2={toY(0)} className="stroke-slate-400" strokeWidth={1.2} />
            )}
            {xMin <= 0 && xMax >= 0 && (
              <line x1={toX(0)} y1={pad.top} x2={toX(0)} y2={pad.top + pH} className="stroke-slate-400" strokeWidth={1.2} />
            )}
            <path d={pathD} fill="none" stroke={isNotQuad ? '#dc2626' : '#0284c7'} strokeWidth={2.5} />
            {xValues.map((x, idx) => (
              <circle
                key={x}
                cx={toX(x)}
                cy={toY(yValues[idx])}
                r={3.2}
                className={isNotQuad ? 'fill-rose-600' : 'fill-sky-600'}
              />
            ))}
            <text x={pad.left + 4} y={pad.top + 12} className="fill-slate-500 text-[10px] font-mono-num">
              y ∈ [{formatNum(yMin, lang, 1)}; {formatNum(yMax, lang, 1)}]
            </text>
          </svg>
        </div>
      </div>

      {/* Auto value table */}
      <div className="overflow-x-auto thin-scroll rounded-lg border border-slate-200 dark:border-slate-700">
        <table className="min-w-full text-xs font-mono-num border-collapse">
          <tbody>
            <tr className="bg-slate-100 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
              <th className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">x</th>
              {xValues.map((x) => (
                <td key={x} className="px-2.5 py-2 text-center border-l border-slate-200 dark:border-slate-700">
                  {x}
                </td>
              ))}
            </tr>
            <tr className="bg-white dark:bg-slate-900">
              <th className="px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-200">y</th>
              {yValues.map((y, i) => (
                <td key={i} className="px-2.5 py-2 text-center border-l border-slate-200 dark:border-slate-700 text-sky-700 dark:text-sky-400 font-medium">
                  {formatNum(y, lang, 1)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Quick identification mini-drill */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-2.5">
        <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
          {lang === 'vi' ? 'Nhận dạng nhanh: Hàm nào là hàm số bậc hai?' : 'Quick check: Which functions are quadratic?'}
        </div>
        <div className="space-y-2">
          {QUICK_EXPRESSIONS.map((item, idx) => {
            const picked = answers[idx];
            const answered = picked !== undefined;
            const isCorrect = answered && picked === item.isQuad;
            return (
              <div
                key={idx}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm text-slate-900 dark:text-slate-100">
                    <MathFormula tex={item.tex} />
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: true }))}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        picked === true
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lang === 'vi' ? 'Bậc hai' : 'Quadratic'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnswers((p) => ({ ...p, [idx]: false }))}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        picked === false
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {lang === 'vi' ? 'Không' : 'No'}
                    </button>
                  </div>
                </div>
                {answered && (
                  <div
                    className={`flex items-start gap-1.5 text-xs ${
                      isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <RichText text={item.reason[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Kéo các thanh trượt a, b, c để quan sát bảng giá trị và đồ thị thay đổi tức thì; thử đặt a = 0 để thấy vì sao điều kiện a ≠ 0 là bắt buộc.'
          : 'Drag sliders a, b, c to watch the table of values and graph update live; try setting a = 0 to see why a ≠ 0 is required.'}
      </p>
    </div>
  );
};

// ---------------------------------------------------------------------
// 2. CANVAS: PARABOLA (Mục 2 - Vẽ parabol theo 4 bước + tịnh tiến OI)
// ---------------------------------------------------------------------
export const ParabolaStepCanvas: React.FC<CanvasProps> = ({ lang }) => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-3);
  const [c, setC] = useState(2);
  const [step, setStep] = useState<1 | 2 | 3 | 4>(4);
  const [shiftT, setShiftT] = useState(1); // 0 = at O, 1 = at I
  const [animating, setAnimating] = useState(false);
  const rafRef = useRef<number | null>(null);

  const safeA = Math.abs(a) < 0.05 ? (a >= 0 ? 0.5 : -0.5) : a;
  const delta = b * b - 4 * safeA * c;
  const vx = -b / (2 * safeA);
  const vy = -delta / (4 * safeA);
  const symOyX = 2 * vx;

  const roots: number[] = [];
  if (delta > 1e-6) {
    const s = Math.sqrt(delta);
    roots.push((-b - s) / (2 * safeA), (-b + s) / (2 * safeA));
  } else if (Math.abs(delta) <= 1e-6) {
    roots.push(vx);
  }

  const startShiftAnim = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setStep(4);
    setShiftT(0);
    setAnimating(true);
    const start = performance.now();
    const duration = 1200;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setShiftT(eased);
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setAnimating(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const reset = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setAnimating(false);
    setA(1);
    setB(-3);
    setC(2);
    setStep(4);
    setShiftT(1);
  };

  // Bounds centered around vertex and 0
  const xSpan = Math.max(8, Math.abs(vx) * 2.5 + 4);
  const xMin = Math.min(-4, vx - xSpan / 2);
  const xMax = Math.max(5, vx + xSpan / 2);
  const yMin = Math.min(-4, vy - 4, c - 2);
  const yMax = Math.max(6, vy + 5, c + 2);

  const W = 460;
  const H = 280;
  const pad = { top: 18, right: 20, bottom: 26, left: 38 };
  const pW = W - pad.left - pad.right;
  const pH = H - pad.top - pad.bottom;
  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * pW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * pH;

  // Shifted curve (1 - shiftT)*O + shiftT*I
  const curVx = shiftT * vx;
  const curVy = shiftT * vy;

  const makePath = (cx: number, cy: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const x = xMin + ((xMax - xMin) * i) / 139;
      const y = safeA * (x - cx) * (x - cx) + cy;
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const p0Path = makePath(0, 0);
  const shiftedPath = makePath(curVx, curVy);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-base font-semibold text-slate-900 dark:text-slate-100">
          <MathFormula tex={formatQuadraticTex(safeA, b, c, lang)} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={startShiftAnim}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>
              {lang === 'vi' ? 'Dịch chuyển (P₀) theo vectơ OI' : 'Shift (P₀) by vector OI'}
            </span>
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {/* Step selector */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
        {([
          { id: 1, vi: 'Bước 1: Đỉnh I', en: 'Step 1: Vertex I' },
          { id: 2, vi: 'Bước 2: Trục đối xứng', en: 'Step 2: Axis' },
          { id: 3, vi: 'Bước 3: Giao điểm', en: 'Step 3: Intercepts' },
          { id: 4, vi: 'Bước 4: Vẽ parabol', en: 'Step 4: Draw parabola' },
        ] as const).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setShiftT(1);
              setStep(item.id);
            }}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              step === item.id
                ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {item[lang]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <defs>
              <clipPath id="para-step-clip">
                <rect x={pad.left} y={pad.top} width={pW} height={pH} />
              </clipPath>
              <marker id="oi-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L0,6 L7,3 z" fill="#d97706" />
              </marker>
            </defs>

            {/* Axes */}
            <line x1={pad.left} y1={toY(0)} x2={pad.left + pW} y2={toY(0)} className="stroke-slate-400" strokeWidth={1.3} />
            <line x1={toX(0)} y1={pad.top} x2={toX(0)} y2={pad.top + pH} className="stroke-slate-400" strokeWidth={1.3} />
            <text x={toX(0) - 6} y={toY(0) + 12} textAnchor="end" className="fill-slate-500 text-[10px] font-semibold">O</text>

            <g clipPath="url(#para-step-clip)">
              {/* Reference P0 faintly when shifting */}
              {(animating || shiftT < 0.99) && (
                <path d={p0Path} fill="none" stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="4 4" />
              )}

              {/* Step 4: Parabola curve */}
              {step >= 4 && (
                <path d={shiftedPath} fill="none" stroke="#0284c7" strokeWidth={2.6} />
              )}

              {/* Vector OI during shift */}
              {(animating || shiftT < 0.99) && (
                <line
                  x1={toX(0)}
                  y1={toY(0)}
                  x2={toX(curVx)}
                  y2={toY(curVy)}
                  stroke="#d97706"
                  strokeWidth={2}
                  markerEnd="url(#oi-arrow)"
                />
              )}

              {/* Step 2: Axis of symmetry */}
              {step >= 2 && (
                <line
                  x1={toX(vx)}
                  y1={pad.top}
                  x2={toX(vx)}
                  y2={pad.top + pH}
                  stroke="#0284c7"
                  strokeWidth={1.4}
                  strokeDasharray="5 4"
                />
              )}

              {/* Step 3: Intercepts and symmetric point */}
              {step >= 3 && (
                <>
                  <circle cx={toX(0)} cy={toY(c)} r={4.5} fill="#059669" />
                  <text x={toX(0) + 6} y={toY(c) - 5} className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono-num font-semibold">
                    (0; {formatNum(c, lang, 1)})
                  </text>

                  {Math.abs(symOyX) > 0.1 && (
                    <>
                      <circle cx={toX(symOyX)} cy={toY(c)} r={4.5} fill="#059669" opacity={0.85} />
                      <text x={toX(symOyX) + 6} y={toY(c) - 5} className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono-num font-semibold">
                        ({formatNum(symOyX, lang, 1)}; {formatNum(c, lang, 1)})
                      </text>
                    </>
                  )}

                  {roots.map((rx, idx) => (
                    <g key={idx}>
                      <circle cx={toX(rx)} cy={toY(0)} r={4.5} fill="#d97706" />
                      <text x={toX(rx)} y={toY(0) + 14} textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-mono-num font-semibold">
                        ({formatNum(rx, lang, 2)}; 0)
                      </text>
                    </g>
                  ))}
                </>
              )}

              {/* Step 1: Vertex I */}
              {step >= 1 && (
                <g>
                  <circle cx={toX(vx)} cy={toY(vy)} r={5.5} fill="#dc2626" />
                  <text x={toX(vx) + 7} y={toY(vy) - 7} className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold font-mono-num">
                    I({formatNum(vx, lang, 2)}; {formatNum(vy, lang, 2)})
                  </text>
                </g>
              )}
            </g>
          </svg>
        </div>

        <div className="lg:col-span-5 space-y-3">
          {[
            { label: 'a', val: safeA, set: (v: number) => setA(Math.abs(v) < 0.05 ? 0.5 : v), min: -5, max: 5 },
            { label: 'b', val: b, set: setB, min: -10, max: 10 },
            { label: 'c', val: c, set: setC, min: -10, max: 10 },
          ].map((ctrl) => (
            <div key={ctrl.label} className="space-y-1">
              <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>{ctrl.label}</span>
                <span className="font-mono-num font-semibold text-sky-700 dark:text-sky-400">
                  {formatNum(ctrl.val, lang, 1)}
                </span>
              </div>
              <input
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={0.5}
                value={ctrl.val}
                onChange={(e) => ctrl.set(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>
          ))}

          {/* Parameter table in KaTeX */}
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-1.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-300">
                <MathFormula tex="\Delta = b^2 - 4ac" />:
              </span>
              <MathFormula tex={formatNumTex(delta, lang, 2)} />
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Đỉnh' : 'Vertex'}:
              </span>
              <MathFormula tex={`I\\left(${formatNumTex(vx, lang, 2)};\\; ${formatNumTex(vy, lang, 2)}\\right)`} />
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Trục đối xứng' : 'Axis'}:
              </span>
              <MathFormula tex={`x = ${formatNumTex(vx, lang, 2)}`} />
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-slate-600 dark:text-slate-300">
                {lang === 'vi' ? 'Bề lõm' : 'Opening'}:
              </span>
              <span className="font-medium text-slate-900 dark:text-slate-100">
                {safeA > 0
                  ? lang === 'vi' ? 'Quay lên trên' : 'Opens upward'
                  : lang === 'vi' ? 'Quay xuống dưới' : 'Opens downward'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Chọn từng bước 1 → 4 để theo dõi quy trình vẽ parabol chuẩn SGK, hoặc bấm “Dịch chuyển (P₀) theo vectơ OI” để xem parabol trượt từ gốc O tới đỉnh I.'
          : 'Click Steps 1 → 4 to trace the textbook drawing sequence, or press “Shift (P₀) by vector OI” to animate the translation from O to I.'}
      </p>
    </div>
  );
};

// ---------------------------------------------------------------------
// 3. CANVAS: MONOTONE2 (Mục 3 - Biến thiên, GTLN – GTNN)
// ---------------------------------------------------------------------
export const MonotoneCanvas: React.FC<CanvasProps> = ({ lang }) => {
  const [a, setA] = useState(-2);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(4);
  const [x1, setX1] = useState(-2);
  const [x2, setX2] = useState(0.5);

  const safeA = Math.abs(a) < 0.05 ? -1 : a;
  const vx = -b / (2 * safeA);
  const vy = safeA * vx * vx + b * vx + c;
  const f = (x: number) => safeA * x * x + b * x + c;

  const leftX = Math.min(x1, x2 - 0.1);
  const rightX = Math.max(x2, leftX + 0.1);
  const f1 = f(leftX);
  const f2 = f(rightX);

  const xMin = Math.min(vx - 3.5, leftX - 1, -4);
  const xMax = Math.max(vx + 3.5, rightX + 1, 4);
  const ySamples = [vy, f1, f2, f(xMin), f(xMax), 0];
  const yMin = Math.min(...ySamples) - 1.5;
  const yMax = Math.max(...ySamples) + 1.5;

  const W = 460;
  const H = 260;
  const pad = { top: 18, right: 20, bottom: 26, left: 38 };
  const pW = W - pad.left - pad.right;
  const pH = H - pad.top - pad.bottom;
  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * pW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * pH;

  const buildBranch = (from: number, to: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 70; i++) {
      const x = from + ((to - from) * i) / 70;
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(f(x)).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const leftBranch = buildBranch(xMin, vx);
  const rightBranch = buildBranch(vx, xMax);
  // Green = increasing, Red = decreasing
  const leftColor = safeA < 0 ? '#059669' : '#dc2626';
  const rightColor = safeA > 0 ? '#059669' : '#dc2626';

  const reset = () => {
    setA(-2);
    setB(-2);
    setC(4);
    setX1(-2);
    setX2(0.5);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setA(-2);
              setB(-2);
              setC(4);
              setX1(-2);
              setX2(-1);
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
          >
            {lang === 'vi' ? 'Ví dụ 2: y = −2x² − 2x + 4' : 'Example 2: y = −2x² − 2x + 4'}
          </button>
          <button
            type="button"
            onClick={() => {
              setA(3);
              setB(-10);
              setC(7);
              setX1(0.5);
              setX2(2.5);
            }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
          >
            {lang === 'vi' ? 'Luyện tập 2: y = 3x² − 10x + 7' : 'Practice 2: y = 3x² − 10x + 7'}
          </button>
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <defs>
              <clipPath id="mono-clip">
                <rect x={pad.left} y={pad.top} width={pW} height={pH} />
              </clipPath>
            </defs>

            <line x1={pad.left} y1={toY(0)} x2={pad.left + pW} y2={toY(0)} className="stroke-slate-400" strokeWidth={1.2} />
            <line x1={toX(0)} y1={pad.top} x2={toX(0)} y2={pad.top + pH} className="stroke-slate-400" strokeWidth={1.2} />

            <g clipPath="url(#mono-clip)">
              <line
                x1={toX(vx)}
                y1={pad.top}
                x2={toX(vx)}
                y2={pad.top + pH}
                stroke="#64748b"
                strokeWidth={1.2}
                strokeDasharray="4 4"
              />
              <path d={leftBranch} fill="none" stroke={leftColor} strokeWidth={3} />
              <path d={rightBranch} fill="none" stroke={rightColor} strokeWidth={3} />

              <circle cx={toX(vx)} cy={toY(vy)} r={5} fill="#0f172a" className="dark:fill-white" />
              <circle cx={toX(leftX)} cy={toY(f1)} r={5} fill="#0284c7" />
              <circle cx={toX(rightX)} cy={toY(f2)} r={5} fill="#d97706" />

              <text x={toX(leftX)} y={toY(f1) - 8} textAnchor="middle" className="fill-sky-700 dark:fill-sky-400 text-[10px] font-bold">
                x₁
              </text>
              <text x={toX(rightX)} y={toY(f2) - 8} textAnchor="middle" className="fill-amber-700 dark:fill-amber-400 text-[10px] font-bold">
                x₂
              </text>
            </g>
          </svg>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-medium">
            <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
              <span className="w-3 h-1 bg-emerald-600 inline-block rounded" />
              {lang === 'vi' ? 'Đồng biến (đi lên)' : 'Increasing (rising)'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-rose-700 dark:text-rose-400">
              <span className="w-3 h-1 bg-rose-600 inline-block rounded" />
              {lang === 'vi' ? 'Nghịch biến (đi xuống)' : 'Decreasing (falling)'}
            </span>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-3">
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>{lang === 'vi' ? 'Điểm x₁' : 'Point x₁'}</span>
              <span className="font-mono-num text-sky-700 dark:text-sky-400">{formatNum(leftX, lang, 2)}</span>
            </div>
            <input
              type="range"
              min={xMin + 0.3}
              max={rightX - 0.1}
              step={0.1}
              value={leftX}
              onChange={(e) => setX1(Number(e.target.value))}
              className="w-full accent-sky-600 cursor-pointer"
            />
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>{lang === 'vi' ? 'Điểm x₂' : 'Point x₂'}</span>
              <span className="font-mono-num text-amber-700 dark:text-amber-400">{formatNum(rightX, lang, 2)}</span>
            </div>
            <input
              type="range"
              min={leftX + 0.1}
              max={xMax - 0.3}
              step={0.1}
              value={rightX}
              onChange={(e) => setX2(Number(e.target.value))}
              className="w-full accent-amber-600 cursor-pointer"
            />
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 space-y-2 text-sm">
            <div className="font-mono-num text-xs text-slate-700 dark:text-slate-200">
              x₁ = {formatNum(leftX, lang, 2)} &lt; x₂ = {formatNum(rightX, lang, 2)} ⇒{' '}
              <strong>
                f(x₁) = {formatNum(f1, lang, 2)} {f1 < f2 ? '<' : f1 > f2 ? '>' : '='} f(x₂) = {formatNum(f2, lang, 2)}
              </strong>
            </div>
            <div>
              {safeA > 0 ? (
                <RichText
                  text={
                    lang === 'vi'
                      ? `Vì $a > 0$: nghịch biến trên $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, đồng biến trên $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$. Giá trị nhỏ nhất $y_{\\min} = ${formatNumTex(vy, lang, 2)}$ tại $x = ${formatNumTex(vx, lang, 2)}$.`
                      : `Since $a > 0$: decreasing on $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, increasing on $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$. Minimum $y_{\\min} = ${formatNumTex(vy, lang, 2)}$ at $x = ${formatNumTex(vx, lang, 2)}$.`
                  }
                />
              ) : (
                <RichText
                  text={
                    lang === 'vi'
                      ? `Vì $a < 0$: đồng biến trên $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, nghịch biến trên $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$. Giá trị lớn nhất $y_{\\max} = ${formatNumTex(vy, lang, 2)}$ tại $x = ${formatNumTex(vx, lang, 2)}$.`
                      : `Since $a < 0$: increasing on $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, decreasing on $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$. Maximum $y_{\\max} = ${formatNumTex(vy, lang, 2)}$ at $x = ${formatNumTex(vx, lang, 2)}$.`
                  }
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Kéo hai điểm x₁ < x₂ ở bên trái hoặc bên phải đỉnh để thấy chiều biến thiên đổi ngược qua trục đối xứng.'
          : 'Drag x₁ < x₂ on the left or right of the vertex to see the monotonicity reverse across the axis of symmetry.'}
      </p>
    </div>
  );
};

// ---------------------------------------------------------------------
// 4. CANVAS: MODEL (Mục 4 - Rào vườn, Ném xiên, Doanh thu)
// ---------------------------------------------------------------------
export const ModelCanvas: React.FC<CanvasProps> = ({ lang }) => {
  const [subTab, setSubTab] = useState<'garden' | 'throw' | 'revenue'>('garden');

  // Garden state
  const [gardenX, setGardenX] = useState(5);

  // Projectile state
  const [v0, setV0] = useState(18);
  const [alphaDeg, setAlphaDeg] = useState(45);
  const [h0, setH0] = useState(1.5);
  const [playing, setPlaying] = useState(false);
  const [ballX, setBallX] = useState(0);
  const animRef = useRef<number | null>(null);

  // Revenue state
  const [demA, setDemA] = useState(120);
  const [demB, setDemB] = useState(3);

  const g = 9.8;
  const alphaRad = (alphaDeg * Math.PI) / 180;
  const cosA = Math.cos(alphaRad);
  const tanA = Math.tan(alphaRad);
  const projA = -g / (2 * v0 * v0 * cosA * cosA);
  const projY = (x: number) => projA * x * x + tanA * x + h0;
  const projVertexX = -tanA / (2 * projA);
  const projMaxH = projY(projVertexX);
  const projDisc = tanA * tanA - 4 * projA * h0;
  const projRange = (-tanA - Math.sqrt(Math.max(0, projDisc))) / (2 * projA);

  useEffect(() => {
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, []);

  const togglePlay = () => {
    if (playing) {
      if (animRef.current) cancelAnimationFrame(animRef.current);
      setPlaying(false);
      return;
    }
    setPlaying(true);
    const start = performance.now();
    const duration = 1800;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      setBallX(p * projRange);
      if (p < 1) {
        animRef.current = requestAnimationFrame(tick);
      } else {
        setPlaying(false);
      }
    };
    animRef.current = requestAnimationFrame(tick);
  };

  const reset = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    setPlaying(false);
    setGardenX(5);
    setV0(18);
    setAlphaDeg(45);
    setH0(1.5);
    setBallX(0);
    setDemA(120);
    setDemB(3);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {[
            { id: 'garden', vi: 'Bác Việt rào vườn', en: "Mr. Viet's garden" },
            { id: 'throw', vi: 'Ném xiên', en: 'Oblique throw' },
            { id: 'revenue', vi: 'Doanh thu', en: 'Revenue' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as 'garden' | 'throw' | 'revenue')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                subTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {t[lang]}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
        </button>
      </div>

      {subTab === 'garden' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
            <span>
              x = <strong className="font-mono-num text-sky-700 dark:text-sky-400">{formatNum(gardenX, lang, 2)} m</strong> · PQ ={' '}
              <strong className="font-mono-num">{formatNum(20 - 2 * gardenX, lang, 2)} m</strong> · S(x) ={' '}
              <strong className="font-mono-num text-emerald-700 dark:text-emerald-400">
                {formatNum(-2 * gardenX * gardenX + 20 * gardenX, lang, 2)} m²
              </strong>
            </span>
          </div>
          <input
            type="range"
            min={0.5}
            max={9.5}
            step={0.25}
            value={gardenX}
            onChange={(e) => setGardenX(Number(e.target.value))}
            className="w-full accent-sky-600 cursor-pointer"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* Rectangle diagram against wall */}
            <svg viewBox="0 0 260 180" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <rect x={20} y={16} width={220} height={14} fill="#94a3b8" />
              <text x={130} y={26} textAnchor="middle" className="fill-white text-[9px] font-semibold">
                {lang === 'vi' ? 'BỜ TƯỜNG' : 'WALL'}
              </text>
              {(() => {
                const pq = 20 - 2 * gardenX;
                const scale = 9.5;
                const rectW = pq * scale;
                const rectH = gardenX * scale;
                const rx = 130 - rectW / 2;
                const ry = 30;
                return (
                  <g>
                    <rect x={rx} y={ry} width={rectW} height={rectH} fill="rgba(16, 185, 129, 0.2)" stroke="#059669" strokeWidth={2.5} />
                    <text x={rx - 6} y={ry + rectH / 2} textAnchor="end" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono-num">
                      x={formatNum(gardenX, lang, 1)}
                    </text>
                    <text x={130} y={ry + rectH + 14} textAnchor="middle" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono-num">
                      PQ={formatNum(pq, lang, 1)} m
                    </text>
                  </g>
                );
              })()}
            </svg>

            {/* Area parabola S(x) = -2x^2 + 20x */}
            <svg viewBox="0 0 260 180" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <line x1={30} y1={155} x2={245} y2={155} className="stroke-slate-400" strokeWidth={1.2} />
              <line x1={30} y1={15} x2={30} y2={155} className="stroke-slate-400" strokeWidth={1.2} />
              {(() => {
                const px = (x: number) => 30 + (x / 10) * 205;
                const py = (y: number) => 155 - (y / 55) * 130;
                const d = Array.from({ length: 81 }, (_, i) => {
                  const x = (i / 80) * 10;
                  const y = -2 * x * x + 20 * x;
                  return `${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
                }).join(' ');
                const curS = -2 * gardenX * gardenX + 20 * gardenX;
                return (
                  <g>
                    <path d={d} fill="none" stroke="#0284c7" strokeWidth={2.5} />
                    <circle cx={px(5)} cy={py(50)} r={4} fill="#059669" />
                    <text x={px(5)} y={py(50) - 7} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[9px] font-bold">
                      Max (5; 50)
                    </text>
                    <circle cx={px(gardenX)} cy={py(curS)} r={5} fill="#dc2626" />
                  </g>
                );
              })()}
            </svg>
          </div>
        </div>
      )}

      {subTab === 'throw' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span>v₀ (m/s)</span>
                <strong className="font-mono-num">{v0}</strong>
              </div>
              <input type="range" min={5} max={30} step={1} value={v0} onChange={(e) => { setV0(Number(e.target.value)); setBallX(0); }} className="w-full accent-sky-600 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>α (°)</span>
                <strong className="font-mono-num">{alphaDeg}°</strong>
              </div>
              <input type="range" min={10} max={80} step={1} value={alphaDeg} onChange={(e) => { setAlphaDeg(Number(e.target.value)); setBallX(0); }} className="w-full accent-sky-600 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>h (m)</span>
                <strong className="font-mono-num">{formatNum(h0, lang, 1)}</strong>
              </div>
              <input type="range" min={0} max={5} step={0.5} value={h0} onChange={(e) => { setH0(Number(e.target.value)); setBallX(0); }} className="w-full accent-sky-600 cursor-pointer" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="font-mono-num text-slate-700 dark:text-slate-200">
              {lang === 'vi' ? 'Độ cao cực đại' : 'Max height'}: <strong>{formatNum(projMaxH, lang, 2)} m</strong> ·{' '}
              {lang === 'vi' ? 'Tầm xa' : 'Range'}: <strong>{formatNum(projRange, lang, 2)} m</strong>
            </div>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{lang === 'vi' ? (playing ? 'Tạm dừng' : 'Phát hoạt hình') : playing ? 'Pause' : 'Animate'}</span>
            </button>
          </div>

          <svg viewBox="0 0 460 210" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <line x1={32} y1={185} x2={445} y2={185} className="stroke-slate-400" strokeWidth={1.3} />
            <line x1={32} y1={15} x2={32} y2={185} className="stroke-slate-400" strokeWidth={1.3} />
            {(() => {
              const xMax = Math.max(projRange * 1.08, 10);
              const yMax = Math.max(projMaxH * 1.15, 5);
              const px = (x: number) => 32 + (x / xMax) * 400;
              const py = (y: number) => 185 - (y / yMax) * 160;
              const d = Array.from({ length: 100 }, (_, i) => {
                const x = (i / 99) * projRange;
                return `${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(projY(x)).toFixed(1)}`;
              }).join(' ');
              const clampedBallX = Math.min(ballX, projRange);
              return (
                <g>
                  <path d={d} fill="none" stroke="#0284c7" strokeWidth={2.5} />
                  <circle cx={px(projVertexX)} cy={py(projMaxH)} r={4} fill="#059669" />
                  <circle cx={px(clampedBallX)} cy={py(Math.max(0, projY(clampedBallX)))} r={6} fill="#dc2626" />
                </g>
              );
            })()}
          </svg>
        </div>
      )}

      {subTab === 'revenue' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span>a ({lang === 'vi' ? 'nhu cầu tối đa' : 'max demand'})</span>
                <strong className="font-mono-num">{demA}</strong>
              </div>
              <input type="range" min={50} max={200} step={10} value={demA} onChange={(e) => setDemA(Number(e.target.value))} className="w-full accent-sky-600 cursor-pointer" />
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>b ({lang === 'vi' ? 'độ giảm theo giá' : 'price sensitivity'})</span>
                <strong className="font-mono-num">{demB}</strong>
              </div>
              <input type="range" min={1} max={10} step={0.5} value={demB} onChange={(e) => setDemB(Number(e.target.value))} className="w-full accent-sky-600 cursor-pointer" />
            </div>
          </div>

          {(() => {
            const xOpt = demA / (2 * demB);
            const rMax = (demA * demA) / (4 * demB);
            const xZero = demA / demB;
            return (
              <>
                <div className="text-sm text-slate-800 dark:text-slate-100">
                  <MathFormula tex={`R(x) = ${demA}x - ${formatNumTex(demB, lang, 1)}x^2`} /> ·{' '}
                  {lang === 'vi' ? 'Giá tối ưu' : 'Optimal price'}:{' '}
                  <strong className="font-mono-num text-emerald-700 dark:text-emerald-400">
                    x = {formatNum(xOpt, lang, 2)}
                  </strong>{' '}
                  · R<sub>max</sub> = <strong className="font-mono-num">{formatNum(rMax, lang, 1)}</strong>
                </div>
                <svg viewBox="0 0 460 200" className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
                  <line x1={38} y1={175} x2={445} y2={175} className="stroke-slate-400" strokeWidth={1.2} />
                  <line x1={38} y1={15} x2={38} y2={175} className="stroke-slate-400" strokeWidth={1.2} />
                  {(() => {
                    const px = (x: number) => 38 + (x / (xZero * 1.05)) * 395;
                    const py = (y: number) => 175 - (y / (rMax * 1.15)) * 150;
                    const d = Array.from({ length: 90 }, (_, i) => {
                      const x = (i / 89) * xZero;
                      const y = demA * x - demB * x * x;
                      return `${i === 0 ? 'M' : 'L'} ${px(x).toFixed(1)} ${py(y).toFixed(1)}`;
                    }).join(' ');
                    return (
                      <g>
                        <path d={d} fill="none" stroke="#059669" strokeWidth={2.5} />
                        <line x1={px(xOpt)} y1={py(rMax)} x2={px(xOpt)} y2={175} stroke="#059669" strokeDasharray="4 4" />
                        <circle cx={px(xOpt)} cy={py(rMax)} r={5} fill="#059669" />
                        <text x={px(xOpt)} y={py(rMax) - 8} textAnchor="middle" className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-bold font-mono-num">
                          ({formatNum(xOpt, lang, 1)}; {formatNum(rMax, lang, 1)})
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </>
            );
          })()}
        </div>
      )}

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {lang === 'vi'
          ? 'Thay đổi các thông số thực tế để thấy cực đại của mô hình luôn rơi đúng tại đỉnh của parabol.'
          : 'Adjust the real-world parameters to see that the model optimum always occurs at the parabola vertex.'}
      </p>
    </div>
  );
};
