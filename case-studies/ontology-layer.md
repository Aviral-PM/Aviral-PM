# Ontology layer

Would following links between NASA report pages help answer a question that needs two sources? I built a layer that connects related pages and tested it against a simpler option, splitting the question and searching for each part.

![Of 16 questions, splitting retrieved both pages for 13 and completed 12. Linking retrieved both for 14 and completed 11.](figures/ontology-layer.svg)

## What the totals hid

I used the same score cutoffs for both approaches. Finding both pages in the first five results was useful, but I counted an answer as complete only when it included both supporting excerpts.

The links found both pages for one extra question. That answer was still incomplete. When I paired the results question by question, **every answer the links completed was also complete with splitting**. Splitting finished one more.

## What I kept

I left the original search engine as the default. For two-page questions I would start with splitting. Neither approach reached the 95% citation requirement. Each returned 25 valid citations out of 28, and both declined all 10 unsupported questions.

This independent experiment covers 16 answerable questions. One question changes the completion rate by 6.25 percentage points. I have no evidence that readers would finish their research faster.

[Check the paired results](evidence/ontology-layer.md) · [All projects](https://github.com/Aviral-PM#projects)
