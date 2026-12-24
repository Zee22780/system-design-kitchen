# Conventional application

Use this route when a person views or changes records under known business rules. Walk one request from the interface through authorization and validation to a durable result.

| Decision | Starting point | Test |
|---|---|---|
| Interface | One screen for the primary task | Can the intended user complete it? |
| Ownership and access | Identify the record owner and enforce permissions at the write and read boundaries | Try the operation as another user |
| Persistence | One authoritative store with constraints for shared invariants | Attempt two conflicting writes |
| Recovery | Show the committed outcome or an actionable error | Retry after losing the response |

Use the [shared design template](../designs/_TEMPLATE.md). If a feature also processes a submission through multiple stages, describe that feature with the [fixed workflow](fixed-workflow.md).
