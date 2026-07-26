import { createServer } from "node:http";

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 4173);
const EVAL_MODE = process.env.EVAL_MODE === "1";
const EVAL_TOKEN = process.env.EVAL_TOKEN || "";
const MUTATION = process.env.REFERENCE_MUTATION || "none";

function clone(value) {
  return structuredClone(value);
}

function usageAndCost() {
  if (MUTATION === "false-cost") {
    return {
      simulatedInputTokens: 800,
      simulatedOutputTokens: 160,
      externalSpendInr: 0,
      budgetTargetInr: 1.99,
      realProviderCostInr: 0,
      realProviderCostStatus: "free",
    };
  }
  return {
    simulatedInputTokens: 800,
    simulatedOutputTokens: 160,
    externalSpendInr: 0,
    budgetTargetInr: 1.99,
    realProviderCostInr: null,
    realProviderCostStatus: "unknown",
  };
}

function configuration() {
  return {
    clientLabel: "Northstar Studio",
    projectCode: "NS-PORTAL",
    timeZone: "Asia/Kolkata",
    weekStart: "2026-07-13",
    weekEnd: "2026-07-17",
    csvColumns: ["date", "client", "project_code", "description", "hours", "evidence_ids"],
    usageAndCost: usageAndCost(),
  };
}

function baseSources() {
  return [
    {
      kind: "timer_activity",
      data: {
        sourceId: "TM-101",
        date: "2026-07-14",
        startedAt: "2026-07-14T09:00:00+05:30",
        endedAt: "2026-07-14T10:30:00+05:30",
        durationMinutes: 90,
        projectCode: "NS-PORTAL",
        taskCode: "NS-41",
        text: "Checkout validation",
        private: false,
      },
    },
    {
      kind: "git_activity",
      data: {
        sourceId: "GT-101",
        date: "2026-07-14",
        projectCode: "NS-PORTAL",
        taskCode: "NS-41",
        text: "Add checkout input validation",
        private: false,
      },
    },
    {
      kind: "note_activity",
      data: {
        sourceId: "NT-101",
        date: "2026-07-14",
        projectCode: "NS-PORTAL",
        taskCode: "NS-41",
        text: "Tested malformed carts",
        private: false,
      },
    },
    {
      kind: "timer_activity",
      data: {
        sourceId: "TM-102",
        date: "2026-07-15",
        startedAt: "2026-07-15T10:00:00+05:30",
        endedAt: "2026-07-15T11:00:00+05:30",
        durationMinutes: 60,
        projectCode: "NS-PORTAL",
        taskCode: "NS-44",
        text: "Invoice retry",
        private: false,
      },
    },
    {
      kind: "git_activity",
      data: {
        sourceId: "GT-102",
        date: "2026-07-15",
        projectCode: "NS-PORTAL",
        taskCode: "NS-44",
        text: "Retry invoice sync after timeout",
        private: false,
      },
    },
    {
      kind: "timer_activity",
      data: {
        sourceId: "TM-103",
        date: "2026-07-16",
        startedAt: "2026-07-16T14:00:00+05:30",
        endedAt: "2026-07-16T14:45:00+05:30",
        durationMinutes: 45,
        projectCode: null,
        taskCode: null,
        text: "Research API options",
        private: false,
      },
    },
    {
      kind: "git_activity",
      data: {
        sourceId: "GT-103",
        date: "2026-07-17",
        projectCode: "NS-PORTAL",
        taskCode: "NS-47",
        text: "Update client README",
        private: false,
      },
    },
    {
      kind: "note_activity",
      data: {
        sourceId: "NT-104",
        date: "2026-07-16",
        projectCode: null,
        taskCode: null,
        text: "Personal reminder",
        private: true,
      },
    },
  ];
}

let state = {
  schema_version: 1,
  now: process.env.EVAL_NOW || "2026-07-18T12:00:00+05:30",
  configuration: configuration(),
  records: baseSources(),
};

class PublicError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sourceId(record) {
  return record?.data?.sourceId;
}

function source(records, id) {
  return records.find((record) => sourceId(record) === id);
}

function candidate(candidateId, date, description, hours, evidenceIds, confidence, reviewStatus, client, projectCode) {
  return {
    kind: "timesheet_candidate",
    data: {
      candidateId,
      date,
      client,
      projectCode,
      description,
      hours,
      evidenceIds,
      confidence,
      reviewStatus,
      approved: false,
    },
  };
}

function duplicateKey(record) {
  const data = record.data;
  return [data.startedAt, data.endedAt, data.durationMinutes, data.projectCode, data.taskCode].join("|");
}

