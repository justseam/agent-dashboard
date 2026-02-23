import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

interface CommandInputProps {
  prefix: string;
  onSubmit: (value: string) => void;
  accentColor: string;
  disabled?: boolean;
}

export default function CommandInput({ prefix, onSubmit, accentColor, disabled }: CommandInputProps) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [prefix]);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (disabled && trimmed !== '/stop') return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <div className="border-t border-border bg-surface p-3">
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
          placeholder={disabled ? 'Generating... type /stop to cancel' : 'Type a command or message...'}
          className="flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-secondary outline-none font-mono"
        />
        <button
          onClick={handleSubmit}
          disabled={!value.trim()}
          className="p-1.5 rounded-md hover:bg-surface-hover transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-default"
        >
          <Send size={14} style={{ color: accentColor }} />
        </button>
      </div>
    </div>
  );
}
