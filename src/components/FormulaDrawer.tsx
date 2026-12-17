import React, { useState } from 'react';
import { X, Copy, Check, Printer, Volume2, Square } from 'lucide-react';
import { FORMULA_SHEET, UI_STRINGS } from '../data/lessonData';
import { MathFormula, RichText } from './RichText';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
  lang: 'vi' | 'en';
  speakingId: string | null;
  onSpeakName: (id: string, text: string) => void;
  onStopSpeech: () => void;
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({
  open,
  onClose,
  lang,
  speakingId,
  onSpeakName,
  onStopSpeech,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  if (!open) return null;

  const handleCopy = async (key: string, tex: string) => {
    try {
      await navigator.clipboard.writeText(tex);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px] print:static print:bg-transparent print-formula-sheet-only">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full overflow-y-auto shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col print-formula-sheet"
        role="dialog"
        aria-modal="true"
        aria-label={UI_STRINGS.formulaSheet[lang]}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 print-hide">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.formulaSheet[lang]}
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>{lang === 'vi' ? 'In / Lưu PDF' : 'Print / Save PDF'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'vi' ? 'Đóng' : 'Close'}
              className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-6">
          <div className="hidden print:block mb-4">
            <h1 className="text-xl font-bold">{UI_STRINGS.formulaSheet[lang]}</h1>
          </div>

          {FORMULA_SHEET.map((group, gIdx) => (
            <section
              key={gIdx}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3"
            >
              <h3 className="text-base font-bold text-sky-700 dark:text-sky-400">
                {group.group[lang]}
              </h3>
              <div className="divide-y divide-slate-200 dark:divide-slate-700/70">
                {group.rows.map((row, rIdx) => {
                  const rowKey = `${gIdx}-${rIdx}`;
                  const tex = row.tex[lang];
                  const isLong = tex.includes('\\begin{cases}') || tex.length > 48;
                  const speakKey = `formula-name-${rowKey}`;
                  const isSpeaking = speakingId === speakKey;

                  return (
                    <div key={rIdx} className="py-3 first:pt-1 last:pb-1 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="font-semibold text-slate-800 dark:text-slate-100">
                          <RichText text={row.name[lang]} />
                        </div>
                        <div className="flex items-center gap-1.5 print-hide">
                          {lang === 'en' && (
                            <button
                              type="button"
                              onClick={() =>
                                isSpeaking
                                  ? onStopSpeech()
                                  : onSpeakName(speakKey, row.name.en.replace(/\$/g, ''))
                              }
                              aria-label={`Listen to ${row.name.en}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              {isSpeaking ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
                              <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.listen.en}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleCopy(rowKey, tex)}
                            aria-label={lang === 'vi' ? 'Sao chép LaTeX' : 'Copy LaTeX'}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            {copiedKey === rowKey ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                <span className="text-emerald-700 dark:text-emerald-400">
                                  {lang === 'vi' ? 'Đã chép' : 'Copied'}
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                <span>{lang === 'vi' ? 'Sao chép LaTeX' : 'Copy LaTeX'}</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                      <div className="text-slate-900 dark:text-slate-100 py-0.5">
                        <MathFormula tex={tex} display={isLong} />
                      </div>
                      <div className="text-sm text-slate-600 dark:text-slate-300">
                        <RichText text={row.note[lang]} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
};
