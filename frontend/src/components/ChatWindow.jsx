import { useState, useRef, useEffect } from 'react';
import { ArrowUp, Headphones, User, Copy, Check, Info } from 'lucide-react';

export default function ChatWindow({
  messages,
  onSendMessage,
  loading,
  currentUser,
  onOpenAuth,
  theme,
}) {
  const isDark = theme === 'dark';
  const [input, setInput] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const samplePrompts = [
    { title: 'Services Offered', text: 'What services do you provide?' },
    { title: 'Business Hours', text: 'What are your working hours?' },
    { title: 'Support Helpdesk', text: 'How can I contact support?' },
    { title: 'Pricing & Plans', text: 'What is your pricing?' },
  ];

  return (
    <div className={`flex-1 flex flex-col h-full min-w-0 relative overflow-hidden transition-colors ${
      isDark ? 'bg-[#18181B]' : 'bg-white'
    }`}>
      {/* Guest Mode Info Alert (Subtle Top Banner) */}
      {!currentUser && (
        <div className={`px-3 sm:px-4 py-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-1 text-[11px] sm:text-xs transition-colors border-b shrink-0 ${
          isDark
            ? 'bg-zinc-900 border-zinc-800 text-zinc-400'
            : 'bg-slate-50 border-slate-200/80 text-slate-600'
        }`}>
          <div className="flex items-center space-x-1.5 min-w-0">
            <Info className={`w-3.5 h-3.5 shrink-0 ${isDark ? 'text-zinc-400' : 'text-slate-500'}`} />
            <span className="truncate">Guest session • Conversations stored temporarily in window</span>
          </div>
          <button
            onClick={onOpenAuth}
            className={`font-semibold hover:underline shrink-0 text-[11px] sm:text-xs ${isDark ? 'text-white' : 'text-slate-900'}`}
          >
            Sign in to save history
          </button>
        </div>
      )}

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-4 sm:space-y-5">
          {messages.length === 0 ? (
            <div className="py-8 sm:py-16 px-2 flex flex-col items-center justify-center text-center">
              {/* Minimalist Hero Icon */}
              <div className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center mb-3 sm:mb-3.5 border ${
                isDark ? 'bg-zinc-800 border-zinc-700' : 'bg-slate-50 border-slate-200 shadow-xs'
              }`}>
                <Headphones className="w-5 h-5 text-emerald-600" />
              </div>

              <h2 className={`text-lg sm:text-xl font-bold tracking-tight mb-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Customer Support Hub
              </h2>
              <p className={`text-xs max-w-sm mb-6 sm:mb-8 leading-relaxed ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
                Direct rule-based knowledge assistance. Select a verified prompt or enter your query below.
              </p>

              {/* Minimalist Prompts Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 w-full max-w-lg">
                {samplePrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => onSendMessage(prompt.text)}
                    className={`p-3 sm:p-3.5 rounded-xl text-left transition text-xs border group ${
                      isDark
                        ? 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 hover:border-zinc-700'
                        : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
                    }`}
                  >
                    <p className={`font-semibold transition ${
                      isDark ? 'text-zinc-200 group-hover:text-white' : 'text-slate-800 group-hover:text-slate-900'
                    }`}>
                      {prompt.title}
                    </p>
                    <p className={`text-[11px] mt-0.5 truncate ${
                      isDark ? 'text-zinc-400' : 'text-slate-500'
                    }`}>
                      {prompt.text}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((msg, index) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={index}
                    className={`flex items-start space-x-2.5 sm:space-x-3 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                        isDark ? 'bg-zinc-800 border-zinc-700 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700 shadow-xs'
                      }`}>
                        <Headphones className="w-3.5 h-3.5" />
                      </div>
                    )}

                    <div
                      className={`relative group max-w-[88%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-sm leading-relaxed ${
                        isUser
                          ? isDark
                            ? 'bg-zinc-800 text-white rounded-tr-xs border border-zinc-700'
                            : 'bg-slate-900 text-white rounded-tr-xs shadow-xs'
                          : isDark
                          ? 'bg-zinc-900 text-zinc-200 rounded-tl-xs border border-zinc-800'
                          : 'bg-[#F8FAFC] text-slate-800 rounded-tl-xs border border-slate-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.04)]'
                      }`}
                    >
                      <p className="whitespace-pre-wrap break-words">{msg.message}</p>

                      <div className={`flex items-center justify-between mt-2 pt-1 text-[10px] ${
                        isUser
                          ? isDark ? 'text-zinc-400' : 'text-slate-400'
                          : isDark ? 'text-zinc-500' : 'text-slate-400'
                      }`}>
                        <span className="font-medium">{isUser ? 'You' : 'Customer Support'}</span>
                        <div className="flex items-center space-x-2">
                          {msg.created_at && (
                            <span>
                              {new Date(msg.created_at).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          )}
                          {!isUser && (
                            <button
                              onClick={() => handleCopy(msg.message, index)}
                              title="Copy answer"
                              className={`opacity-0 group-hover:opacity-100 p-0.5 rounded transition ${
                                isDark ? 'text-zinc-400 hover:text-white' : 'text-slate-400 hover:text-slate-800 hover:bg-slate-200/60'
                              }`}
                            >
                              {copiedIndex === index ? (
                                <Check className="w-3 h-3 text-emerald-500" />
                              ) : (
                                <Copy className="w-3 h-3" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {isUser && (
                      <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        isDark ? 'bg-zinc-700 text-zinc-200' : 'bg-slate-200 text-slate-800'
                      }`}>
                        {currentUser?.user?.name ? currentUser.user.name[0]?.toUpperCase() : <User className="w-3.5 h-3.5" />}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Indicator */}
              {loading && (
                <div className="flex items-start space-x-2.5 sm:space-x-3">
                  <div className={`w-6 h-6 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                    isDark ? 'bg-zinc-800 border-zinc-700 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  }`}>
                    <Headphones className="w-3.5 h-3.5" />
                  </div>
                  <div className={`rounded-2xl rounded-tl-xs px-3.5 py-2.5 sm:px-4 sm:py-3 flex items-center space-x-1.5 border ${
                    isDark ? 'bg-zinc-900 border-zinc-800' : 'bg-[#F8FAFC] border-slate-200'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.3s] ${isDark ? 'bg-zinc-400' : 'bg-slate-400'}`} />
                    <span className={`w-1.5 h-1.5 rounded-full animate-bounce [animation-delay:-0.15s] ${isDark ? 'bg-zinc-400' : 'bg-slate-400'}`} />
                    <span className={`w-1.5 h-1.5 rounded-full animate-bounce ${isDark ? 'bg-zinc-400' : 'bg-slate-400'}`} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </>
          )}
        </div>
      </div>

      {/* Clean Bottom Floating Input Box */}
      <div className={`p-3 sm:p-4 border-t transition-colors shrink-0 ${
        isDark ? 'bg-[#18181B] border-zinc-800' : 'bg-white border-slate-200/80'
      }`}>
        <div className="max-w-3xl mx-auto">
          <form
            onSubmit={handleSubmit}
            className={`relative flex items-center rounded-2xl px-3 sm:px-4 py-1.5 sm:py-2 border transition ${
              isDark
                ? 'bg-zinc-900 border-zinc-700 focus-within:border-zinc-500'
                : 'bg-[#F8FAFC] border-slate-300 focus-within:border-slate-500 focus-within:bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]'
            }`}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask Customer Support a question..."
              className={`flex-1 bg-transparent border-0 text-xs sm:text-sm focus:outline-none py-1 sm:py-1.5 min-w-0 ${
                isDark ? 'text-white placeholder-zinc-500' : 'text-slate-900 placeholder-slate-400'
              }`}
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              aria-label="Send message"
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition shrink-0 ml-1.5 sm:ml-2 ${
                isDark
                  ? 'bg-white text-black hover:bg-zinc-200 disabled:bg-zinc-800 disabled:text-zinc-600'
                  : 'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-200 disabled:text-slate-400'
              } disabled:cursor-not-allowed`}
            >
              <ArrowUp className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.5]" />
            </button>
          </form>

          <p className={`text-[10px] sm:text-[11px] text-center mt-1.5 sm:mt-2 ${isDark ? 'text-zinc-500' : 'text-slate-400'}`}>
            Customer Support Assistant provides answers based on verified business rules.
          </p>
        </div>
      </div>
    </div>
  );
}