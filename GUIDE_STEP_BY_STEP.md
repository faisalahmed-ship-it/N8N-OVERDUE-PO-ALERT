# Guide: build your first n8n project and publish it on GitHub

Project: **Overdue PO Alert**. The workflow finds overdue purchase orders and writes an alert message for the buyer. Read-only, fictional data.
Time: about 1 day. The finished workflow is included (`workflows/overdue_po_alert.json`). **Build it yourself first, then compare.**

Definition of done: (1) the workflow runs in n8n, (2) the logic tests pass, (3) the repository is public on GitHub with screenshots and a README.

---
## Step 1: Install n8n (30 minutes)
**Option A (recommended): Docker.**
1. Install Docker Desktop and start it (Windows needs WSL 2, the installer guides you).
2. In this folder run: `docker compose up -d`
3. Open http://localhost:5678 in your browser.

**Option B: Node.js.** Install a current Node.js LTS version (check the n8n docs for the supported versions) and run `npx n8n`.
**Option C:** n8n Cloud free trial (no install, but you cannot read local files).

First start: create the owner account (any e-mail and password; it stays on your computer).
Stop n8n later with `docker compose down` (your workflows stay saved in the Docker volume).

## Step 2: Get to know the screen (15 minutes)
- **Canvas:** where nodes are connected. A node = one step. A line = data moving to the next step.
- **Trigger node:** starts a workflow. **Execute workflow** runs it once by hand.
- Click a node to see **Input** and **Output**. Data always travels as a list of items (like rows of a table).
- **Executions** tab: history of runs. **Active** toggle: turns on the schedule (only runs while n8n is running).

## Step 3: Build the workflow by hand (2 hours)
Create a new workflow and name it `Overdue PO Alert`. Add the nodes in this order and connect them left to right.

1. **Manual Trigger** (search "Manual Trigger").
2. **Code** node, rename it `Load sample POs` (double-click the title). Language: JavaScript, mode: *Run Once for All Items*. Paste the code from `workflows/overdue_po_alert.json` (node "Load sample POs") or copy it from the README table: 12 fictional POs with the fields `po_number, vendor, material, ordered_qty, received_qty, net_price, delivery_date`.
   Click **Execute step** and check the Output: 12 items.
3. **Code** node `Find overdue POs`. It keeps orders where the delivery date is in the past and `ordered_qty - received_qty > 0`, adds `open_qty`, `open_value`, `days_late`, and sorts by `days_late`. Execute and check: about 6 items.
4. **Code** node `Build alert message`. It groups by vendor and creates two fields: `subject` and `message`.

> Tip for learning: type the three Code nodes yourself, one block at a time, and print values with `console.log()` (Output appears in the browser console, F12).

Alternative without typing: workflow menu (three dots, top right) -> **Import from File** -> `workflows/overdue_po_alert.json`.

### Extra nodes to practise (add them yourself)
- **IF** node after `Find overdue POs`: condition `days_late` is larger than `30`, to separate "critical" from "normal".
- **Sort** or **Limit** node: keep the top 5 most late POs.
- **Edit Fields (Set)** node: rename fields (`vendor` -> `Supplier`).

## Step 4: Test it (30 minutes)
1. Click **Execute workflow**. Open each node and read its Output. Does the overdue count match your own count from the sample data?
2. Change the data: set one `received_qty` equal to `ordered_qty`. That PO must disappear from the overdue list.
3. Run the automatic test: `node tests/test_logic.js` (needs Node.js). It checks the real code inside the workflow file.

## Step 5: Schedule it (15 minutes)
1. Add a **Schedule Trigger** node (cron `0 7 * * 1-5` = weekdays 07:00) and connect it to `Load sample POs`.
2. Turn the workflow **Active** (top right). It now runs every weekday at 07:00 while n8n is running.
   Time zone: the docker-compose file sets Europe/Berlin.

## Step 6: Send the alert (optional, 1 hour)
Add one of these after `Build alert message`:
- **Gmail** or **Send Email (SMTP)**: Subject `{{ $json.subject }}`, Text `{{ $json.message }}`
- **Slack**: Message `{{ $json.message }}`
You need credentials for this (an app password or token). **Never put credentials in the repository.** n8n stores them separately and an exported workflow only contains their names. Use a test mailbox.

