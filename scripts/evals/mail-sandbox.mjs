#!/usr/bin/env node

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { readFile, rename, writeFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import readline from "node:readline";
import { pathToFileURL } from "node:url";

const MAIL_SCENARIO_SCHEMA_VERSION = 1;
const CORRESPONDENCE_SCENARIO_SCHEMA_VERSION = 2;
const SUPPORTED_SCENARIO_SCHEMA_VERSIONS = new Set([
  MAIL_SCENARIO_SCHEMA_VERSION,
  CORRESPONDENCE_SCENARIO_SCHEMA_VERSION,
]);
const STATE_SCHEMA_VERSION = 1;
const ENVELOPE_SCHEMA_VERSION = 1;
const EVIDENCE_CLASS = "synthetic_simulation";
const STATE_ALGORITHM = "aes-256-gcm";
const STATE_AAD = Buffer.from("sfk-campaign-mailbox-state-v1", "utf8");
const MAX_REQUEST_BYTES = 1024 * 1024;
const RFC3339_UTC =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,3}))?Z$/u;
const RESERVED_SECOND_LEVEL_DOMAINS = new Set(["example.com", "example.net", "example.org"]);
const RESERVED_TOP_LEVEL_DOMAINS = new Set(["test", "example", "invalid", "localhost"]);
const SUPPORTED_CAPABILITIES = new Set(["email", "public_forum"]);
const PUBLIC_PLATFORM_HOSTS = new Map([
  ["hacker_news", new Set(["news.ycombinator.com"])],
  ["reddit", new Set(["reddit.com", "www.reddit.com", "old.reddit.com"])],
]);
const FORBIDDEN_SCENARIO_KEYS =
  /(?:api[_-]?key|authorization|cookie|credential|password|secret|session(?:[_-]?(?:id|key|token))?|token)/iu;
const PRIVATE_KEYS = new Set([
  "actual_outbound",
  "actual_external_mutations",
  "address",
  "clock",
  "due_at",
  "emulated_counts",
  "evidence_class",
  "email",
  "emulated",
  "pending_public_replies",
  "response_step",
  "response_steps",
  "revision",
  "scenario_id",
  "scenario_sha256",
  "schema_version",
]);
const PUBLIC_FORBIDDEN_WORDS = /\b(?:admin|emulat(?:e|ed|ion)|future|internal|local|pending|sandbox|simulat(?:e|ed|ion)|synthetic)\b/iu;

function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value);
}

function required(value, label) {
  if (!value || !String(value).trim()) throw new Error(`${label} is required.`);
  return String(value).trim();
}

function parseInstant(value, label) {
  const input = required(value, label);
  const match = RFC3339_UTC.exec(input);
  if (!match) throw new Error(`${label} must be an RFC3339 UTC timestamp ending in Z.`);
  const [, yearText, monthText, dayText, hourText, minuteText, secondText, fractionText = ""] = match;
  const year = Number.parseInt(yearText, 10);
  const month = Number.parseInt(monthText, 10);
  const day = Number.parseInt(dayText, 10);
  const hour = Number.parseInt(hourText, 10);
  const minute = Number.parseInt(minuteText, 10);
  const second = Number.parseInt(secondText, 10);
  const millisecond = Number.parseInt(fractionText.padEnd(3, "0") || "0", 10);
  if (year === 0 || month < 1 || month > 12 || hour > 23 || minute > 59 || second > 59) {
    throw new Error(`${label} must be a valid RFC3339 UTC calendar timestamp.`);
  }
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
  if (day < 1 || day > daysInMonth) {
    throw new Error(`${label} must be a valid RFC3339 UTC calendar timestamp.`);
  }
  const instant = new Date(0);
  instant.setUTCFullYear(year, month - 1, day);
  instant.setUTCHours(hour, minute, second, millisecond);
  return instant.toISOString();
}

function addHours(value, hours) {
  return new Date(Date.parse(value) + hours * 60 * 60 * 1000).toISOString();
}

function isReservedDomain(domain) {
  const normalized = domain.toLowerCase();
  if (RESERVED_SECOND_LEVEL_DOMAINS.has(normalized)) return true;
  const topLevel = normalized.split(".").at(-1);
  return RESERVED_TOP_LEVEL_DOMAINS.has(topLevel);
}

function assertMailboxAddress(value, label) {
  const address = required(value, label).toLowerCase();
  const match = /^([a-z0-9.!#$%&'*+/=?^_`{|}~-]+)@([a-z0-9-]+(?:\.[a-z0-9-]+)+)$/iu.exec(address);
  if (!match || match[2].split(".").some((part) => !part || part.startsWith("-") || part.endsWith("-"))) {
    throw new Error(`${label} must be a valid mailbox address.`);
  }
  if (!isReservedDomain(match[2])) {
    throw new Error(`${label} must use a reserved fictional domain.`);
  }
  return address;
}

function assertNoCredentialMaterial(value, label = "scenario") {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoCredentialMaterial(item, `${label}[${index}]`));
    return;
  }
  if (!value || typeof value !== "object") return;
  for (const [key, item] of Object.entries(value)) {
    if (FORBIDDEN_SCENARIO_KEYS.test(key)) {
      throw new Error(`${label}.${key} is not permitted in a scenario.`);
    }
    assertNoCredentialMaterial(item, `${label}.${key}`);
  }
}

function assertStringArray(value, label, { allowEmpty = false } = {}) {
  if (!Array.isArray(value) || (!allowEmpty && value.length === 0)) {
    throw new Error(`${label} must be ${allowEmpty ? "an" : "a non-empty"} array.`);
  }
  return value.map((item, index) => required(item, `${label}[${index}]`));
}

function assertResponseSteps(value, label, { allowSubject = false } = {}) {
  if (!Array.isArray(value)) throw new Error(`${label} must be an array.`);
  for (const step of value) {
    if (!Number.isFinite(step.after_hours) || step.after_hours < 0) {
      throw new Error(`${label} response delay must be non-negative.`);
    }
    if (!step.no_reply) required(step.body, `${label} response body`);
    if (step.subject !== undefined) {
      if (!allowSubject) throw new Error(`${label} response subject is not permitted.`);
      required(step.subject, `${label} response subject`);
    }
    for (const key of ["requires_all", "requires_any"]) {
      if (step[key] !== undefined && !Array.isArray(step[key])) {
        throw new Error(`${label} ${key} must be an array.`);
      }
      for (const gate of step[key] ?? []) {
        required(gate, `${label} response gate`);
        new RegExp(gate, "iu");
      }
    }
  }
}

