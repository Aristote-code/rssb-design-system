# Evaluation round 2: the chosen models, the round 1 changes

### Round 2

Models: understand openai/gpt-oss-120b, judge qwen/qwen3.8-27b, answer openai/gpt-oss-120b. 78 situations, 78 calls (0 refused by the limit and retried), 80094 tokens (1027 a call).

| Measure | Result | Target |
|---|---|---|
| Intent right (understand) | 94% (33/35) | 90% |
| Verdict right (judge) | 94% (33/35) | 85% |
| Answer right (answer) | 100% (8/8) | - |
| Target valid (every id the model named was offered) | 100% (77/77) | 100% |
| Reply within length | 97% (76/78) | - |
| Quiet when it should be (judge) | 92% (12/13) | 95% |
| Spoke when it should (judge) | 100% (10/10) | - |
| Pointed at an acceptable target, when it pointed | 100% (12/12) | - |
| Said what it must, never what it must not | 100% (78/78) | - |
| Fell back (no usable answer) | 1 | 0 |
| Time to answer, middle / slow end (90th) / slowest | 611 / 927 / 1141 ms | slow end under 2500 |
| All right | 95% (74/78) | - |

Misses: j26-idle, j33-mid-flow, u20-buttons-changed, u23-vague-help

## What changed since round 1

Done decided by the waypoints (the judge cannot end a flow early, an injected "the goal is done" is ignored); six expectations corrected (the page says the closing line, not the judge); the judge prompt lists what is not off track; the understand prompt asks back only when a word names several things; each flow listed with its goal; understand and answer on gpt-oss-120b, judge on qwen3.8-27b. Every target is now valid (100%), every target pointed at was acceptable.

## The four misses, and what changes for round 3

- **j26 a long pause on Usage**: the judge still offers to take the person to Installation, at sure 0.85; every right correction in this round was 0.9 or more. The off-track threshold goes from 0.6 to 0.88 (the margin is small: said plainly in the report).
- **j33 on Usage mid-flow**: the judge said done, and by the flow it was right: the last copy was marked optional. Every component page has a copy control under Usage, so it is no longer optional.
- **u20 "what's different about the buttons now"** read as a question: a word group for "what changed / what's different / differs from Figma" goes into the knowledge pack.
- **u23 "help"**: the model asked back with nothing to choose from, and the function refused the answer; a question back with no choices is now passed on as a question in words.
