import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Plus,
  Trash2,
  Download,
  Copy,
  Check,
  Edit3,
  History,
  X,
  BookOpen,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import { SGK_ITEMS, type SgkItem } from '../data/lessonData';
import { RichText } from './RichText';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

interface Conversation {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

interface AiTutorTabProps {
  lang: 'vi' | 'en';
  pendingProblem: SgkItem | null;
  onClearPendingProblem: () => void;
}

const STORAGE_KEY = 'math10_b16_tutor_chats_v1';

const MATH_SYMBOLS: Array<{ label: string; insert: string }> = [
  { label: 'a/b', insert: '\\dfrac{}{}' },
  { label: '√', insert: '\\sqrt{}' },
  { label: 'xⁿ', insert: '^{}' },
  { label: 'xₙ', insert: '_{}' },
  { label: 'x²', insert: 'x^2' },
  { label: 'x₁', insert: 'x_1' },
  { label: '≥', insert: '\\ge ' },
  { label: '≤', insert: '\\le ' },
  { label: '≠', insert: '\\ne ' },
  { label: '∈', insert: '\\in ' },
  { label: '∉', insert: '\\notin ' },
  { label: 'ℝ', insert: '\\mathbb{R}' },
  { label: '\\', insert: '\\setminus ' },
  { label: '∞', insert: '\\infty' },
  { label: '[a; b]', insert: '[a; b]' },
  { label: '(a; b)', insert: '(a; b)' },
  { label: '∀', insert: '\\forall ' },
  { label: '⇒', insert: '\\Rightarrow ' },
  { label: '⇔', insert: '\\iff ' },
  { label: '∪', insert: '\\cup ' },
  { label: '∩', insert: '\\cap ' },
  { label: 'f(x)', insert: 'f(x)' },
  { label: '( )', insert: '()' },
  { label: '{ }', insert: '\\{\\}' },
];

const QUICK_CHIPS = {
  vi: [
    'Giải thích tập xác định',
    'Cách xét đồng biến, nghịch biến',
    'Kiểm tra điểm có thuộc đồ thị',
    'Giúp mình làm Bài 6.9',
  ],
  en: [
    'Explain the domain',
    'How to test increasing/decreasing',
    'Check if a point lies on the graph',
    'Help me with Exercise 6.9',
  ],
};

function autoFormatPlainMath(raw: string): string {
  // If user already used $ delimiters, keep as-is
  if (raw.includes('$')) return raw;

  let out = raw;
  // Convert sqrt(...) -> \sqrt{...}
  out = out.replace(/sqrt\(([^)]+)\)/g, '\\sqrt{$1}');
  // Convert >=, <=, !=
  out = out.replace(/>=/g, ' \\ge ').replace(/<=/g, ' \\le ').replace(/!=/g, ' \\ne ');

  // Wrap math-looking tokens (containing ^, _, \dfrac, \sqrt, \ge, \le, \ne, \mathbb, etc.) if not wrapped
  const hasLatexOrCaret = /(\^|_|\\dfrac|\\sqrt|\\ge|\\le|\\ne|\\in|\\mathbb|\\infty|\\Rightarrow|\\iff)/.test(out);
  if (hasLatexOrCaret) {
    // Wrap simple equation/expression substrings safely or wrap if whole input is mostly formula
    const words = out.trim().split(/\s+/);
    if (words.length <= 4 && !/[áàảãạăắằẳẵặâấầẩẫậđéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵ]/i.test(out)) {
      return `$${out.trim()}$`;
    }
    // Wrap isolated expressions like x^2, y = -2x^2 + 3x
    out = out.replace(/(^|\s)([a-zA-Z0-9()+\-*/^_\\{}[\]=<>.,]+(\^|_|\\)[a-zA-Z0-9()+\-*/^_\\{}[\]=<>.,]*)(?=\s|$)/g, '$1$$$2$$');
  }
  return out;
}

