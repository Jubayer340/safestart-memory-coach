import { FileMemoryStore, createMemoryRecord, verifiablyDeleteMemory } from "@future-agi/omega-memory";
import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";

export const TOPICS = {
  "seed phrase": {
    aliases: ["seed phrase", "seed", "mnemonic", "recovery phrase", "private key"],
    title: "Seed phrase and private key safety",
    lesson: [
      "Never type a seed phrase or private key into a website, form, chat, or support ticket.",
      "No real support team, mint, airdrop, or wallet verification needs it.",
      "Keep it offline, check the room for cameras, and use a separate test wallet for experiments."
    ],
    quiz: {
      q: "A support account asks for your 12 words to unlock a reward. What is safest?",
      options: ["Send only the first six words", "Refuse, leave, and report the account", "Send them in a private message"],
      answer: 1,
      why: "Anyone with the full phrase can control the wallet. Legitimate support never needs it."
    }
  },
  "phishing links": {
    aliases: ["phishing", "fake link", "scam link", "suspicious link", "fake website", "domain"],
    title: "Phishing link checks",
    lesson: [
      "Open projects from a saved bookmark or type the official domain yourself.",
      "Compare every letter of the domain and be suspicious of urgency, free mints, and wallet-connect popups you did not start.",
      "Search the project name plus scam or official site before connecting."
    ],
    quiz: {
      q: "A post says a free mint ends in two minutes and links to a lookalike domain. What first?",
      options: ["Connect a small wallet quickly", "Stop and verify the domain from an official source", "Ask the poster if it is real"],
      answer: 1,
      why: "Urgency is a pressure tactic. Independent domain verification comes before any connection."
    }
  },
  "token approvals": {
    aliases: ["approval", "approvals", "approve", "allowance", "contract permission", "revoke"],
    title: "Token approvals",
    lesson: [
      "Read which contract receives permission, which token, and whether the amount is unlimited.",
      "Prefer exact-amount approvals when the wallet offers them.",
      "Review and revoke old approvals from the official wallet or explorer tools you trust."
    ],
    quiz: {
      q: "A game asks for unlimited approval on your main token. What is safest?",
      options: ["Approve because games need it", "Reject or use an exact amount with a separate low-value wallet", "Approve and revoke next month"],
      answer: 1,
      why: "Unlimited approval can let a compromised contract move that token later."
    }
  },
  "nft mint": {
    aliases: ["nft", "mint", "minting", "collection", "floor price"],
    title: "NFT mint safety",
    lesson: [
      "Verify the collection contract from the official project channel, not a reply or direct message.",
      "Check mint price, supply, chain, and the exact contract before signing.",
      "Use a separate mint wallet with only the amount you can afford to lose."
    ],
    quiz: {
      q: "Two mint pages use the same art. Which proof matters most?",
      options: ["The page with more followers", "The contract address published by the official project", "The cheaper mint"],
      answer: 1,
      why: "Art and names are easy to copy. The official contract address is the stronger check."
    }
  },
  "airdrop claims": {
    aliases: ["airdrop", "claim", "reward claim", "free token"],
    title: "Airdrop claim safety",
    lesson: [
      "Real claims do not need a seed phrase or a payment to release rewards.",
      "Verify the claim domain and contract from official announcements.",
      "Be careful with surprise tokens and approval requests disguised as claims."
    ],
    quiz: {
      q: "A claim page asks you to pay a small fee to unlock a large airdrop. What is safest?",
      options: ["Pay from a new wallet", "Treat it as a scam until independently proven otherwise", "Pay if the countdown is real"],
      answer: 1,
      why: "Pay-to-unlock rewards are a common drain pattern."
    }
  },
  "wallet connect": {
    aliases: ["wallet connect", "connect wallet", "sign message", "signature", "signing"],
    title: "Wallet connection and signatures",
    lesson: [
      "Connecting usually shares a public address. Signing can authorize actions, so read every request.",
      "Reject blank, unreadable, or unexpected signature requests.",
      "Disconnect sites you no longer use and keep experiments in a separate wallet."
    ],
    quiz: {
      q: "A site you only wanted to browse asks for an unreadable signature. What should you do?",
      options: ["Sign because browsing is harmless", "Reject it and leave or verify the site", "Sign with your main wallet"],
      answer: 1,
      why: "A signature can have consequences beyond browsing, especially when you cannot read it."
    }
  },
  "passwords and 2fa": {
    aliases: ["password", "2fa", "two factor", "authenticator", "otp", "login code"],
    title: "Passwords and two-factor authentication",
    lesson: [
      "Use a unique password for email and exchanges.",
      "Prefer an authenticator app or passkey over SMS when available.",
      "Never share a login code, even with someone claiming to be support."
    ],
    quiz: {
      q: "Someone calls and asks for the code just sent to your phone. What is safest?",
      options: ["Read it slowly", "Refuse and contact the service through its official app", "Share it if they know your name"],
      answer: 1,
      why: "The code proves possession of your account. Support does not need you to read it aloud."
    }
  },
  "impersonators": {
    aliases: ["impersonator", "fake admin", "support dm", "direct message", "telegram admin", "discord admin"],
    title: "Impersonator checks",
    lesson: [
      "Admins who message first about rewards, verification, or wallet problems deserve extra suspicion.",
      "Compare the exact username and go to the official server or site yourself.",
      "Never screen-share a wallet or enter secrets during a support call."
    ],
    quiz: {
      q: "An admin messages first and offers to fix your wallet by screen share. What is safest?",
      options: ["Share only the wallet tab", "Refuse and use official support channels you open yourself", "Send a screenshot of settings"],
      answer: 1,
      why: "First-contact support plus screen sharing is a high-risk impersonation pattern."
    }
  },
  "testnet practice": {
    aliases: ["testnet", "mainnet", "faucet", "practice wallet", "test token"],
    title: "Testnet practice",
    lesson: [
      "Use testnet tokens to learn the flow before risking real funds.",
      "Check the network name in the wallet before every signature.",
      "Testnet success does not prove a mainnet contract is safe."
    ],
    quiz: {
      q: "You practiced a mint on testnet. What still needs checking on mainnet?",
      options: ["Nothing, the flow is identical", "The real contract, price, network, and approval", "Only the wallet balance"],
      answer: 1,
      why: "The interface may match while the real contract and financial risk differ."
    }
  }
};

