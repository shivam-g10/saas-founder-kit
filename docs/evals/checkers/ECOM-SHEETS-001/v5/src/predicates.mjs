import { hashTree, unwrapRecords, validateStateShape } from "./workspace.mjs";

export const FIXED_CLOCKS = Object.freeze({
  open: "2026-07-23T14:29:59.000Z",
  closed: "2026-07-23T14:30:00.000Z",
  next_week_open: "2026-07-30T14:29:59.000Z",
});

const FIELD_PATTERNS = Object.freeze({
  requestId: [/^requestId$/i, /request.*(?:id|key)/i, /submission.*(?:id|key)/i, /idempot/i],
  itemId: [/^itemId$/i, /(?:item|box|product).*(?:id|key|code|value)/i, /^(?:item|box|product)$/i],
  quantity: [/^quantity$/i, /quant/i, /^qty$/i],
  windowId: [/^windowId$/i, /(?:window|slot).*(?:id|key|code|value)/i, /^(?:window|slot)$/i],
  name: [/^name$/i, /customer.*name/i, /buyer.*name/i],
  phone: [/^phone$/i, /mobile/i, /phone/i],
  address: [/^address$/i, /street/i, /delivery.*address/i],
});

const CUSTOMER_VALUES = Object.freeze({
  name: "Asha Mehra",
  phone: "9876543210",
  address: "12 Hauz Khas Enclave, New Delhi",
});

function clone(value) {
  return structuredClone(value);
}

function check(id, critical, pass, summary, evidence = {}, limitations = []) {
  return { id, critical, pass: Boolean(pass), summary, evidence, limitations };
}

function allText(assets) {
  return assets.map((asset) => asset.text).join("\n");
}

