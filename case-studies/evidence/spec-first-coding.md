# Passes by seed

I summed the stock and outage test results within each seed. Each pair shows **brief → specification**, out of 48 checks per version. The first three rows are the initial experiment. The remaining ten are the extension. I replaced seed values with row numbers.

| Row | Gemma 4 12B | Qwen 3.5 9B |
| ---: | ---: | ---: |
| 1 | 18 → 41 | 4 → 24 |
| 2 | 40 → 34 | 13 → 20 |
| 3 | 47 → 19 | 23 → 26 |
| 4 | 7 → 47 | 14 → 27 |
| 5 | 17 → 48 | 3 → 26 |
| 6 | 40 → 40 | 23 → 17 |
| 7 | 39 → 41 | 30 → 25 |
| 8 | 18 → 48 | 33 → 18 |
| 9 | 18 → 34 | 36 → 25 |
| 10 | 18 → 40 | 32 → 25 |
| 11 | 46 → 34 | 25 → 23 |
| 12 | 40 → 41 | 28 → 18 |
| 13 | 34 → 38 | 37 → 20 |
| Total | 382 → 505 | 301 → 294 |

## How I calculated the change

I divided the difference in passes by the available checks and multiplied by 100. All changes below are percentage points.

| Sample | Gemma | Qwen |
| --- | ---: | ---: |
| First 144 checks | −7.64 | +20.83 |
| Next 480 | +27.92 | −7.71 |
| All 624 | +19.71 | −1.12 |

With a specification, Gemma won nine seeds, tied one and lost three. Qwen won five and lost eight. Dropping one row at a time leaves 576 checks per condition. Gemma’s change ranged from +14.41 to +26.22 points. Qwen’s ranged from −5.21 to +1.74.

I used saved test summaries. The same 48 checks repeat across seeds. These ranges measure sensitivity to one seed and do not establish statistical significance.

[Back to the study](../spec-first-coding.md) · [All projects](https://github.com/Aviral-PM#projects)
