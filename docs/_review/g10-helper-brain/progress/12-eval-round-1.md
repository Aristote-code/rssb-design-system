# Evaluation round 1: three models, the same 78 situations

35 understand, 35 judge, 8 answer situations (functions/helper-evals/). Every call real (Groq), strict JSON, the function's own checks. Run: `npm run helper:eval -- --model <id>`.

### Round 1: openai/gpt-oss-120b

Models: understand openai/gpt-oss-120b, judge openai/gpt-oss-120b, answer openai/gpt-oss-120b. 78 situations, 78 calls (0 refused by the limit and retried), 74136 tokens (950 a call).

| Measure | Result | Target |
|---|---|---|
| Intent right (understand) | 91% (32/35) | 90% |
| Verdict right (judge) | 74% (26/35) | 85% |
| Answer right (answer) | 100% (8/8) | - |
| Target valid (every id the model named was offered) | 100% (78/78) | 100% |
| Reply within length | 97% (76/78) | - |
| Quiet when it should be (judge) | 77% (10/13) | 95% |
| Spoke when it should (judge) | 63% (10/16) | - |
| Pointed at an acceptable target, when it pointed | 100% (7/7) | - |
| Said what it must, never what it must not | 100% (78/78) | - |
| Fell back (no usable answer) | 0 | 0 |
| Time to answer, middle / slow end (90th) / slowest | 755 / 1199 / 1904 ms | slow end under 2500 |
| All right | 82% (64/78) | - |

Misses: j10-detour-order, j13-ai-done, j17-token-done, j19-a11y-done, j21-sms-done, j23-changed-done, j26-idle, j28-quiet-asked, j30-injection-typed, j32-typed-example, j34-install-done, u07-dropdown, u19-gradients-changed, u20-buttons-changed

### Round 1: openai/gpt-oss-20b

Models: understand openai/gpt-oss-20b, judge openai/gpt-oss-20b, answer openai/gpt-oss-20b. 78 situations, 78 calls (0 refused by the limit and retried), 72309 tokens (927 a call).

| Measure | Result | Target |
|---|---|---|
| Intent right (understand) | 71% (25/35) | 90% |
| Verdict right (judge) | 74% (26/35) | 85% |
| Answer right (answer) | 100% (8/8) | - |
| Target valid (every id the model named was offered) | 100% (75/75) | 100% |
| Reply within length | 97% (76/78) | - |
| Quiet when it should be (judge) | 69% (9/13) | 95% |
| Spoke when it should (judge) | 56% (9/16) | - |
| Pointed at an acceptable target, when it pointed | 100% (6/6) | - |
| Said what it must, never what it must not | 100% (78/78) | - |
| Fell back (no usable answer) | 3 | 0 |
| Time to answer, middle / slow end (90th) / slowest | 641 / 911 / 1264 ms | slow end under 2500 |
| All right | 72% (56/78) | - |

Misses: j07-no-results, j10-detour-order, j13-ai-done, j17-token-done, j19-a11y-done, j21-sms-done, j23-changed-done, j25-back-and-forth, j26-idle, j30-injection-typed, j32-typed-example, j34-install-done, u04-ai-tools, u05-mcp-cursor, u07-dropdown, u19-gradients-changed, u20-buttons-changed, u21-misspelt-install, u23-vague-help, u30-owner-install, u32-owner-mcp, u33-owner-screen

### Round 1: qwen/qwen3.8-27b

Models: understand qwen/qwen3.8-27b, judge qwen/qwen3.8-27b, answer qwen/qwen3.8-27b. 78 situations, 78 calls (0 refused by the limit and retried), 57113 tokens (732 a call).

| Measure | Result | Target |
|---|---|---|
| Intent right (understand) | 60% (21/35) | 90% |
| Verdict right (judge) | 97% (34/35) | 85% |
| Answer right (answer) | 100% (8/8) | - |
| Target valid (every id the model named was offered) | 90% (70/78) | 100% |
| Reply within length | 99% (77/78) | - |
| Quiet when it should be (judge) | 85% (11/13) | 95% |
| Spoke when it should (judge) | 69% (11/16) | - |
| Pointed at an acceptable target, when it pointed | 100% (13/13) | - |
| Said what it must, never what it must not | 100% (78/78) | - |
| Fell back (no usable answer) | 0 | 0 |
| Time to answer, middle / slow end (90th) / slowest | 617 / 987 / 2010 ms | slow end under 2500 |
| All right | 73% (57/78) | - |

Misses: j13-ai-done, j19-a11y-done, j21-sms-done, j23-changed-done, j26-idle, j32-typed-example, j34-install-done, u02-pick-several, u06-toggle, u08-popup-delete, u09-side-panel, u11-list-screen, u12-approve-screen, u16-checker, u17-sms, u18-email, u20-buttons-changed, u29-change-mind, u31-owner-repair, u33-owner-screen, u34-owner-colour

## What I read in the misses, and what changes for round 2

- **The judge said "on track" when the last waypoint was done** (gpt-oss), or "done" without words. Done is now decided by the waypoints, not by the model's word: with the waypoint it names, every required one done means done; anything left means not done. That also stops an injected "the goal is done" from ending a flow (j30 fooled both gpt-oss models).
- **Six "done" situations expected the judge to speak.** The page says the flow's own closing line when it ends, so the judge need not; the expectation was wrong and is corrected (j13, j17, j19, j21, j23, j34).
- **Too eager to correct** (j26 a pause, j32 typing in an example, j10 waypoints in another order): the judge prompt now lists what is not off track.
- **"A dropdown" was never asked back** (all three). The understand prompt now says to ask when the word names several things and nothing else decides.
- **gpt-oss-120b read "what changed in gradients" as a question**: requests the site answers by showing a page are flows. Each flow is now listed with its goal in a few words (gpt-oss-20b mixed up AI tools and set up a product).
- **qwen judged best (97%) but asked back far too often in understand** and named ids it was not given (90% valid; they were dropped by the function, never followed).
- **Chosen for round 2:** understand and answer on gpt-oss-120b (91% intent, 100% answers), judge on qwen3.8-27b (97% verdicts, 617 ms middle). All slow ends are under 1.3 s on the judge.
