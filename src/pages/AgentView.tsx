import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useAgents } from '../context/AgentContext';
import { getIcon } from '../utils/icons';
import SubAgentTabs from '../components/SubAgentTabs';
import ChatInterface from '../components/ChatInterface';
import CommandInput from '../components/CommandInput';

export default function AgentView() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const { agents, removeAgent, addMessage, getMessages, clearMessages } = useAgents();
  const agent = agents.find(a => a.id === agentId);
  const [activeSubAgent, setActiveSubAgent] = useState<string | undefined>();

  if (!agent) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary text-sm mb-3">Agent not found</p>
          <button
            onClick={() => navigate('/')}
            className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const Icon = getIcon(agent.icon);
  const messages = getMessages(agent.id, activeSubAgent);

  const prefix = activeSubAgent
    ? `${agent.name.toLowerCase()}/${activeSubAgent}`
    : agent.name.toLowerCase();

  const handleSend = (content: string) => {
    if (content === '/clear') {
      clearMessages(agent.id, activeSubAgent);
      return;
    }

    addMessage({
      agentId: agent.id,
      subAgentId: activeSubAgent,
      role: 'user',
      content,
    });

    // Simulated response
    setTimeout(() => {
      addMessage({
        agentId: agent.id,
        subAgentId: activeSubAgent,
        role: 'assistant',
        content: `Received: "${content}"\n\nThis is a placeholder response. Connect to a real agent backend to get actual responses.`,
      });
    }, 500);
  };

  const handleDelete = () => {
    removeAgent(agent.id);
    navigate('/');
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0">
      {/* Top bar */}
      <div className="border-b border-border bg-surface px-5 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${agent.color}18` }}
            >
              <Icon size={16} style={{ color: agent.color }} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-text-primary">{agent.name}</h2>
              <p className="text-[10px] text-text-secondary">{agent.description}</p>
            </div>
          </div>
          <button
            onClick={handleDelete}
            className="p-2 rounded-lg hover:bg-surface-hover transition-colors text-text-secondary hover:text-red-400 cursor-pointer"
            title="Delete agent"
          >
            <Trash2 size={14} />
          </button>
        </div>

        {/* Sub-agent tabs */}
        {agent.subAgents && agent.subAgents.length > 0 && (
          <SubAgentTabs
            subAgents={agent.subAgents}
            activeId={activeSubAgent}
            onSelect={setActiveSubAgent}
            agentColor={agent.color}
          />
        )}
      </div>

      {/* Chat */}
      <ChatInterface messages={messages} accentColor={agent.color} />

      {/* Input */}
      <CommandInput prefix={prefix} onSubmit={handleSend} accentColor={agent.color} />
    </div>
  );
}
