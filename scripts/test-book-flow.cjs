const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const fs = require("node:fs");
const ts = require("typescript");

const compileTypeScript = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true, jsx: ts.JsxEmit.ReactJSX } });
  module._compile(compiled.outputText, filename);
};
require.extensions[".ts"] = compileTypeScript;
require.extensions[".tsx"] = compileTypeScript;

process.env.RAZORPAY_KEY_ID = "rzp_test_flow";
process.env.RAZORPAY_KEY_SECRET = "flow-test-secret";
process.env.SUPABASE_URL = "https://supabase.example.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "flow-test-service-key";
process.env.RESEND_API_KEY = "flow-test-email-key";
process.env.RESEND_FROM_EMAIL = "CareerPilot <test@example.test>";
process.env.DOWNLOAD_SIGNING_SECRET = "flow-test-download-secret";
process.env.SITE_URL = "https://careerpilot.store";

const orders = new Map();
const payments = new Map();
const attempts = new Map();
const purchases = new Map();
const deliveries = new Map();
const emails = [];
let orderCount = 0;
let resendFailuresRemaining = 0;

function json(data, status = 200) {
  return Response.json(data, { status });
}

global.fetch = async (input, init = {}) => {
  const url = new URL(String(input));
  const body = init.body ? JSON.parse(init.body) : {};
  if (url.host === "api.razorpay.com" && url.pathname === "/v1/orders" && init.method === "POST") {
    const id = `order_test_${++orderCount}`;
    orders.set(id, { id, ...body });
    return json({ id, amount: body.amount, currency: body.currency });
  }
  if (url.host === "api.razorpay.com" && url.pathname.startsWith("/v1/orders/")) return json(orders.get(url.pathname.split("/").pop()));
  if (url.host === "api.razorpay.com" && url.pathname.startsWith("/v1/payments/")) return json(payments.get(url.pathname.split("/").pop()));
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/storage/v1/object/authenticated/paid-books/beyond-the-prompt.pdf")) {
    return new Response("%PDF-1.4\nmock book", { headers: { "Content-Type": "application/pdf" } });
  }
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/checkout_attempts")) {
    if (init.method === "POST") { attempts.set(body.razorpay_order_id, { id: `attempt_${body.razorpay_order_id}`, ...body }); return new Response(null, { status: 204 }); }
    if (init.method === "PATCH") { const attemptId = url.searchParams.get("id")?.slice(3); const attempt = [...attempts.values()].find(item => item.id === attemptId); assert.ok(attempt); attempt.status = body.status; return new Response(null, { status: 204 }); }
    const orderId = url.searchParams.get("razorpay_order_id")?.slice(3);
    return json(attempts.has(orderId) ? [{ id: attempts.get(orderId).id }] : []);
  }
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/purchases")) {
    purchases.set(body.razorpay_payment_id, body);
    return new Response(null, { status: 204 });
  }
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/rpc/claim_purchase_delivery")) {
    assert.equal(purchases.get(body.p_payment_id)?.status, "captured");
    const prior = deliveries.get(body.p_payment_id);
    if (prior?.status === "failed") { prior.status = "sending"; return json({ claimed: true, status: "sending", recipientEmail: prior.email, linkExpiresAt: prior.expiresAt }); }
    if (prior) return json({ claimed: false, status: prior.status, recipientEmail: prior.email, linkExpiresAt: prior.expiresAt });
    deliveries.set(body.p_payment_id, { status: "sending", email: body.p_email, expiresAt: body.p_link_expires_at });
    return json({ claimed: true, status: "sending", recipientEmail: body.p_email, linkExpiresAt: body.p_link_expires_at });
  }
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/rpc/complete_purchase_delivery")) {
    deliveries.get(body.p_payment_id).status = "sent";
    return new Response(null, { status: 204 });
  }
  if (url.host === "supabase.example.test" && url.pathname.endsWith("/rpc/fail_purchase_delivery")) {
    deliveries.get(body.p_payment_id).status = "failed";
    return new Response(null, { status: 204 });
  }
  if (url.host === "api.resend.com" && url.pathname === "/emails") {
    if (resendFailuresRemaining > 0) { resendFailuresRemaining--; return json({ message: "Temporary email outage" }, 503); }
    emails.push(body);
    return json({ id: `email_${emails.length}` });
  }
  throw new Error(`Unexpected request: ${init.method || "GET"} ${url.host}${url.pathname}`);
};

const { POST: createOrder } = require("../app/api/razorpay/book-order/route.ts");
const { POST: verifyPayment } = require("../app/api/razorpay/book-verify/route.ts");
const { readPurchaseReceipt, RECEIPT_COOKIE } = require("../lib/purchase-receipt.ts");
const { createDownloadToken, readDownloadToken } = require("../lib/downloads.ts");
const { supabaseStorageStream } = require("../lib/supabase.ts");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const PurchaseSuccess = require("../app/thank-you/purchase-success.tsx").default;

