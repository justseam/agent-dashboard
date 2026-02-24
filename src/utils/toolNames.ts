import {
  FileText,
  Terminal,
  Search,
  Pencil,
  FilePlus,
  Globe,
  FolderSearch,
  MessageSquare,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

/** Map tool names to Lucide icons */
export function getToolIcon(toolName: string): LucideIcon {
  const lower = toolName.toLowerCase();

  if (lower === 'read' || lower === 'readfile') return FileText;
  if (lower === 'bash' || lower === 'execute_command') return Terminal;
  if (lower === 'grep' || lower === 'search' || lower === 'websearch') return Search;
  if (lower === 'glob') return FolderSearch;
  if (lower === 'edit' || lower === 'editfile' || lower === 'notebookedit') return Pencil;
  if (lower === 'write' || lower === 'writefile') return FilePlus;
  if (lower === 'webfetch') return Globe;
  if (lower === 'askuserquestion') return MessageSquare;

  // MCP tools
  if (lower.startsWith('mcp__')) return Wrench;

  return Wrench;
}

/** Truncate a string with ellipsis, keeping the tail for file paths */
function truncPath(p: string, maxLen = 40): string {
  if (p.length <= maxLen) return p;
  return '...' + p.slice(-(maxLen - 3));
}

/** Generate a human-readable display name from tool name + input */
export function formatToolDisplay(toolName: string, input?: Record<string, unknown>): string {
  const lower = toolName.toLowerCase();

  // File reads
  if (lower === 'read' || lower === 'readfile') {
    const fp = input?.file_path ?? input?.path;
    return fp ? `Reading ${truncPath(String(fp))}` : 'Reading file';
  }

  // Bash/command
  if (lower === 'bash' || lower === 'execute_command') {
    const cmd = input?.command ?? input?.cmd;
    if (cmd) {
      const short = String(cmd).split('\n')[0].slice(0, 60);
      return `Running ${short}${String(cmd).length > 60 ? '...' : ''}`;
    }
    return 'Running command';
  }

  // Search / grep
  if (lower === 'grep') {
    const pattern = input?.pattern ?? input?.query;
    return pattern ? `Searching for '${String(pattern).slice(0, 40)}'` : 'Searching files';
  }

  // Glob
  if (lower === 'glob') {
    const pattern = input?.pattern;
    return pattern ? `Finding ${String(pattern).slice(0, 40)}` : 'Finding files';
  }

  // Edit
  if (lower === 'edit' || lower === 'editfile') {
    const fp = input?.file_path ?? input?.path;
    return fp ? `Editing ${truncPath(String(fp))}` : 'Editing file';
  }

  // Write
  if (lower === 'write' || lower === 'writefile') {
    const fp = input?.file_path ?? input?.path;
    return fp ? `Writing ${truncPath(String(fp))}` : 'Writing file';
  }

  // Web search
  if (lower === 'websearch') {
    const q = input?.query;
    return q ? `Searching web: '${String(q).slice(0, 40)}'` : 'Searching web';
  }

  // Web fetch
  if (lower === 'webfetch') {
    const url = input?.url;
    return url ? `Fetching ${String(url).slice(0, 50)}` : 'Fetching URL';
  }

  // Task (sub-agent)
  if (lower === 'task') {
    const desc = input?.description;
    return desc ? `Task: ${String(desc).slice(0, 50)}` : 'Running sub-agent';
  }

  // MCP tools: mcp__wordpress__wp_list_posts → "Wordpress: wp list posts"
  if (lower.startsWith('mcp__')) {
    const parts = toolName.split('__');
    if (parts.length >= 3) {
      const server = parts[1].charAt(0).toUpperCase() + parts[1].slice(1);
      const method = parts.slice(2).join(' ').replace(/_/g, ' ');
      return `${server}: ${method}`;
    }
  }

  // Fallback: humanize the tool name
  return toolName.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()).trim();
}
