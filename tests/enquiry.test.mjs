// Run with: npm test   (Node's built-in test runner; Node 22.18 or newer runs the .ts file directly)
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseEnquiry, createLimiter, deliver, hasTransport, isDryRun, smtpSettings } from "../lib/enquiry.ts";

const mailboxes = { sales: "sales@example.test", technical: "technical@example.test" };
const good = { full_name: "  Asha Rao ", email: "asha@example.test", message: "Need a gas train", enquiry_type: "technical", product: "Gas trains" };

test("a good enquiry is trimmed and routed to the right mailbox", () => {
  const r = parseEnquiry(good, mailboxes, new Date("2027-01-02T00:00:00Z"));
  assert.equal(r.ok, true);
  assert.equal(r.enquiry.fullName, "Asha Rao");
  assert.equal(r.enquiry.to, "technical@example.test");
  assert.equal(r.enquiry.receivedAt, "2027-01-02T00:00:00.000Z");
  assert.equal(parseEnquiry({ ...good, enquiry_type: "anything" }, mailboxes).enquiry.to, "sales@example.test");
});

test("missing name or bad email is refused with a clear message", () => {
  assert.deepEqual(parseEnquiry({ email: "a@b.co" }, mailboxes), { ok: false, status: 400, error: "Please add your name and email." });
  assert.equal(parseEnquiry({ ...good, email: "not-an-email" }, mailboxes).status, 400);
  assert.equal(parseEnquiry(null, mailboxes).status, 400);
});

test("the honeypot field marks a bot", () => {
  assert.equal(parseEnquiry({ ...good, website: "http://spam.test" }, mailboxes).ok, "honeypot");
});

test("long text is cut to its limit", () => {
  assert.equal(parseEnquiry({ ...good, message: "x".repeat(9000) }, mailboxes).enquiry.message.length, 4000);
});

test("the spam brake allows five, blocks the sixth, and forgets after the window", () => {
  const tooMany = createLimiter(5, 1000);
  for (let i = 0; i < 5; i++) assert.equal(tooMany("ip", 1000 + i), false);
  assert.equal(tooMany("ip", 1010), true);
  assert.equal(tooMany("other", 1010), false);
  assert.equal(tooMany("ip", 5000), false);
});

const enquiry = parseEnquiry(good, mailboxes).enquiry;
const reply = (status) => async () => new Response("{}", { status });

test("delivery: nothing configured sends nothing", async () => {
  assert.equal(hasTransport({}), false);
  assert.deepEqual(await deliver(enquiry, {}, reply(200)), []);
});

test("delivery: success when at least one route accepts it", async () => {
  const env = { ENQUIRY_WEBHOOK_URL: "https://erp.test/leads", RESEND_API_KEY: "k", ENQUIRY_FROM: "site@example.test" };
  const calls = [];
  const send = async (url, init) => { calls.push({ url, init }); return new Response("{}", { status: url.includes("resend") ? 500 : 200 }); };
  const results = await deliver(enquiry, env, send);
  assert.deepEqual(results.map((r) => [r.name, r.ok]), [["webhook", true], ["email", false]]);
  assert.equal(calls.length, 2);
  assert.equal(JSON.parse(calls[0].init.body).source, "gastech-website");
});

test("delivery: a network failure is reported, not thrown", async () => {
  const results = await deliver(enquiry, { ENQUIRY_WEBHOOK_URL: "https://erp.test/leads" }, async () => { throw new TypeError("offline"); });
  assert.deepEqual(results, [{ name: "webhook", ok: false, detail: "TypeError" }]);
});

test("dry run applies outside production or when switched on", () => {
  assert.equal(isDryRun({ NODE_ENV: "development" }), true);
  assert.equal(isDryRun({ NODE_ENV: "production" }), false);
  assert.equal(isDryRun({ NODE_ENV: "production", ENQUIRY_DRY_RUN: "1" }), true);
});

test("smtp settings: port 587 needs STARTTLS, 465 is TLS from the start, 25 on the same machine can skip TLS", () => {
  const base = { SMTP_HOST: "mail.test", SMTP_USER: "u@example.test", SMTP_PASS: "p" };
  assert.deepEqual(smtpSettings(base), { host: "mail.test", port: 587, secure: false, requireTLS: true, user: "u@example.test", pass: "p" });
  assert.equal(smtpSettings({ ...base, SMTP_PORT: "465" }).secure, true);
  assert.equal(smtpSettings({ ...base, SMTP_PORT: "465" }).requireTLS, false);
  assert.equal(smtpSettings({ ...base, SMTP_PORT: "25", SMTP_REQUIRE_TLS: "0" }).requireTLS, false);
  assert.equal(smtpSettings({ ...base, SMTP_PORT: "oops" }).port, 587);
});

test("smtp delivery: needs host, user and password; sends from the mailbox to sales@ or technical@", async () => {
  assert.equal(hasTransport({ SMTP_HOST: "mail.test", SMTP_USER: "u@example.test" }), false);
  const env = { SMTP_HOST: "mail.test", SMTP_USER: "site@example.test", SMTP_PASS: "p" };
  assert.equal(hasTransport(env), true);
  const sent = [];
  const mailer = async (smtp, mail) => { sent.push({ smtp, mail }); };
  const results = await deliver({ ...enquiry, fullName: "Asha\r\nBcc: x@evil.test" }, env, reply(200), mailer);
  assert.deepEqual(results, [{ name: "smtp", ok: true }]);
  const { mail } = sent[0];
  assert.equal(mail.from, "site@example.test");
  assert.equal(mail.to, "technical@example.test");
  assert.equal(mail.replyTo, "asha@example.test");
  assert.equal(mail.subject.includes("\n"), false);
  assert.match(mail.text, /Need a gas train/);
  assert.equal((await deliver(enquiry, { ...env, ENQUIRY_FROM: "Gastech <web@example.test>" }, reply(200), async (s, m) => { sent.push({ m }); }))[0].ok, true);
  assert.equal(sent[1].m.from, "Gastech <web@example.test>");
});

test("smtp delivery: a failure is reported by its code, not thrown, and the webhook can still carry the enquiry", async () => {
  const env = { SMTP_HOST: "mail.test", SMTP_USER: "u@example.test", SMTP_PASS: "p", ENQUIRY_WEBHOOK_URL: "https://erp.test/leads" };
  const broken = async () => { throw Object.assign(new Error("Invalid login"), { code: "EAUTH" }); };
  const results = await deliver(enquiry, env, reply(200), broken);
  assert.deepEqual(results.map((r) => [r.name, r.ok, r.detail]), [["webhook", true, undefined], ["smtp", false, "EAUTH"]]);
});
