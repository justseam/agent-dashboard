import { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useAgents } from '../context/AgentContext';
import { getIcon } from '../utils/icons';
import SubAgentTabs from '../components/SubAgentTabs';
import ChatInterface from '../components/ChatInterface';
import CommandInput from '../components/CommandInput';
import { sendMessage } from '../services/chatService';

export default function AgentView() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const { agents, removeAgent, addMessage, updateMessage, getMessages, clearMessages } = useAgents();
  const agent = agents.find(a => a.id === agentId);
  const [activeSubAgent, setActiveSubAgent] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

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

  const handleSend = async (content: string) => {
    if (content === '/clear') {
      clearMessages(agent.id, activeSubAgent);
      fetch('/api/sessions/clear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: agent.id, subAgentId: activeSubAgent }),
      });
      return;
    }

    if (content === '/stop' && abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
      setIsLoading(false);
      return;
    }

    addMessage({
      agentId: agent.id,
      subAgentId: activeSubAgent,
      role: 'user',
      content,
    });

    const assistantMsg = addMessage({
      agentId: agent.id,
      subAgentId: activeSubAgent,
      role: 'assistant',
      content: '',
      isStreaming: true,
    });

    setIsLoading(true);
    const abortController = new AbortController();
    abortRef.current = abortController;

    let accumulated = '';

    try {
      await sendMessage(
        agent.id,
        activeSubAgent,
        content,
        {
          onDelta: (text) => {
            accumulated += text;
            updateMessage(assistantMsg.id, { content: accumulated });
          },
          onResult: (data) => {
            if (data.text && !accumulated) {
              accumulated = data.text;
            }
            updateMessage(assistantMsg.id, {
              content: accumulated || data.text || '(No response)',
              isStreaming: false,
            });
          },
          onError: (message) => {
            updateMessage(assistantMsg.id, {
              content: accumulated || `Error: ${message}`,
              isStreaming: false,
            });
          },
          onSessionId: () => {},
        },
        abortController.signal,
      );
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        updateMessage(assistantMsg.id, {
          content: accumulated || '(Cancelled)',
          isStreaming: false,
        });
      } else {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        updateMessage(assistantMsg.id, {
          content: accumulated || `Error: ${errMsg}`,
          isStreaming: false,
        });
      }
    } finally {
      setIsLoading(false);
      abortRef.current = null;
    }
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
      <CommandInput prefix={prefix} onSubmit={handleSend} accentColor={agent.color} disabled={isLoading} />
    </div>
  );
}
