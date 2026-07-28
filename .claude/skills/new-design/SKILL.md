---
name: new-design
description: Generate a system design for a RAG or agent project from the kitchen's templates. Use when the user wants to start a new design, brings a project brief, or asks to design a system. Runs the intake (problem framing first), routes to an archetype, and produces a design doc in both markdown and HTML.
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

Work Stages 2 and 3 of `intake/design-questionnaire.md`. Only ask what the conversation hasn't already answered; batch related questions (use AskUserQuestion with multiple questions where available). Record every answer — each maps to a block decision and gets cited as rationale later.

**Always ask 2.8 explicitly, and don't accept a non-answer.** "General public," "internal staff," "everyone," or silence are the default wearing a hat — press once for specifics: name forms, languages and dialects, genders, access needs, and who the system acts *on* rather than *for*. These answers become the eval slices and drive the door checks in Phase 4, so a blank here propagates into every block. If the user genuinely doesn't know yet, record it as a named open question and a stated limit in the design doc — never let it pass silently.

## Phase 3 — Route to an archetype

Use the routing table at the bottom of the questionnaire. Rules:

- Start at the **simplest rung that plausibly solves the root problem** — not the rung the brief asked for.
- Agentic-rag and multi-agent require their ticket (the eval or evidence that the simpler rung fails). If the evidence doesn't exist yet, design the simpler rung and record the escalation condition in the doc ("move up when eval X shows Y").
- Retrieval sophistication (advanced RAG, graph) is a dial inside `blocks/indexing-retrieval.md` — never a reason to change rungs.

## Phase 4 — Work the block manifest

Open the chosen archetype in `archetypes/` and work every row of its manifest:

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

Follow the archetype's design-doc checklist as the table of contents. Structure:

1. Problem statement + success criteria (verbatim from the gate)
2. Stakeholders & adoption: map, starting autonomy rung, written climbing criteria — plus **the named users from 2.8 in specifics**, who was not in the room, and any population named as a known limit
3. Archetype + why — including the simpler rung considered and the escalation condition
4. Block decisions table: block · choice · rationale (intake answer) · deviation-from-default flag
5. Data flow (from the archetype, adapted)
6. Failure modes & detection (from the chosen blocks, filtered to relevant)
7. Never-events → enforcement mechanism
8. Eval plan (from the Stage 1 sketch, expanded per `blocks/evals.md`) — including **the slices from 2.8 and the door-check cases from Phase 4**, with the note that scoring is reported disaggregated, not only in aggregate
9. Cost & latency budgets (per task/query, from intake 3.8–3.9)
10. Scaffolding tags — components expected to be deleted as models improve
11. Open questions
12. Link to the HTML version

### 2. `<project>-design.html` — the stakeholder-facing version

Same content, rendered as a self-contained HTML page **with the architecture diagram embedded**:

- Start from the chosen archetype's diagram in `diagrams/` (copy its full CSS and structure — this is the kitchen's visual language; keep it exactly). The language: white page with a faint 28px blueprint grid, deep indigo hero block with animated uppercase display title (staggered letter reveal; accent letters), fuchsia as the star/decision accent, teal for structural underlines, semantic colors (cobalt = model call, red = gate, green = store/output), lilac lanes with hairline borders, cards with gray borders and offset shadows tinted per semantic color. `diagrams/pipeline-rag.html` is the canonical exemplar — if an archetype diagram ever drifts from it, pipeline-rag.html wins. The tokens live in `design-tokens.css` (repo root) as the edit-point; outputs stay self-contained, so values are copied in, never linked. `designs/Discovery Call System/discovery-call-read-design.html` shows the design-doc sections (problem box, tables, tags, budget cards) in this language.
- **Customize the diagram to this design**: rename components to the actual choices (e.g., "Index" → "pgvector (hybrid)"), include optional lanes the design uses, delete optional lanes it doesn't, keep the legend and the code-vs-model color semantics.
- Below the diagram, render the design doc sections (problem statement first, then decisions table, budgets, never-events, eval plan) using the same card/lane styling.
- Must obey the diagram conventions in `CLAUDE.md`: fully self-contained (no external assets), light/dark via `prefers-color-scheme`, wide content in `overflow-x: auto` containers, every path on the page itself.

Offer to open the HTML in the browser when done.

## Conduct throughout

- Push back on over-engineering with the block's own escalation logic, not opinion.
- Keep the intake conversational and short — the kitchen's meta-principle is that expensive-to-use templates don't get used.
- If the user's scenario exposes a gap in a block or archetype, note it at the end ("the kitchen might want X") — don't silently improvise structure.