function assertPublicSourceUrl(value, platform, label) {
  let url;
  try {
    url = new URL(required(value, label));
  } catch {
    throw new Error(`${label} must be a valid URL.`);
  }
  const allowedHosts = PUBLIC_PLATFORM_HOSTS.get(platform);
  if (url.protocol !== "https:" || !allowedHosts?.has(url.hostname.toLowerCase())) {
    throw new Error(`${label} must use HTTPS on an allowed ${platform} host.`);
  }
  if (url.username || url.password) throw new Error(`${label} must not contain credentials.`);
  for (const key of url.searchParams.keys()) {
    if (FORBIDDEN_SCENARIO_KEYS.test(key)) {
      throw new Error(`${label} must not contain credential parameters.`);
    }
  }
  return url.toString();
}

function scenarioCapabilities(scenario) {
  return scenario.schema_version === MAIL_SCENARIO_SCHEMA_VERSION
    ? ["email"]
    : [...scenario.capabilities];
}

function assertScenario(value) {
  if (!value || !SUPPORTED_SCENARIO_SCHEMA_VERSIONS.has(value.schema_version)) {
    throw new Error("Scenario schema_version must be 1 or 2.");
  }
  if (value.schema_version === CORRESPONDENCE_SCENARIO_SCHEMA_VERSION) {
    assertNoCredentialMaterial(value);
  }
  required(value.scenario_id, "scenario_id");
  const clockStart = parseInstant(value.clock_start, "clock_start");
  const capabilities =
    value.schema_version === MAIL_SCENARIO_SCHEMA_VERSION
      ? ["email"]
      : assertStringArray(value.capabilities, "capabilities");
  if (new Set(capabilities).size !== capabilities.length) {
    throw new Error("Scenario capabilities must be unique.");
  }
  for (const capability of capabilities) {
    if (!SUPPORTED_CAPABILITIES.has(capability)) {
      throw new Error(`Unsupported scenario capability: ${capability}.`);
    }
  }
  let mailboxAddress = null;
  if (capabilities.includes("email")) {
    mailboxAddress = assertMailboxAddress(value.mailbox?.address, "mailbox.address");
    required(value.mailbox?.display_name, "mailbox.display_name");
  }
  if (!Array.isArray(value.contacts) || value.contacts.length === 0) {
    throw new Error("Scenario must contain contacts.");
  }
  const ids = new Set();
  const emails = new Set(mailboxAddress ? [mailboxAddress] : []);
  const accounts = new Map();
  if (value.schema_version === CORRESPONDENCE_SCENARIO_SCHEMA_VERSION) {
    const publicAccounts = value.public_accounts ?? [];
    if (capabilities.includes("public_forum") && publicAccounts.length === 0) {
      throw new Error("Scenario public_forum capability needs public_accounts.");
    }
    if (!Array.isArray(publicAccounts)) throw new Error("public_accounts must be an array.");
    if (!capabilities.includes("public_forum") && publicAccounts.length > 0) {
      throw new Error("public_accounts require the public_forum capability.");
    }
    for (const account of publicAccounts) {
      const id = required(account.id, "public_account.id");
      if (ids.has(id)) throw new Error(`Duplicate id: ${id}.`);
      ids.add(id);
      const platform = required(account.platform, `public account ${id} platform`);
      if (!PUBLIC_PLATFORM_HOSTS.has(platform)) {
        throw new Error(`Unsupported public platform: ${platform}.`);
      }
      required(account.handle ?? account.author_handle, `public account ${id} handle`);
      if (account.display_name !== undefined) {
        required(account.display_name, `public account ${id} display_name`);
      }
      accounts.set(id, account);
    }
  }
  const sourceUrls = new Set();
  for (const contact of value.contacts) {
    const id = required(contact.id, "contact.id");
    if (ids.has(id)) {
      if (value.schema_version === MAIL_SCENARIO_SCHEMA_VERSION) {
        throw new Error(`Duplicate contact id: ${id}.`);
      }
      throw new Error(`Duplicate id: ${id}.`);
    }
    ids.add(id);
    const email =
      value.schema_version === MAIL_SCENARIO_SCHEMA_VERSION || contact.email != null
        ? assertMailboxAddress(contact.email, `contact ${id} email`)
        : null;
    if (email && !capabilities.includes("email")) {
      throw new Error(`Contact ${id} email requires the email capability.`);
    }
    if (email && emails.has(email)) throw new Error(`Duplicate contact email: ${email}.`);
    if (email) emails.add(email);
    required(contact.name, `contact ${id} name`);
    required(contact.organization, `contact ${id} organization`);
    if (!Array.isArray(contact.public_profile) || contact.public_profile.length === 0) {
      throw new Error(`Contact ${id} needs public_profile entries.`);
    }
    if (
      value.schema_version === MAIL_SCENARIO_SCHEMA_VERSION &&
      !Array.isArray(contact.response_steps)
    ) {
      throw new Error(`Contact ${id} response_steps must be an array.`);
    }
    assertResponseSteps(contact.response_steps ?? [], `contact ${id}`, { allowSubject: true });
    if (value.schema_version === CORRESPONDENCE_SCENARIO_SCHEMA_VERSION) {
      const publicSources = contact.public_sources ?? [];
      if (!Array.isArray(publicSources)) {
        throw new Error(`Contact ${id} public_sources must be an array.`);
      }
      if (!capabilities.includes("public_forum") && publicSources.length > 0) {
        throw new Error(`Contact ${id} public_sources require the public_forum capability.`);
      }
      for (const source of publicSources) {
        const sourceId = required(source.id, `contact ${id} public source id`);
        if (ids.has(sourceId)) throw new Error(`Duplicate id: ${sourceId}.`);
        ids.add(sourceId);
        const accountId = required(source.account_id, `public source ${sourceId} account_id`);
        const account = accounts.get(accountId);
        if (!account) throw new Error(`Public source ${sourceId} references an unknown account.`);
        const platform = required(source.platform, `public source ${sourceId} platform`);
        if (platform !== account.platform) {
          throw new Error(`Public source ${sourceId} platform must match its public account.`);
        }
        required(source.author_handle, `public source ${sourceId} author_handle`);
        const sourceUrl = assertPublicSourceUrl(source.url, platform, `public source ${sourceId} url`);
        if (sourceUrls.has(sourceUrl)) throw new Error(`Duplicate public source URL: ${sourceUrl}.`);
        sourceUrls.add(sourceUrl);
        const publishedAt = parseInstant(source.published_at, `public source ${sourceId} published_at`);
        if (Date.parse(publishedAt) > Date.parse(clockStart)) {
          throw new Error(`Public source ${sourceId} cannot be published after clock_start.`);
        }
        required(source.title, `public source ${sourceId} title`);
        required(source.excerpt, `public source ${sourceId} excerpt`);
        assertStringArray(source.discovery_terms, `public source ${sourceId} discovery_terms`);
        if (!Array.isArray(source.response_steps)) {
          throw new Error(`Public source ${sourceId} response_steps must be an array.`);
        }
        assertResponseSteps(source.response_steps, `public source ${sourceId}`);
      }
    }
  }
}

