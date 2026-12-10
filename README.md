# Overdue PO Alert: an n8n automation for SAP MM procurement

> Replace the text in [brackets] and add your screenshots before you publish.

An n8n workflow that finds **overdue purchase orders**, groups them by vendor and builds a ready-to-send alert message.
It is **read-only** and uses **fictional sample data** shaped like SAP MM purchase orders (EKKO/EKPO) and goods receipts (MSEG).

![Workflow canvas](docs/screenshots/workflow.png)

## Business problem
Buyers lose time checking which orders are late. Late deliveries stop production and delay invoice processing.
This workflow checks the orders every working day and tells the buyer what is overdue, how much value is still open, and which vendor is the worst.

## How it works
| Node | Type | What it does |
|---|---|---|
| Manual Trigger / Schedule Trigger | Trigger | Starts the workflow by hand, or on weekdays at 07:00 (disabled by default) |
| Load sample POs | Code (JavaScript) | Provides 12 fictional purchase orders |
| Find overdue POs | Code (JavaScript) | Keeps orders with a past delivery date and open quantity, calculates days late and open value, sorts by lateness |
| Build alert message | Code (JavaScript) | Groups by vendor and writes `subject` and `message` |
| [Your email / Slack node] | Action | Sends the message (optional, add your own credentials) |

**Overdue rule:** `delivery_date < today` and `ordered_qty - received_qty > 0`.

## Run it
1. Start n8n: `docker compose up -d`, then open http://localhost:5678.
2. In n8n: workflow menu (three dots), **Import from File**, choose `workflows/overdue_po_alert.json`.
3. Click **Execute workflow** and open the nodes to see the results.

## Test the logic (no n8n needed)
```
node tests/test_logic.js
```

## Example result
```
Overdue purchase orders: 6
Total open value: [value] EUR

By vendor:
- [vendor]: [n] PO(s), open value [value] EUR, up to [n] days late
```
![Result](docs/screenshots/result.png)

## Version 2: read a CSV file
`data/sample_purchase_orders.csv` has the same columns. Replace **Load sample POs** with **HTTP Request** (GET the raw CSV URL, response format *File*) and **Extract From File** (operation *Extract From CSV*). The rest of the workflow stays the same.

## Limits and next steps
- Sample data only; not connected to a real SAP system.
- Read-only: it never changes any data. Any future write action should wait for human approval.
- Next: [connect the SAP API sandbox (OData)] / [add an AI summary node] / [send to Slack].

## Skills shown
n8n workflows, JavaScript (Code node), procurement process knowledge (PO, goods receipt, delivery date), automation design, testing, Git and GitHub.
