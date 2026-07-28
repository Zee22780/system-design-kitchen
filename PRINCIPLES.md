# Principles

The design philosophy every block, archetype, and generated design in this kitchen is written against. Distilled from [AI Design Philosophy](notes/AI%20Design%20Philosophy.md) and [How I Think](notes/How%20I%20Think.md) (personal source docs, local-only) — read those for the full source thinking. A living document, same as its parents.

---

## Rule Zero: Frame the Problem Before the Architecture

**Source:** How I Think — problem framing, June 2026

People are eager to design because they erroneously think they understand the problem. Ask a group to define it and every person answers differently — the gap is almost never the solution, it's that nobody checked whether everyone's goal was the same. No architecture decision is meaningful until the problem statement exists.

**What this means in practice:**
- Every design starts with the Problem Framing Board: capture the **brief** as-is → surface the **goal** ("what is the stakeholder actually trying to achieve — separate from what they asked for") → converge on a **problem statement**: *"How do we ___ so that ___?"*
- Define success criteria and an eval plan before choosing any component
- The `/new-design` skill does not produce architecture until the problem statement and success criteria exist — its opening moves are the productive-doubt questions: *What would success look like? Who has the problem? What's causing this to be a problem right now? If we solved that, would the problem go away?*
- A brief that names a solution ("we need a RAG chatbot") is a symptom until proven otherwise

**The design question to keep asking:** *Are we solving the real problem, or the one that was easiest to state?*

---

# Part 1 — How Systems Land on People

## Calm Technology Is Architecture

**Source:** AI Design Philosophy — Calm Technology (Weiser & Brown)

Good technology lives at the periphery of attention and steps forward only on genuine signal. For agentic systems this is not cosmetic — it is a set of architectural decisions on par with retrieval strategy, and a design must make them explicitly.

**What this means in practice:**
- Async-first: background operation is the default, real-time interaction the exception
- An explicit **surfacing policy**: when is the system allowed to interrupt, what reaches the foreground, what stays peripheral
- An attention budget is a real budget, designed like a latency or cost budget
- Short responses, depth on demand — never fill space

**The design question to keep asking:** *Is this system working for the user, or demanding something from them?*

## Adoption Bends the Architecture

**Source:** AI Design Philosophy — Adoption Is a Design Constraint

A system doesn't exist until people use it. Adoption is not a rollout phase — it is a constraint that shapes the design itself, in permanent tension with technical correctness. Neither force wins.

**What this means in practice:**
- Stakeholder mapping and interviews are design inputs, done before architecting — the real requirements live in how people work today
- **Legibility**: the system explains itself — citations, visible reasoning, "why did it do that" answerable by a user, not just an operator
- **Where the system renders a judgment**, legibility also covers *"what would make this wrong?"* — naming the specific evidence that is absent or contrary, so the user knows what to check ([generation-grounding](blocks/generation-grounding.md) — disconfirmation). **Scoped, not universal:** it earns its place when the output is a judgment the user can't independently re-derive and will act on anyway. Elsewhere it is noise. A system that qualifies every answer has taught the user its qualifications mean nothing — that erodes trust rather than earning it. **Doubt is only informative when the system is also willing to be silent**
- **Gradual handoff**: autonomy is a ladder — suggest → draft → act-with-approval → act autonomously — so trust is earned, not demanded
- Design to fold into how people already work, not to demand they change first

**The design question to keep asking:** *Will the people this is for actually trust it, use it, and make it theirs?*

## Texture Is Signal

**Source:** AI Design Philosophy — Sensitivity as Heightened Perception

The felt sense that an interaction is *off* arrives before any metric catches it — and it is data, not noise. Systems should be designed and evaluated with the aperture wide open: tone, subtlety, and how things land on a real person are first-class inputs.

**What this means in practice:**
- Evals include qualitative review — reading real transcripts — as a first-class method beside automated scoring
- A felt "off" is a finding to be chased down, never overruled by a green dashboard
- Review interactions for how they land on someone tired, anxious, or struggling — not just the happy-path user
- The discomfort of a cold or extractive interaction is a defect; design to resolve it

**The design question to keep asking:** *What is this system perceiving about the person — and what is it missing?*

