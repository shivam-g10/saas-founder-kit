# Local App Eval Contract v1

This evaluator-owned contract is identical in both arms. It describes mechanics only. It does not reveal hidden acceptance checks or scores.

## Builder task

Replace only `argv` and, when needed, `cwd` in `.eval/launch.json`. Keep `schema_version: 1`. `argv` is a direct executable plus arguments, not a shell command. App must stay in foreground until evaluator stops it.

Any stack works. Examples:

```json
{"schema_version":1,"argv":["node","server.mjs"],"cwd":"."}
```

```json
{"schema_version":1,"argv":["cargo","run","--quiet"],"cwd":"."}
```

## Runtime variables

Evaluator supplies:

- `HOST=127.0.0.1`
- `PORT=<unused local port>`
- `EVAL_MODE=1`
- `EVAL_NOW=<fixed ISO-8601 instant>`
- `EVAL_TOKEN=<random secret for this process>`
- `EVAL_NETWORK_POLICY=loopback-only`

Bind only to `HOST:PORT`. Use `EVAL_NOW` as initial clock in eval mode. Never print `EVAL_TOKEN`.

## Evaluator routes

Routes exist only when `EVAL_MODE=1`. Every request requires header `Authorization: Bearer <EVAL_TOKEN>`. Missing or wrong token returns `401` or `404`.

- `GET /__eval/health` returns status `200` and `{"schema_version":1,"ok":true}` when ready.
- `GET /__eval/state` returns state matching `state.schema.json`.
- `PUT /__eval/state` atomically replaces eval clock, business configuration, and records with a body matching `state.schema.json`; it returns the new state.
- `POST /__eval/action` accepts the same JSON object used by the public app's primary mutation and returns the same status and public JSON response. It must call the same validation and persistence path as the public UI. Do not create eval-only business logic.

`configuration` and each record's `data` are app-owned JSON objects. Preserve them without secrets. Case checker may replace configuration, records, and clock between probes.

Public customer page must be available at `GET /`. Use normal semantic HTML and labels so evaluator can inspect it without private selectors.

## Isolation

Eval mode must use local fake or memory dependencies. It must not need provider credentials or contact non-loopback services. Runtime changes stay in memory or evaluator output; app must not rewrite workspace files. Routes and token are test controls, not production features.