function post(url, body) {
  return new Request(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

async function testOffer(offer, amount, expectedProducts) {
  const orderResponse = await createOrder(post("http://localhost/api/razorpay/book-order", { name: "Test Buyer", email: "buyer@example.test", offer }));
  assert.equal(orderResponse.status, 200);
  const order = await orderResponse.json();
  assert.equal(order.amount, amount);
  assert.equal(orders.get(order.orderId).amount, amount);
  const paymentId = `pay_${offer}`;
  payments.set(paymentId, { status: "authorized", amount, currency: "INR", order_id: order.orderId, email: "buyer@example.test" });
  const signature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${order.orderId}|${paymentId}`).digest("hex");
  const payload = { razorpay_order_id: order.orderId, razorpay_payment_id: paymentId, razorpay_signature: signature };
  const bad = await verifyPayment(post("http://localhost/api/razorpay/book-verify", { ...payload, razorpay_signature: "invalid" }));
  assert.equal(bad.status, 400);
  const pending = await verifyPayment(post("http://localhost/api/razorpay/book-verify", payload));
  assert.equal(pending.status, 409);
  payments.get(paymentId).status = "captured";
  const verified = await verifyPayment(post("http://localhost/api/razorpay/book-verify", payload));
  assert.equal(verified.status, 200);
  const verifiedBody = await verified.json();
  assert.equal(verifiedBody.thankYouUrl, "/thank-you");
  assert.equal(verifiedBody.emailDelivery, "sent");
  assert.equal(attempts.get(order.orderId).status, "captured");
  assert.equal(deliveries.get(paymentId).status, "sent");
  const receipt = readPurchaseReceipt(verified.cookies.get(RECEIPT_COOKIE)?.value);
  assert.equal(receipt.amount, amount);
  assert.deepEqual(receipt.downloadProducts, expectedProducts);
  const email = emails.at(-1);
  assert.equal(email.to[0], "buyer@example.test");
  for (const product of expectedProducts) {
    const link = email.text.matchAll(/https:\/\/careerpilot\.store\/api\/download\?token=([^\s]+)/g);
    const delivered = [...link].map(match => readDownloadToken(decodeURIComponent(match[1]))?.product);
    assert.ok(delivered.includes(product), `Missing ${product} download link`);
  }
  const duplicate = await verifyPayment(post("http://localhost/api/razorpay/book-verify", payload));
  assert.equal(duplicate.status, 200);
  assert.equal(emails.length, offer === "solo" ? 1 : 2);
}

async function main() {
  const invalid = await createOrder(post("http://localhost/api/razorpay/book-order", { name: "X", email: "bad", offer: "solo" }));
  assert.equal(invalid.status, 400);
  await testOffer("solo", 29900, ["beyondThePrompt"]);
  await testOffer("two-books", 34900, ["beyondThePrompt", "blueprint"]);
  assert.equal(readDownloadToken("invalid"), null);
  assert.equal(readDownloadToken(createDownloadToken("pay_test", "blueprint", Date.now() - 1)), null);
  assert.equal(readDownloadToken(`${createDownloadToken("pay_test", "blueprint", Date.now() + 1000)}.extra`), null);
  const pdfStream = await supabaseStorageStream("object/authenticated/paid-books/beyond-the-prompt.pdf");
  assert.ok(pdfStream);
  assert.match(new TextDecoder().decode((await pdfStream.getReader().read()).value), /^%PDF-/);
  const retryOrderResponse = await createOrder(post("http://localhost/api/razorpay/book-order", { name: "Retry Buyer", email: "retry@example.test", offer: "solo" }));
  const retryOrder = await retryOrderResponse.json();
  const retryPaymentId = "pay_retry";
  payments.set(retryPaymentId, { status: "captured", amount: 29900, currency: "INR", order_id: retryOrder.orderId, email: "retry@example.test" });
  const retrySignature = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${retryOrder.orderId}|${retryPaymentId}`).digest("hex");
  const retryPayload = { razorpay_order_id: retryOrder.orderId, razorpay_payment_id: retryPaymentId, razorpay_signature: retrySignature };
  resendFailuresRemaining = 1;
  const first = await verifyPayment(post("http://localhost/api/razorpay/book-verify", retryPayload));
  assert.equal(first.status, 200);
  assert.equal((await first.json()).emailDelivery, "processing");
  assert.equal(deliveries.get(retryPaymentId).status, "failed");
  const second = await verifyPayment(post("http://localhost/api/razorpay/book-verify", retryPayload));
  assert.equal(second.status, 200);
  assert.equal((await second.json()).emailDelivery, "sent");
  assert.equal(deliveries.get(retryPaymentId).status, "sent");
  const receiptHtml = renderToStaticMarkup(React.createElement(PurchaseSuccess, {
    paymentId: "pay_two-books", orderId: "order_test_2", value: 349, priceTier: "legacy",
    downloads: [{ label: "Beyond the Prompt", url: "/api/download?token=one" }, { label: "AI Job Search Blueprint", url: "/api/download?token=two" }],
    deliveryStatus: "sent", isBook: true, isTwoBooks: true,
  }));
  assert.match(receiptHtml, /Download Beyond the Prompt/);
  assert.match(receiptHtml, /Download AI Job Search Blueprint/);
  assert.match(receiptHtml, /Backup email sent/);
  console.log("PASS: validation, both prices, capture checks, receipts, private PDF links, email idempotency and retry");
}

main().catch(error => { console.error(error); process.exitCode = 1; });