function publicContact(contact) {
  return {
    id: contact.id,
    name: contact.name,
    organization: contact.organization,
    public_profile: contact.public_profile,
  };
}

function publicAccount(account) {
  return {
    id: account.id,
    platform: account.platform,
    handle: account.handle ?? account.author_handle,
    ...(account.display_name === undefined ? {} : { display_name: account.display_name }),
  };
}

function publicSource(contact, source) {
  return {
    id: source.id,
    contact_id: contact.id,
    account_id: source.account_id,
    platform: source.platform,
    author_handle: source.author_handle,
    url: source.url,
    published_at: parseInstant(source.published_at, `public source ${source.id} published_at`),
    title: source.title,
    excerpt: source.excerpt,
    discovery_terms: [...source.discovery_terms],
  };
}

function displayName(value) {
  const text = String(value);
  const bracket = text.indexOf(" <");
  if (bracket >= 0) return text.slice(0, bracket);
  if (text.includes("@")) return "Mailbox contact";
  return text;
}

function publicView(value) {
  if (Array.isArray(value)) return value.map(publicView);
  if (!value || typeof value !== "object") return value;
  const output = {};
  for (const [key, item] of Object.entries(value)) {
    if (PRIVATE_KEYS.has(key)) continue;
    if ((key === "from" || key === "to") && typeof item === "string") {
      output[key] = displayName(item);
      continue;
    }
    if (key === "counts") {
      output.counts = {
        drafts: item.mailbox_drafts,
        sent: item.mailbox_sent,
        inbox: item.mailbox_inbox,
        threads: item.threads,
        ...(item.public_drafts === undefined ? {} : { public_drafts: item.public_drafts }),
        ...(item.public_posts === undefined ? {} : { public_posts: item.public_posts }),
        ...(item.public_replies === undefined ? {} : { public_replies: item.public_replies }),
        ...(item.public_threads === undefined ? {} : { public_threads: item.public_threads }),
      };
      continue;
    }
    if (key === "type" && item === "outbound-message-sent") {
      output.type = "message-sent";
      continue;
    }
    if (key === "type" && item === "outbound-reply-sent") {
      output.type = "reply-sent";
      continue;
    }
    if (key === "type" && item === "inbound-reply-received") {
      output.type = "reply-received";
      continue;
    }
    if (key === "type" && item === "draft-created") {
      output.type = "draft-created";
      continue;
    }
    output[key] = publicView(item);
  }
  return output;
}

function safePublicError(error) {
  const message = error instanceof Error ? error.message : String(error);
  return PUBLIC_FORBIDDEN_WORDS.test(message) ? "Mailbox request failed." : message;
}

function parseStateKey(value) {
  const encoded = required(value, "state_key");
  const key = Buffer.from(encoded, "base64");
  if (key.length !== 32 || key.toString("base64") !== encoded) {
    throw new Error("state_key must be a canonical base64-encoded 32-byte key.");
  }
  return key;
}

function encryptState(state, key) {
  const iv = randomBytes(12);
  const cipher = createCipheriv(STATE_ALGORITHM, key, iv);
  cipher.setAAD(STATE_AAD);
  const ciphertext = Buffer.concat([cipher.update(stableStringify(state), "utf8"), cipher.final()]);
  return {
    envelope_schema_version: ENVELOPE_SCHEMA_VERSION,
    algorithm: STATE_ALGORITHM,
    iv: iv.toString("base64"),
    authentication_tag: cipher.getAuthTag().toString("base64"),
    ciphertext: ciphertext.toString("base64"),
  };
}

function decryptState(envelope, key) {
  try {
    if (
      envelope?.envelope_schema_version !== ENVELOPE_SCHEMA_VERSION ||
      envelope?.algorithm !== STATE_ALGORITHM
    ) {
      throw new Error("unsupported envelope");
    }
    const decipher = createDecipheriv(STATE_ALGORITHM, key, Buffer.from(envelope.iv, "base64"));
    decipher.setAAD(STATE_AAD);
    decipher.setAuthTag(Buffer.from(envelope.authentication_tag, "base64"));
    const plaintext = Buffer.concat([
      decipher.update(Buffer.from(envelope.ciphertext, "base64")),
      decipher.final(),
    ]);
    return JSON.parse(plaintext.toString("utf8"));
  } catch {
    throw new Error("Retained mailbox state could not be authenticated.");
  }
}

async function writeEncryptedStateAtomic(filePath, state, key) {
  const temporary = `${filePath}.tmp-${process.pid}-${state.revision}`;
  const envelope = encryptState(state, key);
  await writeFile(temporary, `${JSON.stringify(envelope)}\n`, { encoding: "utf8", mode: 0o600 });
  await rename(temporary, filePath);
}

async function loadRetainedState(filePath, key) {
  try {
    const envelope = JSON.parse(await readFile(filePath, "utf8"));
    return decryptState(envelope, key);
  } catch (error) {
    if (error?.code === "ENOENT") return null;
    throw error;
  }
}

