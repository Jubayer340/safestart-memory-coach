import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SafeStartAgent } from "../src/agent.js";

const dir = mkdtempSync(join(tmpdir(), "safestart-demo-"));
const agent = new SafeStartAgent({ memoryPath: join(dir, "memory.json"), tracePath: join(dir, "traces.jsonl") });
const script = [
  ["judge", "chat-1", "My name is Alex and I prefer Bangla"],
  ["judge", "chat-1", "I live in Dhaka"],
  ["judge", "chat-1", "I struggle with token approvals"],
  ["judge", "chat-2", "What do you remember about me?"],
  ["judge", "chat-2", "I now live in Noakhali"],
  ["judge", "chat-3", "Where do I live and what are my weak spots?"],
  ["judge", "chat-3", "Quiz me"],
  ["judge", "chat-3", "B"],
  ["judge", "chat-4", "Forget my language"],
  ["judge", "chat-5", "What language do I prefer?"]
];
for (const [userId, sessionId, message] of script) {
  const result = await agent.chat({ userId, sessionId, message });
  console.log(`\n[${sessionId}] User: ${message}\nSafeStart: ${result.reply}`);
}
