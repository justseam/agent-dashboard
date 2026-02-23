import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Agent } from '../types';
import { getIcon } from '../utils/icons';

export default function AgentCard({ agent }: { agent: Agent }) {
  const navigate = useNavigate();
  const Icon = getIcon(agent.icon);

  return (
    <button
      onClick={() => navigate(`/agent/${agent.id}`)}
      className="group relative w-full text-left p-5 rounded-xl bg-surface border border-border hover:border-transparent transition-all duration-200 cursor-pointer overflow-hidden"
    >
      {/* Glow effect */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl"
        style={{
          background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${agent.color}12, transparent 40%)`,
          border: `1px solid ${agent.color}30`,
        }}
      />
      <div
        className="absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-xl pointer-events-none"
        style={{ boxShadow: `0 0 20px ${agent.color}15, inset 0 0 20px ${agent.color}08` }}
      />

      <div className="relative z-10">
        {/* Icon + Title */}
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${agent.color}18` }}
          >
            <Icon size={20} style={{ color: agent.color }} />
          </div>
          <ChevronRight
            size={16}
            className="text-text-secondary group-hover:text-text-primary group-hover:translate-x-0.5 transition-all mt-1"
          />
        </div>

        <h3 className="text-sm font-bold text-text-primary mb-1">{agent.name}</h3>
        <p className="text-xs text-text-secondary leading-relaxed mb-3">{agent.description}</p>

        {/* Sub-agents */}
        {agent.subAgents && agent.subAgents.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {agent.subAgents.map(sub => (
              <span
                key={sub.id}
                className="text-[10px] px-2 py-0.5 rounded-full border border-border text-text-secondary"
              >
                {sub.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}