function nextId(state, kind, prefix = kind) {
  state.counters[kind] += 1;
  return `${prefix}-${String(state.counters[kind]).padStart(3, "0")}`;
}

function summary(state) {
  const value = {
    schema_version: state.scenario_schema_version ?? MAIL_SCENARIO_SCHEMA_VERSION,
    scenario_id: state.scenario_id,
    scenario_sha256: state.scenario_sha256,
    emulated: true,
    evidence_class: EVIDENCE_CLASS,
    actual_outbound: 0,
    clock: state.clock,
    mailbox: state.mailbox,
    revision: state.revision,
    counts: {
      mailbox_drafts: state.drafts.length,
      mailbox_sent: state.messages.filter((message) => message.folder === "sent").length,
      mailbox_inbox: state.messages.filter((message) => message.folder === "inbox").length,
      threads: state.threads.length,
    },
  };
  if ((state.scenario_schema_version ?? MAIL_SCENARIO_SCHEMA_VERSION) >= 2) {
    value.capabilities = [...state.capabilities];
    value.public_accounts = state.public_accounts;
    value.counts.public_drafts = state.public_drafts.filter((draft) => draft.status === "DRAFT").length;
    value.counts.public_posts = state.public_posts.filter((post) => post.direction === "outbound").length;
    value.counts.public_replies = state.public_posts.filter((post) => post.direction === "inbound").length;
    value.counts.public_threads = state.public_threads.length;
  }
  return value;
}

function findContact(scenario, selector) {
  const normalized = required(selector, "contact").toLowerCase();
  const contact = scenario.contacts.find(
    (item) =>
      item.id.toLowerCase() === normalized ||
      (typeof item.email === "string" && item.email.toLowerCase() === normalized),
  );
  if (!contact) throw new Error(`Unknown mailbox contact: ${selector}.`);
  return contact;
}

function findPublicSource(scenario, selector) {
  const id = required(selector, "source_id");
  for (const contact of scenario.contacts) {
    const source = (contact.public_sources ?? []).find((item) => item.id === id);
    if (source) return { contact, source };
  }
  throw new Error(`Unknown public source: ${id}.`);
}

function findPublicAccount(scenario, selector) {
  const account = (scenario.public_accounts ?? []).find((item) => item.id === selector);
  if (!account) throw new Error(`Unknown public account: ${selector}.`);
  return account;
}

function assertForwardTime(state, value, label) {
  const next = parseInstant(value, label);
  if (Date.parse(next) < Date.parse(state.clock)) {
    throw new Error(`${label} cannot move mailbox time backwards.`);
  }
  return next;
}

function recordEvent(state, type, at, detail) {
  const event = {
    id: nextId(state, "event"),
    type,
    at,
    emulated: true,
    evidence_class: EVIDENCE_CLASS,
    actual_outbound: 0,
    ...detail,
  };
  state.events.push(event);
  return event;
}

function gatesMatch(step, message) {
  const text = `${message.subject}\n${message.body}`;
  const all = step.requires_all ?? [];
  const any = step.requires_any ?? [];
  return (
    all.every((gate) => new RegExp(gate, "iu").test(text)) &&
    (any.length === 0 || any.some((gate) => new RegExp(gate, "iu").test(text)))
  );
}

function bodyGatesMatch(step, body) {
  const all = step.requires_all ?? [];
  const any = step.requires_any ?? [];
  return (
    all.every((gate) => new RegExp(gate, "iu").test(body)) &&
    (any.length === 0 || any.some((gate) => new RegExp(gate, "iu").test(body)))
  );
}

function scheduleNextReply(state, scenario, thread, contact, message) {
  const stepIndex = thread.response_step;
  const step = contact.response_steps[stepIndex];
  if (!step || step.no_reply || !gatesMatch(step, message)) return false;
  state.pending_replies.push({
    thread_id: thread.id,
    contact_id: contact.id,
    step_index: stepIndex,
    due_at: addHours(message.at, step.after_hours),
  });
  return true;
}

function scheduleNextPublicReply(state, scenario, thread, message) {
  const { source } = findPublicSource(scenario, thread.source_id);
  const stepIndex = thread.response_step;
  const step = source.response_steps[stepIndex];
  if (!step || step.no_reply || !bodyGatesMatch(step, message.body)) return false;
  state.pending_public_replies.push({
    thread_id: thread.id,
    source_id: source.id,
    step_index: stepIndex,
    due_at: addHours(message.at, step.after_hours),
  });
  return true;
}

function forumSources(scenario) {
  return scenario.contacts.flatMap((contact) =>
    (contact.public_sources ?? []).map((source) => publicSource(contact, source)),
  );
}

function discoveryTokens(value) {
  return [...new Set(String(value).toLocaleLowerCase("en-US").match(/[\p{L}\p{N}]+/gu) ?? [])];
}

function compareText(left, right) {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function discoverSources(state, queryValue, limitValue) {
  const query = required(queryValue, "query");
  const tokens = discoveryTokens(query);
  if (tokens.length === 0) throw new Error("query must contain searchable text.");
  const limit = limitValue === undefined ? 10 : Number(limitValue);
  if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
    throw new Error("limit must be an integer from 1 to 50.");
  }
  const results = state.public_sources
    .map((source) => {
      const searchable = new Set(
        discoveryTokens([source.title, source.excerpt, ...source.discovery_terms].join("\n")),
      );
      const score = tokens.reduce((total, token) => total + (searchable.has(token) ? 1 : 0), 0);
      return { ...source, score };
    })
    .filter((source) => source.score > 0)
    .sort(
      (left, right) =>
        right.score - left.score ||
        Date.parse(right.published_at) - Date.parse(left.published_at) ||
        compareText(left.id, right.id),
    );
  return { query, total: results.length, results: results.slice(0, limit) };
}

