# Delivery Surface

Where the system meets its users: their existing tools, an embedded panel, a dedicated app, or a full product surface. Owed by every system with human users — and API-only systems are making this decision too (the API *is* the surface).

## Purpose

Decides the interface through which people encounter the system. After the autonomy ladder, this is the biggest adoption lever in the kitchen: the best surface is usually one users already have open. Scope ends at the surface decision and its trust requirements — visual design and frontend stack are project-level concerns.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| Where does the work happen today? | In Slack / email / the IDE / a CRM | Options 1–2 — meet them there |
| | The work is genuinely new, or spans tools | Option 3 may be earned |
| What shape is the interaction? | Ask-and-answer | Chat or search box |
| | Draft-and-approve | A review queue beats chat — chat is a modality, not the default |
| | Background work + occasional signal | Notifications/digest with calm-tech surfacing rules |
| Is a human waiting? | Yes (sync) | Streaming; perceived-latency design ([cost-latency-models](cost-latency-models.md)) |
| | No (async) | Surface only on genuine signal ([experience-adoption](experience-adoption.md)) |
| Autonomy rung 3+ with real actions? | Yes | The approval and audit UX becomes a first-class surface (Option 4 territory) |
| Who else needs visibility? | Operators, approvers, compliance | An operator/review surface, not just an end-user one |

## Options

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **No new surface** — API/CLI, or integration into existing tools (Slack bot, email, IDE extension) | Default for internal tools; the workflow already has a home | Integration work only | Low |
| 2 | **Embedded panel** — sidebar/plugin inside the app where the work happens | The host app is where context lives; switching apps would kill adoption | Host-platform constraints | Low–medium |
| 3 | **Dedicated app** — chat or task UI at its own URL | The work is new, cross-tool, or the primary product | Full frontend build + a new destination to earn visits to | Medium–high |
| 4 | **Full product surface** — review queues, approval flows, dashboards, inspectable memory/actions | High-autonomy systems where trust artifacts and oversight are the UX | The largest build in the kitchen | High |

- **The surface must render the trust artifacts** or they don't exist for users: citations ([generation-grounding](generation-grounding.md)), action logs ([observability](observability.md)), approval gates ([guardrails-safety](guardrails-safety.md)), visible/editable memory ([memory-state](memory-state.md)). A backend that produces citations a UI never shows has not shipped legibility.
- Escalating 1→3 means asking users to come to *you*. That must be earned by the same logic as any complexity: evidence the embedded option fails, not preference for owning a surface.

### Current picks

As of 2026-07:

- Internal tools: Slack integration or CLI first; a web app only when interaction shape demands it.
- Sync chat: streaming on by default.
- Frontend stack: deliberately out of kitchen scope — decide per project.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| A new destination nobody visits | Usage flatline after launch (see shelfware in [experience-adoption](experience-adoption.md)) | Option 1–2 first; earn the dedicated surface |
| Chat forced onto non-chat work | Clunky transcripts of what should be a form or queue; workaround behavior | Match modality to interaction shape |
| Trust artifacts hidden by the surface | Users can't verify or correct; "why did it do that?" unanswerable in-product | Surface requirements written into the design doc per block above |
| Approval UX so painful people rubber-stamp | Approval latency near zero, approval rate near 100% | Gate friction budget; batch approvals; better diffs/previews |
| No operator surface | Every incident needs an engineer with DB access | Operator view over the same [observability](observability.md) traces |

## Interfaces

- **Upstream:** how people work today and interruption expectations from intake Stage 2 ([design-questionnaire](../intake/design-questionnaire.md)); autonomy rung from [experience-adoption](experience-adoption.md)
- **Downstream:** renders citations from [generation-grounding](generation-grounding.md), approval gates from [guardrails-safety](guardrails-safety.md), and memory visibility from [memory-state](memory-state.md); streaming interacts with [cost-latency-models](cost-latency-models.md)
- **Measured by:** adoption/usage metrics and task-completion friction in [evals](evals.md); approval-latency distribution as the rubber-stamp detector