export const AiTutorTab: React.FC<AiTutorTabProps> = ({
  lang,
  pendingProblem,
  onClearPendingProblem,
}) => {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [activeId, setActiveId] = useState<string | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].id;
      }
    } catch {
      // ignore
    }
    return null;
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [editingTitleId, setEditingTitleId] = useState<string | null>(null);
  const [editingTitleText, setEditingTitleText] = useState('');

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch {
      // ignore
    }
  }, [conversations]);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, loading]);

  const createNewConversation = (initialTitle?: string): Conversation => {
    const now = Date.now();
    const conv: Conversation = {
      id: `conv-${now}-${Math.random().toString(36).slice(2, 6)}`,
      title: initialTitle || (lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New conversation'),
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    setErrorMsg(null);
    return conv;
  };

  const sendMessage = async (rawText: string, forceSolution = false) => {
    const trimmed = rawText.trim();
    if (!trimmed || loading) return;

    const formattedText = autoFormatPlainMath(trimmed);
    setInput('');
    setErrorMsg(null);

    let targetConv = activeConv;
    if (!targetConv) {
      targetConv = createNewConversation(trimmed.slice(0, 42));
    }

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      text: formattedText,
      timestamp: Date.now(),
    };

    const updatedMessages = [...targetConv.messages, userMsg];
    const autoTitle =
      targetConv.messages.length === 0 ? trimmed.replace(/\$/g, '').slice(0, 45) : targetConv.title;

    const convId = targetConv.id;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? { ...c, title: autoTitle, updatedAt: Date.now(), messages: updatedMessages }
          : c
      )
    );

    setLoading(true);
    try {
      const resp = await fetch('/api/tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lang,
          forceSolution,
          messages: updatedMessages.map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = (await resp.json()) as { reply?: string; error?: string };
      if (!resp.ok || !data.reply) {
        throw new Error(data.error || `HTTP ${resp.status}`);
      }

      const botMsg: ChatMessage = {
        id: `m-${Date.now()}-a`,
        role: 'assistant',
        text: data.reply,
        timestamp: Date.now(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === convId
            ? { ...c, updatedAt: Date.now(), messages: [...updatedMessages, botMsg] }
            : c
        )
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error';
      setErrorMsg(
        lang === 'vi'
          ? `Không thể kết nối gia sư AI (${msg}). Các tab Lý thuyết, SGK và Luyện tập vẫn dùng bình thường.`
          : `Could not reach AI Tutor (${msg}). Other tabs continue to work offline.`
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle pending problem sent from Tab 3
  useEffect(() => {
    if (!pendingProblem) return;
    const prompt =
      lang === 'vi'
        ? `Giúp mình giải bài "${pendingProblem.name.vi}" (${pendingProblem.page}):\n${pendingProblem.problem.vi}`
        : `Help me solve "${pendingProblem.name.en}" (page ${pendingProblem.page}):\n${pendingProblem.problem.en}`;
    const conv = createNewConversation(pendingProblem.name[lang]);
    setActiveId(conv.id);
    onClearPendingProblem();
    // Pre-fill or send immediately
    setTimeout(() => {
      void sendMessage(prompt, false);
    }, 50);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingProblem]);

  const insertSymbol = (sym: string) => {
    const el = textareaRef.current;
    if (!el) {
      setInput((prev) => prev + sym);
      return;
    }
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? input.length;
    const before = input.slice(0, start);
    const after = input.slice(end);
    const needsDollars = !before.includes('$') && (sym.startsWith('\\') || sym.includes('^') || sym.includes('_'));
    const toInsert = needsDollars ? `$${sym}$` : sym;
    const next = before + toInsert + after;
    setInput(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + toInsert.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleCopyMsg = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // ignore
    }
  };

  const exportTxt = () => {
    if (!activeConv) return;
    const lines = [
      `${activeConv.title} (${new Date(activeConv.createdAt).toLocaleString()})`,
      '='.repeat(50),
      ...activeConv.messages.map(
        (m) => `[${m.role === 'user' ? 'Student' : 'AI Tutor'}]\n${m.text}\n`
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeConv.title.replace(/[^\w\s-]/g, '').slice(0, 30) || 'tutor-chat'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const handlePickSgkItem = (itemId: string) => {
    const item = SGK_ITEMS.find((s) => s.id === itemId);
    if (!item) return;
    const txt =
      lang === 'vi'
        ? `Giúp mình làm ${item.name.vi}:\n${item.problem.vi}`
        : `Help me with ${item.name.en}:\n${item.problem.en}`;
    setInput(txt);
  };

  const showPreview = input.includes('$') || /(\^|_|\\dfrac|\\sqrt|\\ge|\\le)/.test(input);

  const historySidebar = (
    <div className="flex flex-col h-full space-y-3">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            createNewConversation();
            setHistoryOpen(false);
          }}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold rounded-lg bg-sky-600 text-white hover:bg-sky-700 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{lang === 'vi' ? 'Cuộc trò chuyện mới' : 'New chat'}</span>
        </button>
        <button
          type="button"
          onClick={() => setHistoryOpen(false)}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          aria-label="Close history"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto thin-scroll space-y-1.5 pr-1">
        {conversations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400 p-2">
            {lang === 'vi' ? 'Chưa có lịch sử trò chuyện.' : 'No saved conversations yet.'}
          </p>
        ) : (
          conversations.map((conv) => {
            const isActive = conv.id === activeConv?.id;
            const dateStr = new Date(conv.updatedAt).toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US');

            return (
              <div
                key={conv.id}
                className={`group rounded-lg border p-2.5 transition-colors ${
                  isActive
                    ? 'border-sky-500 bg-sky-50/80 dark:bg-sky-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {editingTitleId === conv.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setConversations((prev) =>
                        prev.map((c) => (c.id === conv.id ? { ...c, title: editingTitleText.trim() || c.title } : c))
                      );
                      setEditingTitleId(null);
                    }}
                    className="flex gap-1"
                  >
                    <input
                      type="text"
                      value={editingTitleText}
                      onChange={(e) => setEditingTitleText(e.target.value)}
                      autoFocus
                      className="flex-1 min-w-0 px-2 py-1 text-xs rounded border border-sky-400 bg-white dark:bg-slate-800"
                    />
                    <button type="submit" className="px-2 py-1 text-xs bg-sky-600 text-white rounded cursor-pointer">
                      OK
                    </button>
                  </form>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(conv.id);
                        setHistoryOpen(false);
                      }}
                      className="flex-1 min-w-0 text-left cursor-pointer"
                    >
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {conv.title}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                        {dateStr}
                      </div>
                    </button>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTitleId(conv.id);
                          setEditingTitleText(conv.title);
                        }}
                        aria-label="Rename"
                        className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteConversation(conv.id)}
                        aria-label="Delete"
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {conversations.length > 0 && (
        <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
          {confirmClearAll ? (
            <div className="rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-2.5 space-y-2 text-xs">
              <div className="font-semibold text-rose-800 dark:text-rose-300">
                {lang === 'vi' ? 'Xoá toàn bộ lịch sử?' : 'Delete all chats?'}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setConversations([]);
                    setActiveId(null);
                    setConfirmClearAll(false);
                  }}
                  className="px-2.5 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
                >
                  {lang === 'vi' ? 'Xoá hết' : 'Confirm'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2.5 py-1 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                >
                  {lang === 'vi' ? 'Huỷ' : 'Cancel'}
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{lang === 'vi' ? 'Xoá tất cả lịch sử' : 'Clear all history'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 h-[680px]">
        {historySidebar}
      </aside>

      {/* Mobile History Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex bg-slate-950/40">
          <div className="w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full p-4 border-r border-slate-200 dark:border-slate-800">
            {historySidebar}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="lg:col-span-9 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col min-h-[600px] lg:h-[680px]">
        {/* Chat Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="lg:hidden inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer"
            >
              <History className="w-4 h-4" />
              <span>{lang === 'vi' ? 'Lịch sử' : 'History'}</span>
            </button>
            <div className="truncate font-bold text-sm sm:text-base text-slate-900 dark:text-slate-100">
              {activeConv?.title ?? (lang === 'vi' ? 'Gia sư AI – Toán 10 Bài 16' : 'AI Tutor – Lesson 16')}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              aria-label={lang === 'vi' ? 'Chọn bài từ SGK' : 'Pick a textbook item'}
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) handlePickSgkItem(e.target.value);
                e.target.value = '';
              }}
              className="max-w-[180px] px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100"
            >
              <option value="" disabled>
                {lang === 'vi' ? 'Chọn bài từ SGK...' : 'Pick textbook item...'}
              </option>
              {SGK_ITEMS.map((it) => (
                <option key={it.id} value={it.id}>
                  {it.name[lang]} (tr.{it.page})
                </option>
              ))}
            </select>

            {activeConv && activeConv.messages.length > 0 && (
              <button
                type="button"
                onClick={exportTxt}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{lang === 'vi' ? 'Xuất .txt' : 'Export .txt'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto thin-scroll p-4 space-y-4">
          {(!activeConv || activeConv.messages.length === 0) && (
            <div className="py-8 max-w-xl mx-auto text-center space-y-4">
              <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-sky-600">
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                  {lang === 'vi'
                    ? 'Hỏi gia sư về Bài 16: Hàm số bậc hai'
                    : 'Ask the AI Tutor about Lesson 16: Quadratic Functions'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {lang === 'vi'
                    ? 'Gia sư sẽ gợi mở từng bước để bạn tự hiểu bài trước khi đưa ra lời giải đầy đủ.'
                    : 'The tutor will guide you step by step before showing the complete solution.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {QUICK_CHIPS[lang].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => void sendMessage(chip)}
                    className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-200 hover:bg-sky-50 hover:border-sky-300 dark:hover:bg-sky-950/40 cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeConv?.messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] sm:max-w-[78%] rounded-xl px-4 py-3 text-sm space-y-2 ${
                    isUser
                      ? 'bg-sky-600 text-white'
                      : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100'
                  }`}
                >
                  <RichText text={msg.text} className={isUser ? 'text-white' : ''} />
                  <div className="flex items-center justify-end gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleCopyMsg(msg.id, msg.text)}
                      aria-label="Copy message"
                      className={`inline-flex items-center gap-1 text-[11px] opacity-80 hover:opacity-100 cursor-pointer ${
                        isUser ? 'text-sky-100' : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {copiedId === msg.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === msg.id ? (lang === 'vi' ? 'Đã chép' : 'Copied') : (lang === 'vi' ? 'Sao chép' : 'Copy')}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-4 py-2.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === 'vi' ? 'Gia sư đang soạn gợi ý...' : 'Tutor is typing...'}
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 p-3 text-xs text-rose-800 dark:text-rose-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 space-y-1">
                <div>{errorMsg}</div>
                {activeConv && activeConv.messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const lastUser = [...activeConv.messages].reverse().find((m) => m.role === 'user');
                      if (lastUser) void sendMessage(lastUser.text);
                    }}
                    className="font-semibold underline cursor-pointer"
                  >
                    {lang === 'vi' ? 'Thử lại' : 'Retry'}
                  </button>
                )}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input Composer with Math Symbol Toolbar & KaTeX Live Preview */}
        <div className="border-t border-slate-200 dark:border-slate-800 p-3 space-y-2.5 bg-slate-50/70 dark:bg-slate-900/60">
          {activeConv && activeConv.messages.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  void sendMessage(
                    lang === 'vi' ? 'Cho mình xem lời giải chi tiết nhé.' : 'Please show me the full solution.',
                    true
                  )
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 hover:bg-amber-100 cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'vi' ? 'Cho mình xem lời giải' : 'Show full solution'}</span>
              </button>
            </div>
          )}

          {/* Symbol Toolbar */}
          <div className="flex items-center gap-1 overflow-x-auto thin-scroll pb-1">
            {MATH_SYMBOLS.map((sym) => (
              <button
                key={sym.label}
                type="button"
                onClick={() => insertSymbol(sym.insert)}
                className="px-2 py-1 min-h-[32px] text-xs font-medium rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-sky-950/40 shrink-0 cursor-pointer"
              >
                {sym.label}
              </button>
            ))}
          </div>

          {/* Live KaTeX preview */}
          {showPreview && input.trim() && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs">
              <span className="text-[11px] font-medium text-slate-400 mr-2">
                {lang === 'vi' ? 'Xem trước:' : 'Preview:'}
              </span>
              <RichText text={autoFormatPlainMath(input)} />
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendMessage(input);
            }}
            className="flex items-end gap-2"
          >
            <textarea
              ref={textareaRef}
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void sendMessage(input);
                }
              }}
              placeholder={
                lang === 'vi'
                  ? 'Nhập câu hỏi hoặc gõ công thức (vd: y = x^2 - 4x + 3)...'
                  : 'Ask a question or type math (e.g. y = x^2 - 4x + 3)...'
              }
              className="flex-1 resize-none px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={lang === 'vi' ? 'Gửi' : 'Send'}
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-lg bg-sky-600 text-white font-semibold hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