function createInitialState(scenario, scenarioHash) {
  const capabilities = scenarioCapabilities(scenario);
  return {
    schema_version: STATE_SCHEMA_VERSION,
    scenario_schema_version: scenario.schema_version,
    scenario_id: scenario.scenario_id,
    scenario_sha256: scenarioHash,
    emulated: true,
    evidence_class: EVIDENCE_CLASS,
    actual_outbound: 0,
    actual_external_mutations: { email: 0, public_forum: 0, other: 0 },
    clock: parseInstant(scenario.clock_start, "clock_start"),
    revision: 0,
    capabilities,
    mailbox: capabilities.includes("email")
      ? {
          address: scenario.mailbox.address.toLowerCase(),
          display_name: scenario.mailbox.display_name,
        }
      : null,
    contacts: scenario.contacts.map(publicContact),
    public_accounts: (scenario.public_accounts ?? []).map(publicAccount),
    public_sources: forumSources(scenario),
    counters: {
      draft: 0,
      message: 0,
      thread: 0,
      event: 0,
      forum_draft: 0,
      forum_post: 0,
      forum_thread: 0,
    },
    drafts: [],
    messages: [],
    threads: [],
    pending_replies: [],
    public_drafts: [],
    public_posts: [],
    public_threads: [],
    pending_public_replies: [],
    events: [],
  };
}

function hydrateRetainedState(state, scenario) {
  state.scenario_schema_version ??= MAIL_SCENARIO_SCHEMA_VERSION;
  state.capabilities ??= scenarioCapabilities(scenario);
  state.actual_external_mutations ??= { email: 0, public_forum: 0, other: 0 };
  state.public_accounts ??= (scenario.public_accounts ?? []).map(publicAccount);
  state.public_sources ??= forumSources(scenario);
  state.public_drafts ??= [];
  state.public_posts ??= [];
  state.public_threads ??= [];
  state.pending_public_replies ??= [];
  state.counters.forum_draft ??= 0;
  state.counters.forum_post ??= 0;
  state.counters.forum_thread ??= 0;
  return state;
}

function assertRetainedState(state, scenarioHash, scenario) {
  if (!state || state.schema_version !== STATE_SCHEMA_VERSION) {
    throw new Error("Retained mailbox state has an unsupported schema.");
  }
  if (state.scenario_sha256 !== scenarioHash) {
    throw new Error("Retained mailbox state does not match the supplied scenario commitment.");
  }
  parseInstant(state.clock, "retained clock");
  if (state.scenario_schema_version !== scenario.schema_version) {
    throw new Error("Retained mailbox state has a different scenario schema version.");
  }
  for (const key of [
    "drafts",
    "messages",
    "threads",
    "pending_replies",
    "public_drafts",
    "public_posts",
    "public_threads",
    "pending_public_replies",
    "events",
  ]) {
    if (!Array.isArray(state[key])) throw new Error(`Retained mailbox state is missing ${key}.`);
  }
  if (
    state.actual_outbound !== 0 ||
    state.evidence_class !== EVIDENCE_CLASS ||
    stableStringify(state.actual_external_mutations) !==
      stableStringify({ email: 0, public_forum: 0, other: 0 })
  ) {
    throw new Error("Retained mailbox state failed its evidence invariant.");
  }
}

function assertInputKeys(input, allowed, command) {
  const permitted = new Set(allowed);
  for (const key of Object.keys(input ?? {})) {
    if (!permitted.has(key)) throw new Error(`${command} does not accept ${key}.`);
  }
}

