import { NavLink } from 'react-router-dom';
import { Plus, Terminal, X, Menu } from 'lucide-react';
import { useState } from 'react';
import { useAgents } from '../context/AgentContext';
import { getIcon } from '../utils/icons';

export default function AgentSidebar({ onAddAgent }: { onAddAgent: () => void }) {
  const { agents } = useAgents();
  const [mobileOpen, setMobileOpen] = useState(false);

  const sidebar = (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <Terminal size={16} className="text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold text-text-primary tracking-tight">Agent Dashboard</h1>
          <p className="text-[10px] text-text-secondary">Command Center</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-3">
        <NavLink
          to="/"
          end
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-1 ${
              isActive
                ? 'bg-surface-hover text-text-primary'
                : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
            }`
          }
        >
          <Terminal size={16} />
          <span className="font-medium">Dashboard</span>
        </NavLink>

        <div className="px-3 pt-4 pb-2">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-text-secondary">Agents</span>
        </div>

        {agents.map(agent => {
          const Icon = getIcon(agent.icon);
          return (
            <NavLink
              key={agent.id}
              to={`/agent/${agent.id}`}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors mb-0.5 ${
                  isActive
                    ? 'bg-surface-hover text-text-primary'
                    : 'text-text-secondary hover:bg-surface-hover hover:text-text-primary'
                }`
              }
            >
              <Icon size={16} style={{ color: agent.color }} />
              <span className="font-medium truncate">{agent.name}</span>
              {agent.subAgents && agent.subAgents.length > 0 && (
                <span className="ml-auto text-[10px] bg-border rounded-full px-1.5 py-0.5 text-text-secondary">
                  {agent.subAgents.length}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Add Agent button */}
      <div className="p-3 border-t border-border">
        <button
          onClick={onAddAgent}
          className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary bg-surface hover:bg-surface-hover border border-border transition-colors cursor-pointer"
        >
          <Plus size={16} />
          Add Agent
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-surface border border-border text-text-primary cursor-pointer"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/60 z-30"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:static z-40 top-0 left-0 h-full w-64 bg-surface border-r border-border transition-transform duration-200 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {sidebar}
      </aside>
    </>
  );
}
