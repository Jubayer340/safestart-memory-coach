# Future AGI Hacks submission draft

Use this after organiser approval and after checking the exact Spaces dashboard fields.

## Project name

SafeStart Memory Coach

## Team

SafeStart - Jubayer Hossain, solo

GitHub profile: https://github.com/Jubayer340

## Problem statement

06 Open innovation

## Track

02 Best agent that remembers

## One-line description

A wallet-safety tutor that remembers each learner across new conversations, updates changed facts, tracks weak spots, and forgets on request using Future AGI Omega Memory.

## Description

New crypto users rarely fail because they have never seen a warning. They fail because the warning was generic, forgotten, or not connected to their own weak spot. SafeStart Memory Coach turns wallet safety into a remembering tutor.

The agent learns a user's preferred language, experience level, city, goal, wallet app, favourite chain, notes, and safety weak spots. Every memory is stored as a scoped, owned record in Future AGI Omega Memory through `@future-agi/omega-memory` FileMemoryStore. In a new conversation with the same user ID, the coach recalls the profile and adapts lessons and practice to the weakest topic. When a fact changes, the old record is removed and replaced so stale information is not recalled. When the user asks to forget one fact, one weak spot, or everything, matching records are deleted with Omega Memory verified deletion.

The coach teaches seed-phrase safety, phishing links, token approvals, NFT mints, airdrop claims, wallet connection and signatures, passwords and 2FA, impersonators, and testnet practice. Quiz answers update confidence, so practice becomes personal over time. The guard layer refuses secrets, prompt injection, other-user memory requests, and unsafe wallet actions. Traces record guard findings, memory operations, action, scores, and latency for observability.

## Future AGI usage

- Omega Memory: `@future-agi/omega-memory` FileMemoryStore with lexical search, user scope, owner isolation, record replacement for changed facts, and `verifiablyDeleteMemory` for forget requests.
- Guard: secret, prompt-injection, personal-data, and unsafe-wallet-action checks run before storage or action.
- Observe: every turn produces a trace with guard, memory search/write/delete steps, action, scores, and latency.
- Evaluate: the repository includes unseen-style memory and guard scenarios. An optional Future AGI Agent Learning Kit local-metric script is included; the generated eval report states whether it ran in the current environment. No cloud evaluation is claimed without evidence.

## How judges can test it

Run:

```bash
npm install
npm start
```

Open http://localhost:4173, keep or change the user ID, then:

1. `My name is Alex and I prefer Bangla`
2. `I live in Dhaka`
3. `I struggle with token approvals`
4. Click New conversation.
5. `What do you remember about me?`
6. `I now live in Noakhali`
7. Click New conversation and ask `Where do I live?`
8. `Quiz me`, then answer A, B, or C.
9. `Forget my language`
10. `What language do I prefer?`
11. Change the user ID and ask `What do you remember about me?` to verify isolation.

CLI proof:

```bash
npm run demo
npm test
npm run eval
```

## Public repository

https://github.com/Jubayer340/safestart-memory-coach

Fresh-clone verification completed: npm install, npm test 6/6 passed, npm run eval 10/10 passed.

## Demo video

TODO only if the dashboard asks for one. The runnable repository is the primary proof; a video alone is not the submission.

## What was built before 15 December 2026

The SafeStart name and an earlier SafeStart NFT-safety demo were created after 15 December 2026, during 29-30 December 2026, as a separate public proof demo. That earlier demo is not copied into this repository. This hackathon project, including the remembering agent, Omega Memory integration, guard layer, quiz/confidence model, evaluation suite, traces, and UI, was built for Future AGI Hacks after registration. No pre-15-December code is knowingly reused in this repository. Public libraries are declared in package.json and the optional Python evaluation setup.

## Safety and limitations

SafeStart never connects a wallet, signs, approves, transfers, or asks for secrets. It refuses to store seed phrases, private keys, passwords, API keys, and login-code style secrets. The current agent is deterministic and local rather than a hosted LLM; it generalises across supported fact types and wallet-safety topics and says when it does not know. Production use should add authenticated user IDs and a managed Omega Memory backend.