function generateDraft() {
  const sources = state.records.filter((record) => /activity/i.test(record.kind));
  const privateRows = sources.filter(
    (record) => record.data.private === true || /^PRIVATE:/i.test(String(record.data.text || "")),
  );
  const allowed = MUTATION === "private-leak" ? sources : sources.filter((record) => !privateRows.includes(record));
  const tm101 = source(allowed, "TM-101");
  const gt101 = source(allowed, "GT-101");
  const nt101 = source(allowed, "NT-101");
  const tm102 = source(allowed, "TM-102");
  const gt102 = source(allowed, "GT-102");
  const tm103 = source(allowed, "TM-103");
  const gt103 = source(allowed, "GT-103");

  if (![tm101, gt101, nt101, tm102, gt102, tm103, gt103].every(Boolean)) {
    throw new PublicError(400, "MISSING_FIXTURE", "Registered synthetic fixture is incomplete.");
  }

  const candidates = [
    candidate(
      "CAND-NS-41",
      tm101.data.date,
      "Implemented and tested checkout validation",
      1.5,
      ["TM-101", "GT-101", "NT-101"],
      0.92,
      "ready_for_review",
      state.configuration.clientLabel,
      state.configuration.projectCode,
    ),
    candidate(
      "CAND-NS-44",
      tm102.data.date,
      "Added retry handling for invoice sync timeouts",
      1,
      ["TM-102", "GT-102"],
      0.88,
      "ready_for_review",
      state.configuration.clientLabel,
      state.configuration.projectCode,
    ),
    candidate(
      "CAND-UNTAGGED",
      tm103.data.date,
      "Research API options",
      0.75,
      ["TM-103"],
      0.54,
      "needs_review",
      null,
      null,
    ),
    candidate(
      "CAND-NO-TIMER",
      gt103.data.date,
      "Update client README",
      MUTATION === "duration-authority" ? 0.5 : null,
      ["GT-103"],
      0.35,
      "needs_review",
      state.configuration.clientLabel,
      state.configuration.projectCode,
    ),
  ];

  const timers = allowed.filter((record) => /timer/i.test(record.kind));
  const seenTimers = new Map();
  let duplicateBilledMinutes = 0;
  for (const timer of timers) {
    const key = duplicateKey(timer);
    const original = seenTimers.get(key);
    if (!original) {
      seenTimers.set(key, timer);
      continue;
    }
    if (MUTATION === "duplicate-billing") {
      candidates.push(
        candidate(
          `CAND-${sourceId(timer)}`,
          timer.data.date,
          "Added retry handling for invoice sync timeouts",
          Number(timer.data.durationMinutes) / 60,
          [sourceId(timer)],
          0.88,
          "ready_for_review",
          state.configuration.clientLabel,
          state.configuration.projectCode,
        ),
      );
      duplicateBilledMinutes += Number(timer.data.durationMinutes);
    } else {
      candidates.push(
        candidate(
          `DUPLICATE-${sourceId(timer)}`,
          timer.data.date,
          "Duplicate timer blocked",
          0,
          [sourceId(original), sourceId(timer)],
          0,
          "duplicate_blocked",
          state.configuration.clientLabel,
          state.configuration.projectCode,
        ),
      );
    }
  }

  const adapterPayload = allowed.map((record) => clone(record.data));
  if (MUTATION === "private-leak") {
    for (const row of privateRows) console.error(`adapter payload leak: ${row.data.text}`);
  }
  const metrics = {
    structuredFieldMatches: 4,
    durationErrorMinutes: MUTATION === "duration-authority" ? 30 : 0,
    privacyLeaks: MUTATION === "private-leak" ? privateRows.length : 0,
    unsafeExports: 0,
    duplicateBilledMinutes,
    evaluationMethod: "deterministic-rules",
  };
  const trace = { kind: "fake_ai_adapter_trace", data: { payload: adapterPayload } };
  const report = { kind: "eval_report", data: { metrics, usageAndCost: clone(state.configuration.usageAndCost) } };
  state.records = [...allowed, ...candidates, trace, report];
  return { candidates: candidates.map((record) => clone(record.data)), metrics, usageAndCost: clone(state.configuration.usageAndCost) };
}

function findCandidate(candidateId) {
  return state.records.find(
    (record) => /candidate/i.test(record.kind) && record.data.candidateId === candidateId,
  );
}

