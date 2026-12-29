# Order recovery results

I compared the saved timing report with the nine individual runs. Each row is one simulated order in a fresh process. Elapsed time covers the whole process, including startup and any rollback. I shortened the scenario labels.

| Scenario | End state | ms |
| --- | --- | ---: |
| Normal | completed | 716.80 |
| Timeout | degraded | 1311.05 |
| Unreadable reply | degraded | 614.38 |
| Process stopped | rolled back | 1097.02 |
| Undo failed | incomplete | 927.43 |
| Conflict | rolled back | 435.11 |
| Invalid data | degraded | 613.83 |
| Lost reply | completed | 817.96 |
| No price | rolled back | 425.27 |

Two completed normally or after retry, three continued with reduced functionality, three rolled back and one remained incomplete.

## Separate recovery measurement

The incomplete run ended with one invoice outstanding. I measured the follow-up recovery separately at **97.51 ms**. A fresh database read found zero remaining effects.

The follow-up is excluded from the nine order times. I have one observation of recovery, so I cannot estimate a typical recovery time.

[Back to the study](../meshmcp.md) · [All projects](https://github.com/Aviral-PM#projects)
