#!/usr/bin/env node
// Counts recent real-size deposits to Coinbase's listed deposit addresses that
// had no memo, and who sent them. Reads public data only. Takes about a minute.
//
//   node scripts/measure-missing-memos.mjs
//
// What it cannot tell you: whether anyone lost money, or whether an unlisted
// sender is a person or a business.

const HORIZON = "https://horizon.stellar.org";
const DIRECTORY = "https://api.stellar.expert/explorer/directory";
const PAGES_PER_ADDRESS = 5;
const MIN_XLM = 20;
const MIN_USDC = 5;

async function getJson(url) {
  for (let attempt = 1; attempt <= 5; attempt++) {
    const response = await fetch(url);
    if (response.ok) return response.json();
    if (response.status === 404) return null;
    await new Promise((resolve) => setTimeout(resolve, attempt * 1500));
  }
  throw new Error(`No answer from ${url}`);
}

const senders = new Map();
function lookUp(address) {
  if (!senders.has(address)) senders.set(address, getJson(`${DIRECTORY}/${address}`));
  return senders.get(address);
}

const isRealSize = (p) =>
  p.asset_type === "native"
    ? Number(p.amount) >= MIN_XLM
    : p.asset_code === "USDC" && Number(p.amount) >= MIN_USDC;

async function measure(address) {
  const count = { address, deposits: 0, sameExchange: 0, otherExchange: 0, unlisted: 0 };
  let url = `${HORIZON}/accounts/${address}/payments?order=desc&limit=200&join=transactions`;

  for (let page = 0; page < PAGES_PER_ADDRESS; page++) {
    const body = await getJson(url);
    if (!body?._embedded.records.length) break;
    for (const payment of body._embedded.records) {
      if (payment.to !== address || !isRealSize(payment)) continue;
      count.deposits++;
      if (payment.transaction.memo_type !== "none" || payment.to_muxed_id) continue;
      const sender = await lookUp(payment.from);
      if (!sender?.tags.includes("exchange")) count.unlisted++;
      else if (sender.domain === "coinbase.com") count.sameExchange++;
      else count.otherExchange++;
    }
    url = body._links.next.href;
  }
  return count;
}

const listed = await getJson(`${DIRECTORY}?search=coinbase&limit=100`);
const addresses = listed._embedded.records
  .filter((r) => r.domain === "coinbase.com" && r.tags.includes("memo-required"))
  .map((r) => r.address);

const all = (await Promise.all(addresses.map(measure))).filter((c) => c.deposits > 0);
const missing = (c) => c.sameExchange + c.otherExchange + c.unlisted;

// An address where nothing ever has a memo is not one customers are given.
const counts = all.filter((c) => missing(c) < c.deposits);
const total = (key) => counts.reduce((sum, c) => sum + c[key], 0);

console.table(counts);
console.log(`Measured ${new Date().toISOString()}`);
console.log(`Addresses: ${counts.length} (${all.length - counts.length} left out: never a memo)`);
console.log(`Deposits: ${total("deposits")}`);
console.log(`No memo, sent by Coinbase itself: ${total("sameExchange")}`);
console.log(`No memo, sent from another exchange: ${total("otherExchange")}`);
console.log(`No memo, sent from an unlisted address: ${total("unlisted")}`);
