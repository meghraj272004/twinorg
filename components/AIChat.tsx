
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Employee, Task, ChatMessage } from '../types';
import { analyzeOrganization } from '../services/geminiService';

interface AIChatProps {
  employees: Employee[];
  tasks: Task[];
  onClose: () => void;
}

interface EnrichedMessage extends ChatMessage {
  id: string;
  timestamp: Date;
  isTyping?: boolean;
}

const QUICK_PROMPTS = [
  { label: '🔥 Overload Report', text: 'Who is most overloaded right now? Give me a full burnout risk breakdown.' },
  { label: '🔄 Reassign Tasks', text: 'Suggest optimal task reassignments to balance workload across all departments.' },
  { label: '📊 Org Health', text: 'Give me an overall organizational health score and key risk areas.' },
  { label: '⚡ Top Performers', text: 'Who are the top 3 performers and are they being utilized effectively?' },
  { label: '🎯 Bottlenecks', text: 'Identify all current bottlenecks and their downstream impact on delivery.' },
  { label: '📅 Task Priority', text: 'Which critical tasks are at risk of being delayed and what should I do?' },
];

const TypingDots: React.FC = () => (
  <div className="flex items-center gap-1.5 py-1">
    {[0, 1, 2].map(i => (
      <div
        key={i}
        className="w-2 h-2 rounded-full bg-blue-400"
        style={{
          animation: 'typingBounce 1.2s ease-in-out infinite',
          animationDelay: `${i * 0.2}s`
        }}
      />
    ))}
    <style>{`
      @keyframes typingBounce {
        0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
        30% { transform: translateY(-6px); opacity: 1; }
      }
    `}</style>
  </div>
);

const MessageBubble: React.FC<{ msg: EnrichedMessage; employees: Employee[] }> = ({ msg, employees }) => {
  const isUser = msg.role === 'user';

  const formatContent = (text: string) => {
    const lines = text.split('\n').filter(l => l !== undefined);
    return lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={i} className="h-2" />;

      // Bold pattern **text**
      const withBold = (str: string) => {
        const parts = str.split(/\*\*(.*?)\*\*/g);
        return parts.map((part, j) => j % 2 === 1 ? <strong key={j} className="font-black text-white">{part}</strong> : part);
      };

      if (trimmed.startsWith('###') || trimmed.startsWith('##') || trimmed.startsWith('#')) {
        const clean = trimmed.replace(/^#+\s*/, '');
        return (
          <div key={i} className="mt-3 mb-1 flex items-center gap-2">
            <div className="w-3 h-px bg-blue-400 flex-shrink-0" />
            <p className="text-xs font-black text-blue-300 uppercase tracking-widest">{clean}</p>
          </div>
        );
      }
      if (trimmed.startsWith('- ') || trimmed.startsWith('• ') || trimmed.startsWith('* ')) {
        const clean = trimmed.replace(/^[-•*]\s+/, '');
        return (
          <div key={i} className="flex gap-2.5 items-start py-0.5">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
            <p className="text-sm leading-relaxed text-slate-200">{withBold(clean)}</p>
          </div>
        );
      }
      if (/^\d+\.\s/.test(trimmed)) {
        const [num, ...rest] = trimmed.split('. ');
        return (
          <div key={i} className="flex gap-3 items-start py-0.5">
            <span className="text-[10px] font-black text-blue-400 bg-blue-400/20 rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0 mt-0.5">{num}</span>
            <p className="text-sm leading-relaxed text-slate-200">{withBold(rest.join('. '))}</p>
          </div>
        );
      }
      return <p key={i} className="text-sm leading-relaxed text-slate-300">{withBold(trimmed)}</p>;
    });
  };

  const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (msg.isTyping) {
    return (
      <div className="flex gap-3 items-end animate-in fade-in duration-300">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center flex-shrink-0 shadow-lg">
          <i className="fa-solid fa-robot text-white text-xs" />
        </div>
        <div className="bg-slate-800/80 border border-white/8 px-5 py-3 rounded-2xl rounded-bl-sm">
          <TypingDots />
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 items-end animate-in slide-in-from-bottom-2 duration-300 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg ${
        isUser
          ? 'bg-gradient-to-br from-emerald-500 to-emerald-700'
          : 'bg-gradient-to-br from-blue-600 to-blue-800'
      }`}>
        <i className={`fa-solid ${isUser ? 'fa-user' : 'fa-robot'} text-white text-xs`} />
      </div>

      {/* Bubble */}
      <div className={`max-w-[82%] group ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        <div className={`px-5 py-4 rounded-2xl shadow-lg ${
          isUser
            ? 'bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-br-sm'
            : 'bg-slate-800/90 border border-white/8 rounded-bl-sm backdrop-blur-sm'
        }`}>
          {isUser
            ? <p className="text-sm leading-relaxed">{msg.content}</p>
            : <div className="space-y-0.5">{formatContent(msg.content)}</div>
          }
        </div>
        <span className="text-[10px] text-slate-600 px-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {formatTime(msg.timestamp)}
        </span>
      </div>
    </div>
  );
};

