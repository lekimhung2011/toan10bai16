import { useState, useEffect, useRef, useCallback } from 'react';
import { latexToSpeech, textToSpeechParagraphs } from '../utils/latexToSpeech';

function pickEnUSVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find((v) => v.lang === 'en-US') ||
    voices.find((v) => v.lang.startsWith('en-')) ||
    null
  );
}

export function useSpeechSynthesis() {
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [activeParagraph, setActiveParagraph] = useState<number>(-1);
  const [totalParagraphs, setTotalParagraphs] = useState<number>(0);
  const [rate, setRate] = useState<number>(1.0);
  const cancelledRef = useRef(false);

  const stop = useCallback(() => {
    cancelledRef.current = true;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setActiveParagraph(-1);
    setTotalParagraphs(0);
  }, []);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = useCallback(
    (id: string, rawText: string, customRate?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stop();
        return;
      }
      stop();
      cancelledRef.current = false;

      const spoken = latexToSpeech(rawText);
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = 'en-US';
      const voice = pickEnUSVoice();
      if (voice) utter.voice = voice;
      utter.rate = customRate ?? rate;

      setSpeakingId(id);
      setActiveParagraph(0);
      setTotalParagraphs(1);

      utter.onend = () => {
        if (!cancelledRef.current) {
          setSpeakingId(null);
          setActiveParagraph(-1);
          setTotalParagraphs(0);
        }
      };
      utter.onerror = () => {
        setSpeakingId(null);
        setActiveParagraph(-1);
        setTotalParagraphs(0);
      };

      window.speechSynthesis.speak(utter);
    },
    [speakingId, rate, stop]
  );

  const speakParagraphs = useCallback(
    (id: string, rawText: string, customRate?: number) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (speakingId === id) {
        stop();
        return;
      }
      stop();
      cancelledRef.current = false;

      const paragraphs = textToSpeechParagraphs(rawText);
      if (paragraphs.length === 0) return;

      setSpeakingId(id);
      setTotalParagraphs(paragraphs.length);

      const speakIdx = (idx: number) => {
        if (cancelledRef.current || idx >= paragraphs.length) {
          setSpeakingId(null);
          setActiveParagraph(-1);
          setTotalParagraphs(0);
          return;
        }
        setActiveParagraph(idx);
        const utter = new SpeechSynthesisUtterance(paragraphs[idx]);
        utter.lang = 'en-US';
        const voice = pickEnUSVoice();
        if (voice) utter.voice = voice;
        utter.rate = customRate ?? rate;
        utter.onend = () => {
          if (!cancelledRef.current) speakIdx(idx + 1);
        };
        utter.onerror = () => {
          setSpeakingId(null);
          setActiveParagraph(-1);
          setTotalParagraphs(0);
        };
        window.speechSynthesis.speak(utter);
      };

      speakIdx(0);
    },
    [speakingId, rate, stop]
  );

  return {
    speakingId,
    activeParagraph,
    totalParagraphs,
    rate,
    setRate,
    speakText,
    speakParagraphs,
    stop,
  };
}

export interface PronunciationResult {
  score: number;
  transcript: string;
  words: Array<{ word: string; matched: boolean }>;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstanceLike) | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

function normalizeWordList(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[.,!?;:"'()[\]{}]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function evaluatePronunciation(target: string, spoken: string): PronunciationResult {
  const targetWords = normalizeWordList(target);
  const spokenWords = normalizeWordList(spoken);
  const spokenPool = [...spokenWords];

  const words = targetWords.map((w) => {
    const idx = spokenPool.indexOf(w);
    if (idx !== -1) {
      spokenPool.splice(idx, 1);
      return { word: w, matched: true };
    }
    return { word: w, matched: false };
  });

  const matchedCount = words.filter((w) => w.matched).length;
  const score = targetWords.length > 0 ? Math.round((matchedCount / targetWords.length) * 100) : 0;
  return { score, transcript: spoken, words };
}

export function useSpeechCheck() {
  const supported = getSpeechRecognitionCtor() !== null;
  const [listeningKey, setListeningKey] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, PronunciationResult>>({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const startCheck = useCallback((key: string, targetPhrase: string) => {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;

    if (recRef.current) {
      try {
        recRef.current.stop();
      } catch {
        // ignore
      }
    }

    setErrorMsg(null);
    const rec = new Ctor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;
    setListeningKey(key);

    rec.onresult = (ev) => {
      const transcript = ev.results?.[0]?.[0]?.transcript ?? '';
      const evalRes = evaluatePronunciation(targetPhrase, transcript);
      setResults((prev) => ({ ...prev, [key]: evalRes }));
    };

    rec.onerror = (ev) => {
      if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
        setErrorMsg('Microphone access was denied. Please allow microphone permission in your browser settings.');
      } else if (ev.error === 'no-speech') {
        setErrorMsg('No speech detected. Please try speaking clearly near the microphone.');
      } else {
        setErrorMsg(`Speech recognition error: ${ev.error}`);
      }
      setListeningKey(null);
    };

    rec.onend = () => {
      setListeningKey((cur) => (cur === key ? null : cur));
    };

    try {
      rec.start();
    } catch {
      setListeningKey(null);
    }
  }, []);

  return {
    supported,
    listeningKey,
    results,
    errorMsg,
    startCheck,
  };
}
