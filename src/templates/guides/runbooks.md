# Guide: Provider choices and founder runbooks

Kit-owned. Applies when a capability needs a provider, service, or account the founder must own.

MUST: before comparing anything, apply `sfk methods commodity-rule` — if the capability is commodity, the question is which provider, never whether to build it.

## Choosing

- Provider choices are almost always one-way doors (`sfk methods door-type`): data, contracts, and integrations make reversal expensive.
- Compare against founder context — country, entity, user geography, pricing model, usage, budget, ownership needs, operational appetite — using `sfk methods weighted-matrix`, scored only from a current builder research note.
- Steelman the runner-up (`sfk methods steelman`) before recommending. The founder chooses.

## Two disclosures

1. Early warning as soon as a likely option creates founder work: accounts, keys, verification, legal setup, or ongoing cost. This lands the moment the option becomes likely, not at decision time.
2. Exact stepwise runbook only after the founder confirms the provider and account context. Runbooks live in `docs/runbooks/<capability>.md`: portal steps, keys, webhooks, products, test, launch, verification — current and dated, since portals change.

## Hard limits

- Never write secrets into the repository.
- The founder supplies credentials and performs or approves every external portal and release action.

## Founder-facing voice

The founder hears costs and obligations in plain terms: "this needs a verified account and about an hour of portal setup" — never matrix or framework vocabulary.

## Done when — check against the artifact

- The decision record links the research note; the matrix and counter-case are in the record.
- Founder obligations were disclosed before commitment, and the runbook exists only post-confirmation.
- No secret value appears anywhere in the repository.
