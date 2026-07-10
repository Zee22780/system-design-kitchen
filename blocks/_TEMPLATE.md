# Block Name

<!-- Every block follows this skeleton exactly. Do not add, remove, or reorder sections.
     Write against PRINCIPLES.md: frame the decision, don't make it. Options simplest-first.
     Terse and scannable — tables and lists over prose. -->

One-sentence definition of the component. One sentence on which systems need it and which can skip it.

## Purpose

What this component does in the system, and the signal that a design needs to think about it at all. 2–4 sentences max.

## Decision criteria

The questions that determine which option is right. Each criterion phrased as a question with the axis it moves:

| Question | If the answer is… | It pushes you toward… |
|---|---|---|
| e.g., How large is the corpus? | Fits in context | Option 1 (no infrastructure) |
| | Millions of chunks | Option 3–4 |

## Options

<!-- 2–5 approaches, ORDERED SIMPLEST-FIRST. Complexity must be earned by an eval
     showing the simpler option failing on the real problem. -->

| # | Approach | When it's right | Cost | Complexity |
|---|---|---|---|---|
| 1 | Simplest viable approach | … | … | … |
| 2 | … | … | … | … |

Short notes per option where the table can't carry the nuance — failure-prone edges, what escalating from the previous option actually buys.

### Current picks

<!-- The ONLY place vendors/tools/models are named. Everything above must survive tooling churn.
     Date the picks. -->

As of YYYY-MM: concrete tool/model/vendor choices per option, one line each, with the reason.

## Failure modes

How this component fails, how you'd detect it, and the blast radius — designed backwards from failure:

| Failure | How you'd know | Mitigation |
|---|---|---|
| … | … | … |

## Interfaces

What this block expects from and provides to adjacent blocks. Relative links only.

- **Upstream:** expects X from [other-block](other-block.md)
- **Downstream:** provides Y to [other-block](other-block.md)
- **Measured by:** which eval in [evals](evals.md) tells you this block is working