const AIChat: React.FC<AIChatProps> = ({ employees, tasks, onClose }) => {
  const [messages, setMessages] = useState<EnrichedMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hello! I'm your **Organizational Digital Twin AI**.\n\nI have full context of your ${employees.length} employees and ${tasks.length} active tasks across all departments.\n\nI can help with:\n- Workload & burnout analysis\n- Task reassignment suggestions\n- Bottleneck identification\n- Performance insights\n\nWhat would you like to explore today?`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showQuickPrompts, setShowQuickPrompts] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages]);

  const handleSend = useCallback(async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || isLoading) return;

    setInput('');
    setShowQuickPrompts(false);

    const userMsg: EnrichedMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    const typingMsg: EnrichedMessage = {
      id: 'typing',
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isTyping: true,
    };

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setIsLoading(true);

    const response = await analyzeOrganization(employees, tasks, text);

    setMessages(prev => [
      ...prev.filter(m => m.id !== 'typing'),
      {
        id: Date.now().toString() + '_ai',
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      }
    ]);
    setIsLoading(false);
  }, [input, isLoading, employees, tasks]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const clearChat = () => {
    setMessages([{
      id: 'welcome-new',
      role: 'assistant',
      content: `Chat cleared! I still have full context of your ${employees.length} employees.\n\nHow can I help you?`,
      timestamp: new Date(),
    }]);
    setShowQuickPrompts(true);
  };

  // Org stats for header
  const overloaded = employees.filter(e => e.workload > 100).length;
  const criticalTasks = tasks.filter(t => t.priority === 'Critical' && t.status !== 'Completed').length;

  return (
    <>
      <style>{`
        .chat-scrollbar::-webkit-scrollbar { width: 4px; }
        .chat-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .chat-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 99px; }
        .chat-textarea { resize: none; min-height: 44px; max-height: 120px; }
        .chat-glow { box-shadow: 0 0 40px rgba(59,130,246,0.15), 0 25px 60px rgba(0,0,0,0.5); }
      `}</style>

      <div className={`absolute right-6 bottom-6 ${isExpanded ? 'top-4 left-4' : 'top-16'} flex flex-col chat-glow rounded-3xl z-50
        animate-in slide-in-from-right-8 slide-in-from-bottom-4 duration-400
        border border-blue-500/20 bg-slate-900/95 backdrop-blur-xl overflow-hidden
        transition-all duration-300
        ${isExpanded ? '' : 'w-[420px]'}`}>

        {/* Header */}
        <div className="flex-shrink-0 p-5 border-b border-white/8 bg-gradient-to-r from-blue-600/15 to-slate-800/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-900/50">
                  <i className="fa-solid fa-robot text-white text-lg" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-900" />
              </div>
              <div>
                <h3 className="font-black text-sm text-white tracking-tight">TwinOrg AI Strategist</h3>
                <div className="flex items-center gap-2 mt-0.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Live Analysis Active</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearChat}
                title="Clear chat"
                className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors text-slate-500 hover:text-slate-300"
              >
                <i className="fa-solid fa-eraser text-xs" />
              </button>
              <button
                onClick={() => setIsExpanded(e => !e)}
                title={isExpanded ? 'Collapse' : 'Expand'}
                className="w-8 h-8 rounded-xl hover:bg-white/10 flex items-center justify-center transition-colors text-slate-500 hover:text-slate-300"
              >
                <i className={`fa-solid ${isExpanded ? 'fa-compress' : 'fa-expand'} text-xs`} />
              </button>
              <button
                onClick={onClose}
                title="Close"
                className="w-8 h-8 rounded-xl hover:bg-red-500/20 flex items-center justify-center transition-colors text-slate-500 hover:text-red-400"
              >
                <i className="fa-solid fa-xmark text-sm" />
              </button>
            </div>
          </div>

          {/* Org stats strip */}
          <div className="flex gap-4 mt-4">
            {[
              { label: 'Employees', value: employees.length, icon: 'fa-users', color: 'text-blue-400' },
              { label: 'Active Tasks', value: tasks.filter(t => t.status !== 'Completed').length, icon: 'fa-list-check', color: 'text-emerald-400' },
              { label: 'Overloaded', value: overloaded, icon: 'fa-fire', color: overloaded > 0 ? 'text-rose-400' : 'text-slate-500' },
              { label: 'Critical', value: criticalTasks, icon: 'fa-triangle-exclamation', color: criticalTasks > 0 ? 'text-amber-400' : 'text-slate-500' },
            ].map((s, i) => (
              <div key={i} className="flex-1 bg-white/4 rounded-xl px-2 py-2 text-center border border-white/5">
                <i className={`fa-solid ${s.icon} text-xs ${s.color} block mb-1`} />
                <p className={`text-sm font-black ${s.color}`}>{s.value}</p>
                <p className="text-[9px] text-slate-600 font-bold uppercase">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5 chat-scrollbar">
          {messages.map(msg => (
            <MessageBubble key={msg.id} msg={msg} employees={employees} />
          ))}
        </div>

        {/* Quick prompts */}
        {showQuickPrompts && !isLoading && (
          <div className="flex-shrink-0 px-5 pb-2">
            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest mb-2">Quick Insights</p>
            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_PROMPTS.map(p => (
                <button
                  key={p.label}
                  onClick={() => handleSend(p.text)}
                  className="text-left px-3 py-2 rounded-xl bg-white/4 border border-white/8 hover:bg-blue-600/15 hover:border-blue-500/40 transition-all text-[11px] font-semibold text-slate-400 hover:text-blue-300"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="flex-shrink-0 p-4 border-t border-white/8 bg-slate-900/50">
          <div className="flex gap-3 items-end">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={e => {
                  setInput(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
                }}
                onKeyDown={handleKeyDown}
                placeholder="Ask about workloads, risks, tasks..."
                className="chat-textarea w-full px-4 py-3 bg-white/6 border border-white/10 rounded-2xl text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:border-blue-500/60 focus:bg-white/8 transition-all leading-relaxed"
                disabled={isLoading}
              />
              {input.length > 0 && (
                <span className="absolute bottom-2 right-3 text-[9px] text-slate-700">{input.length}</span>
              )}
            </div>
            <button
              onClick={() => handleSend()}
              disabled={isLoading || !input.trim()}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-all shadow-lg flex-shrink-0 ${
                input.trim() && !isLoading
                  ? 'bg-gradient-to-br from-blue-500 to-blue-700 hover:from-blue-400 hover:to-blue-600 text-white shadow-blue-900/50 hover:scale-105 active:scale-95'
                  : 'bg-white/5 text-slate-700 cursor-not-allowed border border-white/8'
              }`}
            >
              <i className={`fa-solid ${isLoading ? 'fa-circle-notch fa-spin' : 'fa-paper-plane'} text-sm`} />
            </button>
          </div>
          <p className="text-[10px] text-slate-700 mt-2 text-center">
            Press <kbd className="bg-white/8 px-1 rounded text-slate-600">Enter</kbd> to send · <kbd className="bg-white/8 px-1 rounded text-slate-600">Shift+Enter</kbd> for newline
          </p>
        </div>
      </div>
    </>
  );
};

export default AIChat;