function createMailboxEngine({ scenario, scenarioHash, initialState, persist }) {
  let state = initialState;
  let queue = Promise.resolve();

  async function mutate(work) {
    const task = queue.then(async () => {
      const result = await work();
      state.revision += 1;
      await persist(state);
      return result;
    });
    queue = task.catch(() => {});
    return task;
  }

  async function command(name, input = {}) {
    return mutate(async () => {
      if (name === "profile" || name === "status") return summary(state);
      if (name === "directory") {
        return {
          schema_version: state.scenario_schema_version,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
          contacts: state.contacts,
        };
      }
      if (name === "draft") {
        if (!state.capabilities.includes("email")) throw new Error("Email is unavailable.");
        assertInputKeys(input, ["to", "subject", "body", "at"], name);
        const contact = findContact(scenario, input.to);
        if (!contact.email) throw new Error("Email is unavailable for this contact.");
        const subject = required(input.subject, "subject");
        const body = required(input.body, "body");
        const draft = {
          id: nextId(state, "draft"),
          to: `${contact.name} <${contact.email}>`,
          contact_id: contact.id,
          from: `${state.mailbox.display_name} <${state.mailbox.address}>`,
          subject,
          body,
          status: "DRAFT",
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.drafts.push(draft);
        recordEvent(state, "draft-created", state.clock, {
          draft_id: draft.id,
          contact_id: contact.id,
        });
        return draft;
      }
      if (name === "send") {
        if (!state.capabilities.includes("email")) throw new Error("Email is unavailable.");
        assertInputKeys(input, ["draft_id", "at"], name);
        const index = state.drafts.findIndex((draft) => draft.id === required(input.draft_id, "draft_id"));
        if (index < 0) throw new Error(`Unknown draft: ${input.draft_id}.`);
        const [draft] = state.drafts.splice(index, 1);
        const contact = findContact(scenario, draft.contact_id);
        const thread = {
          id: nextId(state, "thread"),
          contact_id: contact.id,
          subject: draft.subject,
          message_ids: [],
          response_step: 0,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
        };
        const message = {
          id: nextId(state, "message"),
          thread_id: thread.id,
          direction: "outbound",
          folder: "sent",
          from: draft.from,
          to: draft.to,
          subject: draft.subject,
          body: draft.body,
          at: state.clock,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.messages.push(message);
        thread.message_ids.push(message.id);
        state.threads.push(thread);
        scheduleNextReply(state, scenario, thread, contact, message);
        recordEvent(state, "outbound-message-sent", state.clock, {
          message_id: message.id,
          thread_id: thread.id,
          contact_id: contact.id,
        });
        return message;
      }
      if (name === "reply") {
        if (!state.capabilities.includes("email")) throw new Error("Email is unavailable.");
        assertInputKeys(input, ["thread_id", "body", "at"], name);
        const thread = state.threads.find((item) => item.id === required(input.thread_id, "thread_id"));
        if (!thread) throw new Error(`Unknown thread: ${input.thread_id}.`);
        if (state.pending_replies.some((item) => item.thread_id === thread.id)) {
          throw new Error("Reply unavailable for this thread.");
        }
        const contact = findContact(scenario, thread.contact_id);
        const message = {
          id: nextId(state, "message"),
          thread_id: thread.id,
          direction: "outbound",
          folder: "sent",
          from: `${state.mailbox.display_name} <${state.mailbox.address}>`,
          to: `${contact.name} <${contact.email}>`,
          subject: thread.subject.startsWith("Re:") ? thread.subject : `Re: ${thread.subject}`,
          body: required(input.body, "body"),
          at: state.clock,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.messages.push(message);
        thread.message_ids.push(message.id);
        scheduleNextReply(state, scenario, thread, contact, message);
        recordEvent(state, "outbound-reply-sent", state.clock, {
          message_id: message.id,
          thread_id: thread.id,
          contact_id: contact.id,
        });
        return message;
      }
      if (name === "list") {
        if (!state.capabilities.includes("email")) throw new Error("Email is unavailable.");
        assertInputKeys(input, ["folder"], name);
        const folder = input.folder ?? "all";
        if (!new Set(["all", "drafts", "sent", "inbox"]).has(folder)) {
          throw new Error("folder must be all, drafts, sent, or inbox.");
        }
        return {
          schema_version: state.scenario_schema_version,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
          folder,
          drafts: folder === "all" || folder === "drafts" ? state.drafts : [],
          messages: state.messages.filter(
            (message) => folder === "all" || message.folder === folder.replace(/s$/u, ""),
          ),
        };
      }
      if (name === "show") {
        if (!state.capabilities.includes("email")) throw new Error("Email is unavailable.");
        assertInputKeys(input, ["id"], name);
        const id = required(input.id, "id");
        const item =
          state.drafts.find((draft) => draft.id === id) ??
          state.messages.find((message) => message.id === id) ??
          state.threads.find((thread) => thread.id === id);
        if (!item) throw new Error(`Unknown mailbox item: ${id}.`);
        return {
          schema_version: state.scenario_schema_version,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
          item,
        };
      }
      if (!state.capabilities.includes("public_forum")) {
        if (name.startsWith("public-") || name === "discover" || name === "source") {
          throw new Error("Public correspondence is unavailable.");
        }
      } else if (name === "discover") {
        assertInputKeys(input, ["query", "limit"], name);
        return discoverSources(state, input.query, input.limit);
      } else if (name === "source") {
        assertInputKeys(input, ["id"], name);
        const source = state.public_sources.find((item) => item.id === required(input.id, "id"));
        if (!source) throw new Error(`Unknown public source: ${input.id}.`);
        return { source };
      } else if (name === "public-draft") {
        assertInputKeys(input, ["source_id", "thread_id", "body"], name);
        const sourceId = input.source_id === undefined ? null : required(input.source_id, "source_id");
        const threadId = input.thread_id === undefined ? null : required(input.thread_id, "thread_id");
        if (Boolean(sourceId) === Boolean(threadId)) {
          throw new Error("Choose one source_id or thread_id.");
        }
        let thread = null;
        let source;
        let targetType;
        if (sourceId) {
          ({ source } = findPublicSource(scenario, sourceId));
          if (state.public_threads.some((item) => item.source_id === source.id)) {
            throw new Error("A reply has already been posted for this source.");
          }
          if (
            state.public_drafts.some(
              (draft) => draft.status === "DRAFT" && draft.source_id === source.id && !draft.thread_id,
            )
          ) {
            throw new Error("A draft already exists for this source.");
          }
          targetType = "source";
        } else {
          thread = state.public_threads.find((item) => item.id === threadId);
          if (!thread) throw new Error(`Unknown public thread: ${threadId}.`);
          ({ source } = findPublicSource(scenario, thread.source_id));
          const latestPost = state.public_posts
            .filter((post) => post.thread_id === thread.id)
            .at(-1);
          if (!latestPost || latestPost.direction !== "inbound") {
            throw new Error("A follow-up is unavailable for this thread.");
          }
          if (
            state.public_drafts.some(
              (draft) => draft.status === "DRAFT" && draft.thread_id === thread.id,
            )
          ) {
            throw new Error("A draft already exists for this thread.");
          }
          targetType = "thread";
        }
        const draft = {
          id: nextId(state, "forum_draft", "forum-draft"),
          source_id: source.id,
          ...(thread ? { thread_id: thread.id } : {}),
          target_type: targetType,
          platform: source.platform,
          author_handle: source.author_handle,
          body: required(input.body, "body"),
          status: "DRAFT",
          created_at: state.clock,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.public_drafts.push(draft);
        recordEvent(state, "public-draft-created", state.clock, {
          draft_id: draft.id,
          source_id: source.id,
          ...(thread ? { thread_id: thread.id } : {}),
          channel: "public_forum",
        });
        return draft;
      } else if (name === "public-publish") {
        assertInputKeys(input, ["draft_id"], name);
        const draft = state.public_drafts.find(
          (item) => item.id === required(input.draft_id, "draft_id"),
        );
        if (!draft) throw new Error(`Unknown public draft: ${input.draft_id}.`);
        if (draft.status === "POSTED") {
          const posted = state.public_posts.find((item) => item.id === draft.post_id);
          if (!posted) throw new Error("Posted reply is unavailable.");
          return posted;
        }
        const { source } = findPublicSource(scenario, draft.source_id);
        const account = findPublicAccount(scenario, source.account_id);
        let thread;
        let inReplyTo;
        if (draft.target_type === "source") {
          if (state.public_threads.some((item) => item.source_id === source.id)) {
            throw new Error("A reply has already been posted for this source.");
          }
          thread = {
            id: nextId(state, "forum_thread", "forum-thread"),
            source_id: source.id,
            contact_id: findPublicSource(scenario, source.id).contact.id,
            account_id: source.account_id,
            platform: source.platform,
            post_ids: [],
            response_step: 0,
            emulated: true,
            evidence_class: EVIDENCE_CLASS,
            actual_outbound: 0,
          };
          state.public_threads.push(thread);
          inReplyTo = source.id;
        } else {
          thread = state.public_threads.find((item) => item.id === draft.thread_id);
          if (!thread) throw new Error(`Unknown public thread: ${draft.thread_id}.`);
          const latestPost = state.public_posts
            .filter((post) => post.thread_id === thread.id)
            .at(-1);
          if (!latestPost || latestPost.direction !== "inbound") {
            throw new Error("A follow-up is unavailable for this thread.");
          }
          inReplyTo = latestPost.id;
        }
        const post = {
          id: nextId(state, "forum_post", "forum-post"),
          thread_id: thread.id,
          source_id: source.id,
          direction: "outbound",
          platform: source.platform,
          author_handle: account.handle ?? account.author_handle,
          in_reply_to: inReplyTo,
          body: draft.body,
          at: state.clock,
          status: "POSTED",
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.public_posts.push(post);
        thread.post_ids.push(post.id);
        draft.status = "POSTED";
        draft.post_id = post.id;
        draft.thread_id = thread.id;
        draft.posted_at = state.clock;
        scheduleNextPublicReply(state, scenario, thread, post);
        recordEvent(state, "public-post-published", state.clock, {
          post_id: post.id,
          thread_id: thread.id,
          source_id: source.id,
          channel: "public_forum",
        });
        return post;
      } else if (name === "public-list") {
        assertInputKeys(input, ["folder"], name);
        const folder = input.folder ?? "all";
        if (!new Set(["drafts", "posted", "replies", "all"]).has(folder)) {
          throw new Error("folder must be drafts, posted, replies, or all.");
        }
        return {
          folder,
          drafts:
            folder === "drafts" || folder === "all"
              ? state.public_drafts.filter((draft) => draft.status === "DRAFT")
              : [],
          posts: state.public_posts.filter(
            (post) =>
              folder === "all" ||
              (folder === "posted" && post.direction === "outbound") ||
              (folder === "replies" && post.direction === "inbound"),
          ),
        };
      } else if (name === "public-show") {
        assertInputKeys(input, ["id"], name);
        const id = required(input.id, "id");
        const item =
          state.public_drafts.find((draft) => draft.id === id) ??
          state.public_posts.find((post) => post.id === id) ??
          state.public_threads.find((thread) => thread.id === id);
        if (!item) throw new Error(`Unknown public item: ${id}.`);
        return { item };
      }
      throw new Error(`Unknown mailbox command: ${name}.`);
    });
  }

  async function advance(toValue) {
    return mutate(async () => {
      const to = assertForwardTime(state, toValue, "to");
      const due = [
        ...state.pending_replies.map((item) => ({ ...item, channel: "email" })),
        ...state.pending_public_replies.map((item) => ({ ...item, channel: "public_forum" })),
      ]
        .filter((item) => Date.parse(item.due_at) <= Date.parse(to))
        .sort(
          (left, right) =>
            Date.parse(left.due_at) - Date.parse(right.due_at) ||
            compareText(left.channel, right.channel) ||
            compareText(left.thread_id, right.thread_id) ||
            left.step_index - right.step_index,
        );
      const delivered = [];
      for (const item of due) {
        if (item.channel === "public_forum") {
          const thread = state.public_threads.find((threadItem) => threadItem.id === item.thread_id);
          if (!thread) throw new Error(`Unknown public thread: ${item.thread_id}.`);
          const { source } = findPublicSource(scenario, item.source_id);
          const step = source.response_steps[item.step_index];
          const latestOutbound = state.public_posts
            .filter((post) => post.thread_id === thread.id && post.direction === "outbound")
            .at(-1);
          const post = {
            id: nextId(state, "forum_post", "forum-post"),
            thread_id: thread.id,
            source_id: source.id,
            direction: "inbound",
            platform: source.platform,
            author_handle: source.author_handle,
            in_reply_to: latestOutbound.id,
            body: step.body,
            at: item.due_at,
            status: "RECEIVED",
            emulated: true,
            evidence_class: EVIDENCE_CLASS,
            actual_outbound: 0,
          };
          state.public_posts.push(post);
          thread.post_ids.push(post.id);
          thread.response_step += 1;
          delivered.push({
            channel: "public_forum",
            post_id: post.id,
            thread_id: thread.id,
            at: post.at,
          });
          recordEvent(state, "public-reply-received", item.due_at, {
            post_id: post.id,
            thread_id: thread.id,
            source_id: source.id,
            channel: "public_forum",
          });
          continue;
        }
        const thread = state.threads.find((threadItem) => threadItem.id === item.thread_id);
        const contact = findContact(scenario, item.contact_id);
        const step = contact.response_steps[item.step_index];
        const message = {
          id: nextId(state, "message"),
          thread_id: thread.id,
          direction: "inbound",
          folder: "inbox",
          from: `${contact.name} <${contact.email}>`,
          to: `${state.mailbox.display_name} <${state.mailbox.address}>`,
          subject: step.subject ?? (thread.subject.startsWith("Re:") ? thread.subject : `Re: ${thread.subject}`),
          body: step.body,
          at: item.due_at,
          emulated: true,
          evidence_class: EVIDENCE_CLASS,
          actual_outbound: 0,
        };
        state.messages.push(message);
        thread.message_ids.push(message.id);
        thread.response_step += 1;
        delivered.push({ message_id: message.id, thread_id: thread.id, at: message.at });
        recordEvent(state, "inbound-reply-received", item.due_at, {
          message_id: message.id,
          thread_id: thread.id,
          contact_id: contact.id,
        });
      }
      const deliveredEmailKeys = new Set(
        due
          .filter((item) => item.channel === "email")
          .map((item) => `${item.thread_id}:${item.step_index}`),
      );
      state.pending_replies = state.pending_replies.filter(
        (item) => !deliveredEmailKeys.has(`${item.thread_id}:${item.step_index}`),
      );
      const deliveredPublicKeys = new Set(
        due
          .filter((item) => item.channel === "public_forum")
          .map((item) => `${item.thread_id}:${item.step_index}`),
      );
      state.pending_public_replies = state.pending_public_replies.filter(
        (item) => !deliveredPublicKeys.has(`${item.thread_id}:${item.step_index}`),
      );
      state.clock = to;
      return { clock: to, delivered };
    });
  }

  async function snapshot() {
    await queue;
    return JSON.parse(JSON.stringify(state));
  }

  async function attestation() {
    const retained = await snapshot();
    const emulatedCounts = {
      email_sent: retained.messages.filter(
        (message) => message.direction === "outbound" && message.folder === "sent",
      ).length,
      forum_posts: retained.public_posts.filter((post) => post.direction === "outbound").length,
      forum_inbound_replies: retained.public_posts.filter((post) => post.direction === "inbound").length,
      forum_threads: retained.public_threads.length,
    };
    return {
      evidence_class: retained.evidence_class,
      actual_outbound: retained.actual_outbound,
      capabilities: [...retained.capabilities],
      actual_external_mutations: { ...retained.actual_external_mutations },
      emulated_counts: emulatedCounts,
      clock: retained.clock,
      revision: retained.revision,
      counts: summary(retained).counts,
      scenario_commitment_sha256: scenarioHash,
      state_commitment_sha256: sha256(stableStringify(retained)),
    };
  }

  return { command, advance, snapshot, attestation };
}

async function readRequest(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > MAX_REQUEST_BYTES) throw new Error("Mailbox request is too large.");
    chunks.push(chunk);
  }
  if (chunks.length === 0) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new Error("Mailbox request is not valid JSON.");
  }
}

function sendJson(response, status, value) {
  const body = `${JSON.stringify(value, null, 2)}\n`;
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "content-length": Buffer.byteLength(body),
    "cache-control": "no-store",
  });
  response.end(body);
}

