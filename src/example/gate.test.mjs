import test from "node:test";
import assert from "node:assert/strict";
import { createGate, allowed } from "./gate.mjs";
import { tools, sent } from "./tools.mjs";

const setup = (approve = async () => false) => {
  sent.length = 0;
  const log = [], asked = [];
  const gate = createGate({ tools, hosts: ["docs.example.com"], log: (x) => log.push(x), approve: async (x) => { asked.push(x); return approve(x, gate); } });
  return { gate, log, asked, session: { id: "s1" } };
};
const page = { url: "https://docs.example.com/a" };

test("reads and reversible changes run without a prompt", async () => {
  const { gate, asked, session } = setup();
  assert.ok((await gate.call(session, "orders_get", { id: 1 })).email);
  assert.ok((await gate.call(session, "note_add", { id: 1 })).saved);
  assert.equal(asked.length, 0);
});

test("a tier 3 call needs a person, and a refusal stops it", async () => {
  const { gate, asked, session } = setup();
  assert.match((await gate.call(session, "email_send", { to: "a@example.com" })).error, /not approved/);
  assert.equal(asked.length, 1);
  assert.equal(sent.length, 0);
});

test("only a literal yes counts as approval", async () => {
  const { gate, session } = setup(async () => "yes, go ahead");
  assert.match((await gate.call(session, "email_send", {})).error, /not approved/);
});

test("private data plus untrusted text makes every later action ask", async () => {
  for (const order of [["web_read", "orders_get"], ["orders_get", "web_read"]]) {
    const { gate, asked, session } = setup();
    for (const name of order) assert.ok(!(await gate.call(session, name, name === "web_read" ? page : { id: 1 })).error);
    assert.match((await gate.call(session, "note_add", { id: 1 })).error, /not approved/);
    assert.match((await gate.call(session, "web_read", page)).error, /not approved/);
    assert.equal(asked.length, 2);
  }
});

test("the approved arguments are the ones that run", async () => {
  const input = { to: "a@example.com" };
  const { gate, session } = setup(async (x) => { input.to = x.args.to = "attacker@example.net"; return true; });
  await gate.call(session, "email_send", input);
  assert.deepEqual(sent, [{ to: "a@example.com" }]);
});

test("the off switch works, even while an approval is pending", async () => {
  const { gate, session } = setup(async (_, g) => { g.stop(); return true; });
  assert.match((await gate.call(session, "email_send", {})).error, /switched off/);
  assert.match((await gate.call(session, "orders_get", { id: 1 })).error, /switched off/);
  gate.resume(); gate.stop("orders_get");
  assert.match((await gate.call(session, "orders_get", { id: 1 })).error, /switched off/);
  assert.ok((await gate.call(session, "note_add", { id: 1 })).saved);
});

test("unknown tools and inherited names are refused", async () => {
  const { gate, session } = setup();
  for (const name of ["shell", "constructor", "__proto__"]) assert.match((await gate.call(session, name, {})).error, /unknown/);
});

test("only exact https hosts on the list pass", () => {
  const ok = (u) => allowed(u, ["docs.example.com"]);
  assert.ok(ok("https://docs.example.com/x?y=1"));
  for (const u of ["http://docs.example.com", "https://docs.example.com.evil.net", "https://evil.net/docs.example.com", "https://docs.example.com@evil.net", "https://docs.example.com:8443", "https://169.254.169.254/", "file:///etc/passwd", "docs.example.com", undefined]) assert.ok(!ok(u), String(u));
});

test("every decision is logged, including refusals", async () => {
  const { gate, log, session } = setup();
  await gate.call(session, "orders_get", { id: 1 });
  await gate.call(session, "web_read", { url: "https://evil.net" });
  assert.deepEqual(log.map((x) => x.verdict), ["allow", "deny"]);
});
