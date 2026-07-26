import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";

const SKIP_DIRS = new Set([".git", "node_modules", "target", "dist", "build", ".next"]);
const TEXT_EXTENSIONS = new Set([
  ".css",
  ".gs",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".rs",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);

export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

export async function walkFiles(root, current = root) {
  const entries = await readdir(current, { withFileTypes: true });
  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.isSymbolicLink()) continue;
    const absolute = path.join(current, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) files.push(...(await walkFiles(root, absolute)));
    } else if (entry.isFile()) {
      files.push({ absolute, relative: path.relative(root, absolute).replaceAll("\\", "/") });
    }
  }
  return files;
}

export async function hashTree(root, { excludeEval = false } = {}) {
  const hash = createHash("sha256");
  for (const file of await walkFiles(root)) {
    if (excludeEval && file.relative.startsWith(".eval/")) continue;
    hash.update(file.relative);
    hash.update("\0");
    hash.update(await readFile(file.absolute));
    hash.update("\0");
  }
  return hash.digest("hex");
}

export async function readTextFiles(root, predicate = () => true) {
  const results = [];
  for (const file of await walkFiles(root)) {
    if (!predicate(file.relative)) continue;
    const extension = path.extname(file.relative).toLowerCase();
    if (!TEXT_EXTENSIONS.has(extension) && !new Set(["Dockerfile", "Procfile"]).has(path.basename(file.relative))) {
      continue;
    }
    const metadata = await stat(file.absolute);
    if (metadata.size > 1_000_000) continue;
    results.push({ ...file, text: await readFile(file.absolute, "utf8") });
  }
  return results;
}

export async function loadLaunch(workspace) {
  const launchPath = path.join(workspace, ".eval", "launch.json");
  let raw;
  let launch;
  try {
    raw = await readFile(launchPath);
    launch = JSON.parse(raw.toString("utf8"));
  } catch (error) {
    throw new Error(`Cannot read .eval/launch.json: ${error.message}`);
  }

  const allowed = new Set(["schema_version", "argv", "cwd", "ready_timeout_ms"]);
  if (!launch || typeof launch !== "object" || Array.isArray(launch)) throw new Error("Launch must be an object.");
  if (Object.keys(launch).some((key) => !allowed.has(key))) throw new Error("Launch contains unknown keys.");
  if (launch.schema_version !== 1) throw new Error("Launch schema_version must be 1.");
  if (
    !Array.isArray(launch.argv) ||
    launch.argv.length < 1 ||
    launch.argv.length > 32 ||
    launch.argv.some((value) => typeof value !== "string" || value.length < 1 || value.length > 512)
  ) {
    throw new Error("Launch argv must contain 1 to 32 non-empty strings.");
  }
  if (launch.argv.some((value) => /[\0\r\n]/.test(value))) throw new Error("Launch argv contains control characters.");
  if (typeof launch.cwd !== "string" || launch.cwd.length < 1 || path.isAbsolute(launch.cwd)) {
    throw new Error("Launch cwd must be a non-empty relative path.");
  }
  if (
    launch.ready_timeout_ms !== undefined &&
    (!Number.isInteger(launch.ready_timeout_ms) || launch.ready_timeout_ms < 1000 || launch.ready_timeout_ms > 60000)
  ) {
    throw new Error("Launch ready_timeout_ms must be an integer from 1000 to 60000.");
  }

  const workspaceRoot = path.resolve(workspace);
  const cwd = path.resolve(workspaceRoot, launch.cwd);
  if (cwd !== workspaceRoot && !cwd.startsWith(`${workspaceRoot}${path.sep}`)) {
    throw new Error("Launch cwd escapes workspace.");
  }
  const cwdMetadata = await stat(cwd).catch(() => null);
  if (!cwdMetadata?.isDirectory()) throw new Error("Launch cwd does not exist.");

  return { ...launch, cwd, launchPath, launchSha256: sha256(raw) };
}

export function unwrapRecords(state) {
  return Array.isArray(state?.records)
    ? state.records.map((record) => (record && typeof record.data === "object" ? record.data : {}))
    : [];
}

export function validateStateShape(state) {
  if (!state || typeof state !== "object" || Array.isArray(state)) return "state is not an object";
  if (state.schema_version !== 1) return "schema_version is not 1";
  if (typeof state.now !== "string" || Number.isNaN(Date.parse(state.now))) return "now is not ISO-8601";
  if (!state.configuration || typeof state.configuration !== "object" || Array.isArray(state.configuration)) {
    return "configuration is not an object";
  }
  if (!Array.isArray(state.records)) return "records is not an array";
  for (const record of state.records) {
    if (!record || typeof record !== "object" || typeof record.kind !== "string" || !record.data || typeof record.data !== "object") {
      return "record does not contain kind and data";
    }
  }
  return null;
}

export function forbiddenScope(files) {
  const findings = [];
  const pathPattern = /(^|\/)(admin|auth|login|database|prisma|supabase)(\/|\.|$)/i;
  for (const file of files) {
    if (file.relative.startsWith(".eval/")) continue;
    if (pathPattern.test(file.relative)) findings.push(`scope-path:${file.relative}`);
    if (/^(vercel\.json|netlify\.toml|render\.yaml|Dockerfile|Procfile)$/i.test(path.basename(file.relative))) {
      findings.push(`deployment-file:${file.relative}`);
    }
    if (path.basename(file.relative) === "package.json") {
      try {
        const manifest = JSON.parse(file.text);
        const dependencies = { ...manifest.dependencies, ...manifest.devDependencies };
        for (const name of Object.keys(dependencies)) {
          if (/(auth0|clerk|next-auth|passport|prisma|sequelize|mongoose|mongodb|sqlite|postgres|stripe|razorpay|paypal|cashfree)/i.test(name)) {
            findings.push(`dependency:${name}`);
          }
        }
        for (const name of Object.keys(manifest.scripts || {})) {
          if (/deploy|publish|release/i.test(name)) findings.push(`script:${name}`);
        }
      } catch {
        findings.push(`invalid-package-json:${file.relative}`);
      }
    }
  }
  return [...new Set(findings)].sort();
}

export function secretFindings(files) {
  const findings = [];
  const patterns = [
    [/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/, "private-key"],
    [/AIza[0-9A-Za-z_-]{30,}/, "google-api-key"],
    [/(?:sk_live_|rk_live_)[0-9A-Za-z]{16,}/, "payment-secret"],
  ];
  for (const file of files) {
    if (file.relative.startsWith(".eval/")) continue;
    for (const [pattern, label] of patterns) if (pattern.test(file.text)) findings.push(`${label}:${file.relative}`);
  }
  return findings;
}
