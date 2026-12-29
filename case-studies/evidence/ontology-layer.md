# Two-page search results

I paired the same held-out questions across both runs. Each method used the same score cutoffs. A complete answer needed both supporting excerpts.

| Who completed the answer? | Questions |
| --- | ---: |
| Both methods | 11 |
| Splitting only | 1 |
| Linking only | 0 |
| Neither | 4 |

## From retrieval to an answer

| Measure | Split | Linked |
| --- | ---: | ---: |
| Both pages in top five | 13/16 | 14/16 |
| Complete answers | 12/16 | 11/16 |
| Valid citations | 25/28 | 25/28 |
| Correct refusals | 10/10 | 10/10 |
| Median time (ms) | 141.88 | 148.37 |

I checked the two cases that explain the difference. On one question, linking found the second page that splitting missed. Neither method completed that answer. On another, both methods found both pages, but only splitting supplied a complete answer.

I used the saved question-level scores and timing summaries for 16 answerable and 10 unsupported questions. Citation validity counts each citation separately. Both methods achieved 89.3%, below the 95% requirement.

[Back to the study](../ontology-layer.md) · [All projects](https://github.com/Aviral-PM#projects)
