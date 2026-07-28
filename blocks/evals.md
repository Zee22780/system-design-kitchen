# Evals

How you know the system works — automated scoring *and* reading real transcripts. Owed by every system, and started before the system exists: success criteria are a Rule Zero gate output, not a post-launch addition.

## Purpose

Turns the intake's success criteria into measurement that runs continuously. This block is a **system component, not a QA activity**: the eval pipeline — harness, versioned datasets, CI regression gates, production feedback plumbing — is architecture, appears in the archetype diagrams as such, and gets built alongside the system it measures. Evals are also the kitchen's enforcement mechanism: every complexity escalation — a higher archetype rung, a fancier block option — must be justified by an eval showing the simpler choice failing. No evals, no earned complexity.

## Decision criteria

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| What did the intake define as success? | Not yet defined | Stop — back to problem framing; this block can't start |
| Can correctness be checked mechanically? | Yes (exact answers, schema, pass/fail actions) | Option 2 with code graders |
| | No — quality is a judgment | Option 3, calibrated against humans |
| Stage of life? | Prototype | Option 1, briefly and honestly |
| | Shipping to real users | Options 2–3 minimum |
| | In production | Option 4 |
| Which component failed? | Can't tell | Component-level evals: retrieval measured separately from generation, tool selection separately from task success |
| Who are the real users? | Named in specifics in intake | Slice the set by those users and score disaggregated |
| | "Users," in the abstract | Stop — the default user is doing the specifying ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default) |

## Options

*A ladder of investment — later rungs add to, not replace, earlier ones.*

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | **Structured vibes** — spot checks against a written checklist of expected behaviors | First week of a prototype; never for shipping | Hours | Trivial |
| 2 | **Curated set + automated scoring** — real(istic) cases with known-good outcomes, graded in code | The shipping bar; regression protection for every change | Building the set (the real work); maintaining it | Low–medium |
| 3 | **LLM-as-judge** — rubric-based model grading for qualities code can't check | Faithfulness, tone, helpfulness at scale | Judge calibration against human labels — mandatory, not optional | Medium |
| 4 | **Production loop** — online signals, drift detection, and a standing transcript-review practice | Anything with real users | Ongoing time, deliberately spent | Medium–high |

- **The eval set is the crown jewel.** Build it from real queries and real failures, include the unanswerable and the adversarial, and grow it every time production surprises you. 50 good cases beat 500 synthetic ones.
- **Test what the system says when it is right but weakly supported**, not only when it is wrong. Correct-and-over-trusted is a failure class that faithfulness scoring cannot see, and it needs its own cases ([generation-grounding](generation-grounding.md) disconfirmation): *thin-evidence-but-correct* (is the thinness stated?), *inversion* (surface signal and substantive signal disagree — is the disagreement flagged?), *specificity rate* (what fraction of caveats name a checkable absence rather than boilerplate), and *action-change* (would a reader do anything differently because of the caveat — if not, it is noise with a good conscience).
- **Transcript reading is a first-class method, not a fallback** ([PRINCIPLES.md](../PRINCIPLES.md) — Texture Is Signal). A standing cadence, read with the aperture open: how did this land on someone tired, anxious, struggling? A felt "off" is a finding to chase down — **never overruled by a green dashboard**.
- Measure component-level and end-to-end separately; otherwise every regression is a mystery.
- **Score disaggregated, not just aggregate** ([PRINCIPLES.md](../PRINCIPLES.md) — The User Is Not a Default). A single average hides failures concentrated on one group by construction: a 4% slice scoring 40% moves the headline number by two points. Slice by the users the design named, and treat a gap between slices as a defect, not a data artifact.
- **The doors are checked in their home blocks; this block is where the check runs.** Each block owns the default it can let in — [indexing-retrieval](indexing-retrieval.md) (names), [query-processing](query-processing.md) (language variety), [generation-grounding](generation-grounding.md) (gender assumptions and system persona), [guardrails-safety](guardrails-safety.md) (refusal disparity), [experience-adoption](experience-adoption.md) (who was interviewed). Every one of them names cases this block must carry.
- **Sample transcript review across slices deliberately**, not by whichever transcript is convenient — convenience sampling reproduces the default.
- Evals also serve [experience-adoption](experience-adoption.md): the autonomy ladder's climbing criteria are eval results.

### Current picks

As of 2026-07:

- Harness: plain pytest-style eval scripts in the repo beat platforms until scale demands otherwise; version the eval set with the code.
- Judge: strongest available model with a written rubric, spot-checked against human labels quarterly; watch for verbosity and self-preference bias.

## Failure modes

| Failure | How you'd know | Mitigation |
|---|---|---|
| Green dashboard, unhappy users | Metrics fine; adoption or sentiment sags | You're measuring the wrong thing — re-derive metrics from the problem statement; trust the transcript reviews |
| Eval set drifts from real traffic | Production failures that no eval predicted | Continuously fold real failures into the set |
| Judge bias | Scores diverge from human labels | Calibration checks; rubrics over open-ended scoring |
| Overfitting to the eval set | Eval scores climb, production quality doesn't | Held-out cases; rotate; keep the set growing |
| Evals skipped under deadline | "We'll eval after launch" | The kitchen's rule: complexity claims without evals are vibes; design docs must name the eval plan |
| Aggregate score hides a group | Headline metric healthy; a slice is failing, or those users quietly stop showing up | Disaggregated scoring as the default view; a slice gap is a defect with an owner |
| Eval set written in the builder's own voice | Every case phrased the way the team talks; slices pass because they were never really tested | Source cases from real user language; where a population has no traffic yet, write the limit down rather than scoring around it |
| Only wrongness is measured, never over-trust | Every accuracy metric is healthy while users act on answers the evidence never justified | Thin-evidence-but-correct and inversion cases; score disconfirmation specificity alongside accuracy |

## Interfaces

- **Upstream:** success criteria and eval plan from the Rule Zero gate ([design-questionnaire](../intake/design-questionnaire.md)); the named users from Stage 2 (question 2.8), which define the eval slices; every other block names what this block measures for it
- **Downstream:** eval results gate archetype/block escalations and autonomy-ladder climbs ([experience-adoption](experience-adoption.md)); regression suite gates changes
- **Measured by:** itself — judge-vs-human agreement and eval-set-vs-production drift are the meta-metrics
