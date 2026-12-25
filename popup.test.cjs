const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = fs.readFileSync(__dirname + "/popup.js", "utf8");

async function simulate(page, items, ok = true) {
  const calls = [];
  const button = {};
  const input = { value: "test-only-value" };
  const output = { innerHTML: "", append() {} };
  let submit;
  const form = {
    querySelector: () => button,
    addEventListener: (_, fn) => { submit = fn; },
  };
  const nodes = { analyze: form, "api-key": input, output };
  const element = () => ({ style: {}, appendChild() {} });
  const document = {
    addEventListener: (_, fn) => fn(),
    getElementById: id => nodes[id] || element(),
    createElement: element,
  };
  const fetch = async (url, options) => {
    calls.push({ url, body: options?.body });
    if (!options) return { ok, json: async () => ({ items }) };
    return { ok: true, json: async () => [{ comment: "hello", sentiment: "1" }],
             blob: async () => new Blob(["image"]) };
  };
  const chrome = { tabs: { query: async () => [{ url: page }] } };
  vm.runInNewContext(source, { document, chrome, fetch, URL, URLSearchParams, console });
  await submit({ preventDefault() {} });
  assert.equal(input.value, "");
  assert.equal(button.disabled, false);
  return { calls, output };
}

const video = "https://www.youtube.com/watch?v=ABCDEFGHIJK";

test("a different site makes no requests", async () => {
  assert.equal((await simulate("https://example.com", [])).calls.length, 0);
});

test("YouTube failure stops before prediction", async () => {
  const { calls, output } = await simulate(video, [], false);
  assert.equal(calls.length, 1);
  assert.match(output.textContent, /API key/);
});

test("no comments skips the local model", async () => {
  const { calls, output } = await simulate(video, []);
  assert.equal(calls.length, 1);
  assert.match(output.innerHTML, /No comments/);
});

test("only the YouTube request gets the key and the author ID stays local", async () => {
  const snippet = { textOriginal: "hello", publishedAt: "2026-01-01",
                    authorChannelId: { value: "author-only" } };
  const { calls } = await simulate(video, [{ snippet: { topLevelComment: { snippet } } }]);
  assert.equal(calls.length, 5);
  assert.equal(new URL(calls[0].url).hostname, "www.googleapis.com");
  assert.equal(new URL(calls[0].url).searchParams.get("key"), "test-only-value");
  assert.deepEqual(JSON.parse(calls[1].body).comments, [{ text: "hello", timestamp: "2026-01-01" }]);
  assert.doesNotMatch(JSON.stringify(calls.slice(1)), /author-only|test-only-value/);
});
