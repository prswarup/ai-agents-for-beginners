'use client';

import { useState, useRef, useEffect } from 'react';
import type { ChatMessage } from '@/lib/types';
import { MessageSquare, Send, Bot, User, Wrench, AlertCircle, Sparkles, RotateCcw } from 'lucide-react';
import clsx from 'clsx';

const EXAMPLE_QUESTIONS = [
  'Summarize all suspicious patterns found in the dataset',
  'Trace the money flow from Dragon Industries LLC',
  'Show me all structuring transactions and explain the risk',
  'Which accounts have the highest risk scores and why?',
  'Explain the money laundering cycle in this dataset',
  'Find all transactions over $100,000 with suspicious flags',
  'Who sent money to Global Remittance Inc in UAE?',
  'Analyze Marcus Williams unusual transaction velocity in March',
];

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <div className={clsx('flex gap-3', isUser ? 'flex-row-reverse' : 'flex-row')}>
      <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5',
        isUser ? 'bg-blue-600' : 'bg-[#1e2d47]')}>
        {isUser ? <User className="w-3.5 h-3.5 text-white" /> : <Bot className="w-3.5 h-3.5 text-blue-400" />}
      </div>
      <div className={clsx('max-w-[78%] space-y-1.5', isUser ? 'items-end' : 'items-start')}>
        <div className={clsx(
          'rounded-xl px-4 py-3 text-sm leading-relaxed',
          isUser
            ? 'bg-blue-600 text-white rounded-tr-none'
            : 'bg-[#0d1526] border border-[#1e2d47] text-slate-300 rounded-tl-none'
        )}>
          <div className="whitespace-pre-wrap">{msg.content}</div>
        </div>
        {msg.toolsUsed && msg.toolsUsed.length > 0 && (
          <div className="flex flex-wrap gap-1.5 px-1">
            {msg.toolsUsed.map((tool, i) => (
              <span key={i} className="flex items-center gap-1 text-[10px] text-slate-500 bg-[#0d1526] border border-[#1e2d47] px-2 py-0.5 rounded-full">
                <Wrench className="w-2.5 h-2.5" />
                {tool.replace(/_/g, ' ')}
              </span>
            ))}
          </div>
        )}
        <p className="text-[10px] text-slate-600 px-1">
          {new Date(msg.timestamp).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}

const GREETING: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  content: `Hello! I'm **FinanceGuard AI**, your financial crime detection assistant.

I have access to 155 transactions across 15 accounts from Jan–May 2025. I can help you:

• 🔍 **Detect patterns** — structuring, layering, round-trips, velocity spikes
• 🌐 **Trace money flows** — follow funds through complex multi-hop networks
• 📊 **Analyze risk** — assess accounts and flag suspicious activity
• 📋 **Generate reports** — compliance intelligence for investigators

Try one of the example questions, or ask me anything about the financial data!`,
  timestamp: new Date().toISOString(),
};

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([GREETING]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [noApiKey, setNoApiKey] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    // Build history (exclude greeting, last N messages to keep context manageable)
    const history = messages
      .filter(m => m.id !== 'greeting')
      .slice(-10)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim(), history }),
      });

      const data = await res.json();

      if (data.error) {
        if (data.demo) {
          setNoApiKey(true);
          setError(data.error);
        } else {
          setError(data.error);
        }
        return;
      }

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response,
        timestamp: new Date().toISOString(),
        toolsUsed: data.toolsUsed,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      setError('Network error — please try again.');
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-[#1e2d47] bg-[#0a0f1e] shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">FinanceGuard AI Agent</h1>
              <p className="text-xs text-slate-500">Powered by Claude · Financial crime detection</p>
            </div>
          </div>
          <button
            onClick={() => { setMessages([GREETING]); setError(null); setNoApiKey(false); }}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 border border-[#1e2d47] px-3 py-1.5 rounded-lg hover:border-slate-600 transition-colors"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        </div>
      </div>

      {/* No API key banner */}
      {noApiKey && (
        <div className="mx-4 mt-4 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 flex items-start gap-3 shrink-0">
          <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="text-amber-300 font-medium">API Key Required</p>
            <p className="text-amber-400/70 mt-1 text-xs">
              Create a <code className="bg-black/30 px-1 rounded">.env.local</code> file in the{' '}
              <code className="bg-black/30 px-1 rounded">financial-services-app/</code> directory with:
            </p>
            <code className="block mt-1.5 text-xs bg-black/40 px-2 py-1.5 rounded font-mono text-amber-200">
              ANTHROPIC_API_KEY=sk-ant-...
            </code>
            <p className="text-amber-400/70 mt-1 text-xs">Then restart the dev server with <code className="bg-black/30 px-1 rounded">npm run dev</code>.</p>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg bg-[#1e2d47] flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-3.5 h-3.5 text-blue-400" />
            </div>
            <div className="bg-[#0d1526] border border-[#1e2d47] rounded-xl rounded-tl-none px-4 py-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
                Analyzing financial data…
              </div>
            </div>
          </div>
        )}

        {error && !noApiKey && (
          <div className="flex items-center gap-2 text-sm text-red-400 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Example questions */}
      {messages.length <= 1 && !loading && (
        <div className="px-6 py-3 border-t border-[#1e2d47]/50 shrink-0">
          <p className="text-xs text-slate-600 mb-2">Try asking:</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLE_QUESTIONS.slice(0, 4).map(q => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                className="text-xs text-slate-400 bg-[#0d1526] border border-[#1e2d47] px-3 py-1.5 rounded-full hover:border-blue-500/40 hover:text-blue-400 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input area */}
      <div className="px-6 py-4 border-t border-[#1e2d47] bg-[#0a0f1e] shrink-0">
        <div className="flex gap-3">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about transactions, accounts, suspicious patterns…"
              rows={1}
              className="w-full resize-none bg-[#0d1526] border border-[#1e2d47] rounded-xl px-4 py-3 pr-12 text-sm text-slate-300 placeholder:text-slate-600 focus:outline-none focus:border-blue-500/50 transition-colors"
              style={{ minHeight: '46px', maxHeight: '140px' }}
              onInput={e => {
                const t = e.currentTarget;
                t.style.height = 'auto';
                t.style.height = Math.min(t.scrollHeight, 140) + 'px';
              }}
            />
          </div>
          <button
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors shrink-0 self-end"
          >
            <Send className="w-4 h-4 text-white" />
          </button>
        </div>
        <p className="text-[10px] text-slate-700 mt-2 text-center">Press Enter to send · Shift+Enter for new line · Tool calls visible under responses</p>
      </div>
    </div>
  );
}
