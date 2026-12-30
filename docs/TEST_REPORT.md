# Test report

Date: 2026-12-30 Asia/Dhaka

## Pass 1 - unit and behaviour tests

Command:

```bash
npm test
```

Result: 6 tests passed, 0 failed.

Coverage: cross-session recall, changed-fact replacement, verified forgetting, weak-spot persistence, quiz confidence update, user isolation, secret guard, prompt-injection guard, unsafe wallet-action guard, unseen safety wording, generic note recall and forget.

## Pass 2 - demo and server smoke test

Commands:

```bash
npm run demo
PORT=4174 node src/server.js
curl http://localhost:4174/api/health
curl -X POST http://localhost:4174/api/chat ...
curl "http://localhost:4174/api/memory?userId=ui-judge"
```

Result: demo completed remember, new-chat recall, city update, quiz, forget-language, and unknown-after-forget. Health, chat, and memory API returned the expected JSON. A compound recall gap was found and fixed so one message can answer both city and weak spots.

## Pass 3 - fresh-copy install and tests

The tracked project files were copied to a clean temporary directory without `node_modules`, then:

```bash
npm install --ignore-scripts --no-audit --no-fund
npm test
```

Result: 6 tests passed, 0 failed in the fresh copy.

## Evaluation suite

Command:

```bash
npm run eval
```

Result: 10/10 unseen-style cases passed, mean score 1.000. Full transcripts and scores are in `eval/eval-results.json`.

Future AGI evidence in the eval run:

- Omega Memory `@future-agi/omega-memory` version 1.17.2 was installed from public npm and used for memory writes, searches, lists, replacements, and verified deletions.
- Optional Agent Learning Kit local metrics are scripted in `eval/futureagi_sdk_eval.py`. In this environment `agent-learning-kit==0.3.8` installed successfully and local no-API-key metrics ran: `contains` 1.0 passed, `contains_none` 1.0 passed, and `contains_all` 1.0 passed. The eval JSON records this under `futureAgi.sdkLocalMetrics` with `available: true`.

## Visual check

No Chromium, Chrome, Firefox, Playwright, wkhtmltoimage, or cutycapt executable was available in this environment, so no screenshot was captured. The UI was checked by serving it locally and exercising the health, chat, and memory APIs. A phone-width visual check should be done after public deployment or on a device with a browser.
