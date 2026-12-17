import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, Volume2, Square, Mic, ChevronDown, ChevronUp, AlertCircle } from 'lucide-react';
import { GLOSSARY, FORMULA_READING, UI_STRINGS, type GlossaryEntry } from '../data/lessonData';
import { MathFormula } from './RichText';
import { useSpeechCheck } from '../hooks/useSpeech';

interface GlossaryDrawerProps {
  open: boolean;
  onClose: () => void;
  speakingId: string | null;
  onSpeakPhrase: (id: string, phrase: string, rate?: number) => void;
  onStopSpeech: () => void;
}

const CATEGORIES: Array<{ id: GlossaryEntry['cat'] | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'core', label: 'Core' },
  { id: 'quad', label: 'Quadratic' },
  { id: 'graph', label: 'Graph' },
  { id: 'monotone', label: 'Monotonicity' },
  { id: 'model', label: 'Models' },
];

const QUICK_PHRASES = [
  { en: 'Find the vertex of the parabola.', vi: 'Tìm đỉnh của parabol.' },
  { en: 'Is the function increasing or decreasing on this interval?', vi: 'Hàm số đồng biến hay nghịch biến trên khoảng này?' },
  { en: 'Find the maximum value of the function.', vi: 'Tìm giá trị lớn nhất của hàm số.' },
  { en: 'Hence, we find the required formula.', vi: 'Từ đó, ta tìm được công thức cần thiết.' },
];

function stripDiacritics(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase();
}

