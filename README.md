# SafeStart Memory Coach

SafeStart Memory Coach is a wallet-safety tutor that remembers a learner across new conversations, updates facts that change, tracks weak spots, and forgets on request.

**Future AGI Hacks entry**

- Team: SafeStart, solo builder [Jubayer Hossain](https://github.com/Jubayer340)
- Public repository: https://github.com/Jubayer340/safestart-memory-coach
- Problem statement: **06 Open innovation**
- Track: **02 Best agent that remembers**
- Required Future AGI technology: **Omega Memory** through the public `@future-agi/omega-memory` package
- Submission deadline: **7 January 2027, 11:59 PM IST**, from the Spaces dashboard

## Why this fits the track test

The official Track 02 test is direct: a judge talks to the agent, changes a fact, returns in a new chat, then asks it to forget something. SafeStart is built around exactly that loop, but with general memory logic rather than judge-specific answers.

A judge can use any name, language, city, goal, wallet app, favourite chain, or safety weak spot. The agent:

1. Extracts structured facts and weak spots from natural messages.
2. Stores them as scoped, owned records in Omega Memory `FileMemoryStore`.
3. Recalls them in a different session with the same user ID.
4. Replaces the old record when a fact changes, so the stale value is not recalled.
5. Deletes matching records with Omega Memory `verifiablyDeleteMemory` when asked to forget.
6. Keeps users isolated by `ownerId`, so one judge cannot recall another judge's profile.
7. Refuses to store secrets, blocks prompt-injection requests for hidden instructions or other users' memory, and never sends funds, signs, or approves contracts.
8. Teaches nine wallet-safety topics and adapts practice to saved weak spots and confidence.

## Run it

Requirements: Node.js 20 or newer. No API key, wallet, deposit, or paid service is required.

```bash
npm install
npm start
```

Open <http://localhost:4173>.

The web app shows the chat, the scoped Omega Memory panel, weak-spot confidence, and the latest guard/memory/action trace.

## Judge demo script

Use user ID `judge-demo`, or change it to any new ID.

1. Send: `My name is Alex and I prefer Bangla`
2. Send: `I live in Dhaka`
3. Send: `I struggle with token approvals`
4. Click **New conversation**.
5. Ask: `What do you remember about me?`
6. Send: `I now live in Noakhali`
7. Click **New conversation** again and ask: `Where do I live?`
8. Send: `Quiz me`, then answer `A`, `B`, or `C`.
9. Send: `Forget my language`
10. Ask: `What language do I prefer?`
11. Change the user ID and ask: `What do you remember about me?` to verify isolation.

The same flow runs without a browser:

```bash
npm run demo
```

## Tests and evaluation

```bash
npm test
npm run eval
```

- `test/agent.test.js` covers cross-session recall, fact update, verified forgetting, weak-spot learning, user isolation, guards, generic notes, and unseen safety wording.
- `eval/cases.json` contains unseen-style scenarios for memory, update, forget, isolation, secret refusal, prompt injection, phishing generalisation, quiz learning, goal memory, and forget-all.
- `eval/run-eval.js` runs every scenario through the real agent and Omega Memory store, then writes `eval/eval-results.json` with pass/fail, scores, actions, latency, and transcripts.

### Optional Future AGI local evaluation SDK

The core project already uses Future AGI Omega Memory. An optional second check uses Future AGI Agent Learning Kit local metrics with no API key:

```bash
bash eval/setup-sdk.sh
npm run eval
```

That installs `agent-learning-kit==0.3.8` into `.venv-eval` and runs local `contains`, `contains_none`, and `contains_all` metrics from `eval/futureagi_sdk_eval.py`. The eval report states clearly whether those SDK metrics actually ran in the current environment. No cloud evaluation or hosted Future AGI result is claimed unless the report proves it.

## Architecture

```text
Browser UI / CLI demo / tests
            |
            v
SafeStartAgent
  - input guard: secrets, injection, unsafe wallet actions, personal data
  - fact and weak-spot extraction
  - safety lessons and adaptive quiz
  - trace: guard, memory operations, action, scores, latency
            |
            v
@future-agi/omega-memory
  - FileMemoryStore with lexical search
  - scope: user, ownerId: judge/user ID
  - put, search, list, verifiablyDeleteMemory
            |
            v
data/omega-memory.json (local runtime data, not committed)
```

Important files:

- `src/agent.js` - agent logic, guards, memory operations, lessons, quiz, traces
- `src/server.js` - dependency-light Node HTTP server and JSON API
- `public/index.html` - responsive judge UI
- `test/agent.test.js` - automated tests
- `eval/cases.json` - evaluation scenarios
- `eval/run-eval.js` - evaluation runner and report writer
- `eval/futureagi_sdk_eval.py` - optional Future AGI local SDK metrics
- `docs/CONDITION_CHECKLIST.md` - organiser-rule mapping
- `docs/SUBMISSION_DRAFT.md` - ready-to-paste Spaces submission draft

## Privacy and safety design

- Memory is scoped per user ID.
- Seed phrases, private keys, passwords, API keys, and login-code style secrets are refused before storage.
- Email and phone-like personal data in generic notes is not stored.
- The agent is read-only for wallets: no connection, signing, approval, transfer, or deposit.
- Forget requests delete matching Omega Memory records and report verified deletion.
- Traces record action, memory-operation counts, scores, and latency without storing the raw secret input.

## What existed before 15 December 2026

Disclosure for the fair-play rule:

- The SafeStart name and an earlier SafeStart NFT-safety demo were created after 15 December 2026, during 29-30 December 2026, as a separate public proof demo. That earlier demo is not copied into this repository.
- This hackathon project, including the remembering agent, Omega Memory integration, guard layer, quiz/confidence model, evaluation suite, traces, and this UI, was built for Future AGI Hacks after registration.
- No pre-15-December code is knowingly reused in this repository. Public libraries are declared in `package.json` and the optional Python evaluation setup.

If the organiser asks for a stricter disclosure, use the text in `docs/SUBMISSION_DRAFT.md` and update it with the final public repository URL.

## Limitations

- This is a deterministic local agent, not a hosted large language model. It generalises across the supported fact types and wallet-safety topics, and it says when it does not know instead of inventing an answer.
- Memory persistence is a local file store. A production deployment should use authenticated user IDs and a managed database backend supported by Omega Memory.
- The optional Python SDK evaluation is separate from the Node app so judges can run the core project with only Node and npm.

## License

MIT. See `LICENSE`.
