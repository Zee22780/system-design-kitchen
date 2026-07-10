# System Design Kitchen

A template library for designing RAG systems and AI agents. Instead of writing every system design from scratch, you assemble one: an **archetype** gives the overall shape, **blocks** carry the per-component decisions, and the **intake** makes sure you're solving the right problem before any of that starts.

Everything here is written against [PRINCIPLES.md](PRINCIPLES.md). If you read one file, read that one.

## How to start a design

1. **Frame the problem** — work through [intake/design-questionnaire.md](intake/design-questionnaire.md), in order. Stage 1 (problem framing) is locked first for a reason: a brief that names a solution ("we need a RAG chatbot") is a symptom until proven otherwise. No architecture until the problem statement — *"How do we ___ so that ___?"* — and success criteria exist.
2. **Pick the archetype** — the intake answers route you to one of [archetypes/](archetypes/). Start at the simplest rung that plausibly solves the root problem; every archetype names the simpler thing to try first.
3. **Work the blocks** — the archetype's block manifest lists which decisions you owe and its default option for each. Follow the links into [blocks/](blocks/) wherever your project diverges from the defaults.
4. **Write the design doc** — the archetype's design-doc checklist is the table of contents. Copy and customize the archetype's diagram from [diagrams/](diagrams/).

Or let Claude drive: the `/new-design` skill takes a project brief, runs the same intake (it will push back on solution-shaped briefs), and assembles a first-draft design doc in **two formats**: markdown (the durable, diff-able artifact) and a self-contained HTML page with the architecture diagram customized to your actual choices (the stakeholder-facing version).

## Layout

| Path | What it is |
|---|---|
| [PRINCIPLES.md](PRINCIPLES.md) | The design philosophy all content is written against |
| [blocks/](blocks/) | One file per architectural decision area — decision criteria, options simplest-first, failure modes, interfaces. All follow [blocks/_TEMPLATE.md](blocks/_TEMPLATE.md) |
| [archetypes/](archetypes/) | Whole-system assemblies: fit description, block manifest with defaults, data flow, variations, design-doc checklist. All follow [archetypes/_TEMPLATE.md](archetypes/_TEMPLATE.md) |
| [diagrams/](diagrams/) | One self-contained HTML architecture diagram per archetype — open directly in a browser |
| [intake/](intake/) | The design questionnaire: problem framing → people & adoption → technical requirements |
| `.claude/skills/new-design/` | The `/new-design` generator skill |

## Maintaining the kitchen

- **Tooling churn** goes in a block's "Current picks" subsection only — the decision reasoning above it should never need to change because a vendor shipped something.
- **New patterns**: update the affected block's Options table. Fork a new block or archetype only when the *decision structure* itself changed, not the answers.
- **New principles**: add to [PRINCIPLES.md](PRINCIPLES.md) as they emerge — it's a living document.
