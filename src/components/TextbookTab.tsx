import React, { useState, useMemo, useEffect } from 'react';
import {
  Lightbulb,
  BookOpenCheck,
  Volume2,
  Square,
  MessageSquare,
  CheckSquare,
  Square as EmptySquare,
  LineChart,
  ArrowUpRight,
} from 'lucide-react';
import { SGK_ITEMS, UI_STRINGS, type Level, type SgkItem } from '../data/lessonData';
import { RichText } from './RichText';
import { PlotCanvas } from './PlotCanvas';

interface TextbookTabProps {
  lang: 'vi' | 'en';
  speakingId: string | null;
  activeParagraph: number;
  rate: number;
  onRateChange: (r: number) => void;
  onSpeakParagraphs: (id: string, text: string) => void;
  onStopSpeech: () => void;
  onGoToTheory: () => void;
  onAskTutor: (item: SgkItem) => void;
}

const UNDERSTOOD_STORAGE_KEY = 'math10_b16_understood_v1';

const KIND_LABELS: Record<SgkItem['kind'], { vi: string; en: string }> = {
  'khoi-dong': { vi: 'Mở đầu', en: 'Opening' },
  hd: { vi: 'Hoạt động', en: 'Activity' },
  'cau-hoi': { vi: 'Câu hỏi', en: 'Question' },
  vd: { vi: 'Ví dụ', en: 'Example' },
  lt: { vi: 'Luyện tập', en: 'Practice' },
  vdung: { vi: 'Vận dụng', en: 'Application' },
  bt: { vi: 'Bài tập', en: 'Exercise' },
};

