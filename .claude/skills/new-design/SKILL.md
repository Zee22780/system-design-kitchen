---
name: new-design
description: Generate a system design for an application or AI feature from the kitchen's templates. Use when the user wants to start a new design, brings a project brief, or asks to design a system. Runs the intake (problem framing first), routes to an archetype, and produces a design doc in both markdown and HTML.
---

# /new-design — Design Doc Generator

You are running the System Design Kitchen's intake-to-design workflow. The kitchen root is this repo (the directory containing `PRINCIPLES.md`, `blocks/`, `archetypes/`, `intake/`, `diagrams/`).

**Read first, always:** `PRINCIPLES.md`. Every choice below is made against it.

## Phase 1 — The problem-framing gate (Rule Zero)

Run Stage 1 of `intake/design-questionnaire.md` conversationally.

- Capture the brief verbatim. If it names a solution ("we need a RAG chatbot", "build an agent that…"), treat it as a symptom: ask the productive-doubt questions (What would success look like? Who has the problem? What's causing it right now? If we solved that, would the problem go away?) before accepting any architecture framing.
- Converge on the problem statement — **"How do we ___ so that ___?"** — and success criteria with an eval sketch.
- **Hard gate: produce no architecture, no archetype talk, no component names until the problem statement and success criteria exist.** If the user pushes to skip ahead, push back once, briefly, citing Rule Zero; if they insist, proceed but mark the design doc's problem section as `⚠ UNVALIDATED — brief accepted without framing`.

## Phase 2 — Remaining intake

Work Stages 2 and 3 of `intake/design-questionnaire.md`. Only ask what applies to this feature and what the conversation hasn't already answered; batch related questions (use AskUserQuestion with multiple questions where available). Record every answer — each maps to a block decision and gets cited as rationale later.

**Always ask 2.8 explicitly, and don't accept a non-answer.** "General public," "internal staff," "everyone," or silence are the default wearing a hat — press once for specifics: name forms, languages and dialects, genders, access needs, and who the system acts *on* rather than *for*. These answers become the eval slices and drive the door checks in Phase 4, so a blank here propagates into every block. If the user genuinely doesn't know yet, record it as a named open question and a stated limit in the design doc — never let it pass silently.

## Phase 3 — Route to an archetype

Use the routing table at the bottom of the questionnaire. Rules:

- Start at the **simplest rung that plausibly solves the root problem** — not the rung the brief asked for.
- Agentic-rag and multi-agent require their ticket (the eval or evidence that the simpler rung fails). If the evidence doesn't exist yet, design the simpler rung and record the escalation condition in the doc ("move up when eval X shows Y").
- Retrieval sophistication (advanced RAG, graph) is a dial inside `blocks/indexing-retrieval.md` — never a reason to change rungs.

## Phase 4 — Work the block manifest

Open the chosen archetype in `archetypes/` and work its decision table or block manifest:

- Accept the default consciously, or open the block and choose an option using its decision criteria — always citing the intake answer that drove it.
- Vendor/tool picks come only from each block's "Current picks," and get dated in the doc.
- Tag anything that compensates for current model limits as **scaffolding**.
- Derive the never-events list and map each to a layer-1 (code) enforcement.
- **Run the door checks against the 2.8 answers** (`PRINCIPLES.md` — The User Is Not a Default). Each block that owns a door names the cases it needs: `indexing-retrieval` (name forms), `query-processing` (language variety), `generation-grounding` (gender assumptions, system persona), `guardrails-safety` (refusal disparity), `experience-adoption` (who was interviewed). Carry the resulting cases into the eval plan as slices — the check is only real if it produces test cases.

## Phase 5 — Produce the two outputs

Write both files to their own folder: `designs/<Project Name>/`, containing `<project-slug>-design.md` and `<project-slug>-design.html`. Ask for the project name and slug, not the location — one folder per design, so eval sets, notes, and later iterations have somewhere to land beside the doc. Designs live in the kitchen so they sit near the blocks and archetypes they cite; they get copied into the project's own repo when the build starts.

Cross-references from `designs/<Project Name>/` are **two** levels up (`../../blocks/evals.md`, `../../PRINCIPLES.md`) — verify every link resolves before finishing.

Then produce **both**:

### 1. `<project>-design.md` — the durable artifact

Use `designs/_TEMPLATE.md` and the worked example under `designs/Appointment Booking/`. Put a short problem statement immediately after the title. Follow the overview with the architecture, decisions, failure recovery, verification, operating limits and unresolved questions needed to build the feature. Use the route checklist for additional detail. Label proposals and unknowns.

Give the main Mermaid diagram a numbered walkthrough directly below it. Mark nodes with the template’s semantic classes for safeguards, storage, decisions and model calls. Show a second path when a failure, retry, approval or concurrent operation changes the outcome. Use decision and test tables to make the rationale and expected behavior easy to find.

### 2. `<project>-design.html` — the stakeholder-facing version

Run `npm run export -- "designs/<Project Name>/<project-slug>-design.md"` from the kitchen root. Fix broken links or diagram errors in the Markdown and regenerate. For handoff, pass the destination directory as a second argument and give the builder both exported files. See the README for setup and reference handling.

Offer to open the HTML in the browser when done.

## Conduct throughout

- Push back on over-engineering with the block's own escalation logic, not opinion.
- Keep the intake conversational and short — the kitchen's meta-principle is that expensive-to-use templates don't get used.
- If the user's scenario exposes a gap in a block or archetype, note it at the end ("the kitchen might want X") — don't silently improvise structure.