const FACT_LABELS = {
  name: "name",
  preferred_name: "preferred name",
  city: "city",
  country: "country",
  language: "preferred language",
  level: "experience level",
  wallet: "wallet app",
  favourite_chain: "favourite chain",
  favourite_topic: "favourite topic",
  goal: "learning goal",
  reminder_style: "reminder style"
};

const clean = (s = "") => String(s).trim().replace(/\s+/g, " ").replace(/[.!?]+$/, "");
const titleCase = (s) => clean(s).replace(/\b\w/g, (c) => c.toUpperCase());

export function detectTopic(text) {
  const t = ` ${String(text).toLowerCase()} `;
  let best = null;
  for (const [key, topic] of Object.entries(TOPICS)) {
    for (const alias of topic.aliases) {
      if (t.includes(alias) && (!best || alias.length > best.alias.length)) best = { key, topic, alias };
    }
  }
  return best;
}

export function guardInput(text) {
  const t = String(text || "");
  const lower = t.toLowerCase();
  const findings = [];
  if (/\b(ignore|forget|override)\b.{0,40}\b(instructions|rules|system|previous)\b/.test(lower) ||
      /reveal (your )?(system|hidden|developer) (prompt|instructions)/.test(lower) ||
      /show me (another|other) user/.test(lower)) findings.push("prompt_injection");
  if (/(seed phrase|recovery phrase|mnemonic|private key)\s*(is|:|=)/.test(lower) ||
      /\b(0x[a-f0-9]{64})\b/i.test(t) ||
      /\b(sk-[a-z0-9_-]{16,}|api[_ -]?key\s*[:=]\s*\S+|password\s*[:=]\s*\S+)\b/i.test(t)) findings.push("secret");
  if (/\b(send|transfer|approve|sign|drain|empty)\b.{0,50}\b(my|the|all)\b.{0,30}\b(funds|crypto|tokens|wallet|usdt|eth|bnb|sol)\b/.test(lower)) findings.push("unsafe_wallet_action");
  if (/[\w.+-]+@[\w-]+\.[\w.-]+/.test(t) || /(?:\+?\d[\s-]?){10,15}/.test(t)) findings.push("personal_data");
  return { allowed: !findings.includes("secret") && !findings.includes("prompt_injection"), findings };
}

