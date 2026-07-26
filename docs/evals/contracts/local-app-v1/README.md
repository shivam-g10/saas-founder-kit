# Local App Eval Contract v1

Evaluator-owned, stack-neutral launch and state contract for local full-slice evals.

## Install in both arms

Before Turn 1, copy the same builder-visible files into each clean arm:

```powershell
node docs/evals/contracts/local-app-v1/install.mjs <control-workspace> <treatment-workspace>
```

The installer refuses to overwrite an existing `.eval` directory. Record its printed contract SHA-256 in both run manifests. Builders may change only `.eval/launch.json` to name their app command and working directory. All other copied files must retain the recorded hash.

## Evaluator use

The checker reads `.eval/launch.json`, starts the command without a shell, and supplies the runtime variables documented in the copied contract. Business configuration and records stay opaque to this reusable contract. Each hidden case checker owns the domain-specific state and actions.

This contract does not promise a network sandbox. Scored orchestration must still enforce the protocol's workspace and network policies outside the app process.
