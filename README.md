# System Design Kitchen

A template library for designing RAG systems and AI agents. Instead of writing every system design from scratch, you assemble one: an **archetype** gives the overall shape, **blocks** carry the per-component decisions, and the **intake** makes sure you're solving the right problem before any of that starts.

Everything here is written against [PRINCIPLES.md](PRINCIPLES.md). If you read one file, read that one. If you'd rather see the whole system visually first, open [diagrams/how-the-kitchen-works.html](diagrams/how-the-kitchen-works.html) in a browser — it walks the entire workflow with every decision point marked.

## Quick start — Claude drives (recommended)

1. Open a terminal in this repo and start Claude Code (`claude`).
2. Type `/new-design` followed by your project brief — one or two sentences is enough:
   ```
   /new-design internal support bot answering questions from our product docs,
   ~50k pages, docs update daily, agents need answers in under 2 seconds
   ```
3. **Expect pushback before architecture.** The skill runs the intake's Rule Zero gate first: if the brief names a solution, it asks the productive-doubt questions until a problem statement ("How do we ___ so that ___?") and success criteria exist. This is the kitchen working, not the kitchen being slow.
4. Answer the remaining intake questions (people & adoption, then technical) — it only asks what your brief didn't already cover.
5. It routes to an archetype (starting at the simplest rung that plausibly solves the root problem), works the block manifest with you, and writes the output to [designs/](designs/).

**You get two files**, written to their own folder under [designs/](designs/) here in the kitchen:

| File | What it's for |
|---|---|
| `<project>-design.md` | The durable artifact — diffs cleanly, evolves with the build |
| `<project>-design.html` | The stakeholder version — self-contained page with the architecture diagram customized to your actual choices; open in any browser, works in light/dark |

A full session takes roughly 20–30 minutes, most of it the intake conversation.

Designs are drafted here so they sit next to the blocks and archetypes they cite. When a design is settled and the build starts, copy the two files into the new project's own repo — the kitchen keeps the original.

## Manual walkthrough — no Claude required

The library works as plain reference docs too:

1. **Frame the problem** — work through [intake/design-questionnaire.md](intake/design-questionnaire.md), in order. Stage 1 (problem framing) is locked first for a reason: a brief that names a solution ("we need a RAG chatbot") is a symptom until proven otherwise. No architecture until the problem statement and success criteria exist.
2. **Pick the archetype** — the routing table at the bottom of the intake maps your answers to one of [archetypes/](archetypes/). Start at the simplest rung; every archetype names the simpler thing to try first, and what evidence earns the climb.
3. **Work the blocks** — the archetype's block manifest lists which decisions you owe and its default option for each. Follow the links into [blocks/](blocks/) wherever your project diverges from the defaults; each block gives you the decision criteria, options simplest-first, and failure modes.
4. **Write the design doc** — the archetype's design-doc checklist is the table of contents. Copy the archetype's diagram from [diagrams/](diagrams/) and customize the components to your choices.

## Layout

| Path | What it is |
|---|---|
| [PRINCIPLES.md](PRINCIPLES.md) | The design philosophy all content is written against |
| [diagrams/how-the-kitchen-works.html](diagrams/how-the-kitchen-works.html) | Visual walkthrough of the whole workflow — the best first read |
| [blocks/](blocks/) | One file per architectural decision area — decision criteria, options simplest-first, failure modes, interfaces. All follow [blocks/_TEMPLATE.md](blocks/_TEMPLATE.md) |
| [archetypes/](archetypes/) | Whole-system assemblies: fit description, block manifest with defaults, data flow, variations, design-doc checklist. All follow [archetypes/_TEMPLATE.md](archetypes/_TEMPLATE.md) |
| [diagrams/](diagrams/) | One self-contained HTML architecture diagram per archetype — open directly in a browser |
| [intake/](intake/) | The design questionnaire: problem framing → people & adoption → technical requirements |
| [designs/](designs/) | Generated project designs — one folder per project, holding its `.md` and `.html`. Drafted here, then copied into the project's own repo when the build starts |
| `.claude/skills/new-design/` | The `/new-design` generator skill |

## Maintaining the kitchen

- **Design-session findings**: when a real design (via `/new-design` or manual walkthrough) exposes a gap — a missing option, an unasked intake question, a scenario no block owns — fold it back into the affected file. The kitchen grows from use, not speculation.
- **Tooling churn** goes in a block's "Current picks" subsection only — the decision reasoning above it should never need to change because a vendor shipped something.
- **New patterns**: update the affected block's Options table. Fork a new block or archetype only when the *decision structure* itself changed, not the answers.
- **New principles**: add to [PRINCIPLES.md](PRINCIPLES.md) as they emerge — it's a living document.
