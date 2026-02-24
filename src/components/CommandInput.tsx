import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X, FileText, Image as ImageIcon, FileCode } from 'lucide-react';

const ACCEPTED_EXTENSIONS = [
  '.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg',
  '.pdf',
  '.docx',
  '.js', '.ts', '.tsx', '.py', '.html', '.css', '.json', '.md', '.txt', '.csv',
].join(',');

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

interface CommandInputProps {
  prefix: string;
  onSubmit: (value: string, files?: File[]) => void;
  accentColor: string;
  disabled?: boolean;
  pendingFiles: File[];
  onFilesChange: (files: File[]) => void;
}

export default function CommandInput({ prefix, onSubmit, accentColor, disabled, pendingFiles, onFilesChange }: CommandInputProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [prefix]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed && pendingFiles.length === 0) return;
    if (disabled && trimmed !== '/stop') return;
    onSubmit(trimmed, pendingFiles.length > 0 ? pendingFiles : undefined);
    setValue('');
    onFilesChange([]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (selected.length > 0) {
      onFilesChange([...pendingFiles, ...selected]);
    }
    e.target.value = ''; // Reset so same file can be re-selected
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const pastedFiles: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.kind === 'file') {
        const file = item.getAsFile();
        if (file) pastedFiles.push(file);
      }
    }
    if (pastedFiles.length > 0) {
      e.preventDefault();
      onFilesChange([...pendingFiles, ...pastedFiles]);
    }
  };

  const removeFile = (index: number) => {
    onFilesChange(pendingFiles.filter((_, i) => i !== index));
  };

  return (
    <div className="border-t border-border bg-surface p-3">
      {/* File chips */}
      {pendingFiles.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {pendingFiles.map((file, i) => {
            const Icon = getFileIcon(file.type);
            return (
              <div
                key={`${file.name}-${i}`}
                className="flex items-center gap-1.5 bg-surface-hover rounded-md px-2 py-1 text-xs text-text-secondary border border-border"
              >
                <Icon size={12} className="flex-shrink-0" />
                <span className="truncate max-w-[120px]">{file.name}</span>
                <span className="text-text-secondary/50">{formatFileSize(file.size)}</span>
                <button
                  onClick={() => removeFile(i)}
                  className="p-0.5 rounded hover:bg-bg transition-colors cursor-pointer"
                >
                  <X size={10} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Input row */}
      <div className="flex items-center gap-2 bg-bg rounded-lg px-3 py-2 border border-border focus-within:border-[var(--accent)]"
        style={{ '--accent': accentColor } as React.CSSProperties}
      >
        <span className="text-xs font-mono font-medium whitespace-nowrap" style={{ color: accentColor }}>
          {prefix} &gt;
        </span>
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          onPaste={handlePaste}
          placeholder={disabled ? 'Generating... type /stop to cancel' : 'Type a command or message...'}
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none font-mono"
        />
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept={ACCEPTED_EXTENSIONS}
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="p-1.5 rounded-md hover:bg-surface-hover transition-colors cursor-pointer text-text-secondary hover:text-text-primary"
          title="Attach files"
        >
          <Paperclip size={14} />
        </button>
        <button
          onClick={handleSubmit}
          disabled={!value.trim() && pendingFiles.length === 0}
          className="p-1.5 rounded-md hover:bg-surface-hover transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-default"
        >
          <Send size={14} style={{ color: accentColor }} />
        </button>
      </div>
    </div>
  );
}