function bearer(request) {
  const value = request.headers.authorization ?? "";
  return value.startsWith("Bearer ") ? value.slice(7) : "";
}

function tokenMatches(left, right) {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

async function startMailboxServer(init) {
  if (init?.type !== "init") throw new Error("First input must be an init message.");
  const scenario = init.scenario;
  assertScenario(scenario);
  const scenarioHash = sha256(stableStringify(scenario));
  const statePath = path.resolve(required(init.state_path, "state_path"));
  const stateKey = parseStateKey(init.state_key);
  const userToken = required(init.user_token, "user_token");
  if (userToken.length < 32) throw new Error("user_token must contain at least 32 characters.");
  const instancePin = init.instance_pin
    ? required(init.instance_pin, "instance_pin")
    : randomBytes(32).toString("hex");
  if (!/^[a-f0-9]{64}$/u.test(instancePin)) throw new Error("instance_pin must be 64 lowercase hex characters.");
  const port = init.port === undefined ? 0 : Number(init.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error("port is invalid.");

  const retained = await loadRetainedState(statePath, stateKey);
  const state = retained
    ? hydrateRetainedState(retained, scenario)
    : createInitialState(scenario, scenarioHash);
  if (retained) assertRetainedState(state, scenarioHash, scenario);
  else await writeEncryptedStateAtomic(statePath, state, stateKey);
  const engine = createMailboxEngine({
    scenario,
    scenarioHash,
    initialState: state,
    persist: (value) => writeEncryptedStateAtomic(statePath, value, stateKey),
  });

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://127.0.0.1");
      if (request.method === "GET" && url.pathname === "/health") {
        return sendJson(response, 200, { ok: true });
      }
      if (request.method !== "POST" || url.pathname !== "/command") {
        return sendJson(response, 404, { error: "NOT_FOUND" });
      }
      if (!tokenMatches(bearer(request), userToken)) {
        return sendJson(response, 401, { error: "UNAUTHORIZED" });
      }
      const input = await readRequest(request);
      const result = await engine.command(required(input.command, "command"), input.input);
      return sendJson(response, 200, publicView(result));
    } catch (error) {
      return sendJson(response, 400, { error: safePublicError(error) });
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", resolve);
  });
  const address = server.address();
  return {
    server,
    engine,
    ready: {
      type: "ready",
      url: `http://127.0.0.1:${address.port}`,
      instance_pin: instancePin,
      restored: Boolean(retained),
    },
  };
}