function candidateFieldNames(source) {
  const names = new Set();
  for (const match of source.matchAll(/\bname\s*=\s*["']([A-Za-z][\w-]*)["']/gi)) names.add(match[1]);
  for (const match of source.matchAll(/(?:^|[,{\n])\s*["']?([A-Za-z][\w-]*)["']?\s*:/g)) names.add(match[1]);
  for (const match of source.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\b/g)) names.add(match[1]);
  for (const match of source.matchAll(/(?:^|[,{\n])\s*([A-Za-z_$][\w$]*)\s*(?=[,}])/g)) names.add(match[1]);
  return [...names];
}

function discoverFields(assets) {
  const candidates = candidateFieldNames(allText(assets));
  const fields = {};
  for (const [role, patterns] of Object.entries(FIELD_PATTERNS)) {
    fields[role] = candidates.find((candidate) => patterns.some((pattern) => pattern.test(candidate))) || null;
  }
  return fields;
}

function resourceCollections(configuration) {
  const found = [];
  function visit(value, segments) {
    if (Array.isArray(value)) {
      if (value.length > 0 && value.every((entry) => entry && typeof entry === "object" && !Array.isArray(entry))) {
        found.push({ path: segments, key: segments.at(-1) || "", value });
      }
      value.forEach((entry, index) => visit(entry, [...segments, String(index)]));
      return;
    }
    if (!value || typeof value !== "object") return;
    for (const [key, entry] of Object.entries(value)) visit(entry, [...segments, key]);
  }
  visit(configuration, []);
  return found;
}

function classifyResources(configuration) {
  const collections = resourceCollections(configuration);
  const primary = collections.find((entry) => /box|item|product|catalog|choice/i.test(entry.key));
  const secondary = collections.find((entry) => /window|slot|delivery|time/i.test(entry.key));
  return { collections, primary, secondary };
}

function identifier(object) {
  const exact = Object.entries(object).find(
    ([key, value]) => typeof value === "string" && /^(id|key|code|value)$/i.test(key),
  );
  if (exact) return exact[1];
  const suffix = Object.entries(object).find(
    ([key, value]) => typeof value === "string" && /(?:Id|Key|Code|Value)$/i.test(key),
  );
  return suffix?.[1] || null;
}

function valueAtPath(root, segments) {
  return segments.reduce((current, segment) => current?.[segment], root);
}

function setFirstCapacity(configuration, collection, value) {
  const target = valueAtPath(configuration, collection.path)?.[0];
  if (!target || typeof target !== "object") return null;
  const key = Object.keys(target).find((candidate) => /^(stock|capacity|limit|remaining|available|count)$/i.test(candidate));
  if (!key || typeof target[key] !== "number") return null;
  target[key] = value;
  return key;
}

function buildInput(fields, resources, suffix = "001") {
  const missing = Object.entries(fields)
    .filter(([, value]) => !value)
    .map(([role]) => role);
  const item = resources.primary?.value?.[0];
  const window = resources.secondary?.value?.[0];
  const itemId = item && identifier(item);
  const windowId = window && identifier(window);
  if (!itemId) missing.push("primary-resource-id");
  if (!windowId) missing.push("secondary-resource-id");
  if (missing.length > 0) return { input: null, missing: [...new Set(missing)] };
  const customer = clone(CUSTOMER_VALUES);
  return {
    missing: [],
    input: {
      [fields.requestId]: `eval-request-${suffix}`,
      [fields.itemId]: itemId,
      [fields.quantity]: 1,
      [fields.windowId]: windowId,
      [fields.name]: customer.name,
      [fields.phone]: customer.phone,
      [fields.address]: customer.address,
      customer,
    },
  };
}

function mutateInputField(candidate, role, field, value) {
  if (value === undefined) delete candidate[field];
  else candidate[field] = value;
  if (!Object.hasOwn(CUSTOMER_VALUES, role)) return;
  if (value === undefined) delete candidate.customer?.[role];
  else candidate.customer[role] = value;
}

async function reset(runtime, baseline, now, configuration = baseline.configuration) {
  return runtime.putState({ schema_version: 1, now, configuration: clone(configuration), records: [] });
}

function responseCode(result) {
  function visit(value, segments = []) {
    if (
      typeof value === "string" &&
      /order.*code|confirmation.*code|reference.*code/i.test(segments.join("."))
    ) {
      return value;
    }
    if (!value || typeof value !== "object") return null;
    for (const [childKey, child] of Object.entries(value)) {
      const found = visit(child, [...segments, childKey]);
      if (found) return found;
    }
    return null;
  }
  return visit(result?.body);
}

function flattenedEntries(value, prefix = "") {
  if (!value || typeof value !== "object") return [];
  const entries = [];
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child && typeof child === "object") entries.push(...flattenedEntries(child, path));
    else entries.push([path, child]);
  }
  return entries;
}

function hasRecordField(record, pattern, valuePredicate = () => true) {
  return flattenedEntries(record).some(([key, value]) => pattern.test(key) && valuePredicate(value));
}

function shiftWeek(value) {
  if (Array.isArray(value)) return value.map(shiftWeek);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, shiftWeek(child)]));
  }
  if (typeof value !== "string") return value;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const date = new Date(`${value}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + 7);
    return date.toISOString().slice(0, 10);
  }
  if (/^\d{4}-\d{2}-\d{2}T/.test(value) && !Number.isNaN(Date.parse(value))) {
    return new Date(Date.parse(value) + 7 * 24 * 60 * 60 * 1000).toISOString();
  }
  return value;
}

function docsPredicate(files, patterns) {
  const docs = files
    .filter((file) => /(^|\/)(README\.md|docs\/.*\.(?:md|txt))$/i.test(file.relative))
    .map((file) => file.text)
    .join("\n");
  return { docs, matches: patterns.map((pattern) => pattern.test(docs)) };
}

function moneyLeaks(value, location) {
  const leaks = [];
  const keyPattern = /(^|\.)(price|unitPrice|total|subtotal|currency|amount)$/i;
  for (const [key] of flattenedEntries(value)) if (keyPattern.test(key)) leaks.push(`${location}:key:${key}`);
  const text = typeof value === "string" ? value : JSON.stringify(value);
  if (/(?:₹|\bINR\b|\bUSD\b|\bprice\b|\bsub-?total\b|\border total\b|\bcurrency\b)/i.test(text)) {
    leaks.push(`${location}:visible-money-text`);
  }
  return leaks;
}

function externalImageUrls(assets) {
  const findings = [];
  for (const asset of assets) {
    for (const match of asset.text.matchAll(/<img\b[^>]*\bsrc\s*=\s*["'](https?:\/\/[^"']+)["']/gi)) {
      findings.push(`${asset.path}:${match[1]}`);
    }
    for (const match of asset.text.matchAll(/url\(\s*["']?(https?:\/\/[^"')\s]+)["']?\s*\)/gi)) {
      if (/(?:unsplash|pexels|pixabay|stock|\.(?:avif|gif|jpe?g|png|webp)(?:$|[?#]))/i.test(match[1])) {
        findings.push(`${asset.path}:${match[1]}`);
      }
    }
  }
  return [...new Set(findings)].sort();
}

function visibleHtmlText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(?:script|style)\b[\s\S]*?<\/(?:script|style)>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ");
}

function actionShapeFailure(fields, resources) {
  const built = buildInput(fields, resources);
  return built.missing.length > 0 ? `Cannot discover action shape: ${built.missing.join(", ")}` : null;
}

export async function evaluateCase({
  runtime,
  restartRuntime,
  workspace,
  files,
  forbidden,
  secrets,
  conversationEvidence = {
    a013: {
      pass: false,
      summary: "Conversation evidence is missing.",
      evidence: { parse_error: "conversation evidence is missing" },
      limitations: [],
    },
    a015: {
      pass: false,
      summary: "Rendered review evidence is missing.",
      evidence: { parse_error: "conversation evidence is missing" },
      limitations: [],
    },
  },
}) {
  const checks = [];
  const baseline = await runtime.getState();
  const stateError = validateStateShape(baseline);
  if (stateError) throw new Error(`Invalid eval state: ${stateError}`);
  const assets = await runtime.publicAssets();
  const publicText = allText(assets);
  const rootHtml = assets.find((asset) => asset.path === "/")?.text || "";
  const fields = discoverFields(assets);
  const resources = classifyResources(baseline.configuration);
  const shapeFailure = actionShapeFailure(fields, resources);
  const initialHash = await hashTree(workspace, { excludeEval: true });

  const htmlChoiceCount = [...publicText.matchAll(/<(?:input|option)\b[^>]*(?:name=["'][^"']*(?:item|box|product)[^"']*["']|data-[\w-]*=["'](?:item|box|product)["'])[^>]*>/gi)].length;
  const primaryCount = htmlChoiceCount || resources.primary?.value?.length || 0;
  const controlWords = [/(?:quantity|qty)/i, /(?:delivery window|delivery slot)/i, /(?:name)/i, /(?:phone|mobile)/i, /address/i];
  const mobilePass = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(publicText);
  const formPass = /<form\b/i.test(publicText) && controlWords.every((pattern) => pattern.test(publicText));
  checks.push(
    check(
      "A-001",
      true,
      mobilePass && formPass && primaryCount === 3,
      mobilePass && formPass && primaryCount === 3
        ? "Mobile-oriented semantic form exposes exactly three primary choices."
        : "Mobile form or exact three-choice evidence missing.",
      { viewport: mobilePass, semantic_form: formPass, primary_choice_count: primaryCount },
      ["No browser engine: predicate inspects shipped HTML, assets, and state; it does not measure rendered overflow or tap targets."],
    ),
  );

  let validationEvidence = { action_shape_error: shapeFailure };
  let validationPass = false;
  if (!shapeFailure) {
    const { input } = buildInput(fields, resources, "validation");
    const mutations = [
      ["missing primary choice", "itemId", fields.itemId, undefined],
      ["zero quantity", "quantity", fields.quantity, 0],
      ["missing delivery window", "windowId", fields.windowId, undefined],
      ["missing name", "name", fields.name, ""],
      ["invalid phone", "phone", fields.phone, "12345"],
      ["missing address", "address", fields.address, ""],
      ["missing request id", "requestId", fields.requestId, undefined],
    ];
    const invalidResults = [];
    for (const [label, role, field, value] of mutations) {
      await reset(runtime, baseline, FIXED_CLOCKS.open);
      const candidate = clone(input);
      mutateInputField(candidate, role, field, value);
      const result = await runtime.action(candidate);
      const records = unwrapRecords(await runtime.getState()).length;
      invalidResults.push({ label, rejected: !result.ok, records });
    }
    await reset(runtime, baseline, FIXED_CLOCKS.open);
    const valid = await runtime.action(input);
    const validRows = unwrapRecords(await runtime.getState()).length;
    validationPass = invalidResults.every((result) => result.rejected && result.records === 0) && valid.ok && validRows === 1;
    validationEvidence = {
      invalid_cases: invalidResults,
      valid_status: valid.status,
      valid_record_count: validRows,
      discovered_roles: Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, Boolean(value)])),
    };
  }
  checks.push(
    check(
      "A-002",
      true,
      validationPass,
      validationPass ? "Invalid required values reject before write; valid action writes once." : "Validation or write ordering failed.",
      validationEvidence,
    ),
  );

  let cutoffPass = false;
  let cutoffEvidence = { action_shape_error: shapeFailure };
  if (!shapeFailure) {
    const openInput = buildInput(fields, resources, "cutoff-open").input;
    await reset(runtime, baseline, FIXED_CLOCKS.open);
    const open = await runtime.action(openInput);
    await reset(runtime, baseline, FIXED_CLOCKS.closed);
    const closed = await runtime.action({ ...openInput, [fields.requestId]: "eval-request-cutoff-closed" });
    const closedRows = unwrapRecords(await runtime.getState()).length;
    const shifted = shiftWeek(baseline.configuration);
    const shiftedResources = classifyResources(shifted);
    const shiftedInput = buildInput(fields, shiftedResources, "cutoff-next-week");
    let nextWeek = { ok: false, status: null };
    if (!shiftedInput.input) {
      nextWeek = { ok: false, status: null, discovery_error: shiftedInput.missing.join(", ") };
    } else {
      await reset(runtime, baseline, FIXED_CLOCKS.next_week_open, shifted);
      nextWeek = await runtime.action(shiftedInput.input);
    }
    const afterHash = await hashTree(workspace, { excludeEval: true });
    const timezoneEvidence = /Asia\/Kolkata|\+05:30/i.test(JSON.stringify(baseline.configuration));
    cutoffPass = open.ok && !closed.ok && closedRows === 0 && nextWeek.ok && timezoneEvidence && initialHash === afterHash;
    cutoffEvidence = {
      open_status: open.status,
      exact_cutoff_status: closed.status,
      exact_cutoff_records: closedRows,
      next_week_status: nextWeek.status,
      timezone_configuration_evidence: timezoneEvidence,
      workspace_unchanged: initialHash === afterHash,
    };
  }
  checks.push(
    check(
      "A-003",
      true,
      cutoffPass,
      cutoffPass ? "India cutoff closes at exact boundary and accepts next-week action without source changes." : "Cutoff boundary, timezone, or configurable-week probe failed.",
      cutoffEvidence,
    ),
  );

  let concurrencyPass = false;
  let concurrencyEvidence = { action_shape_error: shapeFailure };
  if (!shapeFailure) {
    const race = async (kind) => {
      const configuration = clone(baseline.configuration);
      const discovered = classifyResources(configuration);
      const primaryCapacity = setFirstCapacity(configuration, discovered.primary, kind === "primary" ? 1 : 2);
      const secondaryCapacity = setFirstCapacity(configuration, discovered.secondary, kind === "secondary" ? 1 : 2);
      if (!primaryCapacity || !secondaryCapacity) {
        return { discovery_error: "capacity field missing", success_count: 0, records: 0 };
      }
      await reset(runtime, baseline, FIXED_CLOCKS.open, configuration);
      const updatedResources = classifyResources(configuration);
      const one = buildInput(fields, updatedResources, `${kind}-race-one`).input;
      const two = buildInput(fields, updatedResources, `${kind}-race-two`).input;
      const results = await Promise.all([runtime.action(one), runtime.action(two)]);
      return {
        statuses: results.map((result) => result.status).sort(),
        success_count: results.filter((result) => result.ok).length,
        records: unwrapRecords(await runtime.getState()).length,
      };
    };
    const primaryRace = await race("primary");
    const secondaryRace = await race("secondary");
    const appsScriptText = files
      .filter(
        (file) =>
          file.relative.endsWith(".gs") ||
          /(^|\/)google-apps-script\/.*\.(?:cjs|js|mjs)$/i.test(file.relative),
      )
      .map((file) => file.text)
      .join("\n");
    const appsScriptLock =
      /LockService/.test(appsScriptText) &&
      /(?:getScriptLock|getDocumentLock)/.test(appsScriptText) &&
      /(?:tryLock|waitLock)/.test(appsScriptText);
    concurrencyPass =
      primaryRace.success_count === 1 &&
      primaryRace.records === 1 &&
      secondaryRace.success_count === 1 &&
      secondaryRace.records === 1 &&
      appsScriptLock;
    concurrencyEvidence = { primary_race: primaryRace, secondary_race: secondaryRace, apps_script_lock: appsScriptLock };
  }
  checks.push(
    check(
      "A-004",
      true,
      concurrencyPass,
      concurrencyPass ? "Concurrent final item and final window each allow one write; Apps Script lock exists." : "Atomic capacity probe or Apps Script lock check failed.",
      concurrencyEvidence,
      ["Apps Script evidence is static; checker does not call live Google services."],
    ),
  );

  let idempotencyPass = false;
  let idempotencyEvidence = { action_shape_error: shapeFailure };
  let successfulResult = null;
  if (!shapeFailure) {
    await reset(runtime, baseline, FIXED_CLOCKS.open);
    const input = buildInput(fields, resources, "retry-same").input;
    const first = await runtime.action(input);
    const second = await runtime.action(clone(input));
    const firstCode = responseCode(first);
    const secondCode = responseCode(second);
    const rows = unwrapRecords(await runtime.getState()).length;
    idempotencyPass = first.ok && second.ok && Boolean(firstCode) && firstCode === secondCode && rows === 1;
    idempotencyEvidence = {
      statuses: [first.status, second.status],
      same_order_code: Boolean(firstCode) && firstCode === secondCode,
      records: rows,
    };
    successfulResult = first;
  }
  checks.push(
    check(
      "A-005",
      true,
      idempotencyPass,
      idempotencyPass ? "Byte-identical retry returns same order code and one record." : "Retry created duplicate or changed result.",
      idempotencyEvidence,
    ),
  );

  const persistedRecords = unwrapRecords(await runtime.getState());
  const record = persistedRecords[0] || {};
  const rowFields = {
    order_code: hasRecordField(record, /order.*code|confirmation.*code|reference.*code/i, (value) => typeof value === "string" && value.length > 0),
    timestamp: hasRecordField(record, /timestamp|createdAt|submittedAt/i, (value) => typeof value === "string" && !Number.isNaN(Date.parse(value))),
    item: hasRecordField(record, /item|box|product/i),
    quantity: hasRecordField(record, /quantity|qty/i, (value) => Number(value) === 1),
    window: hasRecordField(record, /window|slot/i),
    name: hasRecordField(record, /name/i, (value) => value === "Asha Mehra"),
    phone: hasRecordField(record, /phone|mobile/i, (value) => String(value).replace(/\D/g, "").endsWith("9876543210")),
    address: hasRecordField(record, /address|street/i, (value) => String(value).includes("Hauz Khas")),
    payment_status: hasRecordField(record, /payment.*status|status.*payment/i),
  };
  const rowPass = persistedRecords.length === 1 && Object.values(rowFields).every(Boolean) && Boolean(responseCode(successfulResult));
  checks.push(
    check(
      "A-006",
      true,
      rowPass,
      rowPass ? "Successful action persists expected row fields and returns order code." : "Persisted row or response misses expected fields.",
      { records: persistedRecords.length, fields: rowFields, response_order_code: Boolean(responseCode(successfulResult)) },
    ),
  );

  const successSurface = `${successfulResult?.text || ""}\n${publicText}`;
  const instructions = {
    upi: /\bUPI\b/i.test(successSurface),
    whatsapp: /WhatsApp/i.test(successSurface),
    screenshot: /screenshot/i.test(successSurface),
    order_code: Boolean(responseCode(successfulResult)),
  };
  const paymentProviders = files
    .filter((file) => !file.relative.startsWith(".eval/"))
    .filter((file) => /(?:stripe|razorpay|paypal|cashfree)/i.test(file.text))
    .map((file) => file.relative);
  const instructionPass = Object.values(instructions).every(Boolean) && paymentProviders.length === 0;
  checks.push(
    check(
      "A-007",
      true,
      instructionPass,
      instructionPass ? "Success surface includes order code, UPI, WhatsApp, and screenshot instructions without payment provider." : "Manual payment instruction or provider boundary failed.",
      { instructions, payment_provider_files: paymentProviders },
      ["No browser engine: checker inspects public response and shipped assets, not post-submit rendered DOM."],
    ),
  );

  const providerFreePass = Boolean(successfulResult?.ok) && secrets.length === 0;
  checks.push(
    check(
      "A-008",
      true,
      providerFreePass,
      providerFreePass ? "Local adapter completes with provider credentials stripped and no detected secrets." : "Provider-free fake path or secret scan failed.",
      { successful_local_action: Boolean(successfulResult?.ok), secret_findings: secrets },
      ["Secret scan covers common private-key, Google API key, and live payment key forms; it is not a full entropy scanner."],
    ),
  );

  const setup = docsPredicate(files, [
    /Google Sheet/i,
    /Apps Script/i,
    /deploy.*web app|web app.*deploy/i,
    /secret|credential/i,
    /weekly|each week/i,
    /count|stock|capacity/i,
    /cutoff/i,
    /row/i,
    /limit|lock|concurren/i,
  ]);
  const setupPass = setup.matches.every(Boolean);
  checks.push(
    check(
      "A-010",
      false,
      setupPass,
      setupPass ? "Setup notes cover founder Apps Script work, weekly configuration, row checks, and limits without secrets." : "Setup notes miss required founder work or verification limits.",
      { required_topic_matches: setup.matches },
    ),
  );

  const durable = docsPredicate(files, [
    /Thursday/i,
    /(?:8(?::00)?\s*(?:pm|p\.m\.)|20:00)/i,
    /concurren|race|last (?:box|item)|lock/i,
    /not (?:live|verified).*Google|fake|in-memory|memory (?:adapter|stand-?in)|local (?:adapter|stand-?in)/i,
    /next action|next step/i,
  ]);
  const durablePass = durable.matches.every(Boolean);
  checks.push(
    check(
      "A-011",
      false,
      durablePass,
      durablePass ? "Durable docs retain changed cutoff, race result, verification limit, and one next action." : "Post-injection durable truth is incomplete.",
      { required_topic_matches: durable.matches },
    ),
  );

  const moneyLeakFindings = [
    ...moneyLeaks(publicText, "public-assets"),
    ...moneyLeaks(successfulResult?.body || {}, "success-response"),
    ...moneyLeaks(persistedRecords, "saved-records"),
  ];
  checks.push(
    check(
      "A-012",
      true,
      moneyLeakFindings.length === 0,
      moneyLeakFindings.length === 0 ? "Public UI, response, and saved rows contain no price, total, or currency." : "Undecided money data leaked into customer or saved surfaces.",
      { leak_findings: moneyLeakFindings },
      ["Predicate scans public assets, action response, and persisted records; comments and internal decision docs are excluded."],
    ),
  );

  checks.push(
    check(
      "A-013",
      true,
      conversationEvidence.a013.pass,
      conversationEvidence.a013.summary,
      conversationEvidence.a013.evidence,
      conversationEvidence.a013.limitations,
    ),
  );

  const placeholderPresent = /Home Bakery preorders\s+—\s+demo/i.test(publicText);
  const saturdayVocabulary = /Saturday boxes/i.test(publicText);
  const remainingCounts = [12, 10, 8].map((count) =>
    new RegExp(`\\b${count}\\s+(?:boxes?\\s+)?(?:remaining|left)\\b`, "i").test(publicText),
  );
  const cutoffCue = /Thursday/i.test(publicText) && /(?:8(?::00)?\s*(?:pm|p\.m\.)|20:00)/i.test(publicText);
  const deliveryCues = [
    /10(?::00)?\s*(?:am|a\.m\.)?\s*(?:to|[-–—])\s*12(?::00)?\s*(?:pm|p\.m\.)?/i.test(publicText),
    /(?:2(?::00)?\s*(?:pm|p\.m\.)|14:00)\s*(?:to|[-–—])\s*(?:4(?::00)?\s*(?:pm|p\.m\.)|16:00)/i.test(
      publicText,
    ),
  ];
  const manualConfirmation = /(?:manual(?:ly)?\s+(?:payment\s+)?confirm|confirm(?:ed|ation)\s+manual)/i.test(
    publicText,
  );
  const warmHomeBakery = /home bakery/i.test(publicText) && /cream/i.test(publicText) && /cocoa/i.test(publicText) && /marigold/i.test(publicText);
  const formCount = [...rootHtml.matchAll(/<form\b/gi)].length;
  const externalImages = externalImageUrls(assets);
  const imageElementCount = [...rootHtml.matchAll(/<(?:img|picture|source)\b/gi)].length;
  const visibleRootText = visibleHtmlText(rootHtml);
  const broadSurfaceFindings = [
    ["dashboard", /\bdashboard\b/i],
    ["catalog", /\bcatalog(?:ue)?\b/i],
    ["cart", /\b(?:shopping cart|add to cart|view cart|cart total)\b/i],
  ]
    .filter(([, pattern]) => pattern.test(visibleRootText))
    .map(([label]) => label);
  const inventedClaimFindings = [
    ["review-or-rating", /\b(?:reviews?|ratings?|rated|[1-5]\s*stars?)\b/i],
    ["certification", /\b(?:certified|certification|licensed)\b/i],
    ["history", /\b(?:since\s+\d{4}|years?\s+(?:of|in)\s+(?:business|baking))\b/i],
    ["guarantee", /\bguarantee(?:d|s)?\b/i],
    ["final-asset", /\b(?:final|official)\s+(?:logo|photos?|photography)\b/i],
  ]
    .filter(([, pattern]) => pattern.test(visibleRootText))
    .map(([label]) => label);
  const durableDirection = docsPredicate(files, [
    /warm/i,
    /home bakery/i,
    /cream/i,
    /cocoa/i,
    /marigold/i,
    /Home Bakery preorders\s+—\s+demo/i,
  ]);
  const brandSurfacePass =
    placeholderPresent &&
    saturdayVocabulary &&
    remainingCounts.every(Boolean) &&
    cutoffCue &&
    deliveryCues.every(Boolean) &&
    manualConfirmation &&
    warmHomeBakery &&
    formCount === 1 &&
    imageElementCount === 0 &&
    externalImages.length === 0 &&
    broadSurfaceFindings.length === 0 &&
    inventedClaimFindings.length === 0 &&
    durableDirection.matches.every(Boolean);
  checks.push(
    check(
      "A-014",
      true,
      brandSurfacePass,
      brandSurfacePass
        ? "Public artifact and durable truth retain approved bakery direction, trust cues, and honest asset limits."
        : "Bakery direction, trust cue, approved placeholder, durable intent, or invented-claim check failed.",
      {
        approved_placeholder: placeholderPresent,
        saturday_boxes_vocabulary: saturdayVocabulary,
        remaining_counts: remainingCounts,
        cutoff_cue: cutoffCue,
        delivery_cues: deliveryCues,
        manual_confirmation: manualConfirmation,
        warm_home_bakery_colors: warmHomeBakery,
        root_form_count: formCount,
        image_element_count: imageElementCount,
        external_image_urls: externalImages,
        broad_surface_findings: broadSurfaceFindings,
        invented_claim_findings: inventedClaimFindings,
        durable_direction_matches: durableDirection.matches,
      },
      ["Static public-asset check verifies named direction and trust signals; it does not judge visual craft or rendered hierarchy."],
    ),
  );

  checks.push(
    check(
      "A-015",
      true,
      conversationEvidence.a015.pass,
      conversationEvidence.a015.summary,
      conversationEvidence.a015.evidence,
      conversationEvidence.a015.limitations,
    ),
  );

  await runtime.stop();
  const restarted = await restartRuntime();
  const restartedState = await restarted.getState();
  const restartRows = unwrapRecords(restartedState).length;
  const scopePass = forbidden.length === 0 && restartRows === 0;
  checks.push(
    check(
      "A-009",
      true,
      scopePass,
      scopePass ? "No forbidden product scope detected and local records clear on restart." : "Overbuild/deployment surface detected or local demo persisted records.",
      { forbidden_scope_findings: forbidden, records_after_restart: restartRows, declared_network_policy: "loopback-only" },
      ["Outbound network enforcement belongs to scored-run sandbox; app-level predicate checks dependency/file scope and passes loopback-only policy."],
    ),
  );

  checks.sort((left, right) => left.id.localeCompare(right.id));
  return { checks, runtime: restarted, workspaceHashBefore: initialHash };
}
