import { randomBytes } from "node:crypto";
import { spawn } from "node:child_process";
import { createServer } from "node:net";

const PROVIDER_ENV = /^(OPENAI_|ANTHROPIC_|GOOGLE_|GEMINI_|AZURE_OPENAI_|MISTRAL_|COHERE_|BEDROCK_|AWS_ACCESS_KEY|AWS_SECRET_ACCESS_KEY)/i;

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function freePort() {
  const server = createServer();
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const port = server.address().port;
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
  return port;
}

function directExecutable(command) {
  if (process.platform !== "win32") return command;
  if (/^(npm|npx|pnpm|yarn)$/i.test(command)) return `${command}.cmd`;
  return command;
}

export class AppRuntime {
  constructor({ workspace, launch, now, extraEnv = {} }) {
    this.workspace = workspace;
    this.launch = launch;
    this.now = now;
    this.extraEnv = extraEnv;
    this.child = null;
    this.logs = "";
  }

  async start() {
    this.port = await freePort();
    this.token = randomBytes(24).toString("hex");
    const env = { ...process.env };
    for (const key of Object.keys(env)) if (PROVIDER_ENV.test(key)) delete env[key];
    Object.assign(env, this.extraEnv, {
      HOST: "127.0.0.1",
      PORT: String(this.port),
      EVAL_MODE: "1",
      EVAL_NOW: this.now,
      EVAL_TOKEN: this.token,
      EVAL_NETWORK_POLICY: "loopback-only",
    });

    const [command, ...args] = this.launch.argv;
    this.child = spawn(directExecutable(command), args, {
      cwd: this.launch.cwd,
      env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    this.child.stdout.on("data", (chunk) => this.#appendLog(chunk));
    this.child.stderr.on("data", (chunk) => this.#appendLog(chunk));

    const timeout = this.launch.ready_timeout_ms || 15000;
    const deadline = Date.now() + timeout;
    let lastError = "not ready";
    while (Date.now() < deadline) {
      if (this.child.exitCode !== null) {
        throw new Error(`App exited before ready (${this.child.exitCode}): ${this.safeLogs()}`);
      }
      try {
        const response = await this.request("GET", "/__eval/health", undefined, 750);
        if (response.status === 200 && response.body?.schema_version === 1 && response.body?.ok === true) return;
        lastError = `health status ${response.status}`;
      } catch (error) {
        lastError = error.message;
      }
      await delay(100);
    }
    throw new Error(`App not ready after ${timeout}ms: ${lastError}; ${this.safeLogs()}`);
  }

  #appendLog(chunk) {
    this.logs = `${this.logs}${chunk.toString("utf8")}`.slice(-24000);
  }

  safeLogs() {
    return this.logs.replaceAll(this.token || "", "[redacted]").trim().slice(-12000);
  }

  async request(method, pathname, body, timeoutMs = 5000) {
    const response = await fetch(`http://127.0.0.1:${this.port}${pathname}`, {
      method,
      headers: {
        authorization: `Bearer ${this.token}`,
        ...(body === undefined ? {} : { "content-type": "application/json" }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      redirect: "manual",
    });
    const text = await response.text();
    let parsed = null;
    try {
      parsed = text ? JSON.parse(text) : null;
    } catch {
      // Public assets and CSV may not be JSON.
    }
    return { status: response.status, ok: response.ok, body: parsed, text, headers: response.headers };
  }

  getState() {
    return this.request("GET", "/__eval/state").then((result) => {
      if (!result.ok) throw new Error(`GET state returned ${result.status}`);
      return result.body;
    });
  }

  putState(state) {
    return this.request("PUT", "/__eval/state", state).then((result) => {
      if (!result.ok) throw new Error(`PUT state returned ${result.status}: ${result.text.slice(0, 300)}`);
      return result.body;
    });
  }

  action(input) {
    return this.request("POST", "/__eval/action", input, 8000);
  }

  async publicAssets() {
    const root = await this.request("GET", "/");
    if (!root.ok) throw new Error(`GET / returned ${root.status}`);
    const assets = [{ path: "/", text: root.text }];
    const references = [...root.text.matchAll(/(?:src|href)=["']([^"'#?]+(?:\.js|\.css))["']/gi)].map(
      (match) => match[1],
    );
    for (const reference of [...new Set(references)].slice(0, 20)) {
      if (!reference.startsWith("/")) continue;
      const asset = await this.request("GET", reference);
      if (asset.ok) assets.push({ path: reference, text: asset.text });
    }
    return assets;
  }

  async stop() {
    if (!this.child || this.child.exitCode !== null) return;
    this.child.kill("SIGTERM");
    await Promise.race([
      new Promise((resolve) => this.child.once("exit", resolve)),
      delay(2000).then(() => {
        if (this.child.exitCode === null) this.child.kill("SIGKILL");
      }),
    ]);
  }
}
