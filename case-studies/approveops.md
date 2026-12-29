# ApproveOps

I built a check for signed approval before a document goes out. A valid approval still leaves a problem. If several requests arrive together, how many copies get published?

![One shared approval. Of 12 simultaneous requests, 11 were blocked and one produced a new document.](figures/approveops.svg)

## What I counted

I gave 12 processes the same approval and let them submit concurrently. I checked the number of new documents as well as the responses. **One request succeeded, 11 were blocked and one document appeared.** A system that blocked every request would also prevent duplicates, while leaving the approved work unpublished.

## Why an allowed action matters

Across all 63 measured attempts, the system allowed 11 and blocked 52 as expected. Some allowed actions only recorded decisions. Counting every allowed action as a publication would have overstated the result by four documents.

This independent experiment covers one race. I would test a delayed retry after a lost confirmation before making a broader reliability claim. I have no production data on duplicate publications.

[Check the request and publication counts](evidence/approveops.md) · [All projects](https://github.com/Aviral-PM#projects)
