import React, { useState, useRef, useEffect } from 'react';
import { X, Send, BookOpen, RefreshCw, Terminal, Check, Copy, Cpu, Key, Shield, ExternalLink, Eye, EyeOff } from 'lucide-react';
import { Mascot } from 'page-mascot';
import { api, API_BASE_URL } from '@/services/api';
import { authApi } from '@/services/authApi';
import { AiChatMessage, AiTokenStats } from '@/types';
import { toast } from './Toast';

interface AiTutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeCategory?: string;
}

export const AiTutorDrawer: React.FC<AiTutorDrawerProps> = ({
  isOpen,
  onClose,
  activeCategory,
}) => {
  const [messages, setMessages] = useState<AiChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        "**Hello! I'm your ReCall AI Technical Mentor.**\n\nAsk me anything about your saved notes, algorithms, code debugging, or system design trade-offs.",
      modelUsed: 'gemini-3.5-flash / groq-120b',
      provider: 'Dual-Engine',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [tokenStats, setTokenStats] = useState<AiTokenStats>({
    totalTokensUsed: 0,
    tokenLimit: 1000000,
    usagePercentage: 0,
    tokensRemaining: 1000000,
    totalQueries: 0,
  });
  const chatFeedRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auth & BYOK (Bring Your Own Key) State:
  // Admin automatically uses server-configured keys; visitors must provide their free Google Gemini API key.
  const isAdmin = authApi.isAdmin();
  const [visitorApiKey, setVisitorApiKey] = useState<string>(() => {
    return localStorage.getItem('recall_visitor_gemini_key') || '';
  });
  const [apiKeyInput, setApiKeyInput] = useState<string>(() => {
    return localStorage.getItem('recall_visitor_gemini_key') || '';
  });
  const [showKeyGuide, setShowKeyGuide] = useState<boolean>(!authApi.isAdmin() && !localStorage.getItem('recall_visitor_gemini_key'));
  const [showKeyVisible, setShowKeyVisible] = useState<boolean>(false);

  // Sync token metrics on open
  useEffect(() => {
    if (isOpen) {
      api.getAiTokenStats()
        .then((stats) => {
          if (stats) setTokenStats(stats);
        })
        .catch((err) => console.warn('Could not fetch initial token telemetry:', err));
    }
  }, [isOpen]);

  // Keep apiKeyInput synced if visitorApiKey changes
  useEffect(() => {
    if (!isAdmin && !visitorApiKey) {
      setShowKeyGuide(true);
    }
  }, [isAdmin, visitorApiKey]);

  const handleSaveApiKey = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanKey = apiKeyInput.trim();
    if (!cleanKey) {
      toast.warning('API Key Required', 'Please paste a valid Google Gemini API key.');
      return;
    }
    setVisitorApiKey(cleanKey);
    localStorage.setItem('recall_visitor_gemini_key', cleanKey);
    setShowKeyGuide(false);
    toast.success('Gemini Key Connected', 'Your Gemini API key is now active for this session.');
  };

  const handleClearApiKey = () => {
    setVisitorApiKey('');
    setApiKeyInput('');
    localStorage.removeItem('recall_visitor_gemini_key');
    setShowKeyGuide(true);
    toast.info('API Key Cleared', 'Visitor Gemini API key removed.');
  };

  // Auto-scroll inside the chat container ONLY (never affects parent page)
  useEffect(() => {
    if (isOpen && chatFeedRef.current) {
      chatFeedRef.current.scrollTo({
        top: chatFeedRef.current.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  // Handle Send Message
  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText || input).trim();
    if (!textToSend || loading) return;

    // Guard: Visitors must supply their Gemini API key
    if (!isAdmin && !visitorApiKey.trim()) {
      setShowKeyGuide(true);
      toast.warning('Gemini Key Required', 'Please enter your personal Google Gemini API key to query the AI Tutor.');
      return;
    }

    const userMessage: AiChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      // Build lightweight conversation history
      const history = messages
        .filter((m) => m.id !== 'welcome')
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await api.aiChat({
        message: textToSend,
        history,
        categorySlug: activeCategory !== 'all' ? activeCategory : undefined,
        apiKey: !isAdmin ? visitorApiKey.trim() : undefined,
      });

      const assistantMessage: AiChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: res.reply,
        modelUsed: res.modelUsed,
        provider: res.provider,
        referencedNotes: res.referencedNotes,
        promptTokens: res.promptTokens,
        completionTokens: res.completionTokens,
        messageTokens: res.messageTokens,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      if (res.totalTokensUsed != null) {
        setTokenStats({
          totalTokensUsed: res.totalTokensUsed,
          tokenLimit: res.tokenLimit || 1000000,
          usagePercentage: res.usagePercentage || 0,
          tokensRemaining: res.tokensRemaining != null ? res.tokensRemaining : 1000000 - res.totalTokensUsed,
          totalQueries: tokenStats.totalQueries + 1,
        });
      }
    } catch (err: any) {
      console.error('AI Tutor request failed:', err);
      const isTimeout = err?.code === 'ECONNABORTED' || err?.message?.includes('timeout');
      const isLocal = API_BASE_URL.includes('localhost') || API_BASE_URL.includes('127.0.0.1');
      const errorContent = isTimeout
        ? "⏱️ **The AI tutor took longer than expected to synthesize the answer.**\n\nThe backend or AI provider took over 60s. Please try asking your question again."
        : `⚠️ **Could not connect to AI Tutor.**\n\n${err?.response?.data?.detail || err?.message || (isLocal ? `Please check that your Spring Boot backend is active at ${API_BASE_URL}.` : `The cloud backend at ${API_BASE_URL} might be waking up from idle sleep. Please try again in a few moments.`)}`;

      const errorMessage: AiChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: errorContent,
        modelUsed: 'offline',
        provider: 'System',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Explanation Copied', 'AI response copied to clipboard.');
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isOpen) return null;

  return (
    <div
      data-lenis-prevent
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-50 overflow-hidden flex justify-end"
    >
      {/* Backdrop overlay */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Right Pane */}
      <div
        data-lenis-prevent
        onWheel={(e) => e.stopPropagation()}
        className="relative z-10 w-full sm:w-[460px] md:w-[500px] bg-ground border-l-2 border-ink h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200 overscroll-contain"
      >
        
        {/* Header Bar */}
        <div className="p-3 sm:p-4 border-b-2 border-ink flex items-center justify-between bg-ground">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 border border-ink bg-light flex items-center justify-center overflow-hidden shrink-0 shadow-brutalist-xs">
              <Mascot
                directions="/mascots/toaster-directions.webp"
                reactions="/mascots/toaster-reactions.webp"
                size={34}
                label="AI Tutor Toaster Mascot"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-mono">
                <span className="font-bold text-xs uppercase text-ink tracking-wider">
                  RECALL AI TUTOR
                </span>
                <span className="text-[9px] px-1 border border-green-600 bg-green-500/10 text-green-700 dark:text-green-400 font-bold">
                  LIVE RAG
                </span>
              </div>
              <span className="text-[10px] text-ink-quiet font-mono block">
                Dual-Engine Interview & Code Mentor
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() =>
                setMessages([
                  {
                    id: 'reset',
                    role: 'assistant',
                    content: 'Chat history cleared. What topic or problem would you like to review now?',
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  },
                ])
              }
              className="tech-pill text-[10px] hover:bg-light"
              title="Clear conversation"
            >
              <RefreshCw className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 border border-ink flex items-center justify-center hover:bg-ink hover:text-ground transition-colors"
              aria-label="Close AI Tutor"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Token & Quota Monitor (Bklit UI Inspired 0-100% Meter) */}
        <div className="px-4 py-2.5 border-b border-ink bg-ground font-mono text-[10px]">
          <div className="flex items-center justify-between text-ink mb-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <Cpu className="w-3.5 h-3.5 text-ink" />
              <span>AI TOKEN METER</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-ink font-semibold">
                {tokenStats.totalTokensUsed.toLocaleString()} / {tokenStats.tokenLimit.toLocaleString()}
              </span>
              <span className="tech-pill text-[9px] px-1 py-0.2 bg-light">
                {tokenStats.usagePercentage}% used
              </span>
            </div>
          </div>

          {/* Bklit Segmented / Percentage Bar */}
          <div className="w-full bg-light h-2 border border-ink overflow-hidden p-0.5">
            <div
              className="bg-ink h-full transition-all duration-500 ease-out"
              style={{
                width: `${Math.min(100, Math.max(tokenStats.totalTokensUsed > 0 ? 1 : 0, tokenStats.usagePercentage))}%`,
              }}
            />
          </div>

          <div className="flex items-center justify-between text-[9px] text-ink-quiet mt-1.5">
            <span>
              <strong className="text-ink">{tokenStats.tokensRemaining.toLocaleString()}</strong> tokens left
            </span>
            <span className="text-green-600 font-bold uppercase">
              {tokenStats.totalQueries} Queries / 100% Free
            </span>
          </div>
        </div>

        {/* API Key Status & Simple BYOK Guide Box */}
        {isAdmin ? (
          <div className="px-4 py-2 bg-emerald-500/10 border-b border-ink flex items-center justify-between font-mono text-[10px]">
            <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-bold">
              <Shield className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>ADMIN KEY ACTIVE</span>
            </div>
            <span className="tech-pill text-[9px] bg-ground border border-ink text-ink-quiet">
              SERVER-HOSTED GEMINI & GROQ
            </span>
          </div>
        ) : (
          <div className="border-b border-ink bg-ground">
            {/* Key status bar */}
            <div className="px-4 py-2 flex items-center justify-between font-mono text-[10px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <Key className="w-3.5 h-3.5 text-ink shrink-0" />
                <span className="font-bold text-ink shrink-0">GEMINI KEY:</span>
                {visitorApiKey ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold truncate">
                    {visitorApiKey.substring(0, 6)}••••{visitorApiKey.slice(-4)}
                  </span>
                ) : (
                  <span className="text-amber-600 dark:text-amber-400 font-bold">
                    NOT CONFIGURED
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowKeyGuide((prev) => !prev)}
                className="tech-pill text-[9px] hover:bg-ink hover:text-ground cursor-pointer transition-colors shrink-0"
              >
                {showKeyGuide ? 'Hide Guide' : visitorApiKey ? 'Change Key' : 'Setup Key'}
              </button>
            </div>

            {/* Expandable Simple Guide Box */}
            {showKeyGuide && (
              <div className="p-3.5 bg-light border-t border-ink-hairline font-mono animate-in fade-in duration-150">
                <div className="flex items-center justify-between mb-2">
                  <span className="tech-pill-black text-[9px] px-2 py-0.5 font-bold">
                    // FREE GEMINI API KEY SETUP
                  </span>
                  <span className="text-[10px] text-ink-quiet">100% FREE TIER</span>
                </div>

                <p className="font-sans text-xs text-ink-body mb-3 leading-relaxed">
                  As a guest visitor, provide your free Google Gemini API key to ask questions, debug code, and explore architecture.
                </p>

                {/* 3-Step Guide */}
                <div className="space-y-1.5 text-[11px] text-ink mb-3 pl-2 border-l-2 border-ink">
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold">1.</span>
                    <span>
                      Open{' '}
                      <a
                        href="https://aistudio.google.com/app/apikey"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline font-bold text-ink hover:text-blue-600 inline-flex items-center gap-0.5"
                      >
                        Google AI Studio <ExternalLink className="w-2.5 h-2.5 inline" />
                      </a>
                    </span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold">2.</span>
                    <span>Sign in with any Google account (free, no credit card required).</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="font-bold">3.</span>
                    <span>Click <strong>"Create API key"</strong>, copy it, and paste below:</span>
                  </div>
                </div>

                {/* Key input form */}
                <form onSubmit={handleSaveApiKey} className="space-y-2">
                  <div className="relative">
                    <input
                      type={showKeyVisible ? 'text' : 'password'}
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder="Paste AIzaSy... key here"
                      className="w-full bg-ground border border-ink px-3 py-1.5 text-xs font-mono text-ink pr-10 focus:outline-none focus:ring-1 focus:ring-ink"
                    />
                    <button
                      type="button"
                      onClick={() => setShowKeyVisible((prev) => !prev)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-quiet hover:text-ink cursor-pointer"
                      title={showKeyVisible ? 'Hide key' : 'Show key'}
                    >
                      {showKeyVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <a
                      href="https://aistudio.google.com/app/apikey"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-ink-quiet hover:text-ink underline flex items-center gap-1"
                    >
                      <span>Get Free Key</span>
                      <ExternalLink className="w-2.5 h-2.5" />
                    </a>

                    <div className="flex items-center gap-2">
                      {visitorApiKey && (
                        <button
                          type="button"
                          onClick={handleClearApiKey}
                          className="tech-pill text-[10px] hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="submit"
                        className="bg-ink text-ground hover:bg-neutral-800 border border-ink px-3 py-1 font-mono text-[11px] font-bold cursor-pointer"
                      >
                        Save Key
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Chat Feed */}
        <div
          ref={chatFeedRef}
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          className="flex-1 overflow-y-auto p-4 space-y-4 font-sans text-xs overscroll-contain"
        >
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              {/* Message Box */}
              <div
                className={`max-w-[92%] p-3.5 border border-ink leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-ink text-ground font-medium'
                    : 'bg-ground text-ink shadow-xs'
                }`}
              >
                {/* Assistant Model Tag & Token Usage */}
                {msg.role === 'assistant' && (
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-ink-hairline font-mono text-[9px] text-ink-quiet">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-2.5 h-2.5" />
                      <span>{msg.provider || 'ReCall AI'} ({msg.modelUsed || 'dual-engine'})</span>
                      {msg.messageTokens && (
                        <span className="tech-pill text-[8px] px-1 py-0 bg-light text-ink">
                          ⚡ {msg.messageTokens.toLocaleString()} tok
                        </span>
                      )}
                    </span>
                    <button
                      onClick={() => copyToClipboard(msg.content, msg.id)}
                      className="hover:text-ink flex items-center gap-0.5"
                      title="Copy response"
                    >
                      {copiedId === msg.id ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-green-600" />
                          <span className="text-green-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                )}

                {/* Content with basic formatting */}
                <div className="whitespace-pre-wrap font-sans text-xs">
                  {msg.content}
                </div>

                {/* Referenced Notes from RAG */}
                {msg.referencedNotes && msg.referencedNotes.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-ink-hairline font-mono text-[10px]">
                    <div className="text-ink-quiet flex items-center gap-1 mb-1">
                      <BookOpen className="w-3 h-3" />
                      <span>Vault Notes Referenced:</span>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {msg.referencedNotes.map((note, i) => (
                        <span
                          key={i}
                          className="tech-pill text-[9px] bg-light text-ink py-0.5 px-1.5"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamp */}
              <span className="font-mono text-[9px] text-ink-quiet mt-1 px-1">
                {msg.timestamp}
              </span>
            </div>
          ))}

          {/* Loading Animation */}
          {loading && (
            <div className="flex items-start">
              <div className="p-3.5 border border-ink bg-ground text-ink font-mono text-xs flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-ink" />
                <span>querying vault & synthesizing answer...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-3 border-t border-ink bg-ground">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border border-ink p-1.5 bg-ground focus-within:ring-1 focus-within:ring-ink"
          >
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                !isAdmin && !visitorApiKey
                  ? "Enter your free Gemini key above to chat..."
                  : "Ask a question, code debug, or interview problem..."
              }
              className="flex-1 bg-transparent font-sans text-xs text-ink placeholder:text-ink-quiet focus:outline-none resize-none px-2 py-1 max-h-24"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-ink text-ground hover:bg-neutral-800 disabled:opacity-30 disabled:hover:bg-ink p-2 font-mono text-xs transition-colors shrink-0"
              title="Send message (Enter)"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Micro Footer Notice */}
          <div className="flex items-center justify-between mt-2 font-mono text-[9px] text-ink-quiet px-1">
            <span>ZERO EXPOSED SECRETS // GROUNDED IN RECALL NOTES</span>
            <span>Ctrl + J to toggle</span>
          </div>
        </div>

      </div>
    </div>
  );
};