export const GlossaryDrawer: React.FC<GlossaryDrawerProps> = ({
  open,
  onClose,
  speakingId,
  onSpeakPhrase,
  onStopSpeech,
}) => {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<GlossaryEntry['cat'] | 'all'>('all');
  const [slowRate, setSlowRate] = useState(false);
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({});
  const [ipaFontOk, setIpaFontOk] = useState(true);

  const { supported: micSupported, listeningKey, results, errorMsg, startCheck } = useSpeechCheck();

  useEffect(() => {
    if (!open || typeof document === 'undefined' || !('fonts' in document)) return;
    let cancelled = false;
    document.fonts
      .load('16px "Noto Sans"', 'ˈfʌŋkʃən')
      .then(() => {
        if (!cancelled) {
          const ok = document.fonts.check('16px "Noto Sans"', 'ˈfʌŋkʃən');
          setIpaFontOk(ok);
        }
      })
      .catch(() => {
        if (!cancelled) setIpaFontOk(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  const filteredGlossary = useMemo(() => {
    const q = stripDiacritics(query.trim());
    return GLOSSARY.filter((entry) => {
      if (cat !== 'all' && entry.cat !== cat) return false;
      if (!q) return true;
      return (
        stripDiacritics(entry.term).includes(q) ||
        stripDiacritics(entry.vi).includes(q)
      );
    });
  }, [query, cat]);

  if (!open) return null;

  const speechRate = slowRate ? 0.8 : 1.0;

  const renderCheckResult = (key: string) => {
    const res = results[key];
    if (!res) return null;
    return (
      <div className="mt-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-2.5 space-y-1.5 text-xs">
        <div className="flex items-center justify-between gap-2 font-semibold">
          <span className={res.score >= 80 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>
            {res.score}% {res.score >= 80 ? '— Great!' : '— Try again'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {res.words.map((w, idx) => (
            <span
              key={idx}
              className={`font-medium ${
                w.matched ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400 underline'
              }`}
            >
              {w.word}
            </span>
          ))}
        </div>
        <div className="text-slate-500 dark:text-slate-400">
          You said: “{res.transcript || '—'}”
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-2xl bg-slate-50 dark:bg-slate-950 h-full overflow-y-auto shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label={UI_STRINGS.glossary.en}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 p-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.glossary.en}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSlowRate((v) => !v)}
                className={`px-3 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  slowRate
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {slowRate ? '0.8× Slow' : '1.0× Normal'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Glossary"
                className="p-2 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Search input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search English or Vietnamese..."
              className="w-full pl-9 pr-3 py-2 min-h-[42px] text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          {/* Category filter row */}
          <div className="flex items-center gap-1.5 overflow-x-auto thin-scroll pb-1">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCat(c.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg shrink-0 transition-colors cursor-pointer ${
                  cat === c.id
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 space-y-6">
          {!micSupported && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{UI_STRINGS.speechUnsupported.en}</span>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs text-rose-800 dark:text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!ipaFontOk && (
            <div className="text-xs text-slate-500 dark:text-slate-400">
              Không tải được font phiên âm — hiển thị cách đọc tiếng Việt dự phòng.
            </div>
          )}

          {/* VERTICAL CARD LIST (NO MULTI-COLUMN TABLE) */}
          <div className="space-y-3">
            {filteredGlossary.map((entry) => {
              const listenKey = `gloss-${entry.term}`;
              const checkKey = `gloss-chk-${entry.term}`;
              const exListenKey = `gloss-ex-${entry.term}`;
              const isSpeaking = speakingId === listenKey;
              const isExSpeaking = speakingId === exListenKey;
              const exOpen = !!openExamples[entry.term];

              return (
                <article
                  key={entry.term}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5"
                >
                  {/* 1. English term */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_term.en}
                    </div>
                    <div className="text-lg font-bold text-slate-900 dark:text-slate-100">
                      {entry.term}
                    </div>
                  </div>

                  {/* 2. IPA */}
                  {ipaFontOk && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {UI_STRINGS.g_ipa.en}
                      </div>
                      <div className="ipa text-sky-700 dark:text-sky-400" lang="en">
                        {entry.ipa}
                      </div>
                    </div>
                  )}

                  {/* 3. Vietnamese phonetic hint */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_read.en}
                    </div>
                    <div className="text-sm italic text-slate-600 dark:text-slate-300">
                      {entry.viRead}
                    </div>
                  </div>

                  {/* 4. Vietnamese meaning */}
                  <div>
                    <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {UI_STRINGS.g_vi.en}
                    </div>
                    <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                      {entry.vi}
                    </div>
                  </div>

                  {/* 5 & 6. Listen & Read to check buttons */}
                  <div className="pt-1 flex flex-col sm:flex-row gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakPhrase(listenKey, entry.term, speechRate)
                      }
                      aria-label={`${UI_STRINGS.g_listen.en}: ${entry.term}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.g_listen.en}</span>
                    </button>

                    {micSupported && (
                      <button
                        type="button"
                        onClick={() => startCheck(checkKey, entry.term)}
                        aria-label={`${UI_STRINGS.g_check.en}: ${entry.term}`}
                        className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border transition-colors cursor-pointer ${
                          listeningKey === checkKey
                            ? 'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <Mic className="w-4 h-4" />
                        <span>
                          {listeningKey === checkKey ? 'Listening...' : UI_STRINGS.g_check.en}
                        </span>
                      </button>
                    )}
                  </div>

                  {renderCheckResult(checkKey)}

                  {/* Example toggle */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenExamples((p) => ({ ...p, [entry.term]: !p[entry.term] }))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-sky-700 cursor-pointer"
                    >
                      <span>{UI_STRINGS.g_example.en}</span>
                      {exOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                    {exOpen && (
                      <div className="mt-2 rounded-lg bg-slate-50 dark:bg-slate-800/50 p-3 space-y-1.5 text-sm">
                        <div className="font-medium text-slate-900 dark:text-slate-100">
                          {entry.example}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {entry.exampleVi}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            isExSpeaking
                              ? onStopSpeech()
                              : onSpeakPhrase(exListenKey, entry.example, speechRate)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                        >
                          {isExSpeaking ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
                          <span>{isExSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.g_listen.en}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Reading formulas aloud (vertical cards) */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Reading formulas aloud
            </h3>
            {FORMULA_READING.map((item, idx) => {
              const listenKey = `fread-${idx}`;
              const checkKey = `fread-chk-${idx}`;
              const isSpeaking = speakingId === listenKey;
              return (
                <article
                  key={idx}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <div className="overflow-x-auto py-1">
                    <MathFormula tex={item.tex} />
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    “{item.say}”
                  </div>
                  <div className="text-xs italic text-slate-500 dark:text-slate-400">
                    {item.vi}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakPhrase(listenKey, item.say, speechRate)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.g_listen.en}</span>
                    </button>
                    {micSupported && (
                      <button
                        type="button"
                        onClick={() => startCheck(checkKey, item.say)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        <Mic className="w-4 h-4" />
                        <span>{listeningKey === checkKey ? 'Listening...' : UI_STRINGS.g_check.en}</span>
                      </button>
                    )}
                  </div>
                  {renderCheckResult(checkKey)}
                </article>
              );
            })}
          </section>

          {/* Quick phrases (vertical cards) */}
          <section className="space-y-3 pt-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Quick phrases
            </h3>
            {QUICK_PHRASES.map((p, idx) => {
              const listenKey = `qphrase-${idx}`;
              const checkKey = `qphrase-chk-${idx}`;
              const isSpeaking = speakingId === listenKey;
              return (
                <article
                  key={idx}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2"
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {p.en}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{p.vi}</div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakPhrase(listenKey, p.en, speechRate)
                      }
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-4 h-4 text-rose-600" /> : <Volume2 className="w-4 h-4" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.g_listen.en}</span>
                    </button>
                    {micSupported && (
                      <button
                        type="button"
                        onClick={() => startCheck(checkKey, p.en)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 cursor-pointer"
                      >
                        <Mic className="w-4 h-4" />
                        <span>{listeningKey === checkKey ? 'Listening...' : UI_STRINGS.g_check.en}</span>
                      </button>
                    )}
                  </div>
                  {renderCheckResult(checkKey)}
                </article>
              );
            })}
          </section>
        </div>
      </div>
    </div>
  );
};
