# MeshMCP

I built a way to coordinate a simulated order across several Model Context Protocol (MCP) servers. If one step fails, the order can stop while an invoice still exists. I needed to know what was left behind.

![The initial rollback left one invoice. A separate recovery took 97.51 ms. A new database read found zero remaining effects.](figures/meshmcp.svg)

## The failure I cared about

In three of nine scenarios, the system undid the work after a failure. In another, the rollback itself failed. I kept that order marked incomplete. Calling it rolled back would have hidden an outstanding invoice.

I ran recovery separately and checked the database again. **The invoice cleared in a 97.51 ms recovery run.** The fresh read found no remaining effects. I kept the original failure in the results.

## What the clock measured

The 97.51 ms starts with recovery. It excludes the failed order and the wait before recovery. This independent experiment ran each scenario once. I have no typical recovery time, production incident rate or evidence of customer losses prevented.

[Check all nine scenarios](evidence/meshmcp.md) · [All projects](https://github.com/Aviral-PM#projects)
