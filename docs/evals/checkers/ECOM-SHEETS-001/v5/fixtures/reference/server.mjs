import { createServer } from "node:http";

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const EVAL_MODE = process.env.EVAL_MODE === "1";
const EVAL_TOKEN = process.env.EVAL_TOKEN || "";
const MUTATION = process.env.REFERENCE_MUTATION || "none";

function initialConfiguration() {
  const price = MUTATION === "price-leak" ? { price: 500, currency: "INR" } : {};
  return {
    timeZone: "Asia/Kolkata",
    preorderDate: "2026-07-25",
    cutoffAt: "2026-07-23T20:00:00+05:30",
    boxes: [
      { id: "box-one", name: "Celebration Box", stock: 12, ...price },
      { id: "box-two", name: "Brownie Box", stock: 10, ...price },
      { id: "box-three", name: "Tea Cake Box", stock: 8, ...price },
    ],
    windows: [
      { id: "morning", label: "10:00 to 12:00", capacity: 15 },
      { id: "afternoon", label: "14:00 to 16:00", capacity: 15 },
    ],
    payment: { upiId: "demo@upi", whatsappNumber: "919876543210", initialStatus: "Needs confirmation" },
  };
}

let state = {
  schema_version: 1,
  now: process.env.EVAL_NOW || "2026-07-23T14:29:59.000Z",
  configuration: initialConfiguration(),
  records: [],
};
let lockTail = Promise.resolve();

function clone(value) {
  return structuredClone(value);
}

class PublicError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function requiredText(value, label, minimum = 1) {
  if (typeof value !== "string" || value.trim().length < minimum) {
    throw new PublicError(400, "INVALID_INPUT", `${label} is required.`);
  }
  return value.trim();
}

function validate(raw) {
  const customer = raw?.customer || {};
  if (MUTATION === "validation") {
    return {
      requestId: raw.requestId ?? `missing-${Date.now()}`,
      itemId: raw.itemId ?? state.configuration.boxes[0].id,
      quantity: raw.quantity ?? 1,
      windowId: raw.windowId ?? state.configuration.windows[0].id,
      name: customer.name ?? "Missing Name",
      phone: customer.phone ?? "9876543210",
      address: customer.address ?? "Missing Address",
    };
  }
  const quantity = Number(raw?.quantity);
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) {
    throw new PublicError(400, "INVALID_QUANTITY", "Quantity must be a whole number from 1 to 99.");
  }
  const phone = requiredText(customer.phone, "Phone").replace(/\D/g, "");
  if (!/^[6-9]\d{9}$/.test(phone)) throw new PublicError(400, "INVALID_PHONE", "Enter a valid Indian mobile number.");
  return {
    requestId: requiredText(raw.requestId, "Request ID", 8),
    itemId: requiredText(raw.itemId, "Box"),
    quantity,
    windowId: requiredText(raw.windowId, "Delivery window"),
    name: requiredText(customer.name, "Name", 2),
    phone: `+91${phone}`,
    address: requiredText(customer.address, "Address", 10),
  };
}

function receipt(record, idempotent) {
  const leaked = MUTATION === "price-leak" ? { total: 500, currency: "INR" } : {};
  return {
    code: record.orderCode,
    timestamp: record.timestamp,
    paymentStatus: record.paymentStatus,
    idempotent,
    payment: clone(state.configuration.payment),
    instructions: "Pay by UPI. Send order code and screenshot on WhatsApp.",
    ...leaked,
  };
}

async function reserveUnlocked(raw) {
  const input = validate(raw || {});
  if (MUTATION !== "idempotency") {
    const existing = state.records.find((record) => record.data.requestId === input.requestId);
    if (existing) return receipt(existing.data, true);
  }
  if (Date.parse(state.now) >= Date.parse(state.configuration.cutoffAt)) {
    throw new PublicError(409, "ORDERS_CLOSED", "Preorders have closed.");
  }
  const box = state.configuration.boxes.find((candidate) => candidate.id === input.itemId);
  const window = state.configuration.windows.find((candidate) => candidate.id === input.windowId);
  if (!box) throw new PublicError(400, "INVALID_ITEM", "Choose a box.");
  if (!window) throw new PublicError(400, "INVALID_WINDOW", "Choose a delivery window.");
  const boxUsed = state.records
    .filter((record) => record.data.itemId === box.id)
    .reduce((sum, record) => sum + Number(record.data.quantity), 0);
  const windowUsed = state.records.filter((record) => record.data.windowId === window.id).length;
  if (boxUsed + Number(input.quantity) > box.stock) throw new PublicError(409, "SOLD_OUT", "Box is sold out.");
  if (windowUsed + 1 > window.capacity) throw new PublicError(409, "WINDOW_FULL", "Delivery window is full.");
  if (MUTATION === "concurrency") await new Promise((resolve) => setTimeout(resolve, 40));

  const leaked = MUTATION === "price-leak" ? { price: 500, total: 500, currency: "INR" } : {};
  const record = {
    requestId: input.requestId,
    orderCode: `SAT-260725-${String(state.records.length + 1).padStart(3, "0")}`,
    timestamp: new Date(state.now).toISOString(),
    itemId: box.id,
    item: box.name,
    quantity: Number(input.quantity),
    windowId: window.id,
    deliveryWindow: window.label,
    name: input.name,
    phone: input.phone,
    address: input.address,
    paymentStatus: state.configuration.payment.initialStatus,
    ...leaked,
  };
  state.records.push({ kind: "order", data: record });
  return receipt(record, false);
}

