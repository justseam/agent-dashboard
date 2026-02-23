import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const SESSION_FILE = join(__dirname, "sessions.json");

type SessionMap = Record<string, string>;

function load(): SessionMap {
  if (!existsSync(SESSION_FILE)) return {};
  try {
    return JSON.parse(readFileSync(SESSION_FILE, "utf-8"));
  } catch {
    return {};
  }
}

function save(map: SessionMap): void {
  writeFileSync(SESSION_FILE, JSON.stringify(map, null, 2));
}

export function getSessionId(agentId: string, subAgentId?: string): string | undefined {
  const key = subAgentId ? `${agentId}/${subAgentId}` : agentId;
  return load()[key];
}

export function setSessionId(agentId: string, subAgentId: string | undefined, sessionId: string): void {
  const key = subAgentId ? `${agentId}/${subAgentId}` : agentId;
  const map = load();
  map[key] = sessionId;
  save(map);
}

export function clearSession(agentId: string, subAgentId?: string): void {
  const key = subAgentId ? `${agentId}/${subAgentId}` : agentId;
  const map = load();
  delete map[key];
  save(map);
}
