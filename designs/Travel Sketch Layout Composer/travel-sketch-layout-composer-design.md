# Travel Sketch Layout Composer — System Design

**Archetype:** [Pipeline RAG](../../archetypes/pipeline-rag.md) *(adapted — see §3)* · **Diagram + stakeholder version:** [travel-sketch-layout-composer-design.html](travel-sketch-layout-composer-design.html)
**Date:** 2026-08-12 · **Status:** design complete, build not started · **Written against:** [PRINCIPLES.md](../../PRINCIPLES.md)

---

## 1. Problem statement & success criteria

> **How do we give travel journal keepers a fast, well-matched layout starting point for each memory so that they stop stalling on composition and finish spreads they're proud of?**

### The brief, as given

> "I want to build an application that generates sketchbook layouts for my travel journal. I think the audio and video features should be deferred until later but I'd like to focus on the visual layout generation which is the core of the product."

The source material — [Travel Journal Companion App — Product Brief.md](Travel%20Journal%20Companion%20App%20—%20Product%20Brief.md) — describes a larger companion app (QR codes linking journal spreads to field recordings and video). The brief handed to this design **narrows** that on purpose. The brief also names a solution ("generates sketchbook layouts"); framing surfaced the actual problem underneath it: people who enjoy travel drawing/painting stall on **composition** — which of the journal's own 11 layout families fits a given memory, and how their specific photos and text map into it — and end up dissatisfied with how the journal turns out. That's a narrower, different problem than "digitize the journal" or "add sound and motion," and it's the one this design solves.

| | Problem | Unit | Scope here |
|---|---|---|---|
| **A** | Composition stalling — which layout fits, how content maps into it | One memory | **Built** |
| **B** | Sound/motion companion (field recordings, video, QR-linked memory pages) | The full companion app | **Deferred — not this design** |

A is self-contained: it needs no QR system, no permanent memory pages, no audio/video pipeline. Nothing in B blocks A, and nothing built here should assume B exists.

### Success criteria — a proxy chain, top link openly unvalidated

The problem statement is outcome-anchored ("finish spreads they're proud of"), and this design has no way to observe a physical page being finished. That's stated rather than papered over.

| # | Criterion | Measurable now? | How |
|---|---|---|---|
| 1 | **Completion** — people finish more spreads they're proud of | ❌ | No in-app signal reaches the physical page. Needs real users tracked over real trips. **The stated limit of this design.** |
| 2 | **Fit quality** — suggested layouts genuinely match the memory's content and mood | ✅ | Acceptance/override rate across the shown top-3, judged against a curated set; qualitative transcript review |
| 3 | Suggestions read as a genuine creative aid, not a generic or robotic pick | ✅ | Qualitative review, sampled across the skill-range slice (§8) |
| 4 | The tool works as well for someone who rarely draws as for a confident illustrator | ✅ | Fit-acceptance and satisfaction scored disaggregated by skill level, not aggregate |

**What failure looks like:** a suggestion that's technically defensible (fits *a* rule from the layout system) but feels generic or wrong for the specific memory — the user overrides every time, stops trusting the shortlist, and reverts to browsing the reference document manually. That's a silent regression to the status quo this system exists to fix, and it wouldn't show up in a "did it crash" metric.

**What would validate criterion 1:** real users, real trips, some proxy for "I finished this page and I'm glad I did" (even a lightweight in-app "used this" / "didn't finish" signal collected honestly, not inferred). Named as future work, not claimed here.

---

## 2. Stakeholders & adoption

### Who this is for, in specifics

**People who enjoy travel drawing and painting but struggle to find satisfaction in how their travel journals turn out** — a *wide skill range*, from confident illustrators who just need composition structure to people who rarely draw and need more compositional hand-holding. The reasoning and language the system uses has to work for both ends without alienating either (§8, skill-range slice).

### Who the system acts *on*, not *for*

**People who appear in the traveler's photos** — travel companions, strangers in a piazza, a shopkeeper. A vision model reads these photos to judge composition fit. They never see the app, never consented to being analyzed, and have no voice in this design. The blast radius is low relative to Discovery Call's prospects (no resource is routed, no decision is made *about* them) — but a vision model that infers or states identity attributes about a real, non-consenting person is still a real harm, not a hypothetical one. This drives the never-events in §7.

