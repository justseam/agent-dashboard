import { useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Trash2, Upload } from 'lucide-react';
import { useAgents } from '../context/AgentContext';
import { getIcon } from '../utils/icons';
import SubAgentTabs from '../components/SubAgentTabs';
import ChatInterface from '../components/ChatInterface';
import CommandInput from '../components/CommandInput';
import { sendMessage } from '../services/chatService';
import { formatToolDisplay } from '../utils/toolNames';
import type { FileAttachment, ToolActivity } from '../types';

export default function AgentView() {
  const { agentId } = useParams<{ agentId: string }>();
  const navigate = useNavigate();
  const { agents, removeAgent, addMessage, updateMessage, getMessages, clearMessages } = useAgents();
  const agent = agents.find(a => a.id === agentId);
  const [activeSubAgent, setActiveSubAgent] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const dragCounter = useRef(0);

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

  const handleSend = async (content: string, files?: File[]) => {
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

    // Build attachment metadata for display
    const attachments: FileAttachment[] | undefined = files?.map(file => ({
      name: file.name,
      type: file.type,
      size: file.size,
      url: file.type.startsWith('image/') ? URL.createObjectURL(file) : undefined,
    }));

    addMessage({
      agentId: agent.id,
      subAgentId: activeSubAgent,
      role: 'user',
      content,
      attachments,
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
    let activities: ToolActivity[] = [];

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
          onToolStart: (data) => {
            activities = [
              ...activities,
              {
                toolUseId: data.toolUseId,
                toolName: data.toolName,
                displayName: formatToolDisplay(data.toolName, data.input),
                input: data.input,
                status: 'running',
                startedAt: Date.now(),
              },
            ];
            updateMessage(assistantMsg.id, { toolActivities: [...activities] });
          },
          onToolProgress: (data) => {
            const idx = activities.findIndex(a => a.toolUseId === data.toolUseId);
            if (idx !== -1) {
              activities[idx] = { ...activities[idx], elapsedSeconds: data.elapsedSeconds };
              updateMessage(assistantMsg.id, { toolActivities: [...activities] });
            }
          },
          onToolSummary: (data) => {
            const ids = new Set(data.toolUseIds);
            activities = activities.map(a =>
              ids.has(a.toolUseId) ? { ...a, status: 'done' as const, summary: data.summary } : a,
            );
            updateMessage(assistantMsg.id, { toolActivities: [...activities] });
          },
          onResult: (data) => {
            if (data.text && !accumulated) {
              accumulated = data.text;
            }
            // Mark any remaining running tools as done
            activities = activities.map(a =>
              a.status === 'running' ? { ...a, status: 'done' as const } : a,
            );
            updateMessage(assistantMsg.id, {
              content: accumulated || data.text || '(No response)',
              isStreaming: false,
              toolActivities: activities.length > 0 ? [...activities] : undefined,
            });
          },
          onError: (message) => {
            activities = activities.map(a =>
              a.status === 'running' ? { ...a, status: 'done' as const } : a,
            );
            updateMessage(assistantMsg.id, {
              content: accumulated || `Error: ${message}`,
              isStreaming: false,
              toolActivities: activities.length > 0 ? [...activities] : undefined,
            });
          },
          onSessionId: () => {},
        },
        abortController.signal,
        files,
      );
    } catch (err: unknown) {
      activities = activities.map(a =>
        a.status === 'running' ? { ...a, status: 'done' as const } : a,
      );
      if (err instanceof DOMException && err.name === 'AbortError') {
        updateMessage(assistantMsg.id, {
          content: accumulated || '(Cancelled)',
          isStreaming: false,
          toolActivities: activities.length > 0 ? [...activities] : undefined,
        });
      } else {
        const errMsg = err instanceof Error ? err.message : 'Unknown error';
        updateMessage(assistantMsg.id, {
          content: accumulated || `Error: ${errMsg}`,
          isStreaming: false,
          toolActivities: activities.length > 0 ? [...activities] : undefined,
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

  // Drag-and-drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current++;
    if (e.dataTransfer.types.includes('Files')) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current--;
    if (dragCounter.current === 0) {
      setIsDragOver(false);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    dragCounter.current = 0;
    setIsDragOver(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      setPendingFiles(prev => [...prev, ...droppedFiles]);
    }
  }, []);

  return (
    <div
      className="flex-1 flex flex-col h-full min-h-0 relative"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Drag overlay */}
      {isDragOver && (
        <div className="absolute inset-0 z-50 bg-bg/80 backdrop-blur-sm border-2 border-dashed rounded-lg flex items-center justify-center pointer-events-none"
          style={{ borderColor: agent.color }}
        >
          <div className="text-center">
            <Upload size={32} style={{ color: agent.color }} className="mx-auto mb-2" />
            <p className="text-sm font-medium text-text-primary">Drop files here</p>
            <p className="text-xs text-text-secondary mt-1">Images, PDFs, docs, code files</p>
          </div>
        </div>
      )}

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
      <CommandInput
        prefix={prefix}
        onSubmit={handleSend}
        accentColor={agent.color}
        disabled={isLoading}
        pendingFiles={pendingFiles}
        onFilesChange={setPendingFiles}
      />
    </div>
  );
}
