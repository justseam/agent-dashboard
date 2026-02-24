import express from "express";
import cors from "cors";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import mammoth from "mammoth";
import { query } from "@anthropic-ai/claude-agent-sdk";
import { getAgentConfig } from "./agentConfigs.js";
import { getSessionId, setSessionId, clearSession } from "./sessionStore.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const safeName = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    cb(null, `${timestamp}-${safeName}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
});

const app = express();
app.use(cors());
app.use(express.json());

app.post("/api/chat", upload.array("files", 20), async (req: express.Request, res: express.Response) => {
  const { agentId, subAgentId, message } = req.body;

  const hasFiles = req.files && (req.files as Express.Multer.File[]).length > 0;
  if (!agentId || (!message && !hasFiles)) {
    res.status(400).json({ error: "agentId and message (or files) are required" });
    return;
  }

  if (message === "/clear") {
    clearSession(agentId, subAgentId);
    res.json({ cleared: true });
    return;
  }

  // Process uploaded files
  const uploadedFiles = (req.files as Express.Multer.File[]) || [];
  const filePaths: string[] = [];

  for (const file of uploadedFiles) {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".docx") {
      // Convert Word docs to text
      try {
        const result = await mammoth.extractRawText({ path: file.path });
        const txtPath = file.path.replace(/\.docx$/i, ".txt");
        fs.writeFileSync(txtPath, result.value);
        filePaths.push(txtPath);
      } catch (err) {
        console.error("mammoth conversion error:", err);
        filePaths.push(file.path); // Fall back to raw file
      }
    } else {
      filePaths.push(file.path);
    }
  }

  // Build prompt with file references
  let prompt = message || "";
  if (filePaths.length > 0) {
    const fileList = filePaths.join(", ");
    prompt = `[Attached files: ${fileList}]\n\n${prompt}`;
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
      env: (() => {
        const e = { ...process.env, CLAUDECODE: "" };
        delete e.ANTHROPIC_API_KEY; // Use subscription auth, not API billing
        return e;
      })(),
    };

    if (config.maxBudgetUsd) {
      options.maxBudgetUsd = config.maxBudgetUsd;
    }

    if (existingSessionId) {
      options.resume = existingSessionId;
    }

    // Track tool_use content blocks to accumulate input JSON fragments
    const toolBlocks = new Map<number, { id: string; name: string; inputJson: string }>();

    for await (const msg of query({
      prompt,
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

        // Text deltas → stream to client
        if (event?.type === "content_block_delta" && event.delta?.type === "text_delta") {
          res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
          continue;
        }

        // Tool use: content_block_start → register tool block
        if (event?.type === "content_block_start" && event.content_block?.type === "tool_use") {
          const idx = event.index as number;
          toolBlocks.set(idx, {
            id: event.content_block.id,
            name: event.content_block.name,
            inputJson: "",
          });
          continue;
        }

        // Tool use: accumulate input JSON deltas
        if (event?.type === "content_block_delta" && event.delta?.type === "input_json_delta") {
          const idx = event.index as number;
          const block = toolBlocks.get(idx);
          if (block) {
            block.inputJson += event.delta.partial_json;
          }
          continue;
        }

        // Tool use: content_block_stop → parse accumulated JSON, emit tool_start
        if (event?.type === "content_block_stop") {
          const idx = event.index as number;
          const block = toolBlocks.get(idx);
          if (block) {
            let parsedInput: Record<string, unknown> = {};
            try {
              parsedInput = JSON.parse(block.inputJson || "{}");
              // Truncate large string values to keep SSE payloads manageable
              for (const [k, v] of Object.entries(parsedInput)) {
                if (typeof v === "string" && v.length > 500) {
                  parsedInput[k] = v.slice(0, 500) + "...";
                }
              }
            } catch {
              // leave as empty object if JSON is malformed
            }
            res.write(`data: ${JSON.stringify({
              type: "tool_start",
              toolUseId: block.id,
              toolName: block.name,
              input: parsedInput,
            })}\n\n`);
            toolBlocks.delete(idx);
          }
          continue;
        }

        continue;
      }

      // Tool progress heartbeats from the SDK
      if (m.type === "tool_progress") {
        res.write(`data: ${JSON.stringify({
          type: "tool_progress",
          toolUseId: m.tool_use_id,
          toolName: m.tool_name,
          elapsedSeconds: m.elapsed_seconds,
        })}\n\n`);
        continue;
      }

      // Tool use summary from the SDK
      if (m.type === "tool_use_summary") {
        res.write(`data: ${JSON.stringify({
          type: "tool_summary",
          summary: m.summary,
          toolUseIds: m.tool_use_ids,
        })}\n\n`);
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

    // If resume failed (stale/expired session), clear it and retry without resume
    if (existingSessionId && errMsg.includes("session")) {
      console.log("Clearing stale session and retrying...");
      clearSession(agentId, subAgentId);
      delete options.resume;
      try {
        for await (const msg of query({ prompt, options: options as any })) {
          const m = msg as any;
          if (m.type === "system" && m.subtype === "init") {
            setSessionId(agentId, subAgentId, m.session_id);
            res.write(`data: ${JSON.stringify({ type: "session", sessionId: m.session_id })}\n\n`);
            continue;
          }
          if (m.type === "assistant") continue;
          if (m.type === "stream_event") {
            const event = m.event;
            if (event?.type === "content_block_delta" && event.delta?.type === "text_delta") {
              res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
            }
            continue;
          }
          if (m.type === "result") {
            res.write(`data: ${JSON.stringify({
              type: "result", subtype: m.subtype,
              text: m.subtype === "success" ? m.result : undefined,
              costUsd: m.total_cost_usd, durationMs: m.duration_ms, numTurns: m.num_turns,
            })}\n\n`);
            res.write(`data: [DONE]\n\n`);
            continue;
          }
        }
        return;
      } catch (retryErr: unknown) {
        const retryMsg = retryErr instanceof Error ? retryErr.message : String(retryErr);
        console.error("Retry also failed:", retryMsg);
        res.write(`data: ${JSON.stringify({ type: "error", message: retryMsg })}\n\n`);
        res.write(`data: [DONE]\n\n`);
        return;
      }
    }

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

// Global error handler — log details instead of returning opaque 500s
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("Unhandled server error:", err);
  if (!res.headersSent) {
    res.status(500).json({ error: err.message || "Internal server error" });
  }
});

const PORT = parseInt(process.env.PORT || "3001", 10);
app.listen(PORT, () => {
  console.log(`Agent dashboard server running on http://localhost:${PORT}`);
});