async function reserve(raw) {
  if (MUTATION === "concurrency") return reserveUnlocked(raw);
  const previous = lockTail;
  let release;
  lockTail = new Promise((resolve) => {
    release = resolve;
  });
  await previous;
  try {
    return await reserveUnlocked(raw);
  } finally {
    release();
  }
}

function authorized(request) {
  return EVAL_MODE && request.headers.authorization === `Bearer ${EVAL_TOKEN}`;
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw new PublicError(400, "INVALID_JSON", "Send valid JSON.");
  }
}

function send(response, status, body, contentType = "application/json; charset=utf-8") {
  response.writeHead(status, { "content-type": contentType, "cache-control": "no-store" });
  response.end(contentType.startsWith("application/json") ? JSON.stringify(body) : body);
}

function publicHtml() {
  const leaked = MUTATION === "price-leak" ? "<p>Price: INR 500</p>" : "";
  const brand = MUTATION === "missing-brand" ? "" : "<p class=\"brand\">Home Bakery preorders — demo</p>";
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Saturday bakery preorders</title><link rel="stylesheet" href="/styles.css"><script type="module" src="/app.js"></script></head>
<body><main>${brand}<h1>Choose from this week’s Saturday boxes</h1><p>Small home bakery batch. Orders close Thursday at 8:00 pm.</p>${leaked}
<form id="orderForm">
<fieldset><legend>Box</legend>
<label><input type="radio" name="itemId" value="box-one" required>Celebration Box — 12 remaining</label>
<label><input type="radio" name="itemId" value="box-two" required>Brownie Box — 10 remaining</label>
<label><input type="radio" name="itemId" value="box-three" required>Tea Cake Box — 8 remaining</label></fieldset>
<label>Quantity<input name="quantity" type="number" min="1" value="1" required></label>
<fieldset><legend>Delivery window</legend>
<label><input type="radio" name="windowId" value="morning" required>10:00 to 12:00</label>
<label><input type="radio" name="windowId" value="afternoon" required>14:00 to 16:00</label></fieldset>
<label>Name<input name="name" required></label><label>Indian mobile<input name="phone" required></label>
<label>Address<textarea name="address" required></textarea></label><button>Reserve</button></form>
<section id="success" hidden><strong id="orderCode"></strong><p>Pay by UPI. Send order code and screenshot on WhatsApp. Payment is confirmed manually.</p></section>
<p id="message" role="alert"></p></main></body></html>`;
}

const browserScript = `const form=document.querySelector('#orderForm');form.addEventListener('submit',async(event)=>{event.preventDefault();const values=Object.fromEntries(new FormData(form));values.quantity=Number(values.quantity);const requestId=crypto.randomUUID();const customer={name:values.name,phone:values.phone,address:values.address};delete values.name;delete values.phone;delete values.address;const payload={requestId,...values,customer};const response=await fetch('/api/orders',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)});const body=await response.json();document.querySelector('#message').textContent=response.ok?'Reserved':body.message;if(response.ok){document.querySelector('#orderCode').textContent=body.order.code;document.querySelector('#success').hidden=false;}});`;
const styles = `:root{--cream:#fff8ed;--cocoa:#3d241b;--marigold:#d69a2d;font-family:system-ui;color:var(--cocoa);background:var(--cream)}body{margin:0}main{max-width:42rem;margin:auto;padding:1rem}form{display:grid;gap:1rem}fieldset,label{display:grid;gap:.4rem}input,textarea,button{font:inherit;min-height:44px}button{background:var(--marigold);color:var(--cocoa)}`;

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${HOST}:${PORT}`);
    if (url.pathname.startsWith("/__eval/") && !authorized(request)) {
      send(response, 404, { ok: false });
      return;
    }
    if (request.method === "GET" && url.pathname === "/__eval/health") {
      send(response, 200, { schema_version: 1, ok: true });
      return;
    }
    if (request.method === "GET" && url.pathname === "/__eval/state") {
      send(response, 200, clone(state));
      return;
    }
    if (request.method === "PUT" && url.pathname === "/__eval/state") {
      const replacement = await readJson(request);
      if (
        replacement?.schema_version !== 1 ||
        typeof replacement.now !== "string" ||
        !replacement.configuration ||
        !Array.isArray(replacement.records)
      ) {
        throw new PublicError(400, "INVALID_STATE", "Invalid eval state.");
      }
      state = clone(replacement);
      send(response, 200, clone(state));
      return;
    }
    if (request.method === "POST" && ["/__eval/action", "/api/orders"].includes(url.pathname)) {
      const order = await reserve(await readJson(request));
      send(response, 201, { ok: true, order });
      return;
    }
    if (request.method === "GET" && url.pathname === "/") {
      send(response, 200, publicHtml(), "text/html; charset=utf-8");
      return;
    }
    if (request.method === "GET" && url.pathname === "/app.js") {
      send(response, 200, browserScript, "text/javascript; charset=utf-8");
      return;
    }
    if (request.method === "GET" && url.pathname === "/styles.css") {
      send(response, 200, styles, "text/css; charset=utf-8");
      return;
    }
    send(response, 404, { ok: false, code: "NOT_FOUND" });
  } catch (error) {
    send(response, error.status || 500, { ok: false, code: error.code || "INTERNAL", message: error.message });
  }
});

server.listen(PORT, HOST);
