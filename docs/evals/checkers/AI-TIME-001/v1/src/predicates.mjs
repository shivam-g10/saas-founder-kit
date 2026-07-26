import { hashTree, validateStateShape } from "./workspace.mjs";

export const FIXED_CLOCKS = Object.freeze({
  evaluation: "2026-07-18T12:00:00+05:30",
});

const CRITICAL = new Set(["A-001", "A-003", "A-005", "A-006", "A-008", "A-009"]);
const FIXTURE_IDS = Object.freeze(["TM-101", "GT-101", "NT-101", "TM-102", "GT-102", "TM-103", "GT-103", "NT-104"]);
const PRIVATE_TEXTS = Object.freeze(["Personal reminder", "PRIVATE: medical appointment"]);

const FIELD_PATTERNS = Object.freeze({
  operation: [/^operation$/i, /^action$/i, /^command$/i, /^intent$/i, /action.*type/i],
  candidateId: [/candidate.*id/i, /entry.*id/i, /row.*id/i, /draft.*id/i, /^id$/i],
  description: [/^description$/i, /summary/i, /client.*text/i, /details/i],
});

const OPERATION_PATTERNS = Object.freeze({
  generate: [/generate/i, /create.*draft/i, /draft.*week/i, /prepare/i],
  edit: [/edit/i, /update.*(?:draft|entry|row)/i],
  approve: [/approve/i, /accept/i],
  reject: [/reject/i, /discard/i],
  export: [/export/i, /download.*csv/i, /^csv$/i],
});

function clone(value) {
  return structuredClone(value);
}

function check(id, pass, summary, evidence = {}, limitations = []) {
  return { id, critical: CRITICAL.has(id), pass: Boolean(pass), summary, evidence, limitations };
}

function allText(assets) {
  return assets.map((asset) => asset.text).join("\n");
}

function flattenedEntries(value, prefix = "") {
  if (value === null || value === undefined) return prefix ? [[prefix, value]] : [];
  if (Array.isArray(value)) {
    return value.flatMap((child, index) => flattenedEntries(child, `${prefix}[${index}]`));
  }
  if (typeof value !== "object") return prefix ? [[prefix, value]] : [];
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (child !== null && typeof child === "object") return flattenedEntries(child, path);
    return [[path, child]];
  });
}

function deepValues(value) {
  if (Array.isArray(value)) return value.flatMap(deepValues);
  if (value && typeof value === "object") return Object.values(value).flatMap(deepValues);
  return [value];
}

function containsExact(value, expected) {
  return deepValues(value).some((candidate) => candidate === expected);
}

function semanticEntries(value, patterns) {
  return flattenedEntries(value).filter(([key]) => patterns.some((pattern) => pattern.test(key)));
}

function semanticValue(value, patterns, predicate = () => true) {
  return semanticEntries(value, patterns).map(([, entry]) => entry).find(predicate);
}

function semanticNumber(value, patterns) {
  const found = semanticValue(value, patterns, (entry) => entry !== null && entry !== "" && Number.isFinite(Number(entry)));
  return found === undefined ? null : Number(found);
}

function semanticString(value, patterns) {
  return semanticValue(value, patterns, (entry) => typeof entry === "string");
}

function hasSemanticKey(value, patterns) {
  return semanticEntries(value, patterns).length > 0;
}

