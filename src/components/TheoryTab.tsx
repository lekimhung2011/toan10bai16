import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Volume2, Square, Lightbulb, AlertTriangle, BookOpen } from 'lucide-react';
import { LESSON_META, FORMULA_SHEET, THEORY_SECTIONS, UI_STRINGS } from '../data/lessonData';
import { MathFormula, RichText } from './RichText';
import { CoeffCanvas, ParabolaStepCanvas, MonotoneCanvas, ModelCanvas } from './TheoryCanvases';

interface TheoryTabProps {
  lang: 'vi' | 'en';
  speakingId: string | null;
  activeParagraph: number;
  totalParagraphs: number;
  rate: number;
  onRateChange: (r: number) => void;
  onSpeakParagraphs: (id: string, text: string) => void;
  onStopSpeech: () => void;
}

export const TheoryTab: React.FC<TheoryTabProps> = ({
  lang,
  speakingId,
  activeParagraph,
  totalParagraphs,
  rate,
  onRateChange,
  onSpeakParagraphs,
  onStopSpeech,
}) => {
  const [introOpen, setIntroOpen] = useState(false);
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [openFormulaGroups, setOpenFormulaGroups] = useState<Record<number, boolean>>({ 0: true });

  const toggleGroup = (idx: number) => {
    setOpenFormulaGroups((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="space-y-6">
      {/* Collapsible Chapter & Skills Overview */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setIntroOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="min-w-0">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {LESSON_META.chapter[lang]} · {LESSON_META.book[lang]}
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
              {lang === 'vi' ? 'Mục tiêu & Thuật ngữ cần nắm' : 'Learning Objectives & Key Terms'}
            </div>
          </div>
          {introOpen ? <ChevronUp className="w-5 h-5 shrink-0 text-slate-500" /> : <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />}
        </button>

        {introOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-3 text-sm">
            <div>
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {lang === 'vi' ? 'Thuật ngữ: ' : 'Key terms: '}
              </span>
              <span className="text-slate-600 dark:text-slate-300">
                {LESSON_META.terms.map((t) => t[lang]).join(' · ')}
              </span>
            </div>
            <div>
              <div className="font-semibold text-slate-800 dark:text-slate-200 mb-1">
                {lang === 'vi' ? 'Kiến thức – Kĩ năng:' : 'Skills:'}
              </div>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                {LESSON_META.skills.map((s, idx) => (
                  <li key={idx}>{s[lang]}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Collapsible Compact Formula Sheet */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
        <button
          type="button"
          onClick={() => setFormulasOpen((v) => !v)}
          className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-base font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.formulaSheet[lang]}
            </span>
          </div>
          {formulasOpen ? <ChevronUp className="w-5 h-5 shrink-0 text-slate-500" /> : <ChevronDown className="w-5 h-5 shrink-0 text-slate-500" />}
        </button>

        {formulasOpen && (
          <div className="px-4 pb-4 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            {FORMULA_SHEET.map((group, gIdx) => {
              const isOpen = !!openFormulaGroups[gIdx];
              return (
                <div
                  key={gIdx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleGroup(gIdx)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 text-left text-sm font-semibold text-sky-700 dark:text-sky-400 hover:bg-slate-100/70 dark:hover:bg-slate-800/60 cursor-pointer"
                  >
                    <span>{group.group[lang]}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isOpen && (
                    <div className="px-3.5 pb-3 divide-y divide-slate-200 dark:divide-slate-700/70 text-sm">
                      {group.rows.map((row, rIdx) => {
                        const tex = row.tex[lang];
                        const isLong = tex.includes('\\begin{cases}') || tex.length > 48;
                        return (
                          <div key={rIdx} className="py-2 space-y-1">
                            <div className="font-semibold text-slate-800 dark:text-slate-100">
                              <RichText text={row.name[lang]} />
                            </div>
                            <div>
                              <MathFormula tex={tex} display={isLong} />
                            </div>
                            <div className="text-xs text-slate-600 dark:text-slate-300">
                              <RichText text={row.note[lang]} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4 Theory Sections */}
      <div className="space-y-6">
        {THEORY_SECTIONS.map((sec) => {
          const speakKey = `theory-${sec.id}`;
          const isSpeaking = speakingId === speakKey;
          const allTextForSpeech = sec.theory.map((t) => t.en).join('\n');

          return (
            <article
              key={sec.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4"
            >
              {/* 1. Title + Page indicator + Audio (EN) */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {UI_STRINGS.page[lang]} {sec.pages}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
                    {sec.title[lang]}
                  </h2>
                </div>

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
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                          }`}
                        >
                          {r}×
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking ? onStopSpeech() : onSpeakParagraphs(speakKey, allTextForSpeech)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {isSpeaking ? (
                        <>
                          <Square className="w-3.5 h-3.5 text-rose-600" />
                          <span>{UI_STRINGS.stop.en}</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4 text-sky-600" />
                          <span>{UI_STRINGS.listen.en}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {isSpeaking && totalParagraphs > 0 && (
                <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-600 transition-all duration-200"
                    style={{ width: `${((activeParagraph + 1) / totalParagraphs) * 100}%` }}
                  />
                </div>
              )}

              {/* 2. Quick idea ("Hiểu nhanh") */}
              <div className="rounded-lg border border-sky-200 dark:border-sky-800/70 bg-sky-50/75 dark:bg-sky-950/35 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-sky-800 dark:text-sky-300">
                  <Lightbulb className="w-4 h-4 shrink-0" />
                  <span>{UI_STRINGS.simple[lang]}</span>
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-200">
                  <RichText text={sec.simple[lang]} />
                </div>
              </div>

              {/* 3. Theory items */}
              <div className="space-y-2.5 text-[15px] text-slate-800 dark:text-slate-200">
                {sec.theory.map((item, idx) => {
                  const highlighted = isSpeaking && activeParagraph === idx;
                  return (
                    <div
                      key={idx}
                      className={`rounded-lg px-2 py-1 transition-colors ${
                        highlighted ? 'bg-sky-100/70 dark:bg-sky-900/30' : ''
                      }`}
                    >
                      <RichText text={item[lang]} />
                    </div>
                  );
                })}
              </div>

              {/* 4. Pitfall ("Mẹo tránh bẫy") */}
              <div className="rounded-lg border border-amber-200 dark:border-amber-800/70 bg-amber-50/75 dark:bg-amber-950/30 p-3.5 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-800 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{UI_STRINGS.pitfall[lang]}</span>
                </div>
                <div className="text-sm text-slate-800 dark:text-slate-200">
                  <RichText text={sec.pitfall[lang]} />
                </div>
              </div>

              {/* 5. Interactive Canvas */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                {sec.canvas === 'coeff' && <CoeffCanvas lang={lang} />}
                {sec.canvas === 'parabola' && <ParabolaStepCanvas lang={lang} />}
                {sec.canvas === 'monotone2' && <MonotoneCanvas lang={lang} />}
                {sec.canvas === 'model' && <ModelCanvas lang={lang} />}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
