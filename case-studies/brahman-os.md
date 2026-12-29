# Brahman OS

I built a workflow that turns research into a product requirements document (PRD). I wanted to know when I could trust it to approve a draft. **I kept a human reviewer.** The evaluator returned usable judgments on 322 of 324 checks in the second run, yet two critical approvals still conflicted with the reference.

![Evaluator errors fell from 55 to 2. Critical disagreements fell from 6 to 2. All 12 documents remained on hold.](figures/brahman-os.svg)

## What the first test hid

In an internal study, the gate rejected 11 of 12 flawed drafts and gave no verdict on one. Every draft had a defect. I still had no way to tell how often the gate would block good work.

I tried a narrower test. Starting with one accepted document, I changed one line at a time to introduce 60 defects. The gate rejected 52 variants, but only 40 for the intended reason. Six passed and two were inconclusive. Counting rejections alone had given me too much confidence.

## How I changed the evaluation

I moved from a verdict on the whole draft to questions a reviewer could check against specific lines. I also tested the answer key. On an earlier set, a blind review of 237 flagged labels reversed 57. I needed to separate mistakes in the reference from mistakes in the evaluator.

For the next 12 public PRDs, I fixed 27 questions per document and locked the reference judgments before scoring. Three models reviewed each question independently. Two had to agree. I kept disputed and invalid labels visible.

## What went wrong in the first pass

Two documents accounted for 54 of the 55 evaluator errors. A malformed response could cost me a whole document’s worth of judgments. I changed the response format so I could validate each answer, keep valid work and ask again only for rejected entries.

The second pass resolved all 55 original errors. It also introduced two new ones. Precision rose from 90.0% to 94.4%, below my 98% target. The evaluator still missed 60 of 196 items the reference said were supported.

## Why I kept the hold

One reviewer treated an undo shortcut as evidence of contingency planning. It tells me how to reverse an edit. It leaves open what the team will do if a launch goes wrong. The second disagreement concerned data retention.

Every citation pointed to a real line, yet the meaning still needed review. All 12 documents stayed on hold.

This is an independent experiment. I reused the same documents with fresh model responses, so the format change alone cannot explain the difference. Model agreement is an imperfect reference. I haven’t measured how much time a product team would save.

[Check the evaluation counts and targets](evidence/brahman-os.md) · [All projects](https://github.com/Aviral-PM#projects)
