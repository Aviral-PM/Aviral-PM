# Approval test results

I grouped the 63 measured requests by whether they shared the approval in the concurrency test. Setup requests are excluded. Each count comes from the recorded action outcome and the number of new documents.

| Outcome | Race | Other |
| --- | ---: | ---: |
| Blocked | 11 | 41 |
| Allowed, no new document | 0 | 4 |
| Allowed, one new document | 1 | 6 |
| Attempts | 12 | 51 |

## What passed

All 63 outcomes matched the expected decisions. The 52 blocked requests created no documents. The 11 allowed requests included four decisions that did not publish anything. The remaining seven each created one document.

In the race, 12 processes shared a single approval. The recorded document count increased by exactly one. Those 12 attempts are already in the total. They represent one concurrency test.

[Back to the study](../approveops.md) · [All projects](https://github.com/Aviral-PM#projects)
