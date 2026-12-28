# Spec-first coding

I compared code generated from a short brief with code generated from a fuller specification. The extra detail helped Gemma and slightly lowered Qwen’s test pass rate.

## The decision

Writing a specification costs time. I wanted to know whether that time translated into more code that passed its tests, and whether I could use the same rule for both models.

I built a comparison that runs the two ways of describing the work across multiple random seeds. A seed sets the starting point for generation. Repeating the comparison reduces the weight of a single unusually good or bad output.

## Results across 13 seeds

I measured the change in test pass rate when moving from the short brief to the specification. I kept the models separate because a combined score would hide the change in direction.

| Model | Change in pass rate |
| --- | ---: |
| Gemma | +19.71 percentage points |
| Qwen | −1.12 percentage points |

The larger gain tells me where to try a specification first. It does not tell me which model passed more tests overall. That comparison needs the starting pass rates.

## What I would do next

I would use the fuller specification with Gemma for similar work and keep the short brief as the comparison for Qwen. I would want to see the spread across seeds before treating Qwen’s small decline as a reliable effect. The experiment also leaves the cost of writing and maintaining the specification unmeasured.

[Original experiment summary](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#projects) · [All projects](https://github.com/Aviral-PM#projects)
