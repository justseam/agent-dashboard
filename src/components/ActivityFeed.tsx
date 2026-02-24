import { useState, useRef, useEffect } from 'react';
import { ChevronDown, ChevronRight, Check, Loader2 } from 'lucide-react';
import type { ToolActivity } from '../types';
import { getToolIcon } from '../utils/toolNames';

interface ActivityFeedProps {
  activities: ToolActivity[];
  isStreaming: boolean;
}

function ActivityItem({ activity }: { activity: ToolActivity }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = getToolIcon(activity.toolName);
  const isRunning = activity.status === 'running';
  const hasInput = activity.input && Object.keys(activity.input).length > 0;

  return (
    <div>
      <button
        onClick={() => hasInput && setExpanded(!expanded)}
        className={`w-full flex items-center gap-2 py-1 px-1.5 rounded text-xs hover:bg-white/5 transition-colors text-left ${hasInput ? 'cursor-pointer' : 'cursor-default'}`}
      >
        {isRunning ? (
          <Loader2 size={12} className="text-blue-400 animate-spin flex-shrink-0" />
        ) : (
          <Check size={12} className="text-emerald-400 flex-shrink-0" />
        )}
        <Icon size={12} className="text-text-secondary flex-shrink-0" />
        <span className="truncate text-text-secondary">{activity.displayName}</span>
        {activity.elapsedSeconds != null && activity.elapsedSeconds > 0 && (
          <span className="ml-auto text-[10px] text-text-secondary/50 flex-shrink-0 tabular-nums">
            {activity.elapsedSeconds}s
          </span>
        )}
        {hasInput && (
          <span className="flex-shrink-0 text-text-secondary/40">
            {expanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
          </span>
        )}
      </button>
      {expanded && hasInput && (
        <pre className="ml-7 mt-0.5 mb-1 px-2 py-1.5 rounded bg-black/30 text-[10px] text-text-secondary/70 overflow-x-auto max-h-32 overflow-y-auto leading-relaxed">
          {JSON.stringify(activity.input, null, 2)}
        </pre>
      )}
    </div>
  );
}

export default function ActivityFeed({ activities, isStreaming }: ActivityFeedProps) {
  // Track whether the user has manually toggled the collapsed state
  const userToggledRef = useRef(false);
  const [collapsed, setCollapsed] = useState(false);

  const runningCount = activities.filter(a => a.status === 'running').length;
  const doneCount = activities.filter(a => a.status === 'done').length;

  // Auto-collapse when streaming finishes (all done), unless user manually toggled
  const prevStreamingRef = useRef(isStreaming);
  useEffect(() => {
    if (prevStreamingRef.current && !isStreaming && !userToggledRef.current) {
      setCollapsed(true);
    }
    prevStreamingRef.current = isStreaming;
  }, [isStreaming]);

  if (activities.length === 0) return null;

  const headerText = runningCount > 0
    ? `${runningCount} tool${runningCount !== 1 ? 's' : ''} running`
    : `${doneCount} tool${doneCount !== 1 ? 's' : ''} used`;

  return (
    <div className="my-1.5 rounded-md border border-border/50 bg-black/20 overflow-hidden">
      <button
        onClick={() => {
          userToggledRef.current = true;
          setCollapsed(c => !c);
        }}
        className="w-full flex items-center gap-2 px-2.5 py-1.5 text-[11px] text-text-secondary hover:bg-white/5 transition-colors cursor-pointer"
      >
        {runningCount > 0 ? (
          <Loader2 size={11} className="text-blue-400 animate-spin" />
        ) : (
          <Check size={11} className="text-emerald-400" />
        )}
        <span>{headerText}</span>
        <span className="ml-auto">
          {collapsed ? <ChevronRight size={11} /> : <ChevronDown size={11} />}
        </span>
      </button>
      {!collapsed && (
        <div className="px-1.5 pb-1.5">
          {activities.map(a => (
            <ActivityItem key={a.toolUseId} activity={a} />
          ))}
        </div>
      )}
    </div>
  );
}
