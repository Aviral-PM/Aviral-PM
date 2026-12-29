# NASA report search

I built [nasa-rag](https://github.com/Aviral-PM/nasa-rag) to answer questions with a passage a reader can check on the original PDF page. I let the system decline a question when the match looked too weak.

![The reference page appeared in the first five for 24 of 24 answerable questions. The system answered 23 and declined one. It also declined 10 of 10 unsupported questions.](figures/nasa-rag.svg)

## The answer it left out

[Question 10](https://github.com/Aviral-PM/nasa-rag/blob/main/evals/test.jsonl#L10) asked what the Orion simulation used launch date to represent. The right page ranked first. Its score of 5.0768 fell below the 6.0 cutoff, so the system declined to answer.

That miss is why I track supported answers separately from citation validity. All 23 citations were valid. One answerable question still went unanswered. The system also declined all 10 questions without an answer in the collection.

## What I would change

I would test a lower threshold on the development set and check how many unsupported answers it introduced. Changing it to recover this one held-out answer would weaken the test.

This independent experiment covers 34 held-out questions. I haven’t measured how often a researcher would accept an answer or how much reading time it saves.

[Held-out results](https://github.com/Aviral-PM/nasa-rag/blob/main/results/test.json) · [Evaluation protocol](https://github.com/Aviral-PM/nasa-rag/blob/main/evals/PROTOCOL.md)

[All projects](https://github.com/Aviral-PM#projects)
