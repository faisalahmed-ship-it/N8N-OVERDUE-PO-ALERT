// Tests the JavaScript inside the n8n Code nodes without running n8n.
// Run:  node tests/test_logic.js
const fs = require("fs");
const path = require("path");
const assert = require("assert");

const wf = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "workflows", "overdue_po_alert.json"), "utf8"));
const run = (nodeName, items) => {
  const node = wf.nodes.find((n) => n.name === nodeName);
  assert(node, `node not found: ${nodeName}`);
  // n8n gives Code nodes a helper called $input; we imitate the two methods we use.
  return new Function("$input", node.parameters.jsCode)({ all: () => items, first: () => items[0] });
};

const loaded = run("Load sample POs", []);
assert.strictEqual(loaded.length, 12, "12 sample POs expected");

// independent calculation of the expected result
const today = new Date(new Date().toISOString().slice(0, 10));
const expected = loaded.filter(({ json: r }) => r.ordered_qty > r.received_qty && Math.floor((today - new Date(r.delivery_date)) / 86400000) > 0);
const overdue = run("Find overdue POs", loaded);
assert.strictEqual(overdue.length, expected.length, "overdue count");
assert(overdue.every((i) => i.json.days_late > 0 && i.json.open_qty > 0), "only overdue rows");
for (let k = 1; k < overdue.length; k++) assert(overdue[k - 1].json.days_late >= overdue[k].json.days_late, "sorted by days late");

const msg = run("Build alert message", overdue)[0].json;
assert.strictEqual(msg.overdue_count, expected.length);
assert(msg.message.includes("By vendor:") && msg.subject.includes(String(expected.length)));

// text values (as they come from a CSV file) must work too
const csvLike = [{ json: { po_number: "1", vendor: "V", ordered_qty: "100", received_qty: "40", net_price: "2.5", delivery_date: "2020-01-01" } }];
const r = run("Find overdue POs", csvLike)[0].json;
assert.strictEqual(r.open_qty, 60);
assert.strictEqual(r.open_value, 150);

// nothing overdue -> friendly "all good" message
const none = run("Find overdue POs", [{ json: { po_number: "2", vendor: "V", ordered_qty: 10, received_qty: 10, net_price: 1, delivery_date: "2020-01-01" } }]);
assert(none[0].json._none === true);
assert.strictEqual(run("Build alert message", none)[0].json.overdue_count, 0);

console.log(`OK: all tests passed (${expected.length} of ${loaded.length} sample POs are overdue today).`);

// the CSV file used in "version 2" of the project must work with the same logic
const lines = fs.readFileSync(path.join(__dirname, "..", "data", "sample_purchase_orders.csv"), "utf8").trim().split(/\r?\n/);
const head = lines[0].split(",");
const csvItems = lines.slice(1).map((l) => ({ json: Object.fromEntries(l.split(",").map((v, i) => [head[i], v])) }));
assert.strictEqual(csvItems.length, 12);
const csvResult = run("Find overdue POs", csvItems);
assert(csvResult.length > 0, "CSV should contain overdue POs");
console.log(`OK: CSV version works (${csvResult[0].json._none ? 0 : csvResult.length} overdue rows).`);