export const TextbookTab: React.FC<TextbookTabProps> = ({
  lang,
  speakingId,
  activeParagraph,
  rate,
  onRateChange,
  onSpeakParagraphs,
  onStopSpeech,
  onGoToTheory,
  onAskTutor,
}) => {
  const [selectedPage, setSelectedPage] = useState<number | 'all'>('all');
  const [selectedKind, setSelectedKind] = useState<SgkItem['kind'] | 'all'>('all');
  const [selectedLevel, setSelectedLevel] = useState<Level | 'all'>('all');

  const [hintCounts, setHintCounts] = useState<Record<string, number>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openPlots, setOpenPlots] = useState<Record<string, boolean>>({});
  const [activePlotTab, setActivePlotTab] = useState<Record<string, number>>({});

  const [understood, setUnderstood] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem(UNDERSTOOD_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(UNDERSTOOD_STORAGE_KEY, JSON.stringify(understood));
    } catch {
      // ignore
    }
  }, [understood]);

  const isTeacher = useMemo(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('teacher') === '1';
  }, []);

  const sortedItems = useMemo(() => {
    return [...SGK_ITEMS].sort((a, b) => a.page - b.page);
  }, []);

  const filteredItems = useMemo(() => {
    return sortedItems.filter((item) => {
      if (selectedPage !== 'all') {
        const end = item.pageEnd ?? item.page;
        if (selectedPage < item.page || selectedPage > end) return false;
      }
      if (selectedKind !== 'all' && item.kind !== selectedKind) return false;
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      return true;
    });
  }, [sortedItems, selectedPage, selectedKind, selectedLevel]);

  const understoodCount = useMemo(
    () => SGK_ITEMS.filter((it) => understood[it.id]).length,
    [understood]
  );

  const pages = [11, 12, 13, 14, 15, 16, 17, 18];
  const isTheoryOnlyPage = selectedPage === 14 || selectedPage === 18;

  return (
    <div className="space-y-5">
      {/* Progress & Filter Header */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.tab3[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi'
                ? `${SGK_ITEMS.length} mục từ trang 11 đến trang 17 · Đã hiểu ${understoodCount}/${SGK_ITEMS.length}`
                : `${SGK_ITEMS.length} items from page 11 to page 17 · Understood ${understoodCount}/${SGK_ITEMS.length}`}
            </p>
          </div>
          <div className="w-full sm:w-52 space-y-1">
            <div className="flex justify-between text-xs font-mono-num text-slate-600 dark:text-slate-300">
              <span>{lang === 'vi' ? 'Tiến độ' : 'Progress'}</span>
              <span>{Math.round((understoodCount / SGK_ITEMS.length) * 100)}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${(understoodCount / SGK_ITEMS.length) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Page filter */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 shrink-0 mr-1">
              {UI_STRINGS.page[lang]}:
            </span>
            <button
              type="button"
              onClick={() => setSelectedPage('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg shrink-0 transition-colors cursor-pointer ${
                selectedPage === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {lang === 'vi' ? 'Tất cả' : 'All'}
            </button>
            {pages.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setSelectedPage(p)}
                className={`px-3 py-1.5 text-xs font-medium font-mono-num rounded-lg shrink-0 transition-colors cursor-pointer ${
                  selectedPage === p
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Kind & Level filters */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <select
              aria-label={lang === 'vi' ? 'Lọc theo loại mục' : 'Filter by type'}
              value={selectedKind}
              onChange={(e) => setSelectedKind(e.target.value as SgkItem['kind'] | 'all')}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="all">{lang === 'vi' ? 'Mọi loại mục' : 'All types'}</option>
              {Object.entries(KIND_LABELS).map(([k, lbl]) => (
                <option key={k} value={k}>
                  {lbl[lang]}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
              {(['all', 'basic', 'standard', 'advanced'] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setSelectedLevel(lv)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    selectedLevel === lv
                      ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {lv === 'all'
                    ? lang === 'vi' ? 'Mọi mức' : 'All levels'
                    : UI_STRINGS[`level_${lv}`][lang]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Special message for pages 14 & 18 (theory-only pages) */}
      {isTheoryOnlyPage ? (
        <div className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/70 dark:bg-sky-950/30 p-6 text-center space-y-3">
          <p className="text-sm sm:text-base font-medium text-slate-800 dark:text-slate-200">
            {lang === 'vi'
              ? `Trang ${selectedPage} chỉ gồm nội dung lý thuyết (không có bài tập riêng). Xem lý thuyết ở Tab 1.`
              : `Page ${selectedPage} contains theory content only. View theory in Tab 1.`}
          </p>
          <button
            type="button"
            onClick={onGoToTheory}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            <span>{lang === 'vi' ? 'Chuyển sang Tab 1: Lý thuyết' : 'Go to Tab 1: Theory'}</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-center text-sm text-slate-500 dark:text-slate-400">
          {lang === 'vi' ? 'Không có mục nào khớp bộ lọc hiện tại.' : 'No items match the current filter.'}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const pageLabel = item.pageEnd
              ? `${UI_STRINGS.page[lang]} ${item.page}–${item.pageEnd}`
              : `${UI_STRINGS.page[lang]} ${item.page}`;
            const levelLabel = UI_STRINGS[`level_${item.level}`][lang];
            const kindLabel = KIND_LABELS[item.kind][lang];

            const hintLines = item.hint[lang].split('\n').filter((l) => l.trim().length > 0);
            const shownHintCount = hintCounts[item.id] ?? 0;
            const hasMoreHints = shownHintCount < hintLines.length;

            const solutionLines = item.solution[lang].split('\n').filter((l) => l.trim().length > 0);
            const isSolutionOpen = !!openSolutions[item.id];
            const isPlotOpen = !!openPlots[item.id];
            const currentPlotIdx = activePlotTab[item.id] ?? 0;

            const probSpeakId = `sgk-prob-${item.id}`;
            const solSpeakId = `sgk-sol-${item.id}`;
            const isSpeakingProb = speakingId === probSpeakId;
            const isSpeakingSol = speakingId === solSpeakId;

            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4"
              >
                {/* Header metadata (clean unboxed text with separators) */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-semibold text-sky-700 dark:text-sky-400">{pageLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{kindLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          item.level === 'basic'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : item.level === 'standard'
                            ? 'text-sky-700 dark:text-sky-400 font-medium'
                            : 'text-amber-700 dark:text-amber-400 font-medium'
                        }
                      >
                        {levelLabel}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                      {item.name[lang]}
                    </h3>
                  </div>

                  {/* Understood checkbox */}
                  <button
                    type="button"
                    onClick={() => setUnderstood((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      understood[item.id]
                        ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {understood[item.id] ? (
                      <CheckSquare className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <EmptySquare className="w-4 h-4" />
                    )}
                    <span>{lang === 'vi' ? 'Tôi đã hiểu bài này' : 'I understood this'}</span>
                  </button>
                </div>

                {/* Problem statement */}
                <div className="text-[15px] text-slate-800 dark:text-slate-200">
                  <RichText text={item.problem[lang]} />
                </div>

                {/* English Audio controls for problem & solution */}
                {lang === 'en' && (
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 bg-slate-50 dark:bg-slate-800">
                      {[0.8, 1, 1.2].map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => onRateChange(r)}
                          className={`px-1.5 py-0.5 rounded font-mono-num cursor-pointer ${
                            rate === r
                              ? 'bg-sky-600 text-white font-semibold'
                              : 'text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {r}×
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        isSpeakingProb
                          ? onStopSpeech()
                          : onSpeakParagraphs(probSpeakId, item.problem.en)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {isSpeakingProb ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-4 h-4 text-sky-600" />}
                      <span>{isSpeakingProb ? UI_STRINGS.stop.en : UI_STRINGS.listenProblem.en}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOpenSolutions((p) => ({ ...p, [item.id]: true }));
                        if (isSpeakingSol) {
                          onStopSpeech();
                        } else {
                          onSpeakParagraphs(solSpeakId, item.solution.en);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {isSpeakingSol ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-4 h-4 text-emerald-600" />}
                      <span>{isSpeakingSol ? UI_STRINGS.stop.en : UI_STRINGS.listenSolution.en}</span>
                    </button>
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={!hasMoreHints}
                    onClick={() =>
                      setHintCounts((prev) => ({
                        ...prev,
                        [item.id]: Math.min((prev[item.id] ?? 0) + 1, hintLines.length),
                      }))
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg border transition-colors ${
                      hasMoreHints
                        ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/50 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <Lightbulb className="w-4 h-4" />
                    <span>{shownHintCount > 0 ? UI_STRINGS.nextHint[lang] : UI_STRINGS.hint[lang]}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenSolutions((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
                  >
                    <BookOpenCheck className="w-4 h-4" />
                    <span>{UI_STRINGS.solution[lang]}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onAskTutor(item)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs sm:text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <MessageSquare className="w-4 h-4 text-sky-600" />
                    <span>{lang === 'vi' ? 'Hỏi gia sư về bài này' : 'Ask AI Tutor'}</span>
                  </button>
                </div>

                {/* Revealed Step-by-Step Hints */}
                {shownHintCount > 0 && (
                  <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2 text-sm">
                    <div className="text-xs font-bold text-amber-800 dark:text-amber-300">
                      {UI_STRINGS.hint[lang]} ({shownHintCount}/{hintLines.length})
                    </div>
                    <ol className="space-y-1.5 text-slate-800 dark:text-slate-200">
                      {hintLines.slice(0, shownHintCount).map((line, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-mono-num text-xs font-bold text-amber-700 dark:text-amber-400 mt-1">
                            {idx + 1}.
                          </span>
                          <div className="min-w-0 flex-1">
                            <RichText text={line} />
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Revealed Full Solution */}
                {isSolutionOpen && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/40 p-4 space-y-3 text-sm">
                    <div className="text-xs font-bold text-sky-800 dark:text-sky-300">
                      {UI_STRINGS.solution[lang]}
                    </div>
                    <div className="space-y-2 text-slate-800 dark:text-slate-200">
                      {(() => {
                        // Group contiguous table lines together while numbering prose steps softly
                        const blocks: Array<{ isTable: boolean; content: string }> = [];
                        let i = 0;
                        while (i < solutionLines.length) {
                          if (solutionLines[i].trim().startsWith('|')) {
                            const tbl: string[] = [];
                            while (i < solutionLines.length && solutionLines[i].trim().startsWith('|')) {
                              tbl.push(solutionLines[i]);
                              i++;
                            }
                            blocks.push({ isTable: true, content: tbl.join('\n') });
                          } else {
                            blocks.push({ isTable: false, content: solutionLines[i] });
                            i++;
                          }
                        }
                        let stepCounter = 0;
                        return blocks.map((blk, bIdx) => {
                          if (blk.isTable) {
                            return <RichText key={bIdx} text={blk.content} />;
                          }
                          stepCounter++;
                          const highlighted = isSpeakingSol && activeParagraph === bIdx;
                          return (
                            <div
                              key={bIdx}
                              className={`flex items-start gap-2 rounded px-1.5 py-0.5 ${
                                highlighted ? 'bg-emerald-100/70 dark:bg-emerald-900/30' : ''
                              }`}
                            >
                              {blocks.length > 1 && (
                                <span className="font-mono-num text-xs font-semibold text-slate-400 mt-1 shrink-0">
                                  {stepCounter}.
                                </span>
                              )}
                              <div className="min-w-0 flex-1">
                                <RichText text={blk.content} />
                              </div>
                            </div>
                          );
                        });
                      })()}
                    </div>

                    {/* Plot Toggle if available */}
                    {item.plots && item.plots.length > 0 && (
                      <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-3">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenPlots((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <LineChart className="w-4 h-4 text-sky-600" />
                          <span>
                            {isPlotOpen
                              ? lang === 'vi' ? 'Ẩn đồ thị' : 'Hide graph'
                              : lang === 'vi' ? 'Xem đồ thị' : 'View graph'}
                          </span>
                        </button>

                        {isPlotOpen && (
                          <div className="space-y-2.5">
                            {item.plots.length > 1 && (
                              <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
                                {item.plots.map((pl, pIdx) => (
                                  <button
                                    key={pIdx}
                                    type="button"
                                    onClick={() =>
                                      setActivePlotTab((prev) => ({ ...prev, [item.id]: pIdx }))
                                    }
                                    className={`px-3 py-1 text-xs font-semibold rounded-md cursor-pointer ${
                                      currentPlotIdx === pIdx
                                        ? 'bg-white dark:bg-slate-900 text-sky-700 dark:text-sky-400 shadow-sm'
                                        : 'text-slate-600 dark:text-slate-300'
                                    }`}
                                  >
                                    {String.fromCharCode(97 + pIdx)})
                                  </button>
                                ))}
                              </div>
                            )}

                            {(() => {
                              const plot = item.plots[currentPlotIdx] ?? item.plots[0];
                              return (
                                <div className="max-w-lg space-y-1.5">
                                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                    <RichText text={plot.title[lang]} />
                                  </div>
                                  <PlotCanvas
                                    xRange={plot.xRange}
                                    yRange={plot.yRange}
                                    curves={plot.curves}
                                    lang={lang}
                                  />
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Teacher note ONLY with ?teacher=1 */}
                {isTeacher && item.teacherNote && (
                  <div className="rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/70 dark:bg-indigo-950/30 p-3 text-xs text-indigo-900 dark:text-indigo-200">
                    <strong>Teacher note:</strong> {item.teacherNote}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
