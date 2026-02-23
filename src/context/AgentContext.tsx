import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Agent, ChatMessage } from '../types';
import { defaultAgents } from '../data/defaultAgents';

interface AgentContextType {
  agents: Agent[];
  addAgent: (agent: Agent) => void;
  removeAgent: (id: string) => void;
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => ChatMessage;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  getMessages: (agentId: string, subAgentId?: string) => ChatMessage[];
  clearMessages: (agentId: string, subAgentId?: string) => void;
}

const AgentContext = createContext<AgentContextType | null>(null);

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch {
    return fallback;
  }
}

export function AgentProvider({ children }: { children: ReactNode }) {
  const [agents, setAgents] = useState<Agent[]>(() =>
    loadFromStorage('agents', defaultAgents)
  );
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    loadFromStorage('messages', [])
  );

  useEffect(() => {
    localStorage.setItem('agents', JSON.stringify(agents));
  }, [agents]);

  useEffect(() => {
    localStorage.setItem('messages', JSON.stringify(messages));
  }, [messages]);

  const addAgent = useCallback((agent: Agent) => {
    setAgents(prev => [...prev, agent]);
  }, []);

  const removeAgent = useCallback((id: string) => {
    setAgents(prev => prev.filter(a => a.id !== id));
    setMessages(prev => prev.filter(m => m.agentId !== id));
  }, []);

  const addMessage = useCallback((msg: Omit<ChatMessage, 'id' | 'timestamp'>): ChatMessage => {
    const message: ChatMessage = {
      ...msg,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, message]);
    return message;
  }, []);

  const updateMessage = useCallback((id: string, updates: Partial<ChatMessage>) => {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  }, []);

  const getMessages = useCallback((agentId: string, subAgentId?: string) => {
    return messages.filter(m =>
      m.agentId === agentId && (subAgentId ? m.subAgentId === subAgentId : !m.subAgentId)
    );
  }, [messages]);

  const clearMessages = useCallback((agentId: string, subAgentId?: string) => {
    setMessages(prev => prev.filter(m =>
      !(m.agentId === agentId && (subAgentId ? m.subAgentId === subAgentId : !m.subAgentId))
    ));
  }, []);

  return (
    <AgentContext.Provider value={{ agents, addAgent, removeAgent, messages, addMessage, updateMessage, getMessages, clearMessages }}>
      {children}
    </AgentContext.Provider>
  );
}

export function useAgents() {
  const ctx = useContext(AgentContext);
  if (!ctx) throw new Error('useAgents must be used within AgentProvider');
  return ctx;
}
