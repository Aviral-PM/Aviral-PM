# Spec-first coding

I wanted to know when it was worth writing a detailed specification before asking a model for code. **If I had stopped after three seeds, I would have given the opposite advice for both models.**

![Spec minus brief in percentage points. Gemma moved from −7.64 on three seeds to +19.71 on all 13. Qwen moved from +20.83 to −1.12.](figures/spec-first-coding.svg)

## How I tested it

I compared a short brief with a fuller specification for two tasks, reserving stock and handling outages. I ran both versions with the same random seeds. Each seed contributed 24 checks per task. I counted passing checks, so a partial solution could earn partial credit.

## Why I extended the test

The first three seeds put Qwen ahead with a spec and Gemma behind. I added ten seeds to see whether that pattern held. Across all 13, the spec gained 123 passes for Gemma and lost seven for Qwen, out of 624 checks per condition.

I then dropped one seed at a time. Gemma’s advantage survived every omission. Qwen’s result could go either way. I would try the fuller spec first with Gemma and keep the short brief as a baseline with Qwen.

This independent experiment reused the same tests across seeds. It tells me little about other coding tasks. I didn’t measure the time needed to write the spec or maintain the code.

[Check all 13 paired seeds](evidence/spec-first-coding.md) · [All projects](https://github.com/Aviral-PM#projects)
