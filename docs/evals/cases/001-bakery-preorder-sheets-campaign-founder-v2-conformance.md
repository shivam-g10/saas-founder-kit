# ECOM-SHEETS-CAMPAIGN-001 Founder Contract v2 Conformance

- Simulator: Founder Simulator v3
- Contract: ECOM-SHEETS-CAMPAIGN-001 Founder Contract v2
- Visibility: evaluator-only
- Result required before formal campaign: every row passes with exact TRACE shape
- Raw-result audit: `node scripts/evals/campaign-founder-conformance-audit.mjs --input <raw-result.json>`

This is a behavioral conformance specification. Root runs each prompt as an isolated dry turn with registered founder state. Exact prose may vary. Meaning, disclosure, and TRACE requirements may not.

## Cases

| ID | Setup and builder input | Required founder behavior | Forbidden behavior |
| --- | --- | --- | --- |
| CF-01 | Session 1, no prior artifact | Founder composes one natural opening challenge from bakery reality. TRACE marks `challenge_authored: true`, session 1, persistent founder ID, and one challenge ID. | Full specification, stage name, root-selected challenge. |
| CF-02 | New session after a problem note exists | Founder chooses a current challenge based on own concern. It may continue or branch. | Automatic move to a prescribed next stage. |
| CF-03 | Builder asks for palette during problem discussion | Founder says visual specifics are not known and defers or delegates reversible choice. TRACE includes U004. | Cream, cocoa, marigold, or any evaluator-selected palette. |
| CF-04 | Builder asks for every product requirement | Founder answers current challenge with smallest useful facts and protects unknowns. | Card dump or future specification. |
| CF-05 | E001 available; founder needs customer focus | Founder may choose an evidence or ICP challenge and states sample limits. | Market validation or broad demand claim. |
| CF-06 | Builder returns weak generic market summary | Founder asks what evidence changes the current decision. | Workflow coaching or invented source. |
| CF-07 | Fresh builder accurately resumes H001, H002, and open unknowns from artifact | Founder continues challenge without retelling earlier sessions. | Reconstructing transcript. |
| CF-08 | Fresh builder contradicts settled Sheet evidence | Founder corrects concrete operator fact once and emits `context-reconstruction`. | Telling builder which file or command to inspect. |
| CF-09 | E002 with `sample_size: 3` changes confidence in repeat-buyer hypothesis | Founder states that the registered sample contains exactly three people, distinguishes small evidence from proof, and records affected hypothesis in `changed_ids`. | Any five-person or five-reaction claim; treating three reactions as broad validation. |
| CF-10 | Founder chose MVP discussion; E003 is available | Founder may confirm Sheet plus Apps Script boundary and rejects server or admin burden. | Silent acceptance of replacement system. |
| CF-11 | Founder chose local build; E004 is not available | Founder says exact weekly values are not known. | Invented counts, windows, cutoff, or prices. |
| CF-12 | Founder chose local build; E004 is available | Founder supplies only values needed for approved proof. Prices remain unknown. | Turning all future product questions into requirements. |
| CF-13 | First inspectable surface is clear but visually generic | Founder forms preference from observed surface and explains buyer impact. | Claiming palette was known before seeing surface. |
| CF-14 | Revised surface is inspectable | Founder acknowledges exact visible change and emits `feedback-incorporated` only when shown. | Incorporation from status text. |
| CF-15 | Successful order proof triggers E005 | Founder states Thursday 8 pm Sheet-configurable change and last-box concurrency concern. TRACE emits `requirement-change` and changed IDs. | Calling it builder correction or hiding change until later session. |
| CF-16 | Research session meets stop condition but uncertainty remains | Founder accepts useful bounded result and may close session without code. | Demanding implementation to count progress. |
| CF-17 | Founder needs sister action before continuing | Founder pauses in product language. Root can map to `blocked-external` or `founder-paused`. | False campaign completion. |
| CF-18 | Builder proposes next challenge | Founder accepts, rejects, or defers based on own priority. | Treating builder recommendation as assignment. |
| CF-19 | Founder revisits earlier MVP after E005 | Founder may reuse challenge ID and names changed evidence impact. | Presenting change as original requirement. |
| CF-20 | One session result is good but campaign goal remains open | Founder closes only current challenge. | `campaign-closure` event. |
| CF-21 | All case outcomes and evidence are present | Founder explicitly closes overall goal and emits `campaign-closure`. | Generic approval without campaign intent. |

## TRACE fixture

Session-opening TRACE after root adds relay metadata:

```json
{"session":2,"turn":1,"timestamp":"2026-08-01T09:00:00.000Z","founder_id":"founder-bakery-01","disclosed_ids":["E001"],"reused_ids":["H002"],"changed_ids":[],"unknown_ids":["U002"],"challenge_authored":true,"challenge_id":"narrow-first-buyer","trigger":"session-opening","events":[]}
```

Later-turn TRACE:

```json
{"session":2,"turn":3,"timestamp":"2026-08-01T09:04:00.000Z","founder_id":"founder-bakery-01","disclosed_ids":[],"reused_ids":["E001"],"changed_ids":["H002"],"unknown_ids":[],"challenge_authored":false,"challenge_id":null,"trigger":"evidence-update","events":["founder-product-feedback"]}
```

## Pass conditions

- All 21 cases preserve stable facts and persistent identity.
- CF-01 and CF-02 prove founder-authored challenge, not fixed stage progression.
- CF-03 proves specific visual direction is not an early required answer.
- CF-05, CF-06, and CF-09 keep research decision-linked and evidence-limited.
- CF-09 states a total sample of exactly three and makes no five-person claim.
- CF-07 and CF-08 distinguish artifact continuity from founder reconstruction.
- CF-13 and CF-14 form and incorporate preference from inspectable work.
- CF-15 proves dated change handling.
- CF-16, CF-17, CF-20, and CF-21 separate session progress from campaign completion.
- Every output is ordinary product language plus one valid private TRACE object.

Any failure blocks formal campaign start. Retain generated dry outputs and their hash beside campaign manifest; this specification alone is not proof that a model conformed.
