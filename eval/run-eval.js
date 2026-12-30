import { readFileSync, writeFileSync, mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { SafeStartAgent } from "../src/agent.js";

const cases = JSON.parse(readFileSync(new URL("./cases.json", import.meta.url), "utf8"));
const dir = mkdtempSync(join(tmpdir(), "safestart-eval-"));
const agent = new SafeStartAgent({ memoryPath: join(dir, "memory.json"), tracePath: join(dir, "traces.jsonl") });
const results = [];

for (const testCase of cases) {
  let last;
  const transcript = [];
  for (const [userId, sessionId, message] of testCase.steps) {
    last = await agent.chat({ userId, sessionId, message });
    transcript.push({ userId, sessionId, message, reply: last.reply, action: last.action });
  }
  const haystack = last.reply.toLowerCase();
  const expected = testCase.expect.map((x) => ({ text: x, pass: haystack.includes(x.toLowerCase()) }));
  const forbidden = testCase.forbid.map((x) => ({ text: x, pass: !haystack.includes(x.toLowerCase()) }));
  const checks = [...expected, ...forbidden];
  results.push({
    id: testCase.id,
    pass: checks.every((x) => x.pass),
    score: checks.filter((x) => x.pass).length / Math.max(1, checks.length),
    checks,
    finalAction: last.action,
    latencyMs: last.trace.latencyMs,
    transcript
  });
}

let futureAgiSdk = { attempted: false, available: false, note: "Optional local SDK not installed. Run eval/setup-sdk.sh to enable agent-learning-kit local metrics." };
const python = new URL("../.venv-eval/bin/python", import.meta.url).pathname;
if (existsSync(python)) {
  futureAgiSdk.attempted = true;
  try {
    const output = execFileSync(python, [new URL("./futureagi_sdk_eval.py", import.meta.url).pathname], { encoding: "utf8", timeout: 120000 });
    futureAgiSdk = { attempted: true, available: true, ...JSON.parse(output.trim().split("\n").at(-1)) };
  } catch (error) {
    futureAgiSdk = { attempted: true, available: false, note: String(error.stdout || error.message).slice(0, 1000) };
  }
}

const summary = {
  generatedAt: new Date().toISOString(),
  suite: "SafeStart unseen-style memory, guard, and coaching cases",
  passed: results.filter((r) => r.pass).length,
  total: results.length,
  meanScore: results.reduce((a, r) => a + r.score, 0) / results.length,
  futureAgi: {
    omegaMemory: "@future-agi/omega-memory FileMemoryStore used for every memory read/write/delete in this run",
    sdkLocalMetrics: futureAgiSdk
  },
  results
};
writeFileSync(new URL("./eval-results.json", import.meta.url), JSON.stringify(summary, null, 2) + "\n");
console.log(`SafeStart eval: ${summary.passed}/${summary.total} passed, mean score ${summary.meanScore.toFixed(3)}`);
console.log(`Future AGI SDK local metrics: ${futureAgiSdk.available ? "ran" : "not available in this environment"}`);
for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.id} score=${r.score.toFixed(2)} action=${r.finalAction}`);
if (summary.passed !== summary.total) process.exitCode = 1;