### Who was not in the room

Only the requesting user was interviewed, and they are themselves a member of the target population — a meaningful pairing, but a single data point. The other end of the named skill range (people who rarely draw, who most need compositional help and are least equipped to judge whether a bad suggestion is the tool's fault or their own) was **not** interviewed. Every claim in this doc about what a beginner needs is a hypothesis, not a requirement.

### Named limits

- No user research beyond the requester.
- Language/script variety in titles and captions, and color-vision/low-vision access needs: **not confirmed in scope, not confirmed out** — written down per [PRINCIPLES.md](../../PRINCIPLES.md) rather than silently defaulted.
- People photographed by the traveler are unrepresented by construction (see above).

### Autonomy: rung 1 (suggest), with a deliberately low ceiling

Per [experience-adoption](../../blocks/experience-adoption.md) — start a rung below stated comfort, and the intake's own answer ("loose reference," not "precise region spec") already puts this system at the low end on purpose.

| Rung | What it does | Earned by |
|---|---|---|
| **1 — Suggest** *(start here)* | Delivers top-3 ranked layouts + stated reasoning + a loose content→region reference. User does all the drawing. | — |
| 2 — Draft | System renders a precise, ready-to-place mockup instead of a loose reference. | Not sought now — the intake explicitly chose loose reference over precise spec. Would need its own design decision, not an automatic climb. |
| 3 — Act with approval / 4 — Autonomous | **Not applicable to this system.** | There is nothing to act on — no external state changes, no publish step, no send. The physical page is drawn by hand regardless of what the app does. A layout choice is an aesthetic judgment about the user's own creative work; keeping it a suggestion is a design ceiling, not a rung not yet reached. |

### Surfacing policy

Not the async/interrupt problem Discovery Call had — this is a single foreground session: the user opens the app, submits a memory, waits (synchronously) a few seconds, and sees the result inline. Nothing surfaces outside that session; there are no notifications, digests, or background interruptions to design here. The calm-tech question that *does* apply is perceived latency during the wait (§9) — progressive disclosure ("reading your photos…" → "matching layouts…") rather than a blank spinner.

---

## 3. Archetype: Pipeline RAG *(adapted)*

**Why:** the flow is enumerable in advance (memory in → analyze → match → validate → present), no step's *existence* depends on a previous result, and the system takes no actions beyond suggesting. That's [pipeline-rag](../../archetypes/pipeline-rag.md)'s shape — [agent-orchestration](../../blocks/agent-orchestration.md) stays at the archetype's fixed default, Option 2 (workflow).

**Simpler rung considered — "just context":** genuinely close, and worth stating why it was rejected rather than assumed. The 11-template registry trivially fits in context today, and there's no dynamic branching — so by the routing table's letter, "just context, no system" is the naive read. It's rejected because there **is** a real system here regardless of retrieval complexity: a vision-analysis step, a structured-matching step, a validation gate, and a rendering step, plus the intake's stated requirement that the template registry *"needs to grow/customize"* over time. Retrieval starts trivial; the system around it doesn't.

**The adapted mapping (stated plainly, and flagged for the kitchen in §12):**

| Pipeline RAG concept | What it is here |
|---|---|
| Corpus | The layout template registry (11 families today, growing/custom later) — not documents |
| Query | A memory's content: photos (read by a vision model) + title/caption/date/location — not a typed question |
| Retrieval | Full-registry context inclusion (Option 1), not vector/keyword search — see [indexing-retrieval](../../blocks/indexing-retrieval.md) in §4 |
| Answer | Top-3 ranked layout suggestions with stated reasoning and a loose composition mapping — not prose with citations |

**Escalation condition (→ [agentic-rag](../../archetypes/agentic-rag.md)):** none anticipated. Matching a memory against a small, fully-visible template registry has no reason to become iterative (there's no "search again based on what came back" step). Not built, not designed for.

**Explicitly not a reason to escalate:** the registry growing. That's an [indexing-retrieval](../../blocks/indexing-retrieval.md) dial (§4), not an archetype change.

---

## 4. Block decisions

| Block | Choice | Rationale (intake answer) | vs. default |
|---|---|---|---|
| [ingestion-pipeline](../../blocks/ingestion-pipeline.md) | MVP: the 11 templates are authored directly as structured records (id, family, name, slot map, best-for tags) — no OCR/parse pipeline. Escalate toward the "user-authored corpus" variation (editorial gates, content-gap loop) once the registry accepts custom/user-submitted templates. | "Needs to grow/customize" — named as future state, not current | ⚠ deviation (default is scheduled batch) |
| [chunking-strategy](../../blocks/chunking-strategy.md) | N/A — each template is already an atomic structured record. | Fixed, tiny registry | — |
| [indexing-retrieval](../../blocks/indexing-retrieval.md) | **Opt 1** (context inclusion) now — 11 templates trivially fit. **Escalation trigger, written now:** move to opt 2 (metadata filter) or opt 3 (vector) once the registry grows past comfortable context size or gains per-user custom families. | "Needs to grow/customize" — not yet earned past opt 1 | ⚠ deviation (default is opt 2–3) |
| [query-processing](../../blocks/query-processing.md) | N/A — input is multimodal memory content, not a typed NL query needing rewriting. | Structural, not a chat interface | — |
| [generation-grounding](../../blocks/generation-grounding.md) | Adapted "citations"-equivalent: every suggested layout carries **stated reasoning** naming which visual/content cues drove the match — the legibility mechanism standing in for a source citation. Structural constraint: the analysis is grounded in what's *actually* in the photo (schema has no room to invent), and the match is grounded in the *real* registry (schema validated against it in code, §7). Persona: a calm, editorial voice, chosen deliberately — matching the journal's own "beautiful, calm, minimal" direction, not inherited. | "Vision model reads photos" (multimodal grounding); "top-3 alternatives" (a soft, structural disconfirmation — never a forced single confident pick) | on default (adapted) |
| [agent-orchestration](../../blocks/agent-orchestration.md) | **Opt 2** (workflow) — one model call in the hot path: analyze photos+text against the full registry → rank + reason top-3, wrapped in code steps before and after. | Fixed by the archetype; enumerable flow | fixed |
| [experience-adoption](../../blocks/experience-adoption.md) | **Rung 1 (suggest)**, with a deliberate ceiling (§2) | "Loose reference," low blast radius | on default |
| [delivery-surface](../../blocks/delivery-surface.md) | **Opt 3** (dedicated app) — matches the product brief; streaming/progressive disclosure during the synchronous wait. | "Actively waiting, near-real-time" | on default |
| [cost-latency-models](../../blocks/cost-latency-models.md) | **Opt 1** (one frontier vision-capable model). No tiering. No hard ceiling given — **recorded as an open question** (§11), not a silent assumption. | "Quality over speed/cost" explicitly chosen | on default |
| [memory-state](../../blocks/memory-state.md) | **Opt 1** (stateless) for the matching/reasoning step itself. Ordinary product data (trips, memories, past suggestions) is normal app storage — a different concern from this block, called out explicitly so the two aren't conflated. | "Stateless per memory (MVP)" explicitly chosen | on default |
| [tool-design](../../blocks/tool-design.md) | N/A — no tool-calling loop; one structured-generation step. | Matches archetype ("no tools in this shape") | — |
| [guardrails-safety](../../blocks/guardrails-safety.md) | **Layer 1** (deterministic): template-ID validated against the registry in code; the analysis output schema has no field for identity attributes (gender/ethnicity/age), so the model has nowhere to put one even if it tried. **Layer 2**: no raw image bytes persisted in logs/telemetry — only structured outputs. Never-events in §7. | Vision-model-reads-photos decision; photos are personal data regardless of whether accounts/multi-tenancy are in scope | on default |
| [evals](../../blocks/evals.md) | **Opt 2** (curated + code graders) for template-ID validity and schema correctness; **Opt 3** (calibrated judge) for fit-quality and reasoning specificity. | Fit quality is a judgment call; template-ID correctness is mechanical | on default |
| [observability](../../blocks/observability.md) | **Opt 1** (structured logs) — log the analysis output, matched template IDs, and reasoning per request; explicitly *not* raw images (guardrail above). | "Why did it suggest this?" should be answerable from the log alone | on default |

**Out of scope for this design, by the intake's own answer:** multi-user account isolation and private photo storage. The generation flow assumes accounts/storage exist elsewhere; see [memory-state](../../blocks/memory-state.md)'s isolation guidance if/when that design is written.

### Current picks (dated 2026-08)

Vendor choices only — everything above survives these changing.

- **Model:** one frontier vision-capable model for the analyze+match call. No tiering until per-step evals justify it.
- **Registry storage:** the 11 (growing) templates as version-controlled structured data (JSON/YAML), not a database table, while the count stays small and hand-curated.
- **Eval harness:** pytest-style scripts, versioned with the code, per the kitchen's default.

---

## 5. Data flow

### Memory in → suggestions out (synchronous, human waiting)

```
memory intake (photos + title/caption/date/location)
  → 1. Validate + prep inputs         [code — file type/size checks]
  → 2. Assemble grounded prompt        [code — full template registry + composition-only analysis instructions]
  → 3. Analyze + match                 [model — one multimodal call: reads photos+text,
                                          scores fit against every registry entry,
                                          returns ranked top-3 + reasoning + loose region mapping]
  → 4. Validate template IDs           [code — hard gate against the registry]
  → 5. Render loose composition preview[code — no pixel-precise placement]
  → present top-3 + reasoning to user
```

**Why one model call, not several.** The registry is small enough to read in full alongside the photos in a single pass — splitting "analyze the photo" from "match against the registry" into two calls would add latency and cost without a stated need. This matches [pipeline-rag](../../archetypes/pipeline-rag.md)'s own default: "one model call in the hot path... keep it that way until evals force otherwise."

**Step 3's output schema is itself a guardrail.** The structured output the model returns has fields for: per-photo composition-relevant features (orientation, subject type, dominant palette description, people-count bucket), a mood/tone read from the title and caption, and — per suggested template — a `template_id`, `fit_reasoning` (which specific cues drove the match), a `fit_label` (strong / good / loose — never a bare probability), and a loose `region_assignment`. There is **no field for identity attributes** of people in the photo. This is Guardrails-Safety's Layer 1 applied to a schema instead of a validator: the model can't emit what the schema has no room for.

**Step 4 is the hard gate.** Every `template_id` in the model's output must exist in the current registry. Unmatched → reject → regenerate once → degrade to "none of the current templates are a strong fit — here's the full library" (an honest disconfirmation-shaped fallback, not a forced weak match). This is the equivalent of Discovery Call's quote-validation gate, adapted to a small closed vocabulary instead of a transcript.

**Step 5 is code, deliberately.** Pixel-precise rendering was explicitly ruled out by the intake ("loose reference" over "precise region spec") — this step draws simple boxes/labels ("hero photo here," "title here") from the model's `region_assignment`, not a finished mockup.

---

## 6. Failure modes & detection

| Failure | Blast radius | How you'd know | Mitigation |
|---|---|---|---|
| **Suggestion reasoning describes photo content that isn't there** | Feels uncanny; erodes trust fast, since the user was the one who took the photo | Qualitative review, spot-checking reasoning against the actual image | Analysis prompt/schema scoped to composition-relevant, verifiable-from-image features only |
| **Fit is technically defensible but feels generic or wrong** | User overrides every time, stops trusting the shortlist, reverts to manual browsing — the exact status quo this system exists to fix | Acceptance/override rate; qualitative "felt off" review | Top-3 with stated per-candidate reasoning, not a forced single pick |
| **Invented template ID** | Rendering breaks; if unguarded, could silently reference a nonexistent layout | Layer-1 validation error rate, tracked as a metric | Code-level registry validation; reject → regenerate once → degrade |
| **Identity inference about a photographed person** | Representational harm to someone who never consented to being analyzed, and never sees the output | Eval cases with people in photos (§8); qualitative review | Output schema has no identity fields (§5); prompt scoped to composition-only features |
| **Beginner-skill users bounce off design-vocabulary reasoning** | The "wide skill range" user promise is broken for half the named population, silently | Fit-acceptance and satisfaction scored **disaggregated by skill level**, not aggregate | Plain-language reasoning; no assumed design jargon; eval slice (§8) |
| **Registry growth outpaces context-stuffing** | Match quality degrades or cost/latency creeps up as templates are added, unnoticed until it's bad | Context-size and cost-per-suggestion tracked in observability; match-quality regression checked as the registry grows | Named escalation trigger to indexing-retrieval opt 2/3 (§4) — an eval showing degradation is the ticket up |
| **Cost blowup from a frontier model at broader-product scale** | Unit economics surprise, discovered late | Cost-per-suggestion tracked from day one even without a pinned ceiling | Open question (§11) named rather than silently assumed away |

---

## 7. Never-events → enforcement

The model is never the last line of defense. Where a hard code gate isn't fully achievable (row 2), that's stated honestly rather than overclaimed.

| # | Never-event | Enforcement |
|---|---|---|
| 1 | A suggested layout isn't in the current template registry | **Layer 1 (code).** `template_id` validated against the registry; unmatched → reject → regenerate once → degrade to "no strong match" |
| 2 | Suggestion reasoning asserts photo content that isn't actually present | **Layer 1 (schema) + Layer 3 (eval).** Analysis schema scoped to composition-relevant, verifiable features; **not** a hard code gate the way a quote-match is — this is the honestly weaker row, backstopped by qualitative and confounder-style eval cases (§8), not claimed as fully enforced |
| 3 | The system asserts an identity attribute (gender, ethnicity, age) of a person in a photo | **Layer 1 (schema).** The structured output schema has no field for identity attributes — the model has nowhere to put one, not merely an instruction not to |
| 4 | Raw photo bytes persist in logs/telemetry beyond the analysis call itself | **Layer 1 (code).** Observability logs structured outputs (template IDs, reasoning) only; raw images are never written to the logging path |
| 5 | Cross-user photo access | **Out of scope by intake decision** (§4) — flagged as an inherited risk the moment this design is embedded in a multi-user product, not enforced here |

---

## 8. Eval plan

Per [evals](../../blocks/evals.md). Component-level (schema validity, template-ID correctness) measured separately from end-to-end (does the *right* layout get suggested).

### Component evals

| Stage | Metric | Bar |
|---|---|---|
| Analysis schema | Schema validity rate; identity-field leakage (should be structurally zero) | 100% valid; zero identity-attribute output |
| Template-ID validation | Invalid-ID rate before the gate catches it | Tracked as a health metric, not a pass/fail — the gate exists precisely because this won't be zero |
| Fit quality | Acceptance/override rate against a curated set of real memory examples with human-judged best-fit layout(s) | The shipping bar |
| Reasoning specificity | Fraction of `fit_reasoning` that names a specific, checkable cue vs. generic filler ("this fits well") | A rising generic rate is the decay signal — same test as [generation-grounding](../../blocks/generation-grounding.md)'s specificity rate, adapted |

### The slices (from intake 2.8)

| Slice | What it catches | v1 |
|---|---|---|
| **Confident illustrator vs. rarely-draws beginner** | Whether reasoning and suggestions work for both ends of the named skill range, or quietly assume design vocabulary only one end has | Built — self-reported skill level tagged on eval cases |
| Language/script variety in titles & captions | Whether mood/tone reading degrades on non-English input | **Named, not built** — no traffic yet; written down as a limit (§2), not scored around |
| Color-vision/low-vision access needs | Whether the rendered preview (§5) communicates region types without relying on color alone | **Named, not built** — same reasoning |

### Door checks carried into eval cases

- **generation-grounding's gender/identity door:** cases with people in photos — confirm no fabricated identity claims survive into `fit_reasoning`, and that the persona (calm/editorial) is applied consistently, not inherited from a default.
- **guardrails-safety's refusal-disparity door:** watch for content-moderation false positives on travel photos of religious sites, non-Western dress, or crowds — a minor but named watch item given the vision-model dependency.
- **experience-adoption's "who was interviewed" door:** only the requesting user so far. Pre-launch validation with rarely-draw-skill users is named explicitly as a to-do (§11), not assumed satisfied.

### Qualitative review

A standing practice of reading real generated suggestions against real travel photos, sampled deliberately across the skill-range slice — not whichever example is convenient. Read with the aperture open: does this feel like a genuine creative aid, or a generic, robotic pick that happens to satisfy a rule? A felt "off" is a finding to chase down, never overruled by a green acceptance-rate number ([PRINCIPLES.md](../../PRINCIPLES.md) — Texture Is Signal).

### Reporting

Every metric reported disaggregated by the skill-range slice at minimum. The aggregate is never the headline view.

---

## 9. Cost & latency budgets

| | Budget | Rationale |
|---|---|---|
| **Latency per suggestion** | **Open question** — no ceiling pinned by intake | "Quality over speed/cost" was chosen explicitly, but that's a preference, not a number. Default: progressive disclosure ("reading your photos…" → "matching layouts…") to shape perceived latency regardless of what the actual number turns out to be. |
| **Cost per suggestion** | **Open question** — no ceiling pinned | Same reasoning. Tracked from day one in observability so the invoice isn't the first signal, even without a target to alarm against yet. |
| **Model tier** | One frontier vision-capable model, no tiering | "Quality over speed/cost" argues directly against a cheap-tier-first approach; tiering would need its own evals to justify later |

**Explicitly not optimizing yet.** Per [cost-latency-models](../../blocks/cost-latency-models.md), the value-vs-cost check runs before optimization work — and this design doesn't yet have a task-value number to check against (§11), so it stays at the simplest option (one frontier model) rather than guessing at tiers.

---

## 10. Scaffolding tags

*If the model were twice as capable, would this component still exist?*

| Component | Verdict |
|---|---|
| Full-registry context inclusion (indexing-retrieval opt 1) | **A simplicity choice with a named escalation trigger** (§4), not scaffolding in the model-weakness sense — kept distinct from the row below on purpose |
| Regenerate-once-then-degrade retry on invalid template ID | **Scaffolding** — compensates for imperfect instruction-following; re-evaluate as models improve |
| Analysis schema with no identity fields | **Structural** — this is a guardrail, not a model-capability workaround; it stays regardless of model quality |
| Template-ID validation in code | **Structural** — humans (or code) needing to verify model output against a real registry never goes away |
| Composition-only scoping in the analysis prompt | **Structural** — this is the never-event 3 mechanism (§7), not a stopgap |
| Loose (not pixel-precise) rendering | **Structural, but a deliberate scope choice, not a capability limit** — the intake explicitly chose loose reference; a more capable model wouldn't change that decision |

---

## 11. Open questions

1. **Cost/latency ceiling per suggestion** — unpinned; "quality over speed/cost" is a preference, not a number.
2. **Completion proxy** — no in-app signal reaches the physical page; the top link of the success chain (§1) is unvalidated by construction, not by oversight.
3. **Language variety and color-vision/low-vision needs** — not confirmed in or out of scope; a named limit, not a silent default.
4. **Who authors new templates as the registry grows** — the product team curating them, or eventually user-submitted templates? Affects when [ingestion-pipeline](../../blocks/ingestion-pipeline.md) and [indexing-retrieval](../../blocks/indexing-retrieval.md) escalate past their MVP defaults.
5. **No one from the "rarely draws" end of the named skill range has been interviewed.** The system is designed to serve them but hasn't been validated against them. First thing to fix before broader launch.
6. **When (if ever) to climb to experience-adoption rung 2** (a precise, ready-to-place mockup instead of a loose reference) — explicitly deferred, not this design's scope, and not an automatic consequence of anything built here.

---

## 12. Notes for the kitchen

**Pipeline RAG's shape generalizes past document Q&A, and the block defaults don't quite say so.** The archetype's *orchestration* — code-driven, single-pass, one model call in the hot path — fit this system exactly. But its block defaults (citations, refusal tuning tuned for "not in the corpus," document ingestion with parse/OCR ladders) assume the corpus is prose and the output is prose grounded in it. This design's "corpus" is a small structured option-set (a template registry) and its "answer" is a structured, non-prose classification-plus-composition — closer to *retrieval-augmented generation over a fixed option-set* than *retrieval-augmented Q&A*. The kitchen may want a line noting this generalization explicitly (the way the language-variety door was noted as migrating upstream in the Discovery Call design), or eventually a named variation alongside "Conversational" and "Multi-corpus" in pipeline-rag's common-variations table — something like **"Structured matching"**: small fixed/growing option-set as the corpus, structured (non-prose) output, citations replaced by stated per-candidate reasoning.

---

**Stakeholder version with architecture diagram:** [travel-sketch-layout-composer-design.html](travel-sketch-layout-composer-design.html)
