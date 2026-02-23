import { useRef, useEffect } from 'react';
import { Bot, User } from 'lucide-react';
import type { ChatMessage } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  accentColor: string;
}

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function ChatInterface({ messages, accentColor }: ChatInterfaceProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-xs">
          <div
            className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center"
            style={{ backgroundColor: `${accentColor}18` }}
          >
            <Bot size={24} style={{ color: accentColor }} />
          </div>
          <p className="text-sm text-text-secondary mb-1">No messages yet</p>
          <p className="text-xs text-text-secondary/60">Type a message below to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-3">
      {messages.map(msg => (
        <div
          key={msg.id}
          className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}
        >
          {msg.role !== 'user' && (
            <div
              className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5"
              style={{ backgroundColor: `${accentColor}18` }}
            >
              <Bot size={14} style={{ color: accentColor }} />
            </div>
          )}
          <div
            className={`max-w-[75%] rounded-lg px-3 py-2 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'bg-surface-hover text-text-primary'
                : 'bg-surface border border-border text-text-primary'
            }`}
          >
            <p className="whitespace-pre-wrap">
              {msg.content}
              {msg.isStreaming && !msg.content && (
                <span className="text-text-secondary text-xs">Thinking...</span>
              )}
              {msg.isStreaming && msg.content && (
                <span className="inline-block w-1.5 h-4 bg-current opacity-70 cursor-blink ml-0.5 align-text-bottom" />
              )}
            </p>
            {!msg.isStreaming && (
              <span className="block text-[10px] text-text-secondary mt-1">{formatTime(msg.timestamp)}</span>
            )}
          </div>
          {msg.role === 'user' && (
            <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center mt-0.5 bg-surface-hover">
              <User size={14} className="text-text-secondary" />
            </div>
          )}
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
