import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { TUTOR_CONTEXT } from './src/data/lessonData.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '1mb' }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

app.post('/api/tutor', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in Settings > Secrets.',
      });
      return;
    }

    const body = req.body as {
      lang?: 'vi' | 'en';
      messages?: ChatTurn[];
      forceSolution?: boolean;
    };

    const lang = body.lang === 'en' ? 'en' : 'vi';
    const messages = Array.isArray(body.messages) ? body.messages.slice(-16) : [];
    const forceSolution = Boolean(body.forceSolution);

    if (messages.length === 0) {
      res.status(400).json({ error: 'Empty message history.' });
      return;
    }

    const hintTurnsSoFar = messages.filter((m) => m.role === 'assistant').length;

    const systemInstruction = [
      lang === 'vi'
        ? 'Bạn là gia sư Toán 10 (bộ sách Kết nối tri thức với cuộc sống) thân thiện, kiên nhẫn.'
        : 'You are a friendly, patient Grade 10 Mathematics tutor (Knowledge Connects with Life textbook).',
      `Scope: ${TUTOR_CONTEXT.scope[lang]}`,
      `Out-of-scope rule: ${TUTOR_CONTEXT.outOfScopeNote[lang]}`,
      lang === 'vi'
        ? 'Luôn trả lời bằng tiếng Việt rõ ràng, ngắn gọn, chia từng bước nhỏ, ưu tiên cách giải trong SGK.'
        : 'Respond in English clearly and concisely, step by step, following the textbook method. If the student writes in Vietnamese while in English mode, answer bilingually (main explanation in English plus a brief Vietnamese note).',
      forceSolution || hintTurnsSoFar >= 2
        ? lang === 'vi'
          ? 'Học sinh đã yêu cầu xem lời giải đầy đủ (hoặc đã qua 2 lượt gợi ý). Hãy trình bày lời giải chi tiết, từng bước rõ ràng kèm ví dụ số.'
          : 'The student requested the full solution (or has already received 2 hint turns). Provide the complete step-by-step solution clearly.'
        : lang === 'vi'
        ? 'Phương pháp GỢI MỞ TỪNG BƯỚC: (1) hỏi xem học sinh đã nghĩ tới bước nào, (2) đưa 1 gợi ý nhỏ đúng trọng tâm thay vì giải hết ngay. Chỉ giải trọn vẹn khi học sinh bấm nút xem lời giải hoặc sau 2 lượt gợi ý.'
        : 'Use the Socratic step-by-step method: (1) ask what the student has tried so far, (2) give one small focused hint instead of the full solution immediately.',
      'Always write math formulas in LaTeX inside $...$ (inline) or $$...$$ (block). Never invent textbook numbers; if unsure, state clearly that you are unsure. Politely decline non-mathematics questions.',
    ].join('\n\n');

    const transcript = messages
      .map((m) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text}`)
      .join('\n\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-4-hydrogen',
      input: transcript,
      system_instruction: systemInstruction,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: lang === 'vi' ? 'Gia sư chưa trả lời được, vui lòng thử lại.' : 'No response received. Please try again.',
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown server error';
    console.error('[/api/tutor error]', msg);
    res.status(500).json({ error: msg });
  }
});

async function startServer() {
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
  });
}

startServer();
