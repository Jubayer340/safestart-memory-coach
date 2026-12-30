# Future AGI Hacks condition checklist

Project: SafeStart Memory Coach
Builder: Jubayer Hossain, solo team SafeStart
Problem: 06 Open innovation
Track: 02 Best agent that remembers

| Organiser condition | How SafeStart satisfies it | Evidence |
| --- | --- | --- |
| Pick one of six problem statements | Problem 06 Open innovation: a remembering wallet-safety tutor for new crypto users | README, submission draft |
| Pick one of five tracks | Track 02 Best agent that remembers | README, UI badge, submission draft |
| Track 02 must use Omega Memory | Uses public `@future-agi/omega-memory` `FileMemoryStore`, `createMemoryRecord`, scoped search/list, and `verifiablyDeleteMemory` for every profile memory operation | `package.json`, `src/agent.js`, eval report |
| Every submission must use Future AGI to evaluate, guard, or observe | Omega Memory is the memory layer; the agent also guards secrets/injection/unsafe wallet actions and writes traces with steps, scores, and latency. Optional Agent Learning Kit local metrics are included and reported honestly | `src/agent.js`, `eval/futureagi_sdk_eval.py`, `eval/eval-results.json` |
| Remember in a new conversation | Same user ID, different session ID recalls facts and weak spots from the persistent Omega file store | UI New conversation button, tests, demo, eval |
| Update facts that change | A new value for the same fact key deletes the old scoped record before storing the new one; recall returns only the new value | `putFact`, update tests/eval |
| Forget when asked | Forget one fact, one weak spot, matching note, or everything; deletion uses Omega verified deletion | `forget`, forget tests/eval |
| Work for someone never met | Any new user ID starts empty and can teach the agent new facts and weak spots | UI user ID field, isolation test |
| User isolation | Every record uses scope `user` and the supplied `ownerId`; list/search/profile filter by that owner | `src/agent.js`, isolation eval |
| Project must run from public repo | Node app runs with `npm install && npm start`; no build step and no API key. Public repo still must be created/pushed before final submission | README run steps |
| Video alone is not enough | Runnable web app, CLI demo, tests, and eval are included; video is only supporting material if the form asks | `src`, `public`, `eval/demo.js` |
| Judges try unseen things | General fact extraction, topic detection, generic notes, Omega lexical search, and explicit unknown handling; no judge transcript is hard-coded | `src/agent.js`, unseen-style eval cases |
| Hard-coded answers mean disqualification | Lessons are domain knowledge, but memory answers come from stored records and quiz selection adapts to weak spots/confidence. No fixed judge identity or expected transcript is encoded | Code review, tests with multiple names/cities/languages |
| Tell what was built before 15 December | README and submission draft disclose the later SafeStart demo and state this agent/memory/eval/UI layer is new for the hackathon, with no knowingly reused pre-15-December code | README disclosure |
| Submit by 7 January 2027 11:59 PM IST from Spaces dashboard | Submission draft is ready; final submit waits for organiser approval, public repo URL, and exact dashboard fields | `docs/SUBMISSION_DRAFT.md` |
| Free participation, no hidden paid dependency | Core uses public npm package and local file storage. No fee, paid API, wallet, signing, deposit, or KYC in the project | README, package.json |
| Safety and privacy | Secrets refused before storage, personal-data notes blocked, injection and other-user memory requests refused, wallet actions refused | Guard tests/eval |

## Remaining before final submission

1. Organiser approval must be confirmed.
2. Create or confirm the public GitHub repository and push this project.
3. Clone the public repo fresh and run `npm install`, `npm test`, `npm run eval`, and `npm start` from the clone.
4. Add the public repo URL and any required demo video URL to the Spaces form.
5. Submit from the Spaces dashboard before 7 January 2027 11:59 PM IST and save the confirmation.
