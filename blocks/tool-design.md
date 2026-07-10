# Tool Design

What actions the model gets and on what contract. Owed by every system at [agent-orchestration](agent-orchestration.md) option 2+ — the tool set *is* the agent's capability surface, and its risk surface.

## Purpose

Defines the actions available to the model: their granularity, their contracts (inputs, outputs, errors), and their permissions. Tool quality bounds agent quality — most "the agent is dumb" complaints are ambiguous tools, missing tools, or tool results the model can't use.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| How many distinct actions does the task need? | A handful, enumerable | Option 1 |
| | Many, composable in unpredictable ways | Options 2–3 |
| What's the blast radius per action? | Read-only | Generous access |
| | Writes, money, external comms | Per-tool gates tied to the autonomy ladder ([experience-adoption](experience-adoption.md)) |
| Is the underlying capability already an API? | Clean, stable API | Wrap thinly |
| | Messy multi-step operations | Wrap *thickly* — one task-shaped tool hiding the mess (Option 1) |
| Do external/shared systems provide the tools? | Yes | MCP over bespoke wrappers |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Few coarse, task-shaped tools** — each does one meaningful unit of work | Most agents; the workflow underneath is predictable enough to hide | Design effort per tool | Low |
| 2 | **Granular tool set** — fine-grained primitives the model composes | The composition genuinely varies per task; coarse tools kept multiplying | More decisions per turn → more error surface | Medium |
| 3 | **Code execution** — the model writes code against an API/sandbox as its universal tool | Open-ended data manipulation; tool set can't be enumerated | Sandboxing, resource limits — a real security surface | High |
| 4 | **Dynamic discovery** — many tools (MCP servers), loaded/searched on demand | Tool count would blow the context; ecosystem integration | Discovery machinery; less predictable tool selection | Medium–high |

- Prefer fewer, task-shaped tools: every extra tool is another decision the model can get wrong. Consolidate tools that always run in sequence.
- A tool description is a prompt. Write it for the model: what it does, when to use it, when *not* to, and what it returns. Ambiguity between overlapping tools is the top selection-failure cause.
- Design errors as instructions: "date must be YYYY-MM-DD" lets the model self-correct; a stack trace doesn't. Make mutating tools idempotent or safely retryable — the model *will* retry.
- Bound result sizes: a tool that can return 50k tokens is a [context-management](context-management.md) incident waiting to happen. Paginate or summarize at the tool boundary.

### Current picks

As of 2026-07:

- In-process function tools with JSON-schema contracts for anything bespoke; MCP for shared or external integrations.
- Option 3: sandboxed execution (container or restricted runtime) with CPU/time/network limits — never raw exec.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Wrong tool chosen among overlapping options | Traces show plausible-but-wrong selections | Consolidate; sharpen "when to use / when not to" in descriptions |
| Destructive action without a gate | Incident, not metric | Permission tiers per tool; approval gates from the autonomy ladder ([guardrails-safety](guardrails-safety.md)) |
| Giant tool result blows the context | Quality collapses right after a big call | Size caps at the tool boundary |
| Unactionable errors → retry loops | Repeated identical failing calls in traces | Error messages that state what to change; retry budgets in [agent-orchestration](agent-orchestration.md) |
| Non-idempotent tool + retry = double effect | Duplicate records, double sends | Idempotency keys; make retries safe by contract |

## Interfaces

- **Upstream:** capability requirements and autonomy level from the intake ([design-questionnaire](../intake/design-questionnaire.md)); permission model from [guardrails-safety](guardrails-safety.md)
- **Downstream:** tool contracts consumed by [agent-orchestration](agent-orchestration.md); result sizes constrain [context-management](context-management.md); every call logged by [observability](observability.md)
- **Measured by:** tool-selection accuracy and tool-error rates in [evals](evals.md) traces — rising retries on one tool means the tool is misdesigned, not the model
