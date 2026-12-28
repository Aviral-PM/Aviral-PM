# MeshMCP

I built a way to coordinate an order across several Model Context Protocol (MCP) servers. The test I care about most is what happened when an attempt to undo the order also failed.

## The problem

An order can fail after one server has already created an invoice. Reporting that the order failed leaves an important question unanswered. Is the invoice still there?

I treated recovery as a separate step. That gave me a way to check what remained after a failed rollback and to measure the work needed to clear it. An order status alone could have hidden the outstanding invoice.

## The failure I tested

| Stage | Observed result |
| --- | --- |
| Rollback | The attempt to undo the work failed. |
| Check after rollback | An invoice remained outstanding. |
| Recovery | The recovery run cleared the invoice in **97.51 ms**. |

The outcome I wanted was a cleared invoice. I recorded the elapsed time alongside it because a fast response would mean little if the invoice were still open.

## Limits

The 97.51 ms measurement covers one recovery run. It excludes the time the order had already spent in trouble. It gives me no typical or worst-case recovery time. Before promising one, I would repeat the failure under load and check for duplicate invoices after retries.

[Original recovery result](https://github.com/Aviral-PM/Aviral-PM/blob/6c218c09b63f07fd5ad0d8c461fd46905d083c49/README.md#projects) · [All projects](https://github.com/Aviral-PM#projects)
