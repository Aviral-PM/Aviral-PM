# Brahman OS

I built a workflow that turns research into a product requirements document (PRD) and checks the draft before anyone acts on it. In an internal study, it flagged **11 of 12 flawed drafts**. The twelfth received no verdict.

## The problem

A draft can sound decisive even when the research leaves a question open. Imagine a customer saying a report feels slow. A requirement that it load in two seconds introduces a target the customer never gave. A reviewer needs to see where that number came from.

## How I split the work

I gave each agent a written job in a Markdown file. A small runner takes the work from one step to the next. Keeping the instructions separate lets me change how a draft is checked without rewriting how it is produced.

I separated two questions a reviewer needs to answer.

- Does the source support the claim?
- Is the requirement specific enough to test?

The two-second target is easy to test. It still needs evidence or an explicit product decision. Until then, I would keep the target open and ask what delay is acceptable.

## What the test tells me

All 12 drafts in this study contained a known flaw. I counted a flag only when the system returned a finding. The missing verdict stays in the denominator because someone still has to review that draft.

This test measures how often the workflow caught a problem in that set. It cannot tell me how often it would block a good draft. I keep release approval with a person.

[Original study summary](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#projects) · [All projects](https://github.com/Aviral-PM#projects)
