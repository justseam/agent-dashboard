export interface SubAgent {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface Agent {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  subAgents?: SubAgent[];
}

export interface ChatMessage {
  id: string;
  agentId: string;
  subAgentId?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
}
