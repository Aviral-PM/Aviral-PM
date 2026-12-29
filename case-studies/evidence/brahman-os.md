# Brahman OS evaluation record

I compared two saved runs on the same 12 public documents with the same locked references. The letters below replace document names. Each row covers 27 checks in each pass.

## Checklist outcomes

| Outcome | Before | After |
| --- | ---: | ---: |
| Supported | 131 | 147 |
| Missing evidence | 63 | 81 |
| Needs review | 75 | 94 |
| Evaluator error | 55 | 2 |
| Total | 324 | 324 |

Each cell below follows that order. For example, D started with 27 errors. The next pass found support for 10 items, missing evidence for 10 and a need for review on seven.

| PRD | Before | After |
| --- | --- | --- |
| A | 10 / 5 / 12 / 0 | 12 / 8 / 7 / 0 |
| B | 18 / 1 / 8 / 0 | 17 / 1 / 9 / 0 |
| C | 14 / 2 / 11 / 0 | 15 / 1 / 10 / 1 |
| D | 0 / 0 / 0 / 27 | 10 / 10 / 7 / 0 |
| E | 7 / 12 / 7 / 1 | 7 / 13 / 7 / 0 |
| F | 16 / 2 / 9 / 0 | 15 / 1 / 11 / 0 |
| G | 19 / 3 / 5 / 0 | 20 / 2 / 5 / 0 |
| H | 0 / 0 / 0 / 27 | 12 / 7 / 8 / 0 |
| I | 16 / 7 / 4 / 0 | 14 / 6 / 7 / 0 |
| J | 16 / 3 / 8 / 0 | 13 / 4 / 9 / 1 |
| K | 10 / 9 / 8 / 0 | 8 / 9 / 10 / 0 |
| L | 5 / 19 / 3 / 0 | 4 / 19 / 4 / 0 |

Of the original 55 errors, 22 became supported, 17 lacked evidence and 16 needed review. The two new errors came from previously missing evidence judgments on C and J.

## How I scored agreement

Three models voted without seeing the evaluator’s answers or one another’s votes. Two agreeing votes established a reference. I scored 196 positives and 122 negatives. Four unresolved and two invalid labels stayed outside the precision and recall calculations.

| Reference outcome | Before | After |
| --- | ---: | ---: |
| True positive | 117 | 136 |
| False positive | 13 | 8 |
| True negative | 109 | 114 |
| False negative | 79 | 60 |

Precision counts matches among positive calls on scored items. Recall counts matches among reference positives, including undecided cases in the denominator. The three additional positive calls in the second pass were on unscored labels.

| Measure | Before | After |
| --- | ---: | ---: |
| Precision | 90.0% | 94.4% |
| Recall | 59.7% | 69.4% |
| Lines found | 305/414 | 332/414 |
| Valid citations | 320/320 | 504/504 |
| Critical false approvals | 6 | 2 |
| Unexplained | 57 | 4 |

I required 98% precision, 90% recall and 95% retrieval of reference lines in the top 20. Retrieval rose from 73.7% to 80.2%. Every citation had to resolve. Neither critical false approvals nor unexplained cases were allowed. The four unexplained cases combine two evaluator errors and two invalid references. All 12 documents stayed on hold.

## Earlier tests

I kept these three samples separate from the comparison above.

- **12 flawed drafts.** The gate rejected 11, accepted none and returned no verdict for one.
- **60 variants of one draft.** The gate diagnosed the intended defect in 40, rejected 12 for other reasons, accepted six and left two undecided.
- **237 flagged reference labels.** A blind review retained 175, switched 53 from negative to positive and four from positive to negative, left four unresolved and found one invalid label.

These are counts from saved study reports and paired results. I’ve omitted document text, prompts and individual model responses. The comparison measures agreement with a model panel, not customer outcomes.

[Back to the study](../brahman-os.md) · [All projects](https://github.com/Aviral-PM#projects)
