import { useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  MessageCircle,
  Send,
  ShieldAlert,
  Sparkles,
  User,
} from 'lucide-react';
import { useReuse } from '../context/ReuseContext';
import { chatAboutWaste } from '../lib/api';

const STARTER_QUESTIONS = [
  'Can I reuse this item?',
  'What materials do I need?',
  'Can you suggest a beginner-friendly project?',
  'How can I reduce waste using this item?',
];

export default function ItemChatPanel() {
  const { analysisResult, getChatHistory, appendChatMessage } = useReuse();
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const inFlightRef = useRef(false);

  if (!analysisResult) return null;

  const messages = getChatHistory();

  const sendQuestion = async (questionText) => {
    const clean = questionText.trim();
    if (!clean || inFlightRef.current) return;

    inFlightRef.current = true;
    setSending(true);
    setError('');

    const currentHistory = [...messages];
    appendChatMessage({ role: 'user', content: clean });
    setInput('');

    try {
      const res = await chatAboutWaste({
        message: clean,
        object_name: analysisResult.object_name,
        category: analysisResult.category,
        material: analysisResult.material,
        common_uses: analysisResult.common_uses,
        reusability_status: analysisResult.reusability_status,
        environmental_impact: analysisResult.environmental_impact,
        condition_summary: analysisResult.condition_summary,
        is_hazardous: analysisResult.is_hazardous,
        hazard_warning: analysisResult.hazard_warning,
        safety_precautions: analysisResult.safety_precautions || [],
        reuse_ideas_summary: (analysisResult.reuse_ideas || []).map((i) => i.title),
        history: currentHistory.slice(-10),
      });
      appendChatMessage({
        role: 'assistant',
        content: res.reply,
        isHazardousReminder: res.is_hazardous_reminder,
      });
    } catch (err) {
      setError(err.message || 'Unable to get a response right now.');
    } finally {
      inFlightRef.current = false;
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <section className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-soft sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-600">
            <MessageCircle className="h-4 w-4" />
            Chat with ReUseHub AI
          </div>
          <h2 className="mt-1 text-xl font-extrabold text-emerald-950">
            Ask Follow-Up Questions About Your {analysisResult.object_name}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
          Item Context Active
        </span>
      </div>

      {/* Starter prompt chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {STARTER_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            disabled={sending}
            onClick={() => sendQuestion(q)}
            className="rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Conversation thread */}
      <div className="mt-5 max-h-80 space-y-3 overflow-y-auto rounded-2xl border border-emerald-100 bg-emerald-50/30 p-4">
        {messages.length === 0 ? (
          <div className="py-6 text-center text-xs text-emerald-900/65">
            Ask anything about safety, required tools, waste reduction, or beginner-friendly ideas
            for your <strong>{analysisResult.object_name}</strong>.
          </div>
        ) : (
          messages.map((msg, idx) => (
            <div
              key={`${msg.role}-${idx}`}
              className={`flex items-start gap-2.5 ${
                msg.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.role === 'assistant' && (
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Bot className="h-4 w-4" />
                </span>
              )}
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-emerald-600 text-white'
                    : 'border border-emerald-100 bg-white text-emerald-950 shadow-sm'
                }`}
              >
                {msg.isHazardousReminder && (
                  <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-red-700">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Safety Priority Reminder
                  </div>
                )}
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
              {msg.role === 'user' && (
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800">
                  <User className="h-4 w-4" />
                </span>
              )}
            </div>
          ))
        )}

        {sending && (
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <Loader2 className="h-4 w-4 animate-spin" />
            ReUseHub AI is thinking...
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Message input */}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          placeholder={`Ask a follow-up question about ${analysisResult.object_name}...`}
          className="flex-1 rounded-2xl border border-emerald-200 bg-white px-4 py-3 text-sm text-emerald-950 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 disabled:bg-emerald-50/40"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-55"
        >
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </section>
  );
}
