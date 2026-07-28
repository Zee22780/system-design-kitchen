# Context Management

The token budget: what gets into the window, what gets compacted, what gets dropped. Owed by any system with long conversations, long agent loops, or big tool results; a bounded single-pass pipeline can skip it.

## Purpose

Manages the finite context window as conversations and agent loops grow. Two distinct failure pressures: hard overflow (calls fail) and soft degradation (quality sags as the window fills long before it's full). Design for the second — it arrives first and hides better.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Do real sessions approach the window? | No — measure actual distributions first | Option 1 — stop here |
| Where does the volume come from? | Long chat history | Options 2–3 |
| | Big tool results | Fix at the source: caps in [tool-design](tool-design.md), then Option 2 |
| | Long-horizon agent work | Options 3–4 |
| Is late-loop decision quality dropping? | Yes, before any overflow | Options 3–4 — this is the soft failure |
| Must dropped content be recoverable? | Yes | Options 3–4 (summaries or external store), never silent truncation |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Nothing** — sessions fit with headroom | Verified by measurement, not assumed | Zero | Trivial |
| 2 | **Truncation & windowing** — drop oldest turns, cap tool results, keep system prompt + recent tail | Old content genuinely loses relevance (support chat, Q&A) | Cheap; loses information silently | Low |
| 3 | **Compaction** — rolling summaries and/or structured state extracted as history is trimmed | Long sessions where earlier decisions and constraints still bind later turns | A model call per compaction; the summary now determines correctness, not just cost | Medium |
| 4 | **Externalized context** — files/scratchpads/DB the agent writes and re-reads; sub-agents with isolated windows | Long-horizon agent work; multi-day tasks; genuinely parallel subtasks | The agent must manage its own notes; sub-agent coordination ([agent-orchestration](agent-orchestration.md) option 4 territory) | High |

- Extract **structured state** (decisions made, constraints given, open items) rather than prose summaries where you can — a fact list degrades more gracefully than a paragraph rewritten repeatedly.
- Compaction is lossy; decide *what must survive* before deciding how to compress. The user's stated constraints should outlive any summary.
- Context layout interacts with prompt caching: a stable prefix (system prompt, tools) with append-only history is dramatically cheaper than a prefix that gets rewritten every compaction ([cost-latency-models](cost-latency-models.md)).
- Part of this block is **scaffolding**: windows keep growing and models keep getting better at long context. But bigger windows don't fix attention dilution or cost-per-turn, so measure before deleting the machinery.

### Current picks

As of 2026-07:

- Option 2 first, with tool-result caps as the highest-leverage single move.
- Option 3: compaction triggered at a token threshold (~70% of budget), producing structured state + short summary, keeping the raw recent tail verbatim.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Soft degradation as the window fills | Late-loop quality drops; no error anywhere | Track quality-vs-context-length in [evals](evals.md); compact earlier than overflow forces you to |
| Compaction drops the one fact that still binds | Agent re-asks or violates an established constraint after compaction | Structured state extraction; never summarize away user-stated constraints |
| Silent truncation of what the user still needs | "I told you that earlier" complaints | Recoverable stores (options 3–4) over hard drops |
| One giant tool result evicts everything | Quality cliff right after a big call in traces | Caps at the tool boundary ([tool-design](tool-design.md)) |
| Cost creep from resending history every turn | Per-session cost grows quadratically | Prompt caching with stable prefixes; compaction as cost control, not just correctness |

## Interfaces

- **Upstream:** history volume from [agent-orchestration](agent-orchestration.md) loops and [memory-state](memory-state.md) persistence; result sizes from [tool-design](tool-design.md)
- **Downstream:** what survives compaction bounds every later decision the model makes; cost profile shared with [cost-latency-models](cost-latency-models.md)
- **Measured by:** quality-vs-context-length curves and post-compaction continuity checks in [evals](evals.md)