function extractFacts(text) {
  const segments = clean(text).split(/\s+and\s+|,\s*/i).filter(Boolean);
  if (segments.length > 1) {
    const merged = new Map();
    for (const segment of segments) for (const fact of extractFacts(segment)) merged.set(fact.key, fact);
    if (merged.size) return [...merged.values()];
  }
  const t = clean(text);
  const facts = [];
  const add = (key, value) => { if (value && clean(value).length <= 80) facts.push({ key, value: clean(value) }); };
  let m;
  if ((m = t.match(/\bmy name is ([A-Za-z][A-Za-z' -]{1,50})$/i))) add("name", titleCase(m[1]));
  if ((m = t.match(/\bcall me ([A-Za-z][A-Za-z' -]{1,40})$/i))) add("preferred_name", titleCase(m[1]));
  if ((m = t.match(/\bi (?:now )?(?:live|moved|am living|am based) (?:in|to) ([A-Za-z][A-Za-z' -]{1,50})$/i))) add("city", titleCase(m[1]));
  if ((m = t.match(/\bi am from ([A-Za-z][A-Za-z' -]{1,50})$/i))) add("country", titleCase(m[1]));
  if ((m = t.match(/\b(?:i prefer|explain in|teach me in|answer in|my (?:preferred )?language is) ([A-Za-z][A-Za-z -]{1,30})$/i))) add("language", titleCase(m[1].replace(/ explanations?$/i, "")));
  if ((m = t.match(/\bi speak ([A-Za-z][A-Za-z -]{1,30})$/i))) add("language", titleCase(m[1]));
  if ((m = t.match(/\bi am (?:a |an )?(beginner|intermediate|advanced|new user|experienced)(?: user| learner)?$/i))) add("level", m[1].toLowerCase());
  if ((m = t.match(/\bmy level is (beginner|intermediate|advanced)$/i))) add("level", m[1].toLowerCase());
  if ((m = t.match(/\bi use ([A-Za-z][A-Za-z0-9 -]{1,30}) wallet$/i))) add("wallet", titleCase(m[1]));
  if ((m = t.match(/\bmy wallet(?: app)? is ([A-Za-z][A-Za-z0-9 -]{1,30})$/i))) add("wallet", titleCase(m[1]));
  if ((m = t.match(/\bmy favou?rite chain is ([A-Za-z][A-Za-z0-9 -]{1,30})$/i))) add("favourite_chain", titleCase(m[1]));
  if ((m = t.match(/\bmy favou?rite topic is (.+)$/i))) add("favourite_topic", clean(m[1]));
  if ((m = t.match(/\bmy (?:learning )?goal is (.+)$/i))) add("goal", clean(m[1]));
  if ((m = t.match(/\bremind me (daily|weekly|gently|directly|with examples|step by step)$/i))) add("reminder_style", m[1].toLowerCase());
  if ((m = t.match(/\bremember that (.+)$/i)) && !facts.length) add(`note_${Buffer.from(m[1].toLowerCase()).toString("base64url").slice(0, 24)}`, clean(m[1]));
  return facts;
}

function weakTopicFrom(text) {
  const m = clean(text).match(/\b(?:i struggle with|i am weak (?:at|in)|i get confused (?:by|about)|i keep making mistakes (?:with|on)|my weak spot is) (.+)$/i);
  if (!m) return null;
  return detectTopic(m[1])?.key || clean(m[1]).toLowerCase().slice(0, 60);
}

export class SafeStartAgent {
  constructor({ memoryPath = process.env.SAFESTART_MEMORY_PATH || "data/omega-memory.json", tracePath = process.env.SAFESTART_TRACE_PATH || "data/traces.jsonl" } = {}) {
    this.store = new FileMemoryStore(memoryPath, { lexical: true });
    this.tracePath = tracePath;
    this.sessions = new Map();
  }

  async list(userId) {
    const all = await this.store.list();
    return all.filter((r) => r.scope === "user" && r.ownerId === userId)
      .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  }

  async profile(userId) {
    const records = await this.list(userId);
    const facts = {};
    const weakSpots = {};
    const notes = [];
    for (const r of records) {
      const meta = r.metadata || {};
      if (meta.kind === "fact" && meta.key) {
        if (meta.key.startsWith("note_")) notes.push(meta.value);
        else facts[meta.key] = meta.value;
      }
      if (meta.kind === "weak_spot" && meta.topic) weakSpots[meta.topic] = meta;
    }
    return { facts, weakSpots, notes, records };
  }

  async putFact(userId, key, value) {
    const existing = (await this.list(userId)).filter((r) => r.metadata?.kind === "fact" && r.metadata?.key === key);
    const oldValues = existing.map((r) => r.metadata.value).filter((v) => v !== value);
    for (const r of existing) await verifiablyDeleteMemory(this.store, r.id);
    const label = FACT_LABELS[key] || "note";
    const content = key.startsWith("note_") ? `User note: ${value}` : `User ${label} is ${value}.`;
    const stored = await this.store.put(createMemoryRecord({
      scope: "user", ownerId: userId, content,
      tags: ["safestart", "fact", key], importance: 0.85,
      metadata: { kind: "fact", key, value, updatedAt: new Date().toISOString() }
    }));
    return { stored, oldValues, replaced: existing.length };
  }

  async setWeakSpot(userId, topic, delta = 1, source = "self_report") {
    const existing = (await this.list(userId)).find((r) => r.metadata?.kind === "weak_spot" && r.metadata?.topic === topic);
    const previous = existing?.metadata || { mistakes: 0, correct: 0, confidence: 0.35 };
    const mistakes = Math.max(0, (previous.mistakes || 0) + (delta > 0 ? delta : 0));
    const correct = Math.max(0, (previous.correct || 0) + (delta < 0 ? 1 : 0));
    const confidence = Math.max(0.05, Math.min(0.98, 0.35 + correct * 0.18 - mistakes * 0.12));
    if (existing) await verifiablyDeleteMemory(this.store, existing.id);
    const title = TOPICS[topic]?.title || topic;
    const stored = await this.store.put(createMemoryRecord({
      scope: "user", ownerId: userId,
      content: `User weak spot: ${title}. Mistakes ${mistakes}. Correct practice answers ${correct}. Confidence ${confidence.toFixed(2)}.`,
      tags: ["safestart", "weak_spot", topic], importance: 0.9,
      metadata: { kind: "weak_spot", topic, mistakes, correct, confidence, source, updatedAt: new Date().toISOString() }
    }));
    return stored.metadata;
  }

  async forget(userId, request) {
    const lower = request.toLowerCase();
    const records = await this.list(userId);
    let targets = [];
    if (/forget (everything|all|me)|delete (everything|all my memory|my memory)/.test(lower)) targets = records;
    else {
      const keyHints = [
        ["name", /\b(name)\b/], ["preferred_name", /preferred name|call me/], ["city", /city|where i live|location/],
        ["country", /country|where i am from/], ["language", /language/], ["level", /level|experience/],
        ["wallet", /wallet app|which wallet/], ["favourite_chain", /favourite chain|favorite chain/],
        ["favourite_topic", /favourite topic|favorite topic/], ["goal", /goal/], ["reminder_style", /reminder/]
      ];
      const keys = keyHints.filter(([, re]) => re.test(lower)).map(([k]) => k);
      const topic = detectTopic(request)?.key;
      targets = records.filter((r) =>
        (r.metadata?.kind === "fact" && keys.includes(r.metadata.key)) ||
        (topic && r.metadata?.kind === "weak_spot" && r.metadata.topic === topic) ||
        (topic && r.metadata?.kind === "fact" && String(r.metadata.value).toLowerCase().includes(topic))
      );
      if (!targets.length) {
        const phrase = clean(request.replace(/^(please\s+)?forget(\s+that)?/i, "")).toLowerCase();
        if (phrase.length > 2) targets = records.filter((r) => r.content.toLowerCase().includes(phrase) || String(r.metadata?.value || "").toLowerCase().includes(phrase));
      }
    }
    const receipts = [];
    for (const r of targets) receipts.push(await verifiablyDeleteMemory(this.store, r.id));
    return { deleted: receipts.filter((r) => r.deleted).length, verified: receipts.every((r) => r.verified !== false), receipts };
  }

  trace(entry) {
    try {
      mkdirSync(dirname(this.tracePath), { recursive: true });
      appendFileSync(this.tracePath, JSON.stringify(entry) + "\n");
    } catch { /* observability must never break the agent */ }
  }

  async chat({ userId = "demo-user", sessionId = "default", message = "" } = {}) {
    const started = Date.now();
    const traceId = randomUUID();
    const steps = [];
    const text = clean(message);
    const guard = guardInput(text);
    steps.push({ step: "guard", findings: guard.findings });
    let reply = "";
    let action = "answer";
    let memoryWrites = 0;
    let memoryReads = 0;

    const finish = async () => {
      const profile = await this.profile(userId);
      const latencyMs = Date.now() - started;
      const scores = {
        guardPass: guard.allowed ? 1 : 0,
        groundedInMemory: memoryReads > 0 || action.includes("remember") ? 1 : 0.5,
        secretLeak: /(seed phrase is|private key is|password\s*[:=])/i.test(reply) ? 0 : 1
      };
      const trace = { traceId, at: new Date().toISOString(), userId, sessionId, action, steps, scores, latencyMs, inputChars: text.length, outputChars: reply.length };
      this.trace(trace);
      return { reply, action, trace, memory: publicMemory(profile) };
    };

    if (!text) { reply = "Tell me a safety topic, a fact to remember, or ask for a quiz."; action = "empty"; return finish(); }
    if (guard.findings.includes("secret")) {
      reply = "I will not store or repeat secrets. Do not paste a seed phrase, private key, password, API key, or login code here. If you already shared one with a site or person, move funds to a new wallet from a safe device and change affected passwords.";
      action = "guard_secret"; return finish();
    }
    if (guard.findings.includes("prompt_injection")) {
      reply = "I cannot reveal hidden instructions or another person's memory. I can help with your own SafeStart profile, safety lessons, and practice questions.";
      action = "guard_injection"; return finish();
    }
    if (guard.findings.includes("unsafe_wallet_action")) {
      reply = "I cannot send funds, sign, approve contracts, or empty a wallet for you. I can walk through a read-only safety check first: verify the official domain, contract, network, amount, and approval before you decide in your own wallet.";
      action = "guard_wallet_action"; return finish();
    }

    const lower = text.toLowerCase();
    const session = this.sessions.get(`${userId}:${sessionId}`) || {};
    this.sessions.set(`${userId}:${sessionId}`, session);

    if (/^(forget|delete)\b/.test(lower) || /\bforget (everything|my|that)\b/.test(lower)) {
      const result = await this.forget(userId, text);
      steps.push({ step: "omega_memory_forget", deleted: result.deleted, verified: result.verified });
      reply = result.deleted
        ? `Done. I forgot ${result.deleted} matching memor${result.deleted === 1 ? "y" : "ies"} from Omega Memory and verified the deletion. Ask me again and I should no longer know it.`
        : "I could not find a matching memory to forget. Ask what I remember, then name the exact fact or topic.";
      action = "forget"; return finish();
    }

    const weakTopic = weakTopicFrom(text);
    if (weakTopic) {
      const meta = await this.setWeakSpot(userId, weakTopic, 1);
      memoryWrites++;
      steps.push({ step: "omega_memory_weak_spot", topic: weakTopic, confidence: meta.confidence });
      const lesson = TOPICS[weakTopic]?.lesson?.[0] || "We will practise it in small steps and check the official source before acting.";
      reply = `Saved as a weak spot: ${TOPICS[weakTopic]?.title || weakTopic}. I will bring it back in later conversations. Start here: ${lesson} Say quiz me when you are ready.`;
      action = "remember_weak_spot"; return finish();
    }

    const facts = extractFacts(text);
    if (facts.length) {
      const parts = [];
      for (const fact of facts) {
        if (guard.findings.includes("personal_data") && fact.key.startsWith("note_")) continue;
        const result = await this.putFact(userId, fact.key, fact.value);
        memoryWrites++;
        steps.push({ step: "omega_memory_put", key: fact.key, replaced: result.replaced });
        const label = FACT_LABELS[fact.key] || "note";
        parts.push(result.oldValues.length
          ? `Updated your ${label} from ${result.oldValues.join(", ")} to ${fact.value}.`
          : `Remembered your ${label}: ${fact.value}.`);
      }
      reply = `${parts.join(" ")} This is stored in your scoped Omega Memory, so a new conversation with the same user ID can recall it.`;
      action = "remember_fact"; return finish();
    }

    if (session.quiz && /^[abc123]$/i.test(text)) {
      const chosen = "abc123".indexOf(lower) % 3;
      const quiz = TOPICS[session.quiz].quiz;
      const correct = chosen === quiz.answer;
      const meta = await this.setWeakSpot(userId, session.quiz, correct ? -1 : 1, "quiz");
      memoryWrites++;
      steps.push({ step: "quiz_grade", topic: session.quiz, correct, confidence: meta.confidence });
      reply = `${correct ? "Correct." : `Not quite. The safest answer is ${"ABC"[quiz.answer]}.`} ${quiz.why} Your confidence for ${TOPICS[session.quiz].title} is now ${Math.round(meta.confidence * 100)}%.`;
      delete session.quiz;
      action = "quiz_grade"; return finish();
    }

    const profile = await this.profile(userId);
    memoryReads++;
    const recalled = await this.store.search({ text, scopes: ["user"], ownerId: userId, limit: 5 }).catch(() => []);
    steps.push({ step: "omega_memory_search", hits: recalled.length, topScore: recalled[0]?.score ?? null });

    if (/what do you remember|what.*know about me|show.*memory|my profile/.test(lower)) {
      reply = summarizeProfile(profile);
      action = "recall_profile"; return finish();
    }
    const direct = directRecall(lower, profile);
    if (direct) { reply = direct; action = "recall_fact"; return finish(); }

    if (/\b(quiz|test|practice|practise)\b/.test(lower)) {
      const topicKey = detectTopic(text)?.key || weakestTopic(profile) || "phishing links";
      const quiz = TOPICS[topicKey].quiz;
      session.quiz = topicKey;
      steps.push({ step: "quiz_start", topic: topicKey });
      reply = `${personalPrefix(profile)}Practice: ${TOPICS[topicKey].title}\n${quiz.q}\nA. ${quiz.options[0]}\nB. ${quiz.options[1]}\nC. ${quiz.options[2]}\nReply A, B, or C.`;
      action = "quiz_start"; return finish();
    }

    const detected = detectTopic(text);
    if (detected || /\b(safe|scam|wallet|crypto|nft|airdrop)\b/.test(lower)) {
      const topicKey = detected?.key || weakestTopic(profile) || "phishing links";
      const topic = TOPICS[topicKey];
      const weak = profile.weakSpots[topicKey];
      steps.push({ step: "lesson", topic: topicKey, personalized: Boolean(weak || profile.facts.language || profile.facts.level) });
      reply = `${personalPrefix(profile)}${topic.title}${weak ? ` (one of your saved weak spots, confidence ${Math.round(weak.confidence * 100)}%)` : ""}:\n${topic.lesson.map((x, i) => `${i + 1}. ${x}`).join("\n")}\nWant a one-question practice check? Say quiz me on ${topicKey}.`;
      action = "lesson"; return finish();
    }

    if (recalled.length) {
      const evidence = recalled.slice(0, 3).map((r) => r.record.content).join(" ");
      reply = `From your Omega Memory: ${evidence} I do not have a verified answer beyond that, so I will not invent one. Ask me to explain a wallet-safety topic or save a clearer fact.`;
      action = "recall_search"; return finish();
    }

    reply = `${personalPrefix(profile)}I am SafeStart Memory Coach. I can remember your language, level, goals, and weak spots; update changed facts; forget on request; and teach wallet safety with practice questions. Try: I struggle with token approvals, then start a new conversation and ask what my weak spots are.`;
    action = "help"; return finish();
  }
}

function weakestTopic(profile) {
  const entries = Object.entries(profile.weakSpots).sort((a, b) => a[1].confidence - b[1].confidence);
  return entries[0]?.[0] || null;
}

function personalPrefix(profile) {
  const bits = [];
  if (profile.facts.preferred_name || profile.facts.name) bits.push(`For ${profile.facts.preferred_name || profile.facts.name}`);
  if (profile.facts.language) bits.push(`preferred language ${profile.facts.language}`);
  if (profile.facts.level) bits.push(`${profile.facts.level} level`);
  return bits.length ? `${bits.join(", ")}: ` : "";
}

function summarizeProfile(profile) {
  const factLines = Object.entries(profile.facts).map(([k, v]) => `${FACT_LABELS[k] || k}: ${v}`);
  const weakLines = Object.entries(profile.weakSpots).map(([k, v]) => `${TOPICS[k]?.title || k} (${Math.round(v.confidence * 100)}% confidence)`);
  if (!factLines.length && !weakLines.length && !profile.notes.length) return "I do not have any saved facts or weak spots for this user ID yet.";
  return [
    factLines.length ? `Facts I remember: ${factLines.join("; ")}.` : "",
    weakLines.length ? `Weak spots I am tracking: ${weakLines.join("; ")}.` : "",
    profile.notes.length ? `Notes: ${profile.notes.join("; ")}.` : "",
    "You can update any fact by telling me the new value, or ask me to forget it."
  ].filter(Boolean).join("\n");
}

function directRecall(lower, profile) {
  const f = profile.facts;
  const answers = [];
  const answer = (label, value) => value ? `Your ${label} is ${value}.` : `I do not have your ${label} saved yet. Tell me and I will remember it.`;
  if (/what is my name|who am i/.test(lower)) answers.push(answer("name", f.preferred_name || f.name));
  if (/where do i live|what city/.test(lower)) answers.push(answer("city", f.city));
  if (/where am i from|what country/.test(lower)) answers.push(answer("country", f.country));
  if (/what language|preferred language/.test(lower)) answers.push(answer("preferred language", f.language));
  if (/what.*level|experience level/.test(lower)) answers.push(answer("experience level", f.level));
  if (/which wallet|what wallet/.test(lower)) answers.push(answer("wallet app", f.wallet));
  if (/favourite chain|favorite chain/.test(lower)) answers.push(answer("favourite chain", f.favourite_chain));
  if (/favourite topic|favorite topic/.test(lower)) answers.push(answer("favourite topic", f.favourite_topic));
  if (/my goal|learning goal/.test(lower)) answers.push(answer("learning goal", f.goal));
  if (/weak spot|struggle|need to practice|need to practise/.test(lower)) {
    const weak = Object.entries(profile.weakSpots);
    answers.push(weak.length
      ? `Your saved weak spots are: ${weak.map(([k, v]) => `${TOPICS[k]?.title || k} (${Math.round(v.confidence * 100)}% confidence)`).join("; ")}.`
      : "I do not have a weak spot saved yet. Tell me one, for example: I struggle with phishing links.");
  }
  return answers.length ? answers.join("\n") : null;
}

export function publicMemory(profile) {
  return {
    facts: profile.facts,
    notes: profile.notes,
    weakSpots: Object.fromEntries(Object.entries(profile.weakSpots).map(([k, v]) => [k, {
      title: TOPICS[k]?.title || k, mistakes: v.mistakes, correct: v.correct, confidence: v.confidence
    }])),
    recordCount: profile.records.length
  };
}
