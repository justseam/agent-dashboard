interface ChatStreamCallbacks {
  onDelta: (text: string) => void;
  onResult: (data: { subtype: string; text?: string; costUsd?: number; durationMs?: number }) => void;
  onError: (message: string) => void;
  onSessionId: (sessionId: string) => void;
}

export async function sendMessage(
  agentId: string,
  subAgentId: string | undefined,
  message: string,
  callbacks: ChatStreamCallbacks,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agentId, subAgentId, message }),
    signal,
  });

  if (!response.ok) {
    const errorBody = await response.text();
    callbacks.onError(`Server error ${response.status}: ${errorBody}`);
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) {
    callbacks.onError("No response body");
    return;
  }

  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";

    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      const payload = line.slice(6).trim();

      if (payload === "[DONE]") return;

      try {
        const data = JSON.parse(payload);
        switch (data.type) {
          case "delta":
            callbacks.onDelta(data.text);
            break;
          case "result":
            callbacks.onResult(data);
            break;
          case "error":
            callbacks.onError(data.message);
            break;
          case "session":
            callbacks.onSessionId(data.sessionId);
            break;
        }
      } catch {
        // skip malformed lines
      }
    }
  }
}
