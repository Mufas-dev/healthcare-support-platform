import { AnimatePresence, motion } from 'framer-motion';
import { Bot, CircleHelp, SendHorizontal, Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';

type Role = 'user' | 'bot';

type ChatMessage = {
  id: string;
  role: Role;
  text: string;
  createdAt: string;
};

type Props = {
  contextSummary?: string | null;
};

const quickPrompts = [
  { label: 'I have fever', value: 'I have fever and want advice' },
  { label: 'Emergency', value: 'this is an emergency' },
  { label: 'Anxiety / stress', value: 'I feel anxious and stressed' },
  { label: 'How does this work?', value: 'How does this platform help?' },
  { label: 'Volunteering', value: 'I want to volunteer' },
];

function pickReply(userTextRaw: string, contextSummary?: string | null) {
  const userText = userTextRaw.trim().toLowerCase();
  const context = (contextSummary ?? '').trim();

  // Emergency should win even if multiple keywords match.
  if (
    userText.includes('emergency') ||
    userText.includes('unconscious') ||
    userText.includes('chest pain') ||
    userText.includes('breathing') ||
    userText.includes('severe bleeding') ||
    userText.includes('stroke')
  ) {
    return [
      'If this is truly an emergency, contact local emergency services immediately.',
      'If you can, call the nearest hospital/ER right now and follow their guidance.',
      'If someone is with you, ask them to stay on the line and help with basic safety steps.',
    ].join('\n');
  }

  if (userText.includes('fever') || userText.includes('temperature') || userText.includes('high temp')) {
    return [
      'For a fever: stay hydrated, rest, and monitor temperature and symptoms closely.',
      'If fever lasts more than 3 days, is very high, or you notice worsening symptoms, consult a doctor.',
      'If you tell me your age and how long it’s been happening, I can suggest what to monitor next.',
    ].join('\n');
  }

  if (userText.includes('cough') || userText.includes('cold') || userText.includes('sore throat')) {
    return [
      'For cold/respiratory symptoms: drink warm fluids, rest, and consider saline/warm salt-water gargles.',
      'Watch for breathing difficulty, persistent high fever, or worsening symptoms—seek medical advice if they escalate.',
      'Tell me your main symptoms and duration (e.g., “cough for 2 days”), and I’ll help you plan the next steps.',
    ].join('\n');
  }

  if (userText.includes('headache') || userText.includes('migraine')) {
    return [
      'For headaches: hydrate, rest in a quiet/dim room, and consider gentle symptom relief.',
      'Seek urgent care if the headache is sudden/severe, with weakness, vision changes, or neck stiffness.',
      'If you share triggers (sleep, stress, screen time) and duration, I can suggest what to monitor.',
    ].join('\n');
  }

  if (userText.includes('anxiety') || userText.includes('stress') || userText.includes('panic')) {
    return [
      'It sounds like stress/anxiety is weighing on you. You’re not alone.',
      'Try a quick reset: slow breathing (inhale 4, exhale 6) for 2 minutes and a short grounding check (5 things you see).',
      'If symptoms feel overwhelming or there is risk of self-harm, contact local emergency/support services right away.',
    ].join('\n');
  }

  if (userText.includes('medicine') || userText.includes('medication') || userText.includes('prescription')) {
    return [
      'For medicines/prescriptions: keep track of your current meds, dosage, and any side effects.',
      'If you have missed doses or medication questions, consult a clinician/pharmacist for safe advice.',
      'Tell me what you need help with (e.g., “dose timing” or “side effects”) and I’ll help you structure the request.',
    ].join('\n');
  }

  if (userText.includes('volunteer') || userText.includes('join') || userText.includes('helping')) {
    return [
      'Thank you for wanting to volunteer. This platform routes requests to volunteers by role.',
      'To match you effectively, share what you can offer (time, location, skills) and any preferred support areas.',
      'Want to volunteer as a patient-support checker, information helper, or emotional support buddy?',
    ].join('\n');
  }

  if (userText.includes('donate') || userText.includes('donation')) {
    return [
      'Donations help expand community support. If you can, share what type of support you’re interested in (funds, supplies, time).',
      'In a real setup, we would connect you with the NGO’s donation workflow.',
    ].join('\n');
  }

  if (userText.includes('how') && userText.includes('work')) {
    return [
      'This demo shows a mini healthcare support flow:',
      '1) A user submits a request (patient or volunteer).',
      '2) The backend generates a short AI-style triage summary.',
      '3) The dashboard lists submissions for coordination.',
      'You can also ask the FAQ chatbot for guidance keywords like “fever” or “emergency”.',
    ].join('\n');
  }

  if (context) {
    return [
      'Thanks for sharing. Based on your latest request, here’s a helpful next-step checklist:',
      context,
      'Next: monitor key symptoms, keep notes (start time + severity), and if anything worsens, consult a professional.',
    ].join('\n');
  }

  return [
    'I can help with general guidance. Try keywords like “fever”, “emergency”, “anxiety”, “medicine”, or “volunteer”.',
    'If you’re comfortable, share what’s happening and how long it’s been going on.',
    'This is a demo assistant and not medical advice.',
  ].join('\n');
}

export default function FAQChatbot({ contextSummary }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      role: 'bot',
      text: [
        'Hi! I’m the Healthcare Support FAQ assistant.',
        'Ask me about “fever”, “emergency”, “anxiety/stress”, or “volunteering”.',
      ].join('\n'),
      createdAt: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const typingIntervalRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const idCounterRef = useRef(0);

  const lastMessageId = messages[messages.length - 1]?.id ?? '';
  // Scroll when a new message row appears or typing finishes — not on every keystroke of the
  // simulated bot reply (that would re-run this effect dozens of times per second).
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [lastMessageId, isTyping]);

  useEffect(() => {
    return () => {
      if (typingIntervalRef.current) window.clearInterval(typingIntervalRef.current);
    };
  }, []);

  const suggestedPrompts = useMemo(() => quickPrompts, []);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isTyping) return;

    idCounterRef.current += 1;
    const userId = `user-${idCounterRef.current}`;
    idCounterRef.current += 1;
    const botId = `bot-${idCounterRef.current}`;

    const now = new Date().toISOString();
    const reply = pickReply(trimmed, contextSummary);

    setMessages((prev) => [
      ...prev,
      { id: userId, role: 'user', text: trimmed, createdAt: now },
      { id: botId, role: 'bot', text: '', createdAt: now },
    ]);
    setInput('');
    setIsTyping(true);

    let i = 0;
    const tokens = reply; // keep newlines for realism

    if (typingIntervalRef.current) window.clearInterval(typingIntervalRef.current);
    typingIntervalRef.current = window.setInterval(() => {
      i += 2;
      setMessages((prev) =>
        prev.map((m) => (m.id === botId ? { ...m, text: tokens.slice(0, i) } : m)),
      );

      if (i >= tokens.length) {
        if (typingIntervalRef.current) window.clearInterval(typingIntervalRef.current);
        typingIntervalRef.current = null;
        setIsTyping(false);
      }
    }, 16);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const clearChat = () => {
    if (typingIntervalRef.current) window.clearInterval(typingIntervalRef.current);
    typingIntervalRef.current = null;
    setIsTyping(false);
    setInput('');
    setMessages([
      {
        id: 'welcome',
        role: 'bot',
        text: [
          'Hi! I’m the Healthcare Support FAQ assistant.',
          'Ask me about “fever”, “emergency”, “anxiety/stress”, or “volunteering”.',
        ].join('\n'),
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300/90">
            Smart FAQ chatbot
          </p>
          <h2 className="mt-1 text-base font-semibold tracking-tight text-slate-50 sm:text-lg">
            Ask for quick guidance
          </h2>
        </div>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-sky-500/90 text-white shadow-lg shadow-sky-500/40">
          <Bot className="h-4 w-4" />
        </span>
      </div>

      <div className="glass-panel card-hover relative overflow-hidden rounded-3xl p-0">
        <div className="border-b border-slate-800/80 bg-slate-950/40 px-4 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
              <CircleHelp className="h-3.5 w-3.5 text-emerald-300" />
              <span>FAQ assistant • demo AI</span>
            </div>
            <button
              type="button"
              onClick={clearChat}
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] text-slate-400 transition hover:bg-slate-900/60 hover:text-slate-200"
              aria-label="Clear chat"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="flex max-h-[340px] flex-col gap-3 overflow-auto px-3 py-3 sm:max-h-[420px] sm:px-4 sm:py-4">
          <AnimatePresence initial={false}>
            {messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="w-full"
              >
                <div
                  className={`flex ${
                    m.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-xs leading-relaxed shadow-sm ring-1 ${
                      m.role === 'user'
                        ? 'bg-sky-500/15 text-slate-50 ring-sky-400/30'
                        : 'bg-slate-900/70 text-slate-100 ring-slate-800/70'
                    }`}
                  >
                    {m.text ? m.text : isTyping && m.role === 'bot' ? '...' : ''}
                    {isTyping && m.role === 'bot' && m.text.length > 0 && (
                      <span className="ml-0.5 inline-block animate-pulse text-sky-200">|</span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          <div ref={scrollRef} />
        </div>

        <div className="border-t border-slate-800/80 bg-slate-950/30 px-4 py-3">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {suggestedPrompts.slice(0, 5).map((p) => (
              <button
                key={p.label}
                type="button"
                disabled={isTyping}
                onClick={() => send(p.value)}
                className="inline-flex items-center gap-1 rounded-full border border-slate-700/70 bg-slate-900/40 px-3 py-1 text-[11px] text-slate-200 transition hover:border-sky-400/60 hover:bg-slate-900/70 disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-300/90" />
                {p.label}
              </button>
            ))}
          </div>

          <form onSubmit={onSubmit} className="flex items-end gap-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={1}
              placeholder="Ask something… (e.g., “fever for 2 days”)"
              className="min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-700/70 bg-slate-900/60 px-3 py-2 text-xs text-slate-50 placeholder:text-slate-500 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-500/50"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button
              type="submit"
              disabled={isTyping || !input.trim()}
              className="btn-primary inline-flex h-[44px] items-center justify-center rounded-2xl px-4 disabled:cursor-not-allowed disabled:opacity-60"
              aria-label="Send message"
            >
              <SendHorizontal className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-2 text-[10px] text-slate-400">
            Demo assistant only. If you feel unsafe or symptoms are severe, contact local medical services.
          </p>
        </div>
      </div>
    </div>
  );
}

