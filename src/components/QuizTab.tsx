import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle, RotateCcw, Shuffle, Volume2, Square, Award } from 'lucide-react';
import { QUIZ, UI_STRINGS, type Lv } from '../data/lessonData';
import { RichText } from './RichText';
import { evaluateNumericInput, formatNum } from '../utils/mathParser';

interface QuizTabProps {
  lang: 'vi' | 'en';
  speakingId: string | null;
  onSpeakText: (id: string, text: string) => void;
  onStopSpeech: () => void;
}

const LV_TEXT: Record<Lv, { vi: string; en: string }> = {
  nb: UI_STRINGS.lv_nb,
  th: UI_STRINGS.lv_th,
  vd: UI_STRINGS.lv_vd,
};

function calcTrueFalseScore(correctCount: number): number {
  if (correctCount === 1) return 0.1;
  if (correctCount === 2) return 0.25;
  if (correctCount === 3) return 0.5;
  if (correctCount === 4) return 1.0;
  return 0;
}

export const QuizTab: React.FC<QuizTabProps> = ({ lang, speakingId, onSpeakText, onStopSpeech }) => {
  // Part I state
  const [instantMcq, setInstantMcq] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [mcqPicked, setMcqPicked] = useState<Record<string, number>>({});
  const [mcqGraded, setMcqGraded] = useState(false);

  // Part II state: { [tfId]: { [stmtIdx]: boolean } }
  const [tfPicked, setTfPicked] = useState<Record<string, Record<number, boolean>>>({});
  const [tfGraded, setTfGraded] = useState(false);

  // Part III state
  const [saInputs, setSaInputs] = useState<Record<string, string>>({});
  const [saChecked, setSaChecked] = useState<Record<string, boolean>>({});

  // Option shuffling per MCQ question when shuffleSeed > 0
  const mcqOrderMap = useMemo(() => {
    const map: Record<string, number[]> = {};
    QUIZ.multipleChoice.forEach((q, qIdx) => {
      if (shuffleSeed === 0) {
        map[q.id] = [0, 1, 2, 3];
      } else {
        const arr = [0, 1, 2, 3];
        for (let i = arr.length - 1; i > 0; i--) {
          const j = (shuffleSeed * 7 + qIdx * 3 + i * 5) % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        map[q.id] = arr;
      }
    });
    return map;
  }, [shuffleSeed]);

  // Scores
  const mcqScore = useMemo(() => {
    let correct = 0;
    QUIZ.multipleChoice.forEach((q) => {
      const pickedOrig = mcqPicked[q.id];
      if (pickedOrig !== undefined && pickedOrig === q.correctIndex) {
        correct++;
      }
    });
    return { correct, points: correct * 0.25, max: QUIZ.multipleChoice.length * 0.25 };
  }, [mcqPicked]);

  const tfScores = useMemo(() => {
    return QUIZ.trueFalse.map((tf) => {
      const picked = tfPicked[tf.id] ?? {};
      let correctCount = 0;
      tf.statements.forEach((st, idx) => {
        if (picked[idx] === st.isTrue) correctCount++;
      });
      return {
        id: tf.id,
        correctCount,
        points: calcTrueFalseScore(correctCount),
      };
    });
  }, [tfPicked]);

  const tfTotalPoints = useMemo(
    () => tfScores.reduce((acc, s) => acc + s.points, 0),
    [tfScores]
  );

  const checkShortAnswer = (id: string, input: string, answer: string, accepted: string[]) => {
    const normStr = input.trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/−/g, '-');
    if (accepted.some((acc) => acc.replace(/,/g, '.').replace(/−/g, '-') === normStr)) {
      return true;
    }
    const userNum = evaluateNumericInput(input);
    const targetNum = evaluateNumericInput(answer);
    if (userNum !== null && targetNum !== null) {
      return Math.abs(userNum - targetNum) <= 0.01;
    }
    return false;
  };

  const saScore = useMemo(() => {
    let correct = 0;
    QUIZ.shortAnswer.forEach((q) => {
      if (saChecked[q.id] && checkShortAnswer(q.id, saInputs[q.id] ?? '', q.answer, q.acceptedAnswers)) {
        correct++;
      }
    });
    return { correct, points: correct * 0.5, max: QUIZ.shortAnswer.length * 0.5 };
  }, [saInputs, saChecked]);

  const totalRaw =
    (mcqGraded || instantMcq ? mcqScore.points : 0) +
    (tfGraded ? tfTotalPoints : 0) +
    saScore.points;
  const maxTotal = mcqScore.max + QUIZ.trueFalse.length * 1.0 + saScore.max; // 1.5 + 2.0 + 2.0 = 5.5
  const scale10 = (totalRaw / maxTotal) * 10;

  const resetAll = () => {
    setMcqPicked({});
    setMcqGraded(false);
    setTfPicked({});
    setTfGraded(false);
    setSaInputs({});
    setSaChecked({});
  };

  return (
    <div className="space-y-6">
      {/* PART I: Multiple Choice */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
              {UI_STRINGS.part1[lang]}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? '6 câu · 0,25 điểm / câu' : '6 questions · 0.25 pts each'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={instantMcq}
                onChange={(e) => setInstantMcq(e.target.checked)}
                className="accent-sky-600"
              />
              <span>{lang === 'vi' ? 'Báo ngay khi chọn' : 'Instant feedback'}</span>
            </label>
            <button
              type="button"
              onClick={() => setShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Trộn phương án' : 'Shuffle options'}</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {QUIZ.multipleChoice.map((q, qIdx) => {
            const order = mcqOrderMap[q.id];
            const pickedOrig = mcqPicked[q.id];
            const showResult = mcqGraded || (instantMcq && pickedOrig !== undefined);
            const speakKey = `quiz-mcq-${q.id}`;
            const isSpeaking = speakingId === speakKey;

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                    <span className="font-bold text-sky-700 dark:text-sky-400 mr-1.5">
                      {lang === 'vi' ? `Câu ${qIdx + 1}` : `Q${qIdx + 1}`}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">
                      ({LV_TEXT[q.lv][lang]})
                    </span>
                    <RichText text={q.question[lang]} />
                  </div>

                  {lang === 'en' && (
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakText(speakKey, `${q.question.en}. ${q.explanation.en}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.listen.en}</span>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {order.map((origIdx, dispIdx) => {
                    const letter = String.fromCharCode(65 + dispIdx);
                    const isSelected = pickedOrig === origIdx;
                    const isRight = origIdx === q.correctIndex;

                    let cardCls =
                      'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800';
                    if (showResult) {
                      if (isRight) {
                        cardCls =
                          'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200';
                      } else if (isSelected && !isRight) {
                        cardCls =
                          'border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200';
                      }
                    } else if (isSelected) {
                      cardCls =
                        'border-sky-600 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-200';
                    }

                    return (
                      <button
                        key={origIdx}
                        type="button"
                        disabled={mcqGraded}
                        onClick={() => setMcqPicked((prev) => ({ ...prev, [q.id]: origIdx }))}
                        className={`flex items-center justify-between gap-2 px-3.5 py-2.5 min-h-[44px] rounded-lg border text-left text-sm transition-colors cursor-pointer ${cardCls}`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold shrink-0">{letter}.</span>
                          <RichText text={q.options[origIdx][lang]} />
                        </div>
                        {showResult && isRight && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        {showResult && isSelected && !isRight && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {showResult && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setMcqGraded(true)}
            className="px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
          >
            {UI_STRINGS.submit[lang]}
          </button>
          {(mcqGraded || instantMcq) && (
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 font-mono-num">
              {mcqScore.correct}/{QUIZ.multipleChoice.length} → {formatNum(mcqScore.points, lang, 2)} /{' '}
              {formatNum(mcqScore.max, lang, 2)} {lang === 'vi' ? 'điểm' : 'pts'}
            </div>
          )}
        </div>
      </section>

      {/* PART II: True / False */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part2[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? 'Mỗi câu 4 ý · Đúng 1 ý: 0,1đ · 2 ý: 0,25đ · 3 ý: 0,5đ · 4 ý: 1,0đ'
              : '4 statements per question · 1 right: 0.1 · 2 right: 0.25 · 3 right: 0.5 · 4 right: 1.0'}
          </p>
        </div>

        <div className="space-y-5">
          {QUIZ.trueFalse.map((tf, idx) => {
            const picked = tfPicked[tf.id] ?? {};
            const scoreObj = tfScores[idx];
            const speakKey = `quiz-tf-${tf.id}`;
            const isSpeaking = speakingId === speakKey;

            return (
              <div
                key={tf.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                    <span className="font-bold text-sky-700 dark:text-sky-400 mr-1.5">
                      {lang === 'vi' ? `Câu ${idx + 1}` : `Q${idx + 1}`}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">
                      ({LV_TEXT[tf.lv][lang]})
                    </span>
                    <RichText text={tf.stem[lang]} />
                  </div>
                  {lang === 'en' && (
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakText(
                              speakKey,
                              `${tf.stem.en}. ${tf.statements.map((s) => s.text.en).join('. ')}`
                            )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.listen.en}</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {tf.statements.map((st, sIdx) => {
                    const letter = String.fromCharCode(97 + sIdx);
                    const val = picked[sIdx];
                    const isRight = tfGraded && val === st.isTrue;
                    const isWrong = tfGraded && val !== st.isTrue;

                    return (
                      <div
                        key={sIdx}
                        className={`rounded-lg border p-3 space-y-2 ${
                          isRight
                            ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30'
                            : isWrong
                            ? 'border-rose-300 dark:border-rose-800 bg-rose-50/70 dark:bg-rose-950/30'
                            : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-start gap-2 text-sm min-w-0 flex-1">
                            <span className="font-bold shrink-0">{letter})</span>
                            <RichText text={st.text[lang]} />
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {[true, false].map((choice) => (
                              <button
                                key={String(choice)}
                                type="button"
                                disabled={tfGraded}
                                onClick={() =>
                                  setTfPicked((prev) => ({
                                    ...prev,
                                    [tf.id]: { ...(prev[tf.id] ?? {}), [sIdx]: choice },
                                  }))
                                }
                                className={`px-3 py-1.5 min-h-[40px] text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                                  val === choice
                                    ? 'bg-sky-600 text-white border-sky-600'
                                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                                }`}
                              >
                                {choice ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]}
                              </button>
                            ))}
                          </div>
                        </div>

                        {tfGraded && (
                          <div className="flex items-start gap-1.5 text-xs text-slate-700 dark:text-slate-300 pt-1">
                            {isRight ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                            )}
                            <div>
                              <span className="font-semibold mr-1.5">
                                ({st.isTrue ? UI_STRINGS.true_[lang] : UI_STRINGS.false_[lang]})
                              </span>
                              <RichText text={st.explanation[lang]} />
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {tfGraded && (
                  <div className="text-sm font-semibold text-slate-800 dark:text-slate-100 font-mono-num">
                    {lang === 'vi'
                      ? `Bạn đúng ${scoreObj.correctCount}/4 ý → ${formatNum(scoreObj.points, lang, 2)} điểm`
                      : `You got ${scoreObj.correctCount}/4 statements → ${formatNum(scoreObj.points, lang, 2)} pts`}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setTfGraded(true)}
          className="px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
        >
          {UI_STRINGS.submit[lang]}
        </button>
      </section>

      {/* PART III: Short Answer */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
            {UI_STRINGS.part3[lang]}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'vi'
              ? '4 câu · 0,5 điểm / câu · Hỗ trợ số nguyên, thập phân (dấu , hoặc .) và phân số a/b'
              : '4 questions · 0.5 pts each · Accepts integers, decimals, and fractions a/b'}
          </p>
        </div>

        <div className="space-y-4">
          {QUIZ.shortAnswer.map((q, idx) => {
            const val = saInputs[q.id] ?? '';
            const checked = !!saChecked[q.id];
            const isCorrect = checked && checkShortAnswer(q.id, val, q.answer, q.acceptedAnswers);
            const speakKey = `quiz-sa-${q.id}`;
            const isSpeaking = speakingId === speakKey;

            return (
              <div
                key={q.id}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                    <span className="font-bold text-sky-700 dark:text-sky-400 mr-1.5">
                      {lang === 'vi' ? `Câu ${idx + 1}` : `Q${idx + 1}`}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 mr-2">
                      ({LV_TEXT[q.lv][lang]})
                    </span>
                    <RichText text={q.question[lang]} />
                  </div>
                  {lang === 'en' && (
                    <button
                      type="button"
                      onClick={() =>
                        isSpeaking
                          ? onStopSpeech()
                          : onSpeakText(speakKey, `${q.question.en}. ${q.explanation.en}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 cursor-pointer"
                    >
                      {isSpeaking ? <Square className="w-3.5 h-3.5 text-rose-600" /> : <Volume2 className="w-3.5 h-3.5 text-sky-600" />}
                      <span>{isSpeaking ? UI_STRINGS.stop.en : UI_STRINGS.listen.en}</span>
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder={UI_STRINGS.yourAnswer[lang]}
                    value={val}
                    disabled={checked}
                    onChange={(e) => setSaInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                    className="w-44 px-3 py-2 min-h-[44px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono-num"
                  />
                  {!checked ? (
                    <button
                      type="button"
                      onClick={() => setSaChecked((prev) => ({ ...prev, [q.id]: true }))}
                      className="px-4 py-2 min-h-[44px] text-xs sm:text-sm font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
                    >
                      {lang === 'vi' ? 'Kiểm tra' : 'Check'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSaChecked((prev) => ({ ...prev, [q.id]: false }))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{UI_STRINGS.retry[lang]}</span>
                    </button>
                  )}

                  {checked && (
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                      <span>
                        {isCorrect
                          ? UI_STRINGS.correct[lang]
                          : `${UI_STRINGS.wrong[lang]} (${lang === 'vi' ? 'Đáp số' : 'Answer'}: ${q.answer})`}
                      </span>
                    </span>
                  )}
                </div>

                {checked && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    <RichText text={q.explanation[lang]} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Final Score Summary */}
      <section className="rounded-xl border border-sky-200 dark:border-sky-800 bg-sky-50/75 dark:bg-sky-950/35 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
            <Award className="w-5 h-5 text-sky-600" />
            <span>{lang === 'vi' ? 'Tổng kết điểm' : 'Score Summary'}</span>
          </div>
          <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-mono-num">
            {lang === 'vi' ? 'Phần I' : 'Part I'}: {formatNum(mcqGraded || instantMcq ? mcqScore.points : 0, lang, 2)}/{formatNum(mcqScore.max, lang, 2)} ·{' '}
            {lang === 'vi' ? 'Phần II' : 'Part II'}: {formatNum(tfGraded ? tfTotalPoints : 0, lang, 2)}/{formatNum(QUIZ.trueFalse.length, lang, 1)} ·{' '}
            {lang === 'vi' ? 'Phần III' : 'Part III'}: {formatNum(saScore.points, lang, 2)}/{formatNum(saScore.max, lang, 2)}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="text-right">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'vi' ? 'Quy đổi thang 10' : 'Scale of 10'}
            </div>
            <div className="text-2xl font-bold text-sky-700 dark:text-sky-400 font-mono-num">
              {formatNum(scale10, lang, 2)} / 10
            </div>
          </div>
          <button
            type="button"
            onClick={resetAll}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Làm lại toàn bộ' : 'Retry all'}</span>
          </button>
        </div>
      </section>
    </div>
  );
};
