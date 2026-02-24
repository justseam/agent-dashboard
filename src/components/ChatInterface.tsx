import { useRef, useEffect } from 'react';
import { Bot, User, FileText, FileCode, Image as ImageIcon } from 'lucide-react';
import type { ChatMessage, FileAttachment } from '../types';
import ActivityFeed from './ActivityFeed';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  accentColor: string;
}

function formatTime(ts: string) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(type: string) {
  if (type.startsWith('image/')) return ImageIcon;
  if (type === 'application/pdf' || type.includes('word')) return FileText;
  return FileCode;
}

function AttachmentPreview({ attachment }: { attachment: FileAttachment }) {
  const Icon = getFileIcon(attachment.type);

  if (attachment.url && attachment.type.startsWith('image/')) {
    return (
      <div className="inline-block rounded-md overflow-hidden border border-border">
        <img
          src={attachment.url}
          alt={attachment.name}
          className="max-w-[200px] max-h-[150px] object-cover"
        />
        <div className="px-2 py-1 bg-surface text-[10px] text-text-secondary truncate max-w-[200px]">
          {attachment.name}
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5 text-xs text-text-secondary">
      <Icon size={12} className="flex-shrink-0" />
      <span className="truncate max-w-[120px]">{attachment.name}</span>
      <span className="text-text-secondary/50">{formatFileSize(attachment.size)}</span>
    </div>
  );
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
            {/* Attachment previews */}
            {msg.attachments && msg.attachments.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {msg.attachments.map((att, i) => (
                  <AttachmentPreview key={`${att.name}-${i}`} attachment={att} />
                ))}
              </div>
            )}
            {/* Tool activity feed (assistant messages only) */}
            {msg.role === 'assistant' && msg.toolActivities && msg.toolActivities.length > 0 && (
              <ActivityFeed activities={msg.toolActivities} isStreaming={!!msg.isStreaming} />
            )}
            <p className="whitespace-pre-wrap">
              {msg.content}
              {msg.isStreaming && !msg.content && !(msg.toolActivities && msg.toolActivities.length > 0) && (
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
