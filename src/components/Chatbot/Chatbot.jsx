import { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Trash2, Send, Bot, Minimize2 } from 'lucide-react';

const HF_TOKEN = import.meta.env.VITE_HF_TOKEN;
const STORAGE_KEY = 'orbitwatch_chat_messages';
const MAX_MESSAGES = 30;

export default function Chatbot({ issData, newsData }) {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved
        ? JSON.parse(saved)
        : [
            {
              role: 'assistant',
              content:
                "👋 Hi! I'm **OrbitBot** — your mission-control AI.\n\nAsk me about:\n• 🛸 Current ISS position & speed\n• 👨‍🚀 Who's in space right now\n• 📰 Today's top headlines",
            },
          ];
    } catch {
      return [{ role: 'assistant', content: "👋 Hi! I'm OrbitBot. Ask me about the ISS or news!" }];
    }
  });
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const trimmed = messages.slice(-MAX_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  }, [messages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus();
  }, [open, minimized]);

  const buildContext = () => {
    const issContext = issData?.position
      ? `ISS Real-Time Data:
- Latitude: ${issData.position.lat?.toFixed(4)}°
- Longitude: ${issData.position.lon?.toFixed(4)}°
- Speed: ${issData.speed?.toLocaleString()} km/h
- Currently over: ${issData.location}
- People in space: ${issData.people?.number} (${issData.people?.astronauts?.map(a => a.name).join(', ')})
- Orbit track points: ${issData.history?.length}`
      : 'ISS data not yet loaded.';

    const allArticles = Object.entries(newsData || {})
      .flatMap(([cat, arts]) =>
        (arts || []).slice(0, 3).map(a => `[${cat.toUpperCase()}] ${a.title}`)
      )
      .join('\n');

    return `${issContext}\n\nLatest News Headlines:\n${allArticles || 'News loading...'}`;
  };

  const sendMessage = async () => {
    if (!input.trim() || typing) return;

    if (!HF_TOKEN || HF_TOKEN === 'your_huggingface_token_here') {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: input.trim() },
        {
          role: 'assistant',
          content:
            '⚠️ No Hugging Face token configured. Please add `VITE_HF_TOKEN` to your `.env` file and restart the dev server.',
        },
      ]);
      setInput('');
      return;
    }

    const userMsg = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    const context = buildContext();
    const systemPrompt = `You are OrbitBot, a helpful assistant embedded in the OrbitWatch dashboard. 
You ONLY answer questions based on the following real-time dashboard data provided below. 
Keep answers concise and friendly. Use markdown bold for key numbers.
If the question cannot be answered from the data, say: "I can only answer questions based on the current dashboard data."

${context}`;

    const conversationHistory = [...messages, userMsg]
      .slice(-8)
      .map(m => ({ role: m.role, content: m.content }));

    try {
      const response = await fetch(
        'https://api-inference.huggingface.co/models/mistralai/Mistral-7B-Instruct-v0.2/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${HF_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'mistralai/Mistral-7B-Instruct-v0.2',
            messages: [{ role: 'system', content: systemPrompt }, ...conversationHistory],
            max_tokens: 300,
            temperature: 0.3,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const reply =
        data.choices?.[0]?.message?.content || "Sorry, I couldn't process that.";
      setMessages(prev => [...prev, { role: 'assistant', content: reply.trim() }]);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `⚠️ Connection error (${err.message}). Please try again.`,
        },
      ]);
    } finally {
      setTyping(false);
    }
  };

  const clearChat = () => {
    const initial = [
      { role: 'assistant', content: '🧹 Chat cleared! What would you like to know about the ISS or news?' },
    ];
    setMessages(initial);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  };

  // Suggested prompts
  const suggestions = [
    'Where is the ISS right now?',
    "Who's in space?",
    'Latest tech news?',
  ];

  return (
    <>
      {/* Floating Button */}
      <button
        id="chatbot-toggle"
        onClick={() => {
          setOpen(o => !o);
          setMinimized(false);
        }}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-lg 
                   flex items-center justify-center transition-all duration-300
                   hover:scale-110 active:scale-95"
        style={{
          background: open
            ? 'linear-gradient(135deg, #ef4444, #dc2626)'
            : 'linear-gradient(135deg, #00d4ff, #0099bb)',
          boxShadow: open
            ? '0 0 20px rgba(239,68,68,0.4)'
            : '0 0 20px rgba(0,212,255,0.4)',
        }}
        aria-label="Toggle chat"
      >
        {open ? (
          <X size={22} className="text-white" />
        ) : (
          <MessageSquare size={22} className="text-slate-900" />
        )}
      </button>

      {/* Unread indicator */}
      {!open && messages.length > 1 && (
        <span className="fixed bottom-[72px] right-6 z-50 w-5 h-5 bg-red-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
          {Math.min(messages.length - 1, 9)}+
        </span>
      )}

      {/* Chat Window */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-50 w-80 sm:w-96 rounded-2xl shadow-2xl 
                     flex flex-col overflow-hidden transition-all duration-300"
          style={{
            height: minimized ? '56px' : '500px',
            border: '1px solid rgba(0,212,255,0.2)',
            background: 'rgba(2,6,23,0.97)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 0 40px rgba(0,212,255,0.1), 0 25px 50px rgba(0,0,0,0.5)',
          }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b flex-shrink-0"
            style={{ borderColor: 'rgba(0,212,255,0.15)', background: 'rgba(15,23,42,0.9)' }}
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <Bot size={18} className="text-cyan-400" />
                <span
                  className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-green-400 rounded-full"
                  style={{ boxShadow: '0 0 6px rgba(74,222,128,0.8)' }}
                />
              </div>
              <span className="font-display text-cyan-400 text-sm tracking-wide">OrbitBot</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={clearChat}
                className="text-slate-500 hover:text-red-400 transition-colors p-1"
                title="Clear chat"
              >
                <Trash2 size={14} />
              </button>
              <button
                onClick={() => setMinimized(m => !m)}
                className="text-slate-500 hover:text-cyan-400 transition-colors p-1"
                title="Minimize"
              >
                <Minimize2 size={14} />
              </button>
            </div>
          </div>

          {!minimized && (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="w-6 h-6 rounded-full bg-cyan-400/20 flex items-center justify-center mr-2 mt-1 flex-shrink-0">
                        <Bot size={12} className="text-cyan-400" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] text-xs font-mono px-3 py-2 rounded-2xl leading-relaxed whitespace-pre-wrap ${
                        msg.role === 'user'
                          ? 'rounded-tr-sm'
                          : 'rounded-tl-sm'
                      }`}
                      style={
                        msg.role === 'user'
                          ? {
                              background: 'rgba(0,212,255,0.15)',
                              color: '#e2e8f0',
                              border: '1px solid rgba(0,212,255,0.25)',
                            }
                          : {
                              background: 'rgba(30,41,59,0.8)',
                              color: '#cbd5e1',
                              border: '1px solid rgba(255,255,255,0.07)',
                            }
                      }
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}

                {/* Typing indicator */}
                {typing && (
                  <div className="flex justify-start">
                    <div className="w-6 h-6 rounded-full bg-cyan-400/20 flex items-center justify-center mr-2 flex-shrink-0">
                      <Bot size={12} className="text-cyan-400" />
                    </div>
                    <div
                      className="px-4 py-3 rounded-2xl rounded-tl-sm"
                      style={{
                        background: 'rgba(30,41,59,0.8)',
                        border: '1px solid rgba(255,255,255,0.07)',
                      }}
                    >
                      <span className="flex gap-1 items-center">
                        {[0, 150, 300].map(delay => (
                          <span
                            key={delay}
                            className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce"
                            style={{ animationDelay: `${delay}ms` }}
                          />
                        ))}
                      </span>
                    </div>
                  </div>
                )}

                {/* Suggestions (only on initial state) */}
                {messages.length === 1 && !typing && (
                  <div className="flex flex-col gap-2 mt-2">
                    {suggestions.map(s => (
                      <button
                        key={s}
                        onClick={() => {
                          setInput(s);
                          inputRef.current?.focus();
                        }}
                        className="text-left text-xs font-mono px-3 py-2 rounded-lg border 
                                   text-slate-400 hover:text-cyan-400 hover:border-cyan-400/40 
                                   transition-all duration-200"
                        style={{ borderColor: 'rgba(255,255,255,0.08)', background: 'rgba(255,255,255,0.03)' }}
                      >
                        💬 {s}
                      </button>
                    ))}
                  </div>
                )}

                <div ref={bottomRef} />
              </div>

              {/* Input */}
              <div
                className="p-3 border-t flex gap-2 flex-shrink-0"
                style={{ borderColor: 'rgba(255,255,255,0.07)', background: 'rgba(15,23,42,0.8)' }}
              >
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Ask about ISS or news..."
                  className="flex-1 text-xs font-mono px-3 py-2 rounded-xl 
                             focus:outline-none placeholder-slate-600 text-slate-200"
                  style={{
                    background: 'rgba(30,41,59,0.8)',
                    border: '1px solid rgba(255,255,255,0.1)',
                  }}
                  onFocus={e => (e.target.style.borderColor = 'rgba(0,212,255,0.4)')}
                  onBlur={e => (e.target.style.borderColor = 'rgba(255,255,255,0.1)')}
                />
                <button
                  id="chatbot-send"
                  onClick={sendMessage}
                  disabled={typing || !input.trim()}
                  className="p-2.5 rounded-xl transition-all duration-200 
                             disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
                  style={{
                    background: 'linear-gradient(135deg, #00d4ff, #0099bb)',
                    boxShadow: '0 0 12px rgba(0,212,255,0.3)',
                  }}
                >
                  <Send size={14} className="text-slate-900" />
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