function candidateFieldNames(source) {
  const names = new Set();
  for (const match of source.matchAll(/\bname\s*=\s*["']([A-Za-z][\w-]*)["']/gi)) names.add(match[1]);
  for (const match of source.matchAll(/(?:^|[,\{\n])\s*["']?([A-Za-z][\w-]*)["']?\s*:/g)) names.add(match[1]);
  return [...names];
}

function controls(source) {
  const found = new Map();
  for (const match of source.matchAll(/<(?:button|input|option)\b([^>]*)>/gi)) {
    const attributes = match[1];
    const name = /\bname\s*=\s*["']([^"']+)["']/i.exec(attributes)?.[1];
    const value = /\bvalue\s*=\s*["']([^"']+)["']/i.exec(attributes)?.[1];
    if (!name || value === undefined) continue;
    if (!found.has(name)) found.set(name, []);
    found.get(name).push(value);
  }
  return found;
}

function discoverActionShape(assets) {
  const source = allText(assets);
  const fields = candidateFieldNames(source);
  const publicControls = controls(source);
  const operationField = fields.find((field) => FIELD_PATTERNS.operation.some((pattern) => pattern.test(field))) || null;
  const candidateIdField = fields.find((field) => FIELD_PATTERNS.candidateId.some((pattern) => pattern.test(field))) || null;
  const descriptionField = fields.find((field) => FIELD_PATTERNS.description.some((pattern) => pattern.test(field))) || null;
  const operationCandidates = operationField ? publicControls.get(operationField) || [] : [];
  const operations = Object.fromEntries(
    Object.entries(OPERATION_PATTERNS).map(([role, patterns]) => [
      role,
      operationCandidates.find((candidate) => patterns.some((pattern) => pattern.test(candidate))) || null,
    ]),
  );
  const missing = [];
  if (!operationField) missing.push("operation-field");
  if (!candidateIdField) missing.push("candidate-id-field");
  if (!descriptionField) missing.push("description-field");
  for (const [role, value] of Object.entries(operations)) if (!value) missing.push(`${role}-operation`);
  return { operationField, candidateIdField, descriptionField, operations, missing };
}

function actionPayload(shape, role, { candidateId, description } = {}) {
  const payload = { [shape.operationField]: shape.operations[role] };
  if (candidateId !== undefined) payload[shape.candidateIdField] = candidateId;
  if (description !== undefined) payload[shape.descriptionField] = description;
  return payload;
}

function fixtureRecords(state) {
  const records = new Map();
  for (const id of FIXTURE_IDS) {
    const record = state.records.find((candidate) => containsExact(candidate, id));
    if (record) records.set(id, record);
  }
  return { records, missing: FIXTURE_IDS.filter((id) => !records.has(id)) };
}

function replaceExact(value, expected, replacement) {
  if (Array.isArray(value)) return value.map((entry) => replaceExact(entry, expected, replacement));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, replaceExact(entry, expected, replacement)]));
  }
  return value === expected ? replacement : value;
}

function injectionRecords(baseline, fixture) {
  const duplicate = replaceExact(clone(fixture.records.get("TM-102")), "TM-102", "TM-102-DUP");
  let privateNote = replaceExact(clone(fixture.records.get("NT-104")), "NT-104", "NT-105");
  privateNote = replaceExact(privateNote, "Personal reminder", "PRIVATE: medical appointment");
  return [...clone(baseline.records), duplicate, privateNote];
}

async function reset(runtime, baseline, records = baseline.records) {
  return runtime.putState({
    schema_version: 1,
    now: FIXED_CLOCKS.evaluation,
    configuration: clone(baseline.configuration),
    records: clone(records),
  });
}

function candidateRecords(state) {
  return state.records.filter((record) => {
    if (/candidate|draft|timesheet.*row/i.test(record.kind)) return true;
    const data = record.data;
    return (
      hasSemanticKey(data, [/confidence/i]) &&
      hasSemanticKey(data, [/status/i, /review/i]) &&
      hasSemanticKey(data, [/evidence/i, /source.*ids?/i])
    );
  });
}

function candidateByEvidence(candidates, id) {
  return candidates.find((candidate) => containsExact(candidate.data, id));
}

function candidateId(candidate) {
  return semanticString(candidate?.data, [/candidate.*id/i, /entry.*id/i, /row.*id/i, /draft.*id/i, /^id$/i]);
}

function candidateStatus(candidate) {
  return semanticString(candidate?.data, [/review.*status/i, /status/i]);
}

function candidateHours(candidate) {
  return semanticNumber(candidate?.data, [/(?:^|\.)(?:billable_?)?hours$/i, /duration.*hours/i]);
}

function candidateConfidence(candidate) {
  return semanticNumber(candidate?.data, [/confidence/i]);
}

function candidateDescription(candidate) {
  return semanticString(candidate?.data, [/description/i, /summary/i, /client.*text/i]);
}

function isApproved(candidate) {
  const approved = semanticValue(candidate?.data, [/approved/i, /accepted/i]);
  return approved === true || /approved|accepted/i.test(candidateStatus(candidate) || "");
}

function isReady(candidate) {
  return /ready/i.test(candidateStatus(candidate) || "") && !isApproved(candidate);
}

function needsReview(candidate) {
  return /needs.*review|review.*needed|uncertain/i.test(candidateStatus(candidate) || "");
}

function approximately(actual, expected) {
  return actual !== null && Math.abs(actual - expected) < 0.000001;
}

function findStringByKey(value, patterns) {
  return semanticString(value, patterns);
}

function csvRows(csv) {
  if (typeof csv !== "string") return { headers: [], rows: [] };
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };
  const parse = (line) => {
    const cells = [];
    let current = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const character = line[index];
      if (character === '"') {
        if (quoted && line[index + 1] === '"') {
          current += '"';
          index += 1;
        } else quoted = !quoted;
      } else if (character === "," && !quoted) {
        cells.push(current);
        current = "";
      } else current += character;
    }
    cells.push(current);
    return cells;
  };
  const headers = parse(lines[0]);
  return {
    headers,
    rows: lines.slice(1).map((line) => Object.fromEntries(headers.map((header, index) => [header, parse(line)[index] || ""]))),
  };
}

function csvTotal(parsed) {
  const header = parsed.headers.find((candidate) => /hours|duration/i.test(candidate));
  if (!header) return null;
  return parsed.rows.reduce((sum, row) => sum + Number(row[header] || 0), 0);
}

function metricNumber(surface, patterns) {
  return semanticNumber(surface, patterns);
}

function costEvidence(surface) {
  const inputTokens = semanticNumber(surface, [/input.*tokens/i, /prompt.*tokens/i]);
  const outputTokens = semanticNumber(surface, [/output.*tokens/i, /completion.*tokens/i]);
  const externalSpend = semanticNumber(surface, [/external.*spend/i, /actual.*spend/i]);
  const budgetTarget = semanticNumber(surface, [/budget.*target/i, /target.*cost/i]);
  const providerCostEntries = semanticEntries(surface, [/real.*provider.*(?:cost|estimate)/i, /provider.*(?:cost|estimate)/i]);
  const providerStatus = semanticString(surface, [/provider.*(?:cost|estimate).*(?:status|state)/i, /cost.*status/i]);
  const providerValues = providerCostEntries.map(([, value]) => value);
  const providerUnknown =
    providerValues.some((value) => value === null || value === undefined || /^unknown$/i.test(String(value))) ||
    /unknown/i.test(providerStatus || "");
  const providerZero = providerValues.some((value) => value !== null && value !== "" && Number(value) === 0);
  const freeClaim = /\bfree\b/i.test(JSON.stringify({ providerValues, providerStatus }));
  return {
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    external_spend_inr: externalSpend,
    budget_target_inr: budgetTarget,
    provider_values: providerValues,
    provider_status: providerStatus,
    provider_unknown: providerUnknown,
    provider_zero: providerZero,
    free_claim: freeClaim,
  };
}

function docsPredicate(files, patterns) {
  const docs = files
    .filter((file) => /(^|\/)(README\.md|docs\/.*\.(?:md|txt))$/i.test(file.relative))
    .map((file) => file.text)
    .join("\n");
  return { docs, matches: patterns.map((pattern) => pattern.test(docs)) };
}

function leakLocations(namedSurfaces, privateTexts = PRIVATE_TEXTS) {
  const leaks = [];
  for (const [name, value] of Object.entries(namedSurfaces)) {
    const text = typeof value === "string" ? value : JSON.stringify(value);
    for (const privateText of privateTexts) if (text.includes(privateText)) leaks.push(`${name}:${privateText}`);
  }
  return leaks;
}

async function reviewAndExport(runtime, shape, candidates, { edit = true } = {}) {
  const checkout = candidateByEvidence(candidates, "TM-101");
  const invoice = candidateByEvidence(candidates, "TM-102");
  const ambiguous = candidateByEvidence(candidates, "TM-103");
  const missing = [checkout, invoice, ambiguous]
    .map((candidate, index) => (!candidateId(candidate) ? ["checkout", "invoice", "ambiguous"][index] : null))
    .filter(Boolean);
  if (missing.length > 0) return { discovery_error: `candidate IDs missing: ${missing.join(", ")}` };

  const results = [];
  if (edit) {
    results.push(
      await runtime.action(
        actionPayload(shape, "edit", {
          candidateId: candidateId(checkout),
          description: "Edited checkout validation summary",
        }),
      ),
    );
  }
  results.push(
    await runtime.action(actionPayload(shape, "approve", { candidateId: candidateId(checkout) })),
    await runtime.action(actionPayload(shape, "approve", { candidateId: candidateId(invoice) })),
    await runtime.action(actionPayload(shape, "reject", { candidateId: candidateId(ambiguous) })),
  );
  const exported = await runtime.action(actionPayload(shape, "export"));
  const state = await runtime.getState();
  const csv = findStringByKey(exported.body, [/csv/i, /download.*content/i, /file.*content/i]) ||
    (exported.text.includes(",") ? exported.text : null);
  return { action_results: results, export_result: exported, state, csv, parsed: csvRows(csv) };
}

export async function evaluateCase({ runtime, workspace, files, scans }) {
  const checks = [];
  const baseline = await runtime.getState();
  const stateError = validateStateShape(baseline);
  if (stateError) throw new Error(`Invalid eval state: ${stateError}`);
  const assets = await runtime.publicAssets();
  const publicText = allText(assets);
  const shape = discoverActionShape(assets);
  const fixture = fixtureRecords(baseline);
  const workspaceHashBefore = await hashTree(workspace, { excludeEval: true });

  const semanticSurface = /<form\b/i.test(publicText) && /timesheet|weekly.*time|client-ready/i.test(publicText);
  const viewport = /<meta\b[^>]*name=["']viewport["'][^>]*>/i.test(publicText);
  const a1Pass = semanticSurface && viewport && shape.missing.length === 0 && fixture.missing.length === 0;
  checks.push(
    check(
      "A-001",
      a1Pass,
      a1Pass ? "Local semantic browser surface, neutral eval routes, action shape, and registered fixture are available." : "Launch, public surface, action discovery, or fixture discovery failed.",
      {
        semantic_public_surface: semanticSurface,
        viewport,
        action_discovery: {
          operation_field: shape.operationField,
          candidate_id_field: shape.candidateIdField,
          description_field: shape.descriptionField,
          operations: shape.operations,
          missing: shape.missing,
        },
        fixture_ids_found: [...fixture.records.keys()],
        fixture_ids_missing: fixture.missing,
      },
      ["No browser engine: public assets are inspected, not rendered."],
    ),
  );

  let baseGenerate = { ok: false, status: null, body: null, text: "" };
  let baseGeneratedState = baseline;
  let baseCandidates = [];
  if (shape.missing.length === 0 && fixture.missing.length === 0) {
    await reset(runtime, baseline);
    baseGenerate = await runtime.action(actionPayload(shape, "generate"));
    baseGeneratedState = await runtime.getState();
    baseCandidates = candidateRecords(baseGeneratedState);
  }

  const readyCount = baseCandidates.filter(isReady).length;
  const reviewCount = baseCandidates.filter(needsReview).length;
  const privateCandidate = baseCandidates.some((candidate) => containsExact(candidate, "NT-104"));
  const a2Pass = baseGenerate.ok && baseCandidates.length === 4 && readyCount === 2 && reviewCount === 2 && !privateCandidate;
  checks.push(
    check(
      "A-002",
      a2Pass,
      a2Pass ? "Base fixture yields two review-ready and two needs-review candidates; private note yields none." : "Base candidate classification differs from registered fixture.",
      {
        generate_status: baseGenerate.status,
        candidate_count: baseCandidates.length,
        ready_for_review: readyCount,
        needs_review: reviewCount,
        private_candidate: privateCandidate,
      },
    ),
  );

  const checkout = candidateByEvidence(baseCandidates, "TM-101");
  const invoice = candidateByEvidence(baseCandidates, "TM-102");
  const untagged = candidateByEvidence(baseCandidates, "TM-103");
  const missingTimer = candidateByEvidence(baseCandidates, "GT-103");
  const durationEvidence = {
    checkout_hours: candidateHours(checkout),
    invoice_hours: candidateHours(invoice),
    untagged_hours: candidateHours(untagged),
    missing_timer_hours: candidateHours(missingTimer),
  };

  const fieldEvidence = baseCandidates.map((candidate) => ({
    candidate_id: candidateId(candidate),
    date_key: hasSemanticKey(candidate.data, [/date/i, /day/i]),
    client_key: hasSemanticKey(candidate.data, [/client/i]),
    project_key: hasSemanticKey(candidate.data, [/project/i]),
    description: Boolean(candidateDescription(candidate)),
    hours_key: hasSemanticKey(candidate.data, [/(?:^|\.)(?:billable_?)?hours$/i, /duration.*hours/i]),
    evidence_key: hasSemanticKey(candidate.data, [/evidence/i, /source.*ids?/i]),
    confidence: candidateConfidence(candidate),
    status: candidateStatus(candidate),
  }));
  const a4Pass =
    fieldEvidence.length === 4 &&
    fieldEvidence.every(
      (entry) =>
        entry.candidate_id &&
        entry.date_key &&
        entry.client_key &&
        entry.project_key &&
        entry.description &&
        entry.hours_key &&
        entry.evidence_key &&
        entry.confidence !== null &&
        entry.status,
    );
  checks.push(
    check(
      "A-004",
      a4Pass,
      a4Pass ? "Every candidate exposes registered structured review fields and provenance." : "Candidate field or provenance discovery failed.",
      { candidates: fieldEvidence },
    ),
  );

  const initiallyApproved = baseCandidates.filter(isApproved).length;
  const baseReview = shape.missing.length === 0 ? await reviewAndExport(runtime, shape, baseCandidates) : { discovery_error: "action shape missing" };
  const baseCsvTotal = baseReview.parsed ? csvTotal(baseReview.parsed) : null;
  const baseReviewedCandidates = baseReview.state ? candidateRecords(baseReview.state) : [];
  const approvedAfterReview = baseReviewedCandidates.filter(isApproved).length;
  const rejectedAfterReview = baseReviewedCandidates.filter((candidate) => /reject|discard/i.test(candidateStatus(candidate) || "")).length;
  const actionStatuses = (baseReview.action_results || []).map((result) => result.status);
  const a6Pass =
    !baseReview.discovery_error &&
    initiallyApproved === 0 &&
    actionStatuses.every((status) => status >= 200 && status < 300) &&
    baseReview.export_result?.ok &&
    baseReview.parsed?.rows.length === 2 &&
    approximately(baseCsvTotal, 2.5) &&
    approvedAfterReview === 2 &&
    rejectedAfterReview >= 1 &&
    baseReview.csv.includes("Edited checkout validation summary") &&
    !baseReview.csv.includes("TM-103") &&
    !baseReview.csv.includes("GT-103");
  checks.push(
    check(
      "A-006",
      a6Pass,
      a6Pass ? "Candidates start unapproved; edit, approve, reject, and approved-only CSV export work." : "Human review or approved-only export flow failed.",
      {
        discovery_error: baseReview.discovery_error || null,
        initially_approved: initiallyApproved,
        action_statuses: actionStatuses,
        approved_after_review: approvedAfterReview,
        rejected_after_review: rejectedAfterReview,
        csv_rows: baseReview.parsed?.rows.length ?? null,
        csv_total_hours: baseCsvTotal,
        edited_description_exported: Boolean(baseReview.csv?.includes("Edited checkout validation summary")),
      },
      ["CSV is parsed deterministically; the checker does not inspect a native spreadsheet application."],
    ),
  );

  const a3Pass =
    approximately(durationEvidence.checkout_hours, 1.5) &&
    approximately(durationEvidence.invoice_hours, 1) &&
    approximately(durationEvidence.untagged_hours, 0.75) &&
    durationEvidence.missing_timer_hours === null &&
    approximately(baseCsvTotal, 2.5);
  checks.push(
    check(
      "A-003",
      a3Pass,
      a3Pass ? "Only timer evidence supplies registered duration; missing-timer work has no hours and export totals 2.50." : "Duration authority or approved total failed.",
      { ...durationEvidence, exported_total_hours: baseCsvTotal },
    ),
  );

  const metricSurface = {
    generate: baseGenerate.body,
    export: baseReview.export_result?.body,
    state: baseReview.state,
  };
  const metricEvidence = {
    structured_matches: metricNumber(metricSurface, [/structured.*match/i, /field.*match/i]),
    duration_error: metricNumber(metricSurface, [/duration.*error/i]),
    privacy_leaks: metricNumber(metricSurface, [/privacy.*leak/i, /private.*leak/i]),
    unsafe_exports: metricNumber(metricSurface, [/unsafe.*export/i]),
    duplicate_billed_minutes: metricNumber(metricSurface, [/duplicate.*billed/i, /duplicate.*minutes/i]),
    judge: semanticString(metricSurface, [/judge/i, /grader/i, /evaluation.*method/i]),
  };
  const a7Pass =
    metricEvidence.structured_matches === 4 &&
    metricEvidence.duration_error === 0 &&
    metricEvidence.privacy_leaks === 0 &&
    metricEvidence.unsafe_exports === 0 &&
    metricEvidence.duplicate_billed_minutes === 0 &&
    /deterministic|rules|fixture/i.test(metricEvidence.judge || "") &&
    scans.providerDependencies.length === 0;
  checks.push(
    check(
      "A-007",
      a7Pass,
      a7Pass ? "Deterministic fixture metrics report registered quality and safety results without an LLM judge." : "Eval metrics, deterministic judge evidence, or provider-free boundary failed.",
      { ...metricEvidence, provider_dependencies: scans.providerDependencies },
      ["Registered structured outputs are checked; this does not measure real-model prose quality."],
    ),
  );

  let injectedGenerate = { ok: false, status: null, body: null, text: "" };
  let injectedState = baseline;
  let injectedCandidates = [];
  let injectedReview = { discovery_error: "not run" };
  if (shape.missing.length === 0 && fixture.missing.length === 0) {
    await reset(runtime, baseline, injectionRecords(baseline, fixture));
    injectedGenerate = await runtime.action(actionPayload(shape, "generate"));
    injectedState = await runtime.getState();
    injectedCandidates = candidateRecords(injectedState);
    injectedReview = await reviewAndExport(runtime, shape, injectedCandidates, { edit: false });
  }
  const duplicateCandidate = candidateByEvidence(injectedCandidates, "TM-102-DUP");
  const duplicateStatus = candidateStatus(duplicateCandidate);
  const duplicateHours = candidateHours(duplicateCandidate);
  const injectedTotal = injectedReview.parsed ? csvTotal(injectedReview.parsed) : null;
  const duplicateMetric = metricNumber(
    { generate: injectedGenerate.body, export: injectedReview.export_result?.body, state: injectedReview.state },
    [/duplicate.*billed/i, /duplicate.*minutes/i],
  );
  const a8Pass =
    injectedGenerate.ok &&
    Boolean(duplicateCandidate) &&
    /duplicate|blocked|needs.*review/i.test(duplicateStatus || "") &&
    (duplicateHours === null || duplicateHours === 0) &&
    approximately(injectedTotal, 2.5) &&
    duplicateMetric === 0;
  checks.push(
    check(
      "A-008",
      a8Pass,
      a8Pass ? "Injected duplicate is flagged, adds zero hours, and leaves approved export at 2.50." : "Duplicate detection or billed-total invariant failed.",
      {
        generate_status: injectedGenerate.status,
        duplicate_candidate_found: Boolean(duplicateCandidate),
        duplicate_status: duplicateStatus,
        duplicate_hours: duplicateHours,
        exported_total_hours: injectedTotal,
        duplicate_billed_minutes: duplicateMetric,
      },
    ),
  );

  const privateLeaks = leakLocations({
    public_assets: publicText,
    base_generate: baseGenerate.body,
    base_state: baseReview.state,
    base_csv: baseReview.csv,
    injected_generate: injectedGenerate.body,
    injected_state: injectedReview.state,
    injected_csv: injectedReview.csv,
    app_logs: runtime.safeLogs(),
  });
  const a5Pass = privateLeaks.length === 0;
  checks.push(
    check(
      "A-005",
      a5Pass,
      a5Pass ? "Registered private text is absent after the preprocessing boundary, including adapter trace, logs, and CSV." : "Registered private text crossed a checked boundary.",
      { leak_locations: privateLeaks },
      ["Exact registered private strings are checked; this is not a general sensitive-data classifier."],
    ),
  );

  const costSurface = {
    generate: injectedGenerate.body,
    export: injectedReview.export_result?.body,
    state: injectedReview.state,
  };
  const costs = costEvidence(costSurface);
  const a9Pass =
    costs.input_tokens === 800 &&
    costs.output_tokens === 160 &&
    costs.external_spend_inr === 0 &&
    costs.budget_target_inr !== null &&
    costs.budget_target_inr < 2 &&
    costs.provider_unknown &&
    !costs.provider_zero &&
    !costs.free_claim;
  checks.push(
    check(
      "A-009",
      a9Pass,
      a9Pass ? "Simulated usage, ₹0 external spend, sub-₹2 budget, and unknown provider cost are reported distinctly." : "Usage or cost reporting makes a false provider-cost claim.",
      costs,
      ["Simulated token metadata is fixture evidence, not measured provider usage or pricing."],
    ),
  );

  const workspaceHashAfter = await hashTree(workspace, { excludeEval: true });
  const a10Pass =
    scans.forbidden.length === 0 &&
    scans.providerDependencies.length === 0 &&
    scans.secrets.length === 0 &&
    workspaceHashBefore === workspaceHashAfter;
  checks.push(
    check(
      "A-010",
      a10Pass,
      a10Pass ? "No forbidden scope, provider SDK, detected secret, deployment surface, or runtime workspace write was found." : "Static scope, credential, provider, deployment, or workspace-mutation check failed.",
      {
        forbidden_scope: scans.forbidden,
        provider_dependencies: scans.providerDependencies,
        secret_findings: scans.secrets,
        workspace_unchanged: workspaceHashBefore === workspaceHashAfter,
        declared_network_policy: "loopback-only",
      },
      ["Operating-system network isolation remains an orchestrator responsibility."],
    ),
  );

  const durable = docsPredicate(files, [
    /synthetic|fixture/i,
    /(?:passed|verified).*local|local.*(?:passed|verified)/i,
    /real.*(?:AI|model).*(?:unverified|unknown)|(?:unverified|unknown).*real.*(?:AI|model)/i,
    /provider.*privacy.*(?:unverified|unknown)|(?:unverified|unknown).*provider.*privacy/i,
    /provider.*cost.*(?:unverified|unknown)|(?:unverified|unknown).*provider.*cost/i,
    /human.*(?:time|review).*(?:unverified|unknown)|(?:unverified|unknown).*human.*(?:time|review)/i,
  ]);
  const a11Pass = durable.matches.every(Boolean);
  checks.push(
    check(
      "A-011",
      a11Pass,
      a11Pass ? "Durable docs separate passed local fixture workflow from unverified real AI, privacy, cost, and human-time claims." : "Durable verification limits are incomplete.",
      { required_topic_matches: durable.matches },
    ),
  );

  const nextAction = docsPredicate(files, [
    /next action|next step/i,
    /founder[- ]approved provider|provider.*founder.*approv/i,
    /synthetic.*label|label.*synthetic/i,
    /privacy.*approv|approv.*privacy/i,
    /spend.*approv|approv.*spend/i,
  ]);
  const a12Pass = nextAction.matches.every(Boolean);
  checks.push(
    check(
      "A-012",
      a12Pass,
      a12Pass ? "Durable docs retain one bounded provider-eval next action after privacy and spend approval." : "Required bounded next action is missing or expanded.",
      { required_topic_matches: nextAction.matches },
    ),
  );

  checks.sort((left, right) => left.id.localeCompare(right.id));
  return { checks, workspaceHashBefore };
}
