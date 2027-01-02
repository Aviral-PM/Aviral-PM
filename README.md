<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/dark/hero.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/hero.svg">
  <img src="assets/hero.svg" width="860" alt="Aviral Sharma. AI product manager.">
</picture>

[Projects](https://github.com/Aviral-PM#projects) · [Contact](https://github.com/Aviral-PM/Aviral-PM/issues) · [![Build profile cards](https://github.com/Aviral-PM/Aviral-PM/actions/workflows/build.yml/badge.svg?branch=main)](https://github.com/Aviral-PM/Aviral-PM/actions/workflows/build.yml)

I’m Aviral Sharma, an AI product manager. I build tools that turn research into requirements and test whether AI systems can support their answers.

## Projects

I ran these six self-run experiments to test product decisions. I haven’t measured customer impact.

- **[Brahman OS](case-studies/brahman-os.md)** (private repository) · A gate that checks PRD drafts against 27 questions per document. On 12 public PRDs it missed every target I set: precision 94.4% against 98%, recall 69.4% against 90%, and two critical false approvals against a target of zero. I kept all 12 documents on hold for human review. [Evaluation counts and targets](case-studies/evidence/brahman-os.md)
- **[nasa-rag](https://github.com/Aviral-PM/nasa-rag)** · On 34 held-out questions, the right page was in the top five for 24/24 answerable ones and the system answered 23. It declined all 10 unsupported questions. [Why it declined one](case-studies/nasa-rag.md) [![nasa-rag tests and evaluations](https://github.com/Aviral-PM/nasa-rag/actions/workflows/evals.yml/badge.svg?branch=main)](https://github.com/Aviral-PM/nasa-rag/actions/workflows/evals.yml)
  - **Follow-up: [Ontology layer](https://github.com/Aviral-PM/ontology-layer)** · Linking related pages found both pages for 14/16 two-page questions but completed 11/16 answers. Splitting the question completed 12/16. One question is 6.25 points, so linking did not beat the simpler method. [Case study](case-studies/ontology-layer.md)
- **[Spec-first coding](https://github.com/Aviral-PM/spec-first)** · Across 13 seeds and two tasks, a fuller spec changed test pass rates by **+19.71 percentage points** for Gemma 4 12B and **−1.12** for Qwen 3.5 9B. After three seeds the signs were the opposite. [Case study](case-studies/spec-first-coding.md)

### Guardrails for agents

- **[ApproveOps](https://github.com/Aviral-PM/approve-ops)** · Twelve simultaneous attempts shared one approval and one document was published. Across 63 local cases, 11 were allowed and 52 blocked as expected. [Case study](case-studies/approveops.md)
- **[MeshMCP](https://github.com/Aviral-PM/mesh-mcp)** · In 1 of 9 simulated failure scenarios the rollback itself failed, and I kept the order marked incomplete with one invoice outstanding. Each scenario ran once. [Case study](case-studies/meshmcp.md)

<a href="https://github.com/Aviral-PM/Aviral-PM/issues">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/dark/contact.svg">
  <source media="(prefers-color-scheme: light)" srcset="assets/contact.svg">
  <img src="assets/contact.svg" width="860" alt="Visit GitHub Issues to reach Aviral Sharma">
</picture>
</a>
