import "dotenv/config";
import express from "express";
import cors from "cors";
import { query } from "@anthropic-ai/claude-agent-sdk";
import { getAgentConfig } from "./agentConfigs.js";
import { getSessionId, setSessionId, clearSession } from "./sessionStore.js";

// Verify API key loaded
if (!process.env.ANTHROPIC_API_KEY) {
  console.error("ERROR: ANTHROPIC_API_KEY not set. Check server/.env file.");
  process.exit(1);
}
console.log("API key loaded.");

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/chat", async (req: express.Request, res: express.Response) => {
  const { agentId, subAgentId, message } = req.body;

  if (!agentId || !message) {
    res.status(400).json({ error: "agentId and message are required" });
    return;
  }

  if (message === "/clear") {
    clearSession(agentId, subAgentId);
    res.json({ cleared: true });
    return;
  }

  // SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  const config = getAgentConfig(agentId, subAgentId);
  const existingSessionId = getSessionId(agentId, subAgentId);

  const abortController = new AbortController();
  // Use the response's close event (fires when client disconnects)
  res.on("close", () => {
    if (!res.writableEnded) {
      abortController.abort();
    }
  });

  try {
    const options: Record<string, unknown> = {
      systemPrompt: config.systemPrompt,
      cwd: config.cwd,
      allowedTools: config.allowedTools,
      maxTurns: config.maxTurns,
      includePartialMessages: true,
      abortController,
      permissionMode: "bypassPermissions",
      env: { ...process.env, CLAUDECODE: "" },
    };

    if (config.maxBudgetUsd) {
      options.maxBudgetUsd = config.maxBudgetUsd;
    }

    if (existingSessionId) {
      options.resume = existingSessionId;
    }

    for await (const msg of query({
      prompt: message,
      options: options as any,
    })) {
      const m = msg as any;

      if (m.type === "system" && m.subtype === "init") {
        setSessionId(agentId, subAgentId, m.session_id);
        res.write(`data: ${JSON.stringify({ type: "session", sessionId: m.session_id })}\n\n`);
        continue;
      }

      // Skip assistant messages (text already streamed via stream_event deltas)
      if (m.type === "assistant") continue;

      // Handle raw stream events (partial messages)
      if (m.type === "stream_event") {
        const event = m.event;
        if (event?.type === "content_block_delta" && event.delta?.type === "text_delta") {
          res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
        }
        continue;
      }

      if (m.type === "result") {
        res.write(`data: ${JSON.stringify({
          type: "result",
          subtype: m.subtype,
          text: m.subtype === "success" ? m.result : undefined,
          costUsd: m.total_cost_usd,
          durationMs: m.duration_ms,
          numTurns: m.num_turns,
        })}\n\n`);
        res.write(`data: [DONE]\n\n`);
        continue;
      }
    }
  } catch (err: unknown) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error("Query error:", errMsg);
    if (abortController.signal.aborted && !errMsg) {
      res.write(`data: ${JSON.stringify({ type: "result", subtype: "aborted" })}\n\n`);
    } else {
      res.write(`data: ${JSON.stringify({ type: "error", message: errMsg })}\n\n`);
    }
    res.write(`data: [DONE]\n\n`);
  } finally {
    res.end();
  }
});

app.post("/api/sessions/clear", (req: express.Request, res: express.Response) => {
  const { agentId, subAgentId } = req.body;
  clearSession(agentId, subAgentId);
  res.json({ cleared: true });
});

const PORT = parseInt(process.env.PORT || "3001", 10);
app.listen(PORT, () => {
  console.log(`Agent dashboard server running on http://localhost:${PORT}`);
});
