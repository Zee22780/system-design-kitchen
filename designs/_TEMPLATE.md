# Application or feature name

Write one sentence about who needs this, what they’re trying to do, and what makes it hard today. The exporter uses this paragraph in the header.

**Design status.** State the route, what exists, what the first release covers and who still handles work outside it.

**Success.** Give a measurable outcome, how to observe it, and one failure that would rule out shipping. Identify estimates, pilot targets and measured results.

> **First build.** Name the smallest task someone can complete end to end. Explain how a builder can demonstrate that it worked.

## How it works

Describe the request in everyday language. Replace the sample with actual components and label each connection with the action or data it carries. Use the Mermaid classes below where relevant. The exporter builds a legend from the classes in each diagram. Use model for model calls, gate for enforced rules, store for saved records or outputs, and decision for choices.

```mermaid
flowchart TD
    U[User] -->|Sends request| A[Application]
    A -->|Saves record| D[(Store)]
    D -->|Write result| A
    A -->|Outcome| U
    class A gate
    class D store
```

1. **Trigger.** What does the user do and what data enters?
2. **Processing.** Who checks permissions, makes decisions and stores the result?
3. **Outcome.** What appears on screen and how can the user verify it later?

## The critical decision

Name this section after a concrete scenario. Show a second diagram when competing writes, retries, approvals or branching make the main path hard to follow. Put numbered steps directly after each diagram to display the explanation beside it in HTML.

> **Why this works.** Explain the rule that protects the user and where the system enforces it.

## People and scope

| Person affected | What they need | Access or responsibility |
|---|---|---|
| Primary user | Task and access needs | What they can see and change |

Identify missing perspectives, how people work today, and what they still control.

## Records and interfaces

| Record or message | Fields and owner | Rule |
|---|---|---|
| Main record | Minimum data and source of truth | Visibility, retention and constraints |

Describe each important operation, its input, the success result, and what callers can do after errors or duplicate submissions. For a fixed workflow, include intermediate outputs and validation.

## Decisions and tradeoffs

| Choice | Why it fits this task | Evidence to revisit |
|---|---|---|
| Main architecture choice | Requirement and simpler option considered | Observable trigger |

## Failure and recovery

| Harm to prevent | Enforcement and detection | User recovery |
|---|---|---|
| Most consequential failure | Where the system catches it | What the person sees and can do next |

## Verification plan

| Scenario | How to run it | Passing result |
|---|---|---|
| First build | Walk a representative input through the system | Observable end result |
| Failure | Trigger the most important failure | Safe outcome and recovery |

Include access boundaries, affected user groups and accessibility. For AI features, add evidence quality, evaluation slices, autonomy limits and conditions for removing temporary scaffolding.

## Operating limits

Record response time and cost expectations, how to measure them, and what signals warrant investigation. Mark unconfirmed budgets as open.

## Open questions

List decisions that could change the first build. Identify who can resolve each and what evidence they need.
