# Experience & Adoption

How the system lands on people: attention, legibility, trust, and the path to being actually used. Owed by **every** system — this block is never optional, because a technically perfect system nobody uses is a failure ([PRINCIPLES.md](../PRINCIPLES.md)).

## Purpose

Turns "adoption bends the architecture" into concrete design decisions: where the system starts on the autonomy ladder, what's allowed to interrupt whom, and how the system explains itself well enough to be trusted. The options ladder here is the **autonomy ladder** — the central trust decision every agentic system owes.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| What's the trust starting point? | New system, skeptical users | Options 1–2, whatever the technology could do |
| | Track record + earned trust | Higher rungs become available |
| Cost and reversibility of a wrong action? | Reversible, low-visibility | Higher rungs affordable |
| | Irreversible or publicly visible | Options 1–3 with hard gates |
| Who's in the blast radius? | Just the user | Their call, mostly |
| | Customers, colleagues, the org | Stakeholder mapping is mandatory, not optional |
| Is this replacing how someone works today? | Greenfield | Easier |
| | Replacing a workflow people own | Interview first; design to fold into their workflow, not demand a new one |

## Options

*The autonomy ladder. Unlike other blocks, systems are expected to **climb** it over time — starting rung and climbing criteria are both design decisions.*

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Suggest** — system proposes; a human acts | New systems; skeptical stakeholders; high-stakes domains | Human effort per action stays | Trivial |
| 2 | **Draft** — system produces the artifact; human reviews, edits, sends | The artifact is the work product (replies, docs, code) | Review remains the bottleneck — by design | Low |
| 3 | **Act with approval** — system executes after explicit human sign-off per action or batch | Trust established for judgment, not yet for autonomy | Approval UX; gate fatigue is real | Medium |
| 4 | **Act autonomously, report** — system acts; humans audit on their own schedule | Earned: eval track record + reversibility + bounded blast radius | Full [observability](observability.md) + rollback story required | High |

- **Define the climbing criteria at design time**: what eval results, error rates, and time-in-service earn the next rung. A ladder without climbing criteria is just a cautious v1 that calcifies.
- **Surfacing policy is a designed artifact** (calm technology): async and peripheral by default; interruptions only on genuine signal, defined explicitly ("what events justify a notification?"). Attention is a budget — spend it like one.
- **Legibility is architecture**: "why did it do that?" must be answerable *by a user*, not just an operator — citations ([generation-grounding](generation-grounding.md)), visible actions, inspectable memory ([memory-state](memory-state.md)).
- **Stakeholder work happens before architecture**: map who's affected / who decides / who resists / who champions; interview how the work happens today. The intake's Stage 2 exists because of this block.
- **Interview the people the system acts *on*, not only the ones who commissioned it** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). The commissioner is the easiest person to reach and the least likely to be affected by the system's failure modes. When the room that specifies a system doesn't include the people it will be used on, the default user fills the gap — and every downstream block inherits it. Name the real users in specifics here; the design doc carries the names, and [evals](evals.md) turns them into slices.

### Current picks

As of 2026-07: not a tooling decision — but concrete defaults: start every new system one rung *lower* than stakeholders say they're comfortable with (stated comfort overestimates actual comfort on first contact with a real error), and put the climbing criteria in the design doc.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Shelfware — works, nobody uses it | Usage flatlines after launch novelty | Stakeholder interviews before building; fold into existing workflows; a named champion |
| One early high-visibility error at too-high autonomy | Trust collapses org-wide; recovery takes months | Start low on the ladder; blast-radius limits while trust is young |
| Notification fatigue → muted → system effectively dead | Engagement with surfaced items decays | Genuine-signal bar for interruptions; periodic surfacing audit |
| Users can't tell why it did something | Distrust of even-correct outputs; no correction loop | Legibility surfaces; show sources and reasoning |
| Ladder never climbs | System stuck at rung 1 forever, value capped | Climbing criteria defined up front, reviewed against evals |
| Requirements gathered only from the commissioning group | Adoption is uneven in a patterned way — the system fits one group's workflow and nobody else's | Interview the affected, not just the deciders; check the stakeholder map for who's missing before architecting |

## Interfaces

- **Upstream:** stakeholder map, trust starting point, and interruption expectations from intake Stage 2 ([design-questionnaire](../intake/design-questionnaire.md))
- **Downstream:** the autonomy rung gates [agent-orchestration](agent-orchestration.md) and [tool-design](tool-design.md) permissions; legibility requirements shape [generation-grounding](generation-grounding.md) and [observability](observability.md); the surfacing policy and autonomy rung drive [delivery-surface](delivery-surface.md)
- **Measured by:** adoption and retention metrics, plus qualitative user interviews and transcript review in [evals](evals.md) — the felt sense of "this lands wrong" is a finding here
