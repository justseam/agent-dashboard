import type { SubAgent } from '../types';
import { getIcon } from '../utils/icons';

interface SubAgentTabsProps {
  subAgents: SubAgent[];
  activeId?: string;
  onSelect: (id?: string) => void;
  agentColor: string;
}

export default function SubAgentTabs({ subAgents, activeId, onSelect, agentColor }: SubAgentTabsProps) {
  return (
    <div className="flex gap-1 overflow-x-auto px-1 py-1 bg-bg rounded-lg">
      <button
        onClick={() => onSelect(undefined)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
          !activeId
            ? 'bg-surface-hover text-text-primary'
            : 'text-text-secondary hover:text-text-primary hover:bg-surface'
        }`}
        style={!activeId ? { color: agentColor } : undefined}
      >
        General
      </button>
      {subAgents.map(sub => {
        const Icon = getIcon(sub.icon);
        const isActive = activeId === sub.id;
        return (
          <button
            key={sub.id}
            onClick={() => onSelect(sub.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
              isActive
                ? 'bg-surface-hover text-text-primary'
                : 'text-text-secondary hover:text-text-primary hover:bg-surface'
            }`}
            style={isActive ? { color: agentColor } : undefined}
          >
            <Icon size={12} />
            {sub.name}
          </button>
        );
      })}
    </div>
  );
}