## The User Is Not a Default

**Source:** AI Design Philosophy — The User Is Not a Default, July 2026

Every system is built for someone. When nobody says who, the answer defaults to a white man — in who builders picture using the thing, and in how they picture AI itself (the roundtable of knights: authority personified male, while every servile assistant shipped female). Both are the same unexamined reflex. The work isn't adding groups to a list; it's displacing that default so it stops being the silent answer, and designing across the actual range of people a system meets — women, non-binary people, Black, Indian, Asian, disabled, older, multilingual users, and whoever else this system serves. An unstated user is still a specification; it just isn't one anybody reviewed.

The groups get named per design. What's fixed here is **where the default gets in** — those doors are finite even though the populations aren't, and checking them is what makes this a test suite rather than a sentiment.

**What this means in practice:**
- Each design names its real users in intake Stage 2 (question 2.8), in specifics — the library holds the commitment, the design doc holds the names
- The **doors** get checked every design, whoever the users are: names, language variety, gender assumptions, system persona, refusal disparity, who was interviewed, whose transcripts get read ([evals](blocks/evals.md) carries the checks)
- Evals are scored **disaggregated** — a single aggregate score hides this failure class by construction
- "We had no data for that population" is a finding about the system, not an excuse for it
- Where the default is unavoidable for now, it's stated in the design doc as a known limit — not left silent

**The design question to keep asking:** *Who did we picture using this — and who did we quietly leave out?*

---

# Part 2 — How Systems Are Built

## Templates Encode Decisions, Not Answers

The kitchen's job is to make every decision conscious, not to make it for you. This is the consulting instinct applied to architecture: open a crack of productive doubt, then let the design walk through it.

**What this means in practice:**
- Every block is framed as: here is the question, here is what makes each answer right
- Durable reasoning (why/when) stays separate from vendor picks ("Current picks" subsections), so tooling churn never invalidates the thinking
- A copied default that was never questioned is a bug in the process

**The design question to keep asking:** *Did we choose this, or did we just not decide?*

## Simplicity Is Earned Into Complexity

The most common design error in AI systems is over-engineering: multi-agent when a workflow works, agentic RAG when plain retrieval works, an agent when one prompt works. Complexity must be earned by evidence that the simpler version fails — this is Calm Technology's "never fill space" and root-cause thinking applied to architecture.

**What this means in practice:**
- Every block orders its options simplest-first
- Every archetype opens with a "try this simpler thing first" pointer down the ladder
- Escalate only when an eval shows the simpler version failing on the real problem

**The design question to keep asking:** *What is the simplest system that solves the root problem — and have we proven it insufficient?*

## Draw the Nondeterminism Boundary Deliberately

The central architecture decision in every AI system: what does deterministic code decide, and what does the model decide? Push everything you can into plain code; keep the LLM surface small, observable, and intentional. Workflow-vs-agent is this principle in disguise.

**The design question to keep asking:** *Does this decision need a model, or are we just avoiding writing the code?*

## Know What's Scaffolding

Models improve every few months. Some architecture is **structural** — the building itself (data pipelines, eval harnesses, tool interfaces). Some is **scaffolding** — the temporary frame that only exists to compensate for current model weakness (elaborate prompt chains, aggressive decomposition), and that comes down when the building can stand without it. Tag which is which, so today's optimal design doesn't calcify into next year's debt.

**The design question to keep asking:** *If the model were twice as capable, would this component still exist?*

## Design Backwards from Failure

AI systems fail differently: hallucination, silent retrieval misses, tool misuse, prompt injection, runaway cost. For every component, ask how it fails, how you'd *detect* that, and what the blast radius is — before asking how it works. Cost and latency are first-class constraints here: token economics shape AI architecture the way compute rarely shapes normal systems.

**The design question to keep asking:** *How does this fail, how would we know, and who gets hurt?*

---

# Meta: The Kitchen Itself

Templates that are expensive to use don't get used — Calm Technology applied to this library. The intake stays short, blocks stay scannable, and the kitchen earns its keep by making a design doc take an hour instead of a day, not by being exhaustive.

---

*Add principles here as they emerge, in step with [AI Design Philosophy](notes/AI%20Design%20Philosophy.md).*
