import { useState, useEffect } from 'react';
import {
  BookOpen,
  Compass,
  BookMarked,
  CheckCircle,
  Bot,
  Sun,
  Moon,
  Languages,
  FileSpreadsheet,
  GraduationCap,
} from 'lucide-react';
import { LESSON_META, UI_STRINGS, type SgkItem } from './data/lessonData';
import { TheoryTab } from './components/TheoryTab';
import { ParabolaLabTab } from './components/ParabolaLabTab';
import { TextbookTab } from './components/TextbookTab';
import { QuizTab } from './components/QuizTab';
import { AiTutorTab } from './components/AiTutorTab';
import { FormulaDrawer } from './components/FormulaDrawer';
import { GlossaryDrawer } from './components/GlossaryDrawer';
import { useSpeechSynthesis } from './hooks/useSpeech';
import { runLatexToSpeechTests } from './utils/latexToSpeech';

type TabId = 'tab1' | 'tab2' | 'tab3' | 'tab4' | 'tab5';

const LANG_KEY = 'math10_b16_lang';
const THEME_KEY = 'math10_b16_theme';
const FONT_KEY = 'math10_b16_font_step';

export default function App() {
  const [lang, setLang] = useState<'vi' | 'en'>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_KEY) === 'dark';
    } catch {
      return false;
    }
  });

  const [fontStep, setFontStep] = useState<number>(() => {
    try {
      const v = Number(localStorage.getItem(FONT_KEY));
      return Number.isFinite(v) && v >= -1 && v <= 2 ? v : 0;
    } catch {
      return 0;
    }
  });

  const [activeTab, setActiveTab] = useState<TabId>('tab1');
  const [formulaDrawerOpen, setFormulaDrawerOpen] = useState(false);
  const [glossaryOpen, setGlossaryOpen] = useState(false);
  const [pendingProblem, setPendingProblem] = useState<SgkItem | null>(null);

  const {
    speakingId,
    activeParagraph,
    totalParagraphs,
    rate,
    setRate,
    speakText,
    speakParagraphs,
    stop: stopSpeech,
  } = useSpeechSynthesis();

  useEffect(() => {
    runLatexToSpeechTests();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
    document.documentElement.lang = lang;
    if (lang === 'vi') {
      setGlossaryOpen(false);
      stopSpeech();
    }
  }, [lang, stopSpeech]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, dark ? 'dark' : 'light');
    } catch {
      // ignore
    }
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    try {
      localStorage.setItem(FONT_KEY, String(fontStep));
    } catch {
      // ignore
    }
    const basePx = 16 + fontStep * 1.5;
    document.documentElement.style.fontSize = `${basePx}px`;
  }, [fontStep]);

  const navTabs: Array<{ id: TabId; label: string; icon: typeof BookOpen }> = [
    { id: 'tab1', label: UI_STRINGS.tab1[lang], icon: BookOpen },
    { id: 'tab2', label: UI_STRINGS.tab2[lang], icon: Compass },
    { id: 'tab3', label: UI_STRINGS.tab3[lang], icon: BookMarked },
    { id: 'tab4', label: UI_STRINGS.tab4[lang], icon: CheckCircle },
    { id: 'tab5', label: UI_STRINGS.tab5[lang], icon: Bot },
  ];

  const handleAskTutor = (item: SgkItem) => {
    setPendingProblem(item);
    setActiveTab('tab5');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Compact Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
              {LESSON_META.title[lang]}
            </h1>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* VI | EN toggle */}
            <button
              type="button"
              onClick={() => setLang((l) => (l === 'vi' ? 'en' : 'vi'))}
              aria-label={lang === 'vi' ? 'Switch to English' : 'Chuyển sang Tiếng Việt'}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[38px] text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              <Languages className="w-3.5 h-3.5 text-sky-600" />
              <span>{lang === 'vi' ? 'VI | EN' : 'EN | VI'}</span>
            </button>

            {/* Formula Sheet Drawer Button */}
            <button
              type="button"
              onClick={() => setFormulaDrawerOpen(true)}
              aria-label={UI_STRINGS.formulaSheet[lang]}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/40 text-sky-800 dark:text-sky-300 hover:bg-sky-100 cursor-pointer whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{UI_STRINGS.formulaSheet[lang]}</span>
            </button>

            {/* Glossary Button (English mode only) */}
            {lang === 'en' && (
              <button
                type="button"
                onClick={() => setGlossaryOpen(true)}
                aria-label={UI_STRINGS.glossary.en}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[38px] text-xs font-semibold rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer whitespace-nowrap"
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{UI_STRINGS.glossary.en}</span>
              </button>
            )}

            {/* Font size A- / A+ */}
            <div className="hidden sm:flex items-center border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.max(-1, s - 1))}
                aria-label="Decrease font size"
                className="px-2 py-1.5 min-h-[38px] text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                A−
              </button>
              <button
                type="button"
                onClick={() => setFontStep((s) => Math.min(2, s + 1))}
                aria-label="Increase font size"
                className="px-2 py-1.5 min-h-[38px] text-xs font-semibold border-l border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                A+
              </button>
            </div>

            {/* Dark/Light toggle */}
            <button
              type="button"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 min-h-[38px] min-w-[38px] flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              {dark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 5-Tab Bar */}
        <nav
          aria-label="Primary tabs"
          className="max-w-6xl mx-auto px-3 sm:px-6 flex items-center gap-1 overflow-x-auto thin-scroll border-t border-slate-100 dark:border-slate-800/80"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-sky-600 text-sky-700 dark:text-sky-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-7">
        {activeTab === 'tab1' && (
          <TheoryTab
            lang={lang}
            speakingId={speakingId}
            activeParagraph={activeParagraph}
            totalParagraphs={totalParagraphs}
            rate={rate}
            onRateChange={setRate}
            onSpeakParagraphs={speakParagraphs}
            onStopSpeech={stopSpeech}
          />
        )}

        {activeTab === 'tab2' && <ParabolaLabTab lang={lang} />}

        {activeTab === 'tab3' && (
          <TextbookTab
            lang={lang}
            speakingId={speakingId}
            activeParagraph={activeParagraph}
            rate={rate}
            onRateChange={setRate}
            onSpeakParagraphs={speakParagraphs}
            onStopSpeech={stopSpeech}
            onGoToTheory={() => setActiveTab('tab1')}
            onAskTutor={handleAskTutor}
          />
        )}

        {activeTab === 'tab4' && (
          <QuizTab
            lang={lang}
            speakingId={speakingId}
            onSpeakText={speakText}
            onStopSpeech={stopSpeech}
          />
        )}

        {activeTab === 'tab5' && (
          <AiTutorTab
            lang={lang}
            pendingProblem={pendingProblem}
            onClearPendingProblem={() => setPendingProblem(null)}
          />
        )}
      </main>

      {/* Formula Sheet Slide-Over */}
      <FormulaDrawer
        open={formulaDrawerOpen}
        onClose={() => setFormulaDrawerOpen(false)}
        lang={lang}
        speakingId={speakingId}
        onSpeakName={speakText}
        onStopSpeech={stopSpeech}
      />

      {/* English Glossary Drawer */}
      <GlossaryDrawer
        open={glossaryOpen}
        onClose={() => setGlossaryOpen(false)}
        speakingId={speakingId}
        onSpeakPhrase={(id, phrase, r) => speakText(id, phrase, r)}
        onStopSpeech={stopSpeech}
      />
    </div>
  );
}