## Step 7: Version 2, read a CSV file (optional, 1 hour)
1. Replace `Load sample POs` with an **HTTP Request** node (GET, the raw URL of `data/sample_purchase_orders.csv` on GitHub after you published it, response format: File).
2. Add **Extract From File** (operation: Extract From CSV).
3. Connect to `Find overdue POs`. The CSV values arrive as text; the code already converts them with `Number()`.
4. Real-life upgrade: replace the CSV by the SAP API sandbox (HTTP Request with an API key header). Keep it read-only.

## Step 8: AI summary (optional, stretch)
Add a **Basic LLM Chain** (or AI Agent) node with a chat model credential. Prompt: "Write a 3-sentence summary of these overdue purchase orders for a buyer: {{ $json.message }}". Keep API keys in n8n credentials. Note the model usage can cost money.

## Step 9: Export and clean the workflow (15 minutes)
1. Workflow menu (three dots) -> **Download**. Save the file as `workflows/overdue_po_alert.json` (overwrite).
2. Open the JSON in VS Code and search for: your e-mail address, `token`, `apikey`, `password`, `webhook`, internal URLs. Remove or replace anything private. Credentials are normally only referenced by name, but check anyway.
3. Take screenshots: the canvas (`docs/screenshots/workflow.png`) and an output (`docs/screenshots/result.png`). Hide e-mail addresses.

## Step 10: Finish the repository (30 minutes)
1. Open `README.md`, replace everything in [brackets], and put the real numbers from your run.
2. In `LICENSE`, replace `YOUR NAME`.
3. Check the structure:
```
n8n-overdue-po-alert/
├── README.md
├── LICENSE
├── docker-compose.yml
├── .gitignore
├── workflows/overdue_po_alert.json
├── data/sample_purchase_orders.csv
├── tests/test_logic.js
└── docs/screenshots/ (workflow.png, result.png)
```

## Step 11: Publish on GitHub (20 minutes)
1. Create a free account at github.com, then **New repository**: name `n8n-overdue-po-alert`, Public, **do not** tick "Add a README".
2. In the project folder (terminal):
```
git init
git add .
git status
```
Read the list. There must be no `.env`, no credential file and no private data.
```
git commit -m "n8n overdue PO alert workflow"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/n8n-overdue-po-alert.git
git push -u origin main
```
3. Refresh the GitHub page: check that the README shows your screenshots.
4. Add **Topics**: `n8n`, `sap`, `procurement`, `automation`, `workflow`. Pin the repository on your profile.
5. Later changes: `git add .`, `git commit -m "what changed"`, `git push`.
If you ever commit a secret by mistake: delete or rotate the key at once, then fix the repository.

## Step 12: Use it for your job search
- **CV line:** "Built and tested an n8n workflow (JavaScript, scheduled trigger) that detects overdue purchase orders from SAP-style data and generates a vendor-level alert; published on GitHub."
- **LinkedIn post:** screenshot of the canvas, 3 sentences (problem, solution, result) and the GitHub link.
- **30-second interview answer:** "Buyers need to know which deliveries are late. My workflow checks the orders every morning: it keeps the ones with a past delivery date and open quantity, calculates days late and open value, groups them by vendor and creates an alert message. It is read-only and runs on sample data. Next I would connect it to the SAP API sandbox."
- **Be honest about limits:** sample data, no production SAP connection, read-only.

## Troubleshooting
| Problem | Fix |
|---|---|
| Page does not open | Is Docker running? `docker compose ps`; check port 5678 is free |
| Code node error "... is not defined" | Check the node name spelling and that the language is JavaScript |
| Output is empty | The previous node returned nothing; click it and check its Output |
| Overdue list is empty | With the CSV version, dates in the past are needed; check the date column format `YYYY-MM-DD` |
| Schedule does not run | The workflow must be **Active** and n8n must be running at that time |
| Import shows missing node types | Update n8n to a current version |