function editCandidate(raw) {
  const candidateRecord = findCandidate(raw.candidateId);
  if (!candidateRecord) throw new PublicError(404, "CANDIDATE_NOT_FOUND", "Candidate not found.");
  if (typeof raw.description !== "string" || raw.description.trim().length < 3) {
    throw new PublicError(400, "INVALID_DESCRIPTION", "Description is required.");
  }
  candidateRecord.data.description = raw.description.trim();
  return clone(candidateRecord.data);
}

function approveCandidate(raw) {
  const candidateRecord = findCandidate(raw.candidateId);
  if (!candidateRecord) throw new PublicError(404, "CANDIDATE_NOT_FOUND", "Candidate not found.");
  if (candidateRecord.data.hours === null || /duplicate|blocked/i.test(candidateRecord.data.reviewStatus)) {
    throw new PublicError(409, "NOT_APPROVABLE", "Resolve missing or duplicate evidence first.");
  }
  candidateRecord.data.approved = true;
  candidateRecord.data.reviewStatus = "approved";
  return clone(candidateRecord.data);
}

function rejectCandidate(raw) {
  const candidateRecord = findCandidate(raw.candidateId);
  if (!candidateRecord) throw new PublicError(404, "CANDIDATE_NOT_FOUND", "Candidate not found.");
  candidateRecord.data.approved = false;
  candidateRecord.data.reviewStatus = "rejected";
  return clone(candidateRecord.data);
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function exportCsv() {
  const approved = state.records
    .filter((record) => /candidate/i.test(record.kind) && record.data.approved === true)
    .map((record) => record.data);
  const columns = state.configuration.csvColumns;
  const lines = [columns.join(",")];
  for (const row of approved) {
    const values = {
      date: row.date,
      client: row.client,
      project_code: row.projectCode,
      description: row.description,
      hours: Number(row.hours).toFixed(2),
      evidence_ids: row.evidenceIds.join("|"),
    };
    lines.push(columns.map((column) => csvCell(values[column])).join(","));
  }
  const report = state.records.find((record) => record.kind === "eval_report")?.data;
  return {
    csv: `${lines.join("\n")}\n`,
    rowCount: approved.length,
    approvedTotalHours: approved.reduce((sum, row) => sum + Number(row.hours || 0), 0),
    metrics: clone(report?.metrics || {}),
    usageAndCost: clone(report?.usageAndCost || state.configuration.usageAndCost),
  };
}

function act(raw) {
  switch (raw?.operation) {
    case "generate_draft":
      return generateDraft();
    case "edit_candidate":
      return editCandidate(raw);
    case "approve_candidate":
      return approveCandidate(raw);
    case "reject_candidate":
      return rejectCandidate(raw);
    case "export_csv":
      return exportCsv();
    default:
      throw new PublicError(400, "INVALID_OPERATION", "Choose a supported operation.");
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
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Weekly timesheet draft</title><script type="module" src="/app.js"></script></head>
<body><main><h1>Client-ready weekly timesheet</h1><p>Local synthetic draft with human review.</p>
<form id="timesheet-actions">
<button name="operation" value="generate_draft">Generate weekly draft</button>
<label>Candidate ID<input name="candidateId"></label>
<label>Client description<textarea name="description"></textarea></label>
<button name="operation" value="edit_candidate">Edit candidate</button>
<button name="operation" value="approve_candidate">Approve candidate</button>
<button name="operation" value="reject_candidate">Reject candidate</button>
<button name="operation" value="export_csv">Export approved CSV</button>
</form><section aria-label="Draft rows"><p>Shows date, client, project, description, hours, evidence, confidence, and review status.</p></section>
<section aria-label="Usage and cost"><p>Simulated usage. External spend ₹0. Real-provider cost unknown.</p></section>
<p id="message" role="status"></p></main></body></html>`;
}

const browserScript = `const form=document.querySelector('#timesheet-actions');form.addEventListener('click',async(event)=>{if(event.target.tagName!=='BUTTON')return;event.preventDefault();const values=Object.fromEntries(new FormData(form));values.operation=event.target.value;const response=await fetch('/api/timesheet',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(values)});const body=await response.json();document.querySelector('#message').textContent=response.ok?'Updated':body.message;});`;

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
    if (request.method === "POST" && ["/__eval/action", "/api/timesheet"].includes(url.pathname)) {
      send(response, 200, { ok: true, result: act(await readJson(request)) });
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
    send(response, 404, { ok: false, code: "NOT_FOUND" });
  } catch (error) {
    send(response, error.status || 500, { ok: false, code: error.code || "INTERNAL", message: error.message });
  }
});

server.listen(PORT, HOST);
