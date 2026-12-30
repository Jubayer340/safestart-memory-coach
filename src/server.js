import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { SafeStartAgent, publicMemory } from "./agent.js";

const root = fileURLToPath(new URL("../public/", import.meta.url));
const agent = new SafeStartAgent();
const port = Number(process.env.PORT || 4173);
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".svg": "image/svg+xml" };

function json(res, status, body) {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(body));
}
async function body(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64_000) throw new Error("Request too large");
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}
const safeId = (value, fallback) => /^[A-Za-z0-9._-]{1,64}$/.test(String(value || "")) ? String(value) : fallback;

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (url.pathname === "/api/health") return json(res, 200, { ok: true, app: "SafeStart Memory Coach", memory: "@future-agi/omega-memory", track: "Best agent that remembers" });
    if (url.pathname === "/api/chat" && req.method === "POST") {
      const input = await body(req);
      const result = await agent.chat({
        userId: safeId(input.userId, "demo-user"),
        sessionId: safeId(input.sessionId, "default"),
        message: String(input.message || "").slice(0, 4000)
      });
      return json(res, 200, result);
    }
    if (url.pathname === "/api/memory" && req.method === "GET") {
      const userId = safeId(url.searchParams.get("userId"), "demo-user");
      return json(res, 200, publicMemory(await agent.profile(userId)));
    }
    if (url.pathname === "/api/forget" && req.method === "POST") {
      const input = await body(req);
      const userId = safeId(input.userId, "demo-user");
      const result = await agent.forget(userId, String(input.request || "forget everything"));
      return json(res, 200, { deleted: result.deleted, verified: result.verified, memory: publicMemory(await agent.profile(userId)) });
    }
    if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });
    const requested = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const file = normalize(join(root, requested));
    if (!file.startsWith(root)) return json(res, 403, { error: "Forbidden" });
    const data = await readFile(file);
    res.writeHead(200, { "content-type": types[extname(file)] || "application/octet-stream", "cache-control": "no-cache" });
    res.end(data);
  } catch (error) {
    if (error?.code === "ENOENT") return json(res, 404, { error: "Not found" });
    console.error(error);
    return json(res, 500, { error: "SafeStart could not complete that request." });
  }
});

server.listen(port, () => console.log(`SafeStart Memory Coach running at http://localhost:${port}`));
