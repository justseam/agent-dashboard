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

export interface FileAttachment {
  name: string;
  type: string;
  size: number;
  url?: string; // object URL for image preview
}

export type ToolActivityStatus = 'running' | 'done';

export interface ToolActivity {
  toolUseId: string;
  toolName: string;
  displayName: string;
  input?: Record<string, unknown>;
  status: ToolActivityStatus;
  startedAt: number;
  elapsedSeconds?: number;
  summary?: string;
}

export interface ChatMessage {
  id: string;
  agentId: string;
  subAgentId?: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  isStreaming?: boolean;
  attachments?: FileAttachment[];
  toolActivities?: ToolActivity[];
}
