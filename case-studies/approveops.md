# ApproveOps

I built a check that requires signed approval before a document can be published. In a concurrency test, **12 simultaneous attempts produced one publication**.

## Two ways publishing can go wrong

A document can go out without approval. An approved document can also go out twice if competing requests reach the publishing step together. Checking the signature answers the first question. Counting actual publications tests the second.

I put the approval check before publication so it could stop an unauthorized action while there was still time. I tested both permitted and blocked requests because a system that refuses everything would also prevent legitimate work.

## What I measured

| Expected outcome | Tests passed |
| --- | ---: |
| Block publication | 52 |
| Allow publication | 11 |
| Total | 63 |

All 63 checks passed. In the concurrency test, the count that mattered was how many times the document went out. Zero would have meant the approved work never shipped. More than one would have meant a duplicate.

## Limits

The 52 blocks describe the mix of test cases. They say nothing about how often real publishing requests should be refused. The concurrency result covers the tested race. I would also test what happens when publication succeeds but the caller loses the confirmation and retries later.

[Original test counts](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#projects) · [Concurrency result](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#what-i-shipped) · [All projects](https://github.com/Aviral-PM#projects)
