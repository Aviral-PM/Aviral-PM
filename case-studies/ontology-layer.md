# Ontology layer

I tested whether linking related NASA report pages would help answer questions that need two pieces of evidence. **Splitting the question answered one more question in full.**

## Why I tried it

Finding a relevant page gets harder to interpret when the question has two parts. A passage might describe a mission requirement while a second page gives the result. A reader asking whether the mission met the requirement needs both.

I built a layer that connects related pages so the search can follow a relationship from one piece of evidence to another. I compared it with a simpler approach that splits the question and searches for each part separately. That comparison let me ask whether maintaining the links earned its cost.

## What counted as an answer

I compared complete answers on the same set of 16 two-page questions. A useful passage for only one part still left the question incomplete.

| Approach | Complete | Incomplete |
| --- | ---: | ---: |
| Split the question | 12 | 4 |
| Follow links between pages | 11 | 5 |

On this evidence I would start with splitting. The totals leave an important question open. Did links recover any questions that splitting missed? I would need the question-by-question comparison before recommending a combined approach.

## Limits

One answer changes the result by 6.25 percentage points on a set this small. The [public NASA search evaluation](https://github.com/Aviral-PM/nasa-rag) measures retrieval for a different task. Its single-page results cannot establish how well this two-page experiment worked.

[Original comparison](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#projects) · [All projects](https://github.com/Aviral-PM#projects)