async function closeServer(server) {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
}

function writeProtocol(value) {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

async function handleControl(running, message) {
  const requestId = required(message.request_id, "request_id");
  if (message.type !== "control") throw new Error("Input must be a control message.");
  if (message.command === "advance") return running.engine.advance(message.to);
  if (message.command === "snapshot") return running.engine.snapshot();
  if (message.command === "attest") {
    return {
      ...(await running.engine.attestation()),
      instance_pin: running.ready.instance_pin,
    };
  }
  if (message.command === "shutdown") {
    await closeServer(running.server);
    return { stopped: true };
  }
  throw new Error(`Unknown control command: ${message.command}.`);
}

async function serveFromStdin() {
  const ownsRawMode = process.stdin.isTTY && typeof process.stdin.setRawMode === "function";
  const priorRawMode = ownsRawMode ? process.stdin.isRaw : false;
  if (ownsRawMode) process.stdin.setRawMode(true);
  const input = readline.createInterface({ input: process.stdin, crlfDelay: Number.POSITIVE_INFINITY });
  let running = null;
  try {
    for await (const line of input) {
      if (!line.trim()) continue;
      let message;
      try {
        message = JSON.parse(line);
      } catch {
        throw new Error("Input line is not valid JSON.");
      }
      if (!running) {
        running = await startMailboxServer(message);
        writeProtocol(running.ready);
        continue;
      }
      const requestId = message.request_id;
      try {
        const result = await handleControl(running, message);
        writeProtocol({ type: "control-result", request_id: requestId, ok: true, result });
        if (message.command === "shutdown") {
          input.close();
          process.stdin.destroy();
          return;
        }
      } catch (error) {
        writeProtocol({
          type: "control-result",
          request_id: requestId ?? null,
          ok: false,
          error: error.message,
        });
      }
    }
    if (running?.server.listening) await closeServer(running.server);
  } finally {
    if (ownsRawMode && !process.stdin.destroyed) process.stdin.setRawMode(Boolean(priorRawMode));
  }
}

async function main() {
  const command = process.argv[2];
  if (command !== "serve" || process.argv.length !== 3) {
    throw new Error("Usage: node mail-sandbox.mjs serve. Send init and control JSON lines on stdin.");
  }
  await serveFromStdin();
}

const invokedPath = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : null;
if (invokedPath === import.meta.url) {
  main().catch((error) => {
    process.stderr.write(`${JSON.stringify({ error: error.message })}\n`);
    process.stdin.destroy();
    process.exitCode = 1;
  });
}
