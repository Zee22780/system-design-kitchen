# Fixed workflow

Use this route when code determines the stages in advance. A stage may call a model. For example, the Travel Sketch composer analyzes a memory, selects from a supplied template registry, validates the choice, and composes the layout.

| Decision | Starting point | Test |
|---|---|---|
| Trigger and result | State the input, its owner, and the final output | Walk one representative input to completion |
| Stages | Name each transformation and validate its output before the next stage | Supply an invalid intermediate result |
| Failure and retry | Identify which steps can repeat and how to recognize completed side effects | Interrupt and retry at the write boundary |
| Model or retrieval | Include only for a stage that needs it | Check its output against an example with a known acceptable result |

Use the [shared design template](../designs/_TEMPLATE.md). For a question answered by searching a collection, see [pipeline RAG](pipeline-rag.md).
