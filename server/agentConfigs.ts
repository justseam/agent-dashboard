interface AgentConfig {
  systemPrompt: string | { type: "preset"; preset: "claude_code"; append: string };
  cwd: string;
  allowedTools?: string[];
  maxTurns?: number;
  maxBudgetUsd?: number;
}

const configs: Record<string, AgentConfig> = {
  websites: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: "You are a web development assistant focused on managing and developing GitHub website projects. You help with HTML, CSS, JavaScript, React, and deployment workflows.",
    },
    cwd: "/Users/jseamans",
    allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
    maxTurns: 30,
  },

  infoimage: {
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: "You are an InfoIMAGE business operations assistant. InfoIMAGE is a company focused on customer communications management. Help with general InfoIMAGE operations tasks.",
    },
    cwd: "/Users/jseamans",
    allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
    maxTurns: 30,
  },

  "infoimage/seo-articles": {
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: "You are an SEO and article writing specialist for InfoIMAGE. You help with SEO optimization, article writing, keyword research, and managing WordPress content for the InfoIMAGE website. Articles must be created under the News custom post type (/wp-json/wp/v2/news), NOT as regular posts.",
    },
    cwd: "/Users/jseamans/projects/wp-agent",
    allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
    maxTurns: 30,
  },

  "infoimage/marketing-branding": {
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: "You are a marketing and branding specialist for InfoIMAGE. You help with marketing content, brand assets, campaigns, sales sheets, and design system work. Primary Blue: #2463D0, Dark Navy: #242F42, Deep Blue: #2E446B, Product Teal: #0EA5E9. Font: Inter (weights 300-800).",
    },
    cwd: "/Users/jseamans/Desktop/InfoIMAGE-Sales-Sheets",
    allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
    maxTurns: 30,
  },

  "infoimage/ui-mockups": {
    systemPrompt: {
      type: "preset",
      preset: "claude_code",
      append: "You are a UI design and prototyping specialist for InfoIMAGE. You help with design mockups, UI prototypes, and Figma work. You understand the InfoIMAGE design system and can generate HTML/CSS mockups.",
    },
    cwd: "/Users/jseamans",
    allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
    maxTurns: 30,
  },
};

const defaultConfig: AgentConfig = {
  systemPrompt: {
    type: "preset",
    preset: "claude_code",
    append: "You are a helpful AI coding assistant.",
  },
  cwd: "/Users/jseamans",
  allowedTools: ["Read", "Glob", "Grep", "Bash", "Edit", "Write", "WebFetch", "WebSearch"],
  maxTurns: 30,
};

export function getAgentConfig(agentId: string, subAgentId?: string): AgentConfig {
  const key = subAgentId ? `${agentId}/${subAgentId}` : agentId;
  return configs[key] ?? defaultConfig;
}
