import React, { useState, useRef } from 'react';
import {
  Copy,
  Check,
  Target,
  Compass,
  ArrowUp,
  ArrowDown,
  CircleDot,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { MathFormula, RichText } from './RichText';
import { formatNum, formatNumTex, formatQuadraticTex } from '../utils/mathParser';

interface ParabolaLabTabProps {
  lang: 'vi' | 'en';
}

type ConstructMode = 'two-points' | 'vertex-point' | 'axis-point';

export const ParabolaLabTab: React.FC<ParabolaLabTabProps> = ({ lang }) => {
  const [a, setA] = useState(1);
  const [b, setB] = useState(-4);
  const [c, setC] = useState(3);
  const [copied, setCopied] = useState(false);

  // Check point (m; n)
  const [ptM, setPtM] = useState('2');
  const [ptN, setPtN] = useState('-1');

  // Target matching challenge
  const [challengeActive, setChallengeActive] = useState(false);
  const [target, setTarget] = useState<{ a: number; b: number; c: number }>({ a: -1, b: 4, c: -3 });
  const [showAnswer, setShowAnswer] = useState(false);

  // Formula construction tool
  const [constructMode, setConstructMode] = useState<ConstructMode>('vertex-point');
  const [cGiven, setCGiven] = useState(1);
  const [p1x, setP1x] = useState(1);
  const [p1y, setP1y] = useState(0);
  const [p2x, setP2x] = useState(2);
  const [p2y, setP2y] = useState(4);
  const [vh, setVh] = useState(6);
  const [vk, setVk] = useState(-12);
  const [ptAx, setPtAx] = useState(8);
  const [ptAy, setPtAy] = useState(0);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const [draggingVertex, setDraggingVertex] = useState(false);

  const safeA = Math.abs(a) < 0.05 ? (a >= 0 ? 0.5 : -0.5) : a;
  const delta = b * b - 4 * safeA * c;
  const vx = -b / (2 * safeA);
  const vy = -delta / (4 * safeA);

  const roots: number[] = [];
  if (delta > 1e-6) {
    const s = Math.sqrt(delta);
    roots.push((-b - s) / (2 * safeA), (-b + s) / (2 * safeA));
  } else if (Math.abs(delta) <= 1e-6) {
    roots.push(vx);
  }

  // Smart auto-range to keep vertex, (0;c), and roots visible
  const interestingX = [0, vx, ...roots, -4, 4];
  const xSpan = Math.max(10, Math.max(...interestingX) - Math.min(...interestingX) + 4);
  const xMid = vx;
  const xMin = Math.min(-4, xMid - xSpan / 2);
  const xMax = Math.max(4, xMid + xSpan / 2);

  const interestingY = [0, vy, c, -4, 6];
  const ySpan = Math.max(10, Math.max(...interestingY) - Math.min(...interestingY) + 4);
  const yMin = Math.min(-4, vy - ySpan * 0.45, c - 2);
  const yMax = Math.max(6, vy + ySpan * 0.55, c + 2);

  const W = 540;
  const H = 360;
  const pad = { top: 22, right: 24, bottom: 28, left: 42 };
  const pW = W - pad.left - pad.right;
  const pH = H - pad.top - pad.bottom;

  const toX = (x: number) => pad.left + ((x - xMin) / (xMax - xMin)) * pW;
  const toY = (y: number) => pad.top + ((yMax - y) / (yMax - yMin)) * pH;
  const fromPxX = (px: number) => xMin + ((px - pad.left) / pW) * (xMax - xMin);
  const fromPxY = (py: number) => yMax - ((py - pad.top) / pH) * (yMax - yMin);

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingVertex || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const py = ((e.clientY - rect.top) / rect.height) * H;
    const newVx = Math.max(-8, Math.min(8, Math.round(fromPxX(px) * 10) / 10));
    const newVy = Math.max(-10, Math.min(10, Math.round(fromPxY(py) * 10) / 10));
    const newB = Number((-2 * safeA * newVx).toFixed(2));
    const newC = Number((safeA * newVx * newVx + newVy).toFixed(2));
    setB(Math.max(-10, Math.min(10, newB)));
    setC(Math.max(-10, Math.min(10, newC)));
  };

  const makePath = (ca: number, cb: number, cc: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const x = xMin + ((xMax - xMin) * i) / 159;
      const y = ca * x * x + cb * x + cc;
      pts.push(`${i === 0 ? 'M' : 'L'} ${toX(x).toFixed(1)} ${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const currentTex = formatQuadraticTex(safeA, b, c, lang);

  const handleCopyTex = async () => {
    try {
      await navigator.clipboard.writeText(currentTex);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore
    }
  };

  // Point membership check
  const mVal = Number(ptM.replace(',', '.'));
  const nVal = Number(ptN.replace(',', '.'));
  const ptValid = ptM.trim() !== '' && ptN.trim() !== '' && Number.isFinite(mVal) && Number.isFinite(nVal);
  const fAtM = ptValid ? safeA * mVal * mVal + b * mVal + c : NaN;
  const ptOnGraph = ptValid && Math.abs(fAtM - nVal) < 0.05;

  // Challenge generator
  const startNewChallenge = () => {
    const aChoices = [-2, -1, -0.5, 0.5, 1, 2];
    const ta = aChoices[Math.floor(Math.random() * aChoices.length)];
    const th = Math.floor(Math.random() * 5) - 2; // -2..2
    const tk = Math.floor(Math.random() * 7) - 3; // -3..3
    const tb = -2 * ta * th;
    const tc = ta * th * th + tk;
    setTarget({ a: ta, b: tb, c: tc });
    setChallengeActive(true);
    setShowAnswer(false);
  };

  const targetMatched =
    challengeActive &&
    Math.abs(safeA - target.a) <= 0.15 &&
    Math.abs(b - target.b) <= 0.25 &&
    Math.abs(c - target.c) <= 0.25;

  // Construct formula solver
  const constructed = (() => {
    if (constructMode === 'two-points') {
      // a*x1^2 + b*x1 = y1 - cGiven; a*x2^2 + b*x2 = y2 - cGiven
      const det = p1x * p1x * p2x - p2x * p2x * p1x;
      if (Math.abs(det) < 1e-6) return { ok: false as const };
      const r1 = p1y - cGiven;
      const r2 = p2y - cGiven;
      const ca = (r1 * p2x - r2 * p1x) / det;
      const cb = (p1x * p1x * r2 - p2x * p2x * r1) / det;
      if (Math.abs(ca) < 1e-6) return { ok: false as const };
      return {
        ok: true as const,
        a: ca,
        b: cb,
        c: cGiven,
        steps:
          lang === 'vi'
            ? `Thay hai điểm vào $y = ax^2 + bx + ${formatNumTex(cGiven, lang, 2)}$ được hệ phương trình.\nGiải hệ ta được $a = ${formatNumTex(ca, lang, 2)}$, $b = ${formatNumTex(cb, lang, 2)}$, $c = ${formatNumTex(cGiven, lang, 2)}$.`
            : `Substitute both points into $y = ax^2 + bx + ${formatNumTex(cGiven, lang, 2)}$ to form a system.\nSolving gives $a = ${formatNumTex(ca, lang, 2)}$, $b = ${formatNumTex(cb, lang, 2)}$, $c = ${formatNumTex(cGiven, lang, 2)}$.`,
      };
    }
    if (constructMode === 'vertex-point') {
      const denom = (ptAx - vh) * (ptAx - vh);
      if (denom < 1e-6) return { ok: false as const };
      const ca = (ptAy - vk) / denom;
      if (Math.abs(ca) < 1e-6) return { ok: false as const };
      const cb = -2 * ca * vh;
      const cc = ca * vh * vh + vk;
      return {
        ok: true as const,
        a: ca,
        b: cb,
        c: cc,
        steps:
          lang === 'vi'
            ? `Viết dạng đỉnh $y = a(x - ${formatNumTex(vh, lang, 2)})^2 + (${formatNumTex(vk, lang, 2)})$.\nThay $(${formatNumTex(ptAx, lang, 2)}; ${formatNumTex(ptAy, lang, 2)})$ suy ra $a = ${formatNumTex(ca, lang, 2)}$.\nKhai triển: $${formatQuadraticTex(ca, cb, cc, lang)}$.`
            : `Write vertex form $y = a(x - ${formatNumTex(vh, lang, 2)})^2 + (${formatNumTex(vk, lang, 2)})$.\nSubstituting $(${formatNumTex(ptAx, lang, 2)}; ${formatNumTex(ptAy, lang, 2)})$ gives $a = ${formatNumTex(ca, lang, 2)}$.\nExpanding: $${formatQuadraticTex(ca, cb, cc, lang)}$.`,
      };
    }
    // axis-point: x = vh, c = cGiven, passes through (ptAx, ptAy)
    // -b/(2a) = vh => b = -2*a*vh; a*x^2 - 2*a*vh*x + cGiven = y
    const factor = ptAx * ptAx - 2 * vh * ptAx;
    if (Math.abs(factor) < 1e-6) return { ok: false as const };
    const ca = (ptAy - cGiven) / factor;
    if (Math.abs(ca) < 1e-6) return { ok: false as const };
    const cb = -2 * ca * vh;
    return {
      ok: true as const,
      a: ca,
      b: cb,
      c: cGiven,
      steps:
        lang === 'vi'
          ? `Trục đối xứng $x = ${formatNumTex(vh, lang, 2)} \\Rightarrow -\\dfrac{b}{2a} = ${formatNumTex(vh, lang, 2)} \\Rightarrow b = ${formatNumTex(-2 * vh, lang, 2)}a$.\nThay điểm $(${formatNumTex(ptAx, lang, 2)}; ${formatNumTex(ptAy, lang, 2)})$ và $c = ${formatNumTex(cGiven, lang, 2)}$ tìm được $a = ${formatNumTex(ca, lang, 2)}$, $b = ${formatNumTex(cb, lang, 2)}$.`
          : `Axis $x = ${formatNumTex(vh, lang, 2)} \\Rightarrow -\\dfrac{b}{2a} = ${formatNumTex(vh, lang, 2)} \\Rightarrow b = ${formatNumTex(-2 * vh, lang, 2)}a$.\nUsing $(${formatNumTex(ptAx, lang, 2)}; ${formatNumTex(ptAy, lang, 2)})$ and $c = ${formatNumTex(cGiven, lang, 2)}$ gives $a = ${formatNumTex(ca, lang, 2)}$, $b = ${formatNumTex(cb, lang, 2)}$.`,
    };
  })();

  return (
    <div className="space-y-6">
      {/* Main Two-Zone Sandbox */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Kéo đỉnh I trực tiếp trên đồ thị hoặc chỉnh thanh trượt' : 'Drag vertex I directly on the graph or adjust sliders'}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              <MathFormula tex={currentTex} />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyTex}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? (lang === 'vi' ? 'Đã chép' : 'Copied') : (lang === 'vi' ? 'Chép công thức' : 'Copy LaTeX')}</span>
            </button>
            <button
              type="button"
              onClick={() => { setA(1); setB(-4); setC(3); }}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Đặt lại' : 'Reset'}</span>
            </button>
          </div>
        </div>

        {/* Status cards with icons (never hue-only) */}
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
              safeA > 0
                ? 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300'
                : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
            }`}
          >
            {safeA > 0 ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />}
            <span>
              {safeA > 0
                ? lang === 'vi' ? 'Parabol quay lên' : 'Parabola opens upward'
                : lang === 'vi' ? 'Parabol quay xuống' : 'Parabola opens downward'}
            </span>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
              delta > 1e-6
                ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                : Math.abs(delta) <= 1e-6
                ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>
              {delta > 1e-6
                ? lang === 'vi' ? 'Cắt trục hoành tại 2 điểm' : 'Meets x-axis at 2 points'
                : Math.abs(delta) <= 1e-6
                ? lang === 'vi' ? 'Tiếp xúc trục hoành' : 'Touches the x-axis'
                : lang === 'vi'
                ? `Không cắt trục hoành (${safeA > 0 ? 'nằm trên Ox' : 'nằm dưới Ox'})`
                : `Does not meet x-axis (${safeA > 0 ? 'above Ox' : 'below Ox'})`}
            </span>
          </div>

          {ptValid && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border ${
                ptOnGraph
                  ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
              }`}
            >
              {ptOnGraph ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
              <span>
                ({formatNum(mVal, lang, 2)}; {formatNum(nVal, lang, 2)}){' '}
                {ptOnGraph
                  ? lang === 'vi' ? 'nằm trên đồ thị' : 'lies on the graph'
                  : lang === 'vi' ? 'không thuộc đồ thị' : 'not on the graph'}
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive SVG Canvas */}
          <div className="lg:col-span-7">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${W} ${H}`}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingVertex(false)}
              onPointerLeave={() => setDraggingVertex(false)}
              className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 touch-none select-none"
            >
              <defs>
                <clipPath id="lab-clip">
                  <rect x={pad.left} y={pad.top} width={pW} height={pH} />
                </clipPath>
              </defs>

              {/* Axes */}
              <line x1={pad.left} y1={toY(0)} x2={pad.left + pW} y2={toY(0)} className="stroke-slate-400" strokeWidth={1.3} />
              <line x1={toX(0)} y1={pad.top} x2={toX(0)} y2={pad.top + pH} className="stroke-slate-400" strokeWidth={1.3} />
              <text x={toX(0) - 6} y={toY(0) + 12} textAnchor="end" className="fill-slate-500 text-[10px] font-semibold">O</text>

              <g clipPath="url(#lab-clip)">
                {/* Target curve if challenge active */}
                {challengeActive && (
                  <>
                    <path
                      d={makePath(target.a, target.b, target.c)}
                      fill="none"
                      stroke="#d97706"
                      strokeWidth={2.2}
                      strokeDasharray="6 4"
                      opacity={0.75}
                    />
                    {[-1, 0, 1].map((offset) => {
                      const tx = -target.b / (2 * target.a) + offset;
                      const ty = target.a * tx * tx + target.b * tx + target.c;
                      return <circle key={offset} cx={toX(tx)} cy={toY(ty)} r={4} fill="#d97706" opacity={0.8} />;
                    })}
                  </>
                )}

                {/* Axis of symmetry */}
                <line
                  x1={toX(vx)}
                  y1={pad.top}
                  x2={toX(vx)}
                  y2={pad.top + pH}
                  stroke="#0284c7"
                  strokeWidth={1.2}
                  strokeDasharray="4 4"
                  opacity={0.6}
                />

                {/* Main parabola */}
                <path d={makePath(safeA, b, c)} fill="none" stroke="#0284c7" strokeWidth={2.8} />

                {/* Oy intercept */}
                <circle cx={toX(0)} cy={toY(c)} r={4} fill="#059669" />

                {/* Ox intercepts */}
                {roots.map((rx, idx) => (
                  <circle key={idx} cx={toX(rx)} cy={toY(0)} r={4} fill="#059669" />
                ))}

                {/* Test point (m; n) */}
                {ptValid && (
                  <g>
                    <circle
                      cx={toX(mVal)}
                      cy={toY(nVal)}
                      r={5}
                      fill={ptOnGraph ? '#059669' : '#dc2626'}
                      stroke="#ffffff"
                      strokeWidth={1.5}
                    />
                    <text
                      x={toX(mVal) + 7}
                      y={toY(nVal) - 5}
                      className="fill-slate-800 dark:fill-slate-100 text-[10px] font-mono-num font-semibold"
                    >
                      M({formatNum(mVal, lang, 1)}; {formatNum(nVal, lang, 1)})
                    </text>
                  </g>
                )}

                {/* Draggable vertex I */}
                <g
                  className="cursor-grab active:cursor-grabbing"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    setDraggingVertex(true);
                  }}
                >
                  <circle cx={toX(vx)} cy={toY(vy)} r={12} fill="transparent" />
                  <circle cx={toX(vx)} cy={toY(vy)} r={6} fill="#dc2626" stroke="#ffffff" strokeWidth={2} />
                  <text
                    x={toX(vx) + 8}
                    y={toY(vy) - 8}
                    className="fill-rose-700 dark:fill-rose-400 text-[11px] font-bold font-mono-num"
                  >
                    I({formatNum(vx, lang, 2)}; {formatNum(vy, lang, 2)})
                  </text>
                </g>
              </g>
            </svg>
          </div>

          {/* Controls + Mathematical Properties */}
          <div className="lg:col-span-5 space-y-4">
            <div className="space-y-3">
              {[
                { label: 'a', val: safeA, set: (v: number) => setA(Math.abs(v) < 0.05 ? 0.5 : v), min: -10, max: 10 },
                { label: 'b', val: b, set: setB, min: -10, max: 10 },
                { label: 'c', val: c, set: setC, min: -10, max: 10 },
              ].map((ctrl) => (
                <div key={ctrl.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>
                      {ctrl.label} = <strong className="font-mono-num text-sky-700 dark:text-sky-400">{formatNum(ctrl.val, lang, 2)}</strong>
                    </span>
                    <input
                      type="number"
                      step={0.1}
                      min={ctrl.min}
                      max={ctrl.max}
                      value={ctrl.val}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        if (Number.isFinite(v)) ctrl.set(Math.max(ctrl.min, Math.min(ctrl.max, v)));
                      }}
                      className="w-20 px-2 py-1 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono-num text-right"
                    />
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    step={0.1}
                    value={ctrl.val}
                    onChange={(e) => ctrl.set(Number(e.target.value))}
                    className="w-full accent-sky-600 cursor-pointer"
                  />
                </div>
              ))}
            </div>

            {/* KaTeX Properties Summary */}
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3.5 space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300"><MathFormula tex="\Delta" />:</span>
                <MathFormula tex={formatNumTex(delta, lang, 2)} />
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{lang === 'vi' ? 'Đỉnh' : 'Vertex'}:</span>
                <MathFormula tex={`I\\left(${formatNumTex(vx, lang, 2)};\\; ${formatNumTex(vy, lang, 2)}\\right)`} />
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{lang === 'vi' ? 'Trục đối xứng' : 'Axis'}:</span>
                <MathFormula tex={`x = ${formatNumTex(vx, lang, 2)}`} />
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{lang === 'vi' ? 'Giao Oy' : 'y-intercept'}:</span>
                <MathFormula tex={`(0;\\; ${formatNumTex(c, lang, 2)})`} />
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-300">{lang === 'vi' ? 'Giao Ox' : 'x-intercepts'}:</span>
                {roots.length === 0 ? (
                  <span className="text-slate-500">{lang === 'vi' ? 'Không có' : 'None'}</span>
                ) : (
                  <MathFormula
                    tex={roots.map((r) => `(${formatNumTex(r, lang, 2)};\\; 0)`).join(',\\; ')}
                  />
                )}
              </div>
              <div className="pt-1 border-t border-slate-200 dark:border-slate-700 space-y-1">
                {safeA > 0 ? (
                  <RichText
                    text={
                      lang === 'vi'
                        ? `Nghịch biến trên $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, đồng biến trên $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$.\n$y_{\\min} = ${formatNumTex(vy, lang, 2)}$; tập giá trị $\\left[${formatNumTex(vy, lang, 2)}; +\\infty\\right)$.`
                        : `Decreasing on $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, increasing on $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$.\n$y_{\\min} = ${formatNumTex(vy, lang, 2)}$; range $\\left[${formatNumTex(vy, lang, 2)}; +\\infty\\right)$.`
                    }
                  />
                ) : (
                  <RichText
                    text={
                      lang === 'vi'
                        ? `Đồng biến trên $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, nghịch biến trên $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$.\n$y_{\\max} = ${formatNumTex(vy, lang, 2)}$; tập giá trị $\\left(-\\infty; ${formatNumTex(vy, lang, 2)}\\right]$.`
                        : `Increasing on $\\left(-\\infty; ${formatNumTex(vx, lang, 2)}\\right)$, decreasing on $\\left(${formatNumTex(vx, lang, 2)}; +\\infty\\right)$.\n$y_{\\max} = ${formatNumTex(vy, lang, 2)}$; range $\\left(-\\infty; ${formatNumTex(vy, lang, 2)}\\right]$.`
                    }
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tools Grid: Point Tester + Challenge + Formula Builder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Point membership checker */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            <Compass className="w-4 h-4 text-sky-600" />
            <h3>{lang === 'vi' ? 'Kiểm tra điểm (m; n) có thuộc parabol không' : 'Test if point (m; n) lies on the parabola'}</h3>
          </div>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-sm">
              <span>m =</span>
              <input
                type="text"
                value={ptM}
                onChange={(e) => setPtM(e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
            <label className="flex items-center gap-1.5 text-sm">
              <span>n =</span>
              <input
                type="text"
                value={ptN}
                onChange={(e) => setPtN(e.target.value)}
                className="w-20 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num"
              />
            </label>
          </div>
          {ptValid && (
            <div className="text-sm text-slate-700 dark:text-slate-300">
              <RichText
                text={
                  lang === 'vi'
                    ? `Thay $x = ${formatNumTex(mVal, lang, 2)}$ vào hàm số được $y = ${formatNumTex(fAtM, lang, 2)}$ ${
                        ptOnGraph ? `$= ${formatNumTex(nVal, lang, 2)}$ ⇒ **thuộc đồ thị**.` : `$\\ne ${formatNumTex(nVal, lang, 2)}$ ⇒ **không thuộc đồ thị**.`
                      }`
                    : `Substituting $x = ${formatNumTex(mVal, lang, 2)}$ gives $y = ${formatNumTex(fAtM, lang, 2)}$ ${
                        ptOnGraph ? `$= ${formatNumTex(nVal, lang, 2)}$ ⇒ **lies on the graph**.` : `$\\ne ${formatNumTex(nVal, lang, 2)}$ ⇒ **not on the graph**.`
                      }`
                }
              />
            </div>
          )}
        </div>

        {/* Target matching challenge */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <Target className="w-4 h-4 text-amber-600" />
              <h3>{lang === 'vi' ? 'Thử thách khớp parabol' : 'Parabola matching challenge'}</h3>
            </div>
            <button
              type="button"
              onClick={startNewChallenge}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-600 text-white hover:bg-amber-700 cursor-pointer"
            >
              {challengeActive
                ? lang === 'vi' ? 'Thử thách mới' : 'New target'
                : lang === 'vi' ? 'Bắt đầu' : 'Start challenge'}
            </button>
          </div>

          {challengeActive ? (
            <div className="space-y-2.5 text-sm">
              <p className="text-slate-600 dark:text-slate-300">
                {lang === 'vi'
                  ? 'Chỉnh a, b, c phía trên sao cho đường parabol xanh trùng khít với đường nét đứt màu cam.'
                  : 'Adjust a, b, c above so your blue parabola matches the dashed orange target.'}
              </p>
              {targetMatched && (
                <div className="flex items-center gap-2 rounded-lg border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-2 text-emerald-800 dark:text-emerald-300 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{lang === 'vi' ? 'Chính xác! Bạn đã khớp parabol mục tiêu.' : 'Correct! You matched the target parabola.'}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowAnswer((v) => !v)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {lang === 'vi' ? (showAnswer ? 'Ẩn đáp án' : 'Xem đáp án') : showAnswer ? 'Hide answer' : 'Show answer'}
                </button>
                <button
                  type="button"
                  onClick={() => setChallengeActive(false)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                >
                  {lang === 'vi' ? 'Tắt thử thách' : 'Exit challenge'}
                </button>
              </div>
              {showAnswer && (
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/50 p-2.5 text-xs space-y-1">
                  <MathFormula tex={formatQuadraticTex(target.a, target.b, target.c, lang)} />
                  <div className="text-slate-600 dark:text-slate-300">
                    {lang === 'vi'
                      ? `Đỉnh I(${formatNum(-target.b / (2 * target.a), lang, 1)}; ${formatNum(target.a * Math.pow(-target.b / (2 * target.a), 2) + target.b * (-target.b / (2 * target.a)) + target.c, lang, 1)}), giao Oy tại (0; ${formatNum(target.c, lang, 1)}).`
                      : `Vertex I(${formatNum(-target.b / (2 * target.a), lang, 1)}; ${formatNum(target.a * Math.pow(-target.b / (2 * target.a), 2) + target.b * (-target.b / (2 * target.a)) + target.c, lang, 1)}), y-intercept (0; ${formatNum(target.c, lang, 1)}).`}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {lang === 'vi'
                ? 'Nhấn “Bắt đầu” để hệ thống tạo ngẫu nhiên một parabol mục tiêu kèm 3 điểm gợi ý để bạn tự tìm a, b, c.'
                : 'Click “Start challenge” to generate a random target parabola with 3 hint points to match.'}
            </p>
          )}
        </div>
      </div>

      {/* Formula Builder (Ex 6.9 / 6.10 style) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <h3>{lang === 'vi' ? 'Lập công thức từ dữ kiện (kiểu Bài 6.9, 6.10)' : 'Find quadratic formula from conditions (Ex. 6.9, 6.10)'}</h3>
          </div>
          {constructed.ok && (
            <button
              type="button"
              onClick={() => {
                setA(Number(constructed.a.toFixed(2)));
                setB(Number(constructed.b.toFixed(2)));
                setC(Number(constructed.c.toFixed(2)));
              }}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
            >
              {lang === 'vi' ? 'Vẽ lên đồ thị trên' : 'Plot on graph above'}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
          {[
            { id: 'vertex-point', vi: 'Biết đỉnh I(h; k) & 1 điểm', en: 'Vertex I(h; k) & 1 point' },
            { id: 'two-points', vi: 'Đi qua 2 điểm & biết c', en: '2 points & known c' },
            { id: 'axis-point', vi: 'Biết trục đối xứng, c & 1 điểm', en: 'Axis, c & 1 point' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setConstructMode(m.id as ConstructMode)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                constructMode === m.id
                  ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {m[lang]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          {constructMode === 'two-points' && (
            <>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">c</span>
                <input type="number" value={cGiven} onChange={(e) => setCGiven(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">A(x₁; y₁) — x₁</span>
                <input type="number" value={p1x} onChange={(e) => setP1x(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">y₁</span>
                <input type="number" value={p1y} onChange={(e) => setP1y(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">B(x₂; y₂) — x₂</span>
                <input type="number" value={p2x} onChange={(e) => setP2x(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">y₂</span>
                <input type="number" value={p2y} onChange={(e) => setP2y(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
            </>
          )}

          {constructMode === 'vertex-point' && (
            <>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">h (I)</span>
                <input type="number" value={vh} onChange={(e) => setVh(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">k (I)</span>
                <input type="number" value={vk} onChange={(e) => setVk(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">x (A)</span>
                <input type="number" value={ptAx} onChange={(e) => setPtAx(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">y (A)</span>
                <input type="number" value={ptAy} onChange={(e) => setPtAy(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
            </>
          )}

          {constructMode === 'axis-point' && (
            <>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">{lang === 'vi' ? 'Trục x =' : 'Axis x ='}</span>
                <input type="number" value={vh} onChange={(e) => setVh(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">c</span>
                <input type="number" value={cGiven} onChange={(e) => setCGiven(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">x (A)</span>
                <input type="number" value={ptAx} onChange={(e) => setPtAx(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
              <label className="space-y-1">
                <span className="block text-slate-600 dark:text-slate-300">y (A)</span>
                <input type="number" value={ptAy} onChange={(e) => setPtAy(Number(e.target.value))} className="w-full px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono-num" />
              </label>
            </>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-3 text-sm">
          {constructed.ok ? (
            <RichText text={constructed.steps} />
          ) : (
            <span className="text-rose-600 dark:text-rose-400">
              {lang === 'vi'
                ? 'Dữ kiện không xác định duy nhất một parabol (hãy đổi toạ độ khác để không trùng hoặc thẳng hàng suy biến).'
                : 'The given conditions do not determine a unique parabola (try different coordinates).'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
