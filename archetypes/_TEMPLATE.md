# Archetype Name

<!-- Every archetype follows this skeleton exactly. Do not add, remove, or reorder sections.
     Before creating a NEW archetype, check the bar: archetypes sit on the orchestration
     axis ONLY (who decides what happens next). A retrieval technique, index type, or
     surface choice is a block dial, not an archetype — see CLAUDE.md. -->

One-sentence definition of the system shape. Diagram: [archetype-name.html](../diagrams/archetype-name.html)

**Use this when** — the fit, in one paragraph. Include the *distinguishing test* if there's a common confusion with a neighboring archetype (e.g., "does the next search depend on the previous result?").

**Try this simpler thing first:** the rung below on the ladder, with a link, and what evidence (which eval failing) earns the climb to this archetype. Complexity must be earned — this line is mandatory, per [PRINCIPLES.md](../PRINCIPLES.md).

<!-- Optional: a span/axis note if this archetype is commonly confused with a "bigger"
     version of itself (e.g., pipeline-rag's "spans naive → advanced" banner). -->

## Block manifest

<!-- Either a full manifest, or "Inherits [parent](parent.md); what changes:" followed by
     only the differing rows. Inherit from the rung below when most defaults carry over. -->

| Block | Required? | Default for this archetype |
|---|---|---|
| [block-name](../blocks/block-name.md) | Required / Optional / Fixed / N/A / Dissolved | The default option number + one-line rationale |

<!-- "Fixed" = this choice IS the archetype (e.g., orchestration option). "Dissolved" =
     the block's job is absorbed by another mechanism here — say which. -->

## Data flow

The paths through the system (e.g., ingestion path vs. query path; task path), each as one
walkthrough: trigger → steps → output. Name what code enforces deterministically (budgets,
gates, stop conditions) vs. what the model decides.

## Common variations

| Variation | What changes (block decision, not archetype) |
|---|---|
| … | Which block, which option — with links |

**When to leave the archetype:** the eval evidence that justifies climbing to the next rung, with a link to it. Every archetype except the top rung has this line; the top rung carries a "descend when models improve" warning instead.

## Design-doc checklist

Numbered list of what a finished per-project design doc must cover. Either standalone, or
"Everything in [parent](parent.md)'s checklist, plus:" — matching the manifest's inheritance.
Always starts from the problem statement + success criteria (the Rule Zero gate output).
