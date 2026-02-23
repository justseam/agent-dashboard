import { Activity, Bot } from 'lucide-react';
import { useAgents } from '../context/AgentContext';
import AgentCard from '../components/AgentCard';

export default function Dashboard() {
  const { agents, messages } = useAgents();

  const totalSubAgents = agents.reduce((sum, a) => sum + (a.subAgents?.length || 0), 0);
  const recentMessages = messages
    .slice(-5)
    .reverse()
    .map(m => {
      const agent = agents.find(a => a.id === m.agentId);
      return { ...m, agentName: agent?.name || m.agentId };
    });

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-extrabold text-text-primary mb-1">Dashboard</h1>
        <p className="text-sm text-text-secondary">Manage your AI agents and workflows</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-8">
        <div className="bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bot size={14} className="text-text-secondary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">Agents</span>
          </div>
          <span className="text-2xl font-extrabold text-text-primary">{agents.length}</span>
        </div>
        <div className="bg-surface border border-border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-text-secondary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">Sub-Agents</span>
          </div>
          <span className="text-2xl font-extrabold text-text-primary">{totalSubAgents}</span>
        </div>
        <div className="bg-surface border border-border rounded-lg p-4 col-span-2 md:col-span-1">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-text-secondary" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">Messages</span>
          </div>
          <span className="text-2xl font-extrabold text-text-primary">{messages.length}</span>
        </div>
      </div>

      {/* Agent Grid */}
      <div className="mb-8">
        <h2 className="text-sm font-bold text-text-primary mb-4">Your Agents</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {agents.map(agent => (
            <AgentCard key={agent.id} agent={agent} />
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      {recentMessages.length > 0 && (
        <div>
          <h2 className="text-sm font-bold text-text-primary mb-4">Recent Activity</h2>
          <div className="space-y-1.5">
            {recentMessages.map(m => (
              <div key={m.id} className="flex items-center gap-3 bg-surface border border-border rounded-lg px-4 py-2.5">
                <span
                  className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${agents.find(a => a.id === m.agentId)?.color || '#3b82f6'}18`,
                    color: agents.find(a => a.id === m.agentId)?.color || '#3b82f6',
                  }}
                >
                  {m.agentName}
                </span>
                <span className="text-xs text-text-primary truncate flex-1">{m.content}</span>
                <span className="text-[10px] text-text-secondary whitespace-nowrap">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
