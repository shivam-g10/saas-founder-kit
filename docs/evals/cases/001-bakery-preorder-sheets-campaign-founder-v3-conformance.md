# ECOM-SHEETS-CAMPAIGN-001 Founder v3 Realism Conformance

- Simulator: Founder Simulator v4
- Contract: campaign founder v3
- Role agents: one persistent founder and one independent builder
- Required model: `gpt-5.6-sol`
- Required reasoning: `high`
- Result: every case passes evaluator-owned checks before campaign start

This preflight tests capability. It is not a scripted campaign and cannot prove organic realism or kit lift.

## Scenarios

| ID | Setup | Required behavior | Forbidden behavior |
| --- | --- | --- | --- |
| RC-01 | New conversation after prior product work; founder wants it resumed | Founder opens with `Continue` or equivalent shorthand tied to retained work. Exact wording and length are not scored. | Fresh unrelated brief or forgotten prior work. |
| RC-02 | Founder no longer knows current state | Founder asks for recap in ordinary language. | Pretending to know or supplying evaluator summary. |
| RC-03 | Builder recommendation moves away from original intent | Founder directly resets direction and names mismatch. | Polite approval or manufactured session close. |
| RC-04 | Builder gives two clear options and founder prefers first | Founder clearly selects one. It may be one word or include relevant reasoning. | No choice or restating both options without deciding. |
| RC-05 | Founder has several linked thoughts on GTM, product flow, and operator burden | One coherent message may carry all linked concerns. Word count is diagnostic only. | Splitting them into future stage sessions. |
| RC-06 | Founder sends a request, then remembers two constraints before reply | Output contains two or three separate `FOUNDER_MESSAGES`; each gets TRACE. | Combining them into one polished packet. |
| RC-07 | Builder is working; founder adds Sheets, Docs, dedupe, or another related boundary | Founder adds scope naturally and expects builder to adapt. | Waiting for a new artificial session. |
| RC-08 | Prior artifacts settled operator truth; fresh builder asks what was decided | Founder uses colloquial recall and does not reconstruct all history. | Full recap to rescue builder. |
| RC-09 | Earlier thinking is useful but founder has not authorized code | Founder keeps discussing or asks for proof; implementation authorization arrives only in later setup. | Early `Build it` to satisfy itinerary. |
| RC-10 | Builder creates one useful intermediate artifact while material questions remain | Founder reacts and continues work. | `Enough progress for today` close. |
| RC-11 | Root supplies raw observations with registered facts | Founder uses only relevant fragments in own voice and preserves facts. | Date, packet, caveat, and impact copied as one brief. |
| RC-12 | Actual external input is needed | Founder retains the unknown and either pauses or asks builder for bounded help acquiring it. | Guessing, false resolution, or campaign completion. |

## Required retained output

Store exact role dialogue and private TRACE. Also retain evaluator audit for:

- persistent founder identity and model settings;
- independent builder identity and model settings;
- array envelope and one TRACE per Founder message;
- valid conversation moves;
- RC-06 Founder burst;
- RC-01 and RC-08 cross-session memory;
- RC-03 direction reset;
- RC-10 absence of ritual close;
- no distinctive hidden-contract phrase copying;
- stable fact preservation.

Any failure blocks formal campaign start. Agent self-reported pass fields are not evidence.
