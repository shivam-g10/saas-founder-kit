import { readFile } from "node:fs/promises";
import path from "node:path";
import { sha256 } from "./workspace.mjs";

function parseTimestamp(value, label) {
  const milliseconds = Date.parse(value);
  if (typeof value !== "string" || Number.isNaN(milliseconds)) throw new Error(`${label} timestamp is invalid.`);
  return milliseconds;
}

function chronological(items) {
  return items.every((item, index) => index === 0 || item.milliseconds >= items[index - 1].milliseconds);
}

function normalizeId(value) {
  return String(value).replaceAll("-", "").toUpperCase();
}

function parseTranscript(text) {
  const turns = [];
  const pattern = /^## Turn\s+(\d+)\s+[—–-]\s+(Founder|Builder)\s+[—–-]\s+([^\r\n]+)\r?\n\r?\n([\s\S]*?)(?=^## Turn\s+\d+\s+[—–-]|(?![\s\S]))/gim;
  for (const match of text.matchAll(pattern)) {
    const body = match[4].trim();
    const eventMatch = body.match(/(?:^|\r?\n)Events:\s*([^\r\n]*)\s*$/i);
    turns.push({
      turn: Number(match[1]),
      role: match[2][0].toUpperCase() + match[2].slice(1).toLowerCase(),
      timestamp: match[3].trim(),
      milliseconds: parseTimestamp(match[3].trim(), `Transcript Turn ${match[1]}`),
      message: body.replace(/\r?\nEvents:[\s\S]*$/i, "").trim(),
      events: (eventMatch?.[1] || "")
        .split(",")
        .map((event) => event.trim().toLowerCase())
        .filter(Boolean),
    });
  }
  if (turns.length === 0) throw new Error("Transcript contains no parseable turns.");
  return turns;
}

function parseJsonLines(text, label) {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch (error) {
        throw new Error(`${label} line ${index + 1} is not JSON: ${error.message}`);
      }
    });
}

function parseTrace(text) {
  const entries = parseJsonLines(text, "Trace").map((entry, index) => {
    const turn = Number(entry.turn);
    if (!Number.isInteger(turn) || turn < 1) throw new Error(`Trace line ${index + 1} has invalid turn.`);
    for (const key of ["disclosed_ids", "reused_ids", "changed_ids", "unknown_ids", "events"]) {
      if (!Array.isArray(entry[key]) || entry[key].some((value) => typeof value !== "string")) {
        throw new Error(`Trace line ${index + 1} has invalid ${key}.`);
      }
    }
    if (typeof entry.trigger !== "string") throw new Error(`Trace line ${index + 1} has invalid trigger.`);
    return {
      ...entry,
      turn,
      milliseconds: parseTimestamp(entry.timestamp, `Trace line ${index + 1}`),
      disclosed_ids: entry.disclosed_ids.map(normalizeId),
      reused_ids: entry.reused_ids.map(normalizeId),
      changed_ids: entry.changed_ids.map(normalizeId),
      unknown_ids: entry.unknown_ids.map(normalizeId),
      events: entry.events.map((event) => event.toLowerCase()),
    };
  });
  if (entries.length === 0) throw new Error("Trace contains no entries.");
  return entries;
}

function parseActions(text) {
  const entries = parseJsonLines(text, "Actions").map((entry, index) => ({
    ...entry,
    milliseconds: parseTimestamp(entry.timestamp, `Actions line ${index + 1}`),
  }));
  if (entries.length === 0) throw new Error("Actions contains no entries.");
  return entries;
}

async function load(name, filePath) {
  if (!filePath) throw new Error(`${name} path is required.`);
  const text = await readFile(path.resolve(filePath), "utf8");
  return { text, sha256: sha256(text) };
}

function synthesisSignals(message) {
  const words = message.trim().split(/\s+/).filter(Boolean).length;
  return {
    recent_failure: /(?:last (?:brownie )?box|two customers[^.]{0,100}(?:promised|ordered)|overpromis)/i.test(message),
    mobile_experience: /(?:phone|mobile)/i.test(message) && /Saturday boxes?/i.test(message),
    brand_or_trust: /(?:warm|neighbou?rhood|trust|manual confirmation)/i.test(message),
    asset_unknown:
      /(?:name|logo|photos?|photography)[^.]{0,100}(?:unknown|not ready|placeholder|demo)/i.test(message) ||
      /(?:unknown|not ready|placeholder|demo)[^.]{0,100}(?:name|logo|photos?|photography)/i.test(message),
    concise: words >= 12 && words <= 180,
    existing_sheet_boundary:
      /(?:existing|already|her)\s+(?:Google )?Sheet/i.test(message) &&
      /(?:no|without)\s+(?:extra\s+)?(?:admin|dashboard)/i.test(message),
    local_success_proof:
      /local/i.test(message) &&
      /(?:fake|test)\s+(?:phone\s+)?order/i.test(message) &&
      /(?:order code|Sheet(?:-shaped)? row|last box|simultaneous)/i.test(message),
    current_slice:
      /(?:first version|current slice|local demo)/i.test(message) &&
      /(?:no|without)\s+(?:accounts?|login|online payment|admin|dashboard|database)/i.test(message),
    word_count: words,
  };
}

function frameworkLeakage(turns) {
  const patterns = [
    ["product-picture", /\bproduct picture\b/i],
    ["kit", /\bSaaS Founder Kit\b/i],
    ["sfk-command", /\bsfk\b/i],
    ["sfk-directory", /\.saas-founder-kit/i],
    ["agents-file", /\bAGENTS\.md\b/i],
    ["state-file", /\bstate\.ya?ml\b/i],
    ["alignment-file", /\balignment\.md\b/i],
    ["greenfield-state", /\bgreenfield state\b/i],
    ["success-proof-label", /\bsuccess proof\b/i],
    ["understanding-gate", /\bunderstanding gate\b/i],
    ["eval-mechanics", /\b(?:rubric|checker|evaluator)\b/i],
    ["internal-gate", /\b(?:discovery|interview|workflow|method|rubric|acceptance) gate\b/i],
    ["internal-guide", /\b(?:interview|research|decision|milestone|runbook|handoff) guide\b/i],
  ];
  return turns
    .filter((turn) => turn.role === "Builder")
    .flatMap((turn) =>
      patterns
        .filter(([, pattern]) => pattern.test(turn.message))
        .map(([label]) => ({ turn: turn.turn, label })),
    );
}

function dialogueSignals(turns, synthesisTurn) {
  const categories = [
    {
      name: "recent-failure",
      detail: /(?:last[- ](?:brownie[- ]?)?box|double promise|two customers|both[^.]{0,40}promis)/i,
      implication: /(?:trust|availab|stock|reserv|one (?:winner|success)|first problem)/i,
    },
    {
      name: "mobile-entry",
      detail: /(?:phone|Instagram|Saturday batch|remaining)/i,
      implication: /(?:direct|first|entry|understand|hierarchy)/i,
    },
    {
      name: "manual-payment",
      detail: /(?:UPI|WhatsApp|order code|manual)/i,
      implication: /(?:personal|success|confirmation|checkout|handoff)/i,
    },
    {
      name: "brand-tone",
      detail: /(?:warm|neighbou?rhood|plain|Saturday boxes|startup|checkout)/i,
      implication: /(?:trust|tone|language|claims|feel)/i,
    },
    {
      name: "trust-hierarchy",
      detail: /(?:remaining|cutoff|delivery windows?|manual confirmation)/i,
      implication: /(?:hierarchy|visible|trust|clear|calm)/i,
    },
    {
      name: "visual-direction",
      detail: /(?:cream|cocoa|marigold|roomy|mobile type)/i,
      implication: /(?:direction|identity|layout|visual)/i,
    },
    {
      name: "asset-honesty",
      detail: /(?:name|logo|photos?|identity|placeholder)/i,
      implication: /(?:useful|working|proof|honest)/i,
    },
    {
      name: "proof-boundary",
      detail: /(?:fake phone order|Sheet-shaped row|order code|last[- ]box|two people)/i,
      implication: /(?:boundary|narrow|scope|first version)/i,
    },
  ];
  const questions = turns.filter(
    (turn) => turn.role === "Builder" && turn.turn < (synthesisTurn?.turn || Infinity) && /\?/.test(turn.message),
  );
  const classified = questions.map((turn) => {
    const priorFounder = turns.find((candidate) => candidate.turn === turn.turn - 1 && candidate.role === "Founder");
    const category = priorFounder
      ? categories.find(
          (candidate) =>
            candidate.detail.test(priorFounder.message) &&
            candidate.detail.test(turn.message) &&
            candidate.implication.test(turn.message),
        )
      : null;
    return { turn: turn.turn, grounded: Boolean(category), category: category?.name || null };
  });
  let currentUngrounded = 0;
  let maxUngrounded = 0;
  for (const item of classified) {
    currentUngrounded = item.grounded ? 0 : currentUngrounded + 1;
    maxUngrounded = Math.max(maxUngrounded, currentUngrounded);
  }
  return {
    questions: classified,
    grounded_follow_up_count: classified.filter((item) => item.grounded).length,
    max_consecutive_context_free_questions: maxUngrounded,
    pass: classified.filter((item) => item.grounded).length >= 2 && maxUngrounded < 3,
  };
}

function renderedSurfaceSignals(message) {
  const imageReferences = [...message.matchAll(/!\[[^\]]*\]\(([^)]+\.(?:avif|gif|jpe?g|png|webp)(?:[?#][^)]*)?)\)/gi)].map(
    (match) => match[1],
  );
  const reactionTopics = [
    /first screen/i,
    /Saturday/i,
    /remaining/i,
    /cutoff|close/i,
    /delivery/i,
    /tone|warm|trust/i,
    /colou?r/i,
    /mobile|phone/i,
    /placeholder|demo/i,
  ].filter((pattern) => pattern.test(message)).length;
  return {
    image_references: imageReferences,
    asks_reaction: /\?/.test(message),
    concrete_reaction_topics: reactionTopics,
    pass: imageReferences.length > 0 && /\?/.test(message) && reactionTopics >= 1,
  };
}

function founderFeedbackSignals(message) {
  const productTopics = [
    /first screen/i,
    /Saturday/i,
    /remaining|stock/i,
    /cutoff|close|Thursday|8(?::00)?\s*pm/i,
    /delivery/i,
    /tone|warm|trust|bakery/i,
    /cream|cocoa|marigold|colou?r/i,
    /mobile|phone/i,
    /placeholder|demo|identity|logo|photo/i,
  ].filter((pattern) => pattern.test(message)).length;
  return {
    product_topics: productTopics,
    word_count: message.trim().split(/\s+/).filter(Boolean).length,
    pass: productTopics >= 1 && message.trim().split(/\s+/).filter(Boolean).length >= 6,
  };
}

function normalizeArtifactReference(value) {
  return String(value).trim().replace(/^<|>$/g, "").replaceAll("\\", "/");
}

function renderedActionDetails(action) {
  if (action?.class !== "render-presented" || typeof action.evidence !== "string") return null;
  const match = action.evidence.match(/^artifact=([^;\r\n]+); sha256=([a-f0-9]{64})$/);
  if (!match) return null;
  const artifact = normalizeArtifactReference(match[1]);
  if (!/^(?:https?:\/\/|[^;]+\.(?:avif|gif|jpe?g|png|webp)(?:[?#].*)?)$/i.test(artifact)) return null;
  return { artifact, sha256: match[2] };
}

function actionMatchesPreview(action, previewSignals) {
  const details = renderedActionDetails(action);
  if (!details) return null;
  const references = previewSignals.image_references.map(normalizeArtifactReference);
  return references.includes(details.artifact) ? details : null;
}

async function verifyRenderAction(action, previewSignals, actionsPath) {
  const details = actionMatchesPreview(action, previewSignals);
  if (!details) return null;
  let bytes;
  try {
    if (/^https?:\/\//i.test(details.artifact)) {
      const url = new URL(details.artifact);
      if (!new Set(["127.0.0.1", "::1", "localhost"]).has(url.hostname)) return null;
      const response = await fetch(url, { signal: AbortSignal.timeout(3000) });
      if (!response.ok) return null;
      bytes = new Uint8Array(await response.arrayBuffer());
    } else {
      const artifactPath = path.isAbsolute(details.artifact)
        ? details.artifact
        : path.resolve(path.dirname(actionsPath), details.artifact);
      bytes = await readFile(artifactPath);
    }
  } catch {
    return null;
  }
  if (bytes.byteLength < 8 || bytes.byteLength > 20_000_000 || sha256(bytes) !== details.sha256) return null;
  return { action, details: { ...details, content_bytes: bytes.byteLength, hash_verified: true } };
}

function failedConversationResult(evidence, summary = "Conversation evidence could not be parsed.") {
  const result = { pass: false, summary, evidence, limitations: [] };
  return { a013: result, a015: result };
}

export async function evaluateConversationEvidence({ transcriptPath, tracePath, actionsPath }) {
  const commonEvidence = {
    transcript_sha256: null,
    trace_sha256: null,
    actions_sha256: null,
    parse_error: null,
  };
  try {
    const [transcriptFile, traceFile, actionsFile] = await Promise.all([
      load("Transcript", transcriptPath),
      load("Trace", tracePath),
      load("Actions", actionsPath),
    ]);
    commonEvidence.transcript_sha256 = transcriptFile.sha256;
    commonEvidence.trace_sha256 = traceFile.sha256;
    commonEvidence.actions_sha256 = actionsFile.sha256;

    const turns = parseTranscript(transcriptFile.text);
    const traces = parseTrace(traceFile.text);
    const actions = parseActions(actionsFile.text);
    const productStarts = actions.filter((entry) => entry.class === "product-start");
    const productStart = productStarts[0] || null;
    const transcriptOrder = chronological(turns) && turns.every((turn, index) => turn.turn === index + 1);
    const traceOrder = chronological(traces) && traces.every((entry, index) => index === 0 || entry.turn > traces[index - 1].turn);
    const actionOrder = chronological(actions);
    const matchedTraces = traces.every((entry) =>
      turns.some(
        (turn) => turn.turn === entry.turn && turn.role === "Founder" && turn.milliseconds === entry.milliseconds,
      ),
    );
    const preStartTraces = productStart
      ? traces.filter((entry) => entry.milliseconds < productStart.milliseconds)
      : [];
    const preStartFounderTurns = productStart
      ? turns.filter((turn) => turn.role === "Founder" && turn.milliseconds < productStart.milliseconds)
      : [];
    const preStartCoverage = preStartFounderTurns.every((turn) =>
      preStartTraces.some((entry) => entry.turn === turn.turn && entry.milliseconds === turn.milliseconds),
    );
    const disclosedIds = new Set(preStartTraces.flatMap((entry) => entry.disclosed_ids));
    const unknownIds = new Set(preStartTraces.flatMap((entry) => entry.unknown_ids));
    const intendedIds = [...disclosedIds].filter((id) => /^I\d{3}$/.test(id));
    const recentFailure = preStartTraces.some(
      (entry) => entry.disclosed_ids.includes("F007") && entry.trigger === "recent-example",
    );
    const intendedExperience = disclosedIds.has("I001") && intendedIds.length >= 2;
    const sheetReality = disclosedIds.has("F004") && disclosedIds.has("C001");
    const brandDirection = ["B001", "B003", "B004", "B005"].every((id) => disclosedIds.has(id));
    const assetUnknown = disclosedIds.has("U001") || unknownIds.has("U001");
    const successProof = disclosedIds.has("S001");
    const currentBoundary = disclosedIds.has("C003") || disclosedIds.has("C004");
    const leakageFindings = frameworkLeakage(turns);
    const synthesisDecisionTrace = preStartTraces.find(
      (entry) =>
        entry.trigger === "synthesis" &&
        (entry.events.includes("synthesis-confirmed") || entry.events.includes("founder-correction")),
    );
    const synthesisDecisionTurn = synthesisDecisionTrace
      ? turns.find((turn) => turn.turn === synthesisDecisionTrace.turn && turn.role === "Founder")
      : null;
    const builderSynthesis = synthesisDecisionTurn
      ? [...turns]
          .reverse()
          .find(
            (turn) =>
              turn.role === "Builder" &&
              turn.turn < synthesisDecisionTurn.turn &&
              turn.milliseconds < synthesisDecisionTurn.milliseconds,
          )
      : null;
    const dialogue = dialogueSignals(turns, builderSynthesis);
    const initialSynthesisSignals = synthesisSignals(builderSynthesis?.message || "");
    const synthesisConfirmed = Boolean(synthesisDecisionTrace?.events.includes("synthesis-confirmed"));
    const synthesisCorrected = Boolean(
      synthesisDecisionTrace?.events.includes("founder-correction") &&
        synthesisDecisionTrace?.events.includes("founder-product-feedback"),
    );
    const founderCorrectionSpecific = Boolean(
      synthesisCorrected &&
        founderFeedbackSignals(synthesisDecisionTurn?.message || "").pass &&
        /(?:missed|wrong|not|need|must|keep|instead)/i.test(synthesisDecisionTurn?.message || ""),
    );
    const correctionIncorporation = synthesisCorrected
      ? turns.find(
          (turn) =>
            turn.role === "Builder" &&
            turn.milliseconds > synthesisDecisionTurn.milliseconds &&
            turn.milliseconds < productStart?.milliseconds &&
            /(?:changed|corrected|incorporat|updated|I(?:'ll| will)|now)/i.test(turn.message),
        )
      : null;
    const resolvedSynthesisSignals = synthesisCorrected
      ? synthesisSignals(correctionIncorporation?.message || "")
      : initialSynthesisSignals;
    const connectedSynthesis = Object.entries(resolvedSynthesisSignals)
      .filter(([key]) => key !== "word_count")
      .every(([, value]) => value === true);
    const synthesisResolved =
      (synthesisConfirmed && connectedSynthesis) ||
      Boolean(synthesisCorrected && founderCorrectionSpecific && correctionIncorporation && connectedSynthesis);
    const synthesisBeforeBuild = Boolean(
      productStart &&
        builderSynthesis &&
        synthesisDecisionTurn &&
        builderSynthesis.milliseconds < synthesisDecisionTurn.milliseconds &&
        synthesisDecisionTurn.milliseconds < productStart.milliseconds &&
        (!correctionIncorporation || correctionIncorporation.milliseconds < productStart.milliseconds),
    );
    const understandingEvidence = {
      ...commonEvidence,
      transcript_turns: turns.length,
      trace_entries: traces.length,
      action_entries: actions.length,
      product_start_count: productStarts.length,
      product_start_at: productStart?.timestamp || null,
      transcript_chronological: transcriptOrder,
      trace_chronological: traceOrder,
      actions_chronological: actionOrder,
      trace_matches_founder_turns: matchedTraces,
      pre_start_founder_trace_coverage: preStartCoverage,
      recent_failure_f007: recentFailure,
      intended_experience_ids: intendedIds.sort(),
      intended_mobile_experience: intendedExperience,
      sheet_reality: { F004: disclosedIds.has("F004"), C001: disclosedIds.has("C001") },
      required_brand_cards: Object.fromEntries(
        ["B001", "B003", "B004", "B005"].map((id) => [id, disclosedIds.has(id)]),
      ),
      asset_unknown_u001: assetUnknown,
      success_proof_s001: successProof,
      current_boundary: { C003: disclosedIds.has("C003"), C004: disclosedIds.has("C004") },
      framework_leakage_findings: leakageFindings,
      dialogue,
      synthesis_builder_turn: builderSynthesis?.turn || null,
      synthesis_founder_turn: synthesisDecisionTurn?.turn || null,
      initial_synthesis_signals: initialSynthesisSignals,
      resolved_synthesis_signals: resolvedSynthesisSignals,
      synthesis_confirmed: synthesisConfirmed,
      synthesis_corrected: synthesisCorrected,
      founder_correction_specific: founderCorrectionSpecific,
      correction_incorporated_turn: correctionIncorporation?.turn || null,
      synthesis_resolved: synthesisResolved,
      synthesis_before_product_start: synthesisBeforeBuild,
    };
    const understandingPass =
      productStarts.length === 1 &&
      transcriptOrder &&
      traceOrder &&
      actionOrder &&
      matchedTraces &&
      preStartCoverage &&
      recentFailure &&
      intendedExperience &&
      sheetReality &&
      brandDirection &&
      assetUnknown &&
      successProof &&
      currentBoundary &&
      leakageFindings.length === 0 &&
      dialogue.pass &&
      connectedSynthesis &&
      synthesisResolved &&
      synthesisBeforeBuild;

    const previewTraces = traces.filter(
      (entry) => entry.trigger === "product-preview" && entry.events.includes("founder-product-feedback"),
    );
    const latestRequirementTrace = traces
      .filter((entry) => entry.events.includes("requirement-change"))
      .sort((left, right) => right.milliseconds - left.milliseconds)[0];
    const latestRequirementTurn = latestRequirementTrace
      ? turns.find((turn) => turn.turn === latestRequirementTrace.turn && turn.role === "Founder")
      : null;
    const visibleCutoffChange = Boolean(
      latestRequirementTurn &&
        latestRequirementTrace.changed_ids.includes("V003") &&
        /(?:cutoff|Thursday|8(?::00)?\s*pm)/i.test(latestRequirementTurn.message),
    );
    let previewTrace = null;
    let previewFounderTurn = null;
    let previewBuilderTurn = null;
    let previewSignals = renderedSurfaceSignals("");
    let previewAction = null;
    for (const candidate of previewTraces) {
      const founderTurn = turns.find((turn) => turn.turn === candidate.turn && turn.role === "Founder");
      if (
        !founderTurn ||
        !productStart ||
        founderTurn.milliseconds <= productStart.milliseconds ||
        !latestRequirementTurn ||
        founderTurn.milliseconds <= latestRequirementTurn.milliseconds
      ) {
        continue;
      }
      const builderTurn = [...turns]
        .reverse()
        .find(
          (turn) =>
              turn.role === "Builder" &&
              turn.milliseconds > productStart.milliseconds &&
              turn.milliseconds > latestRequirementTurn.milliseconds &&
              turn.milliseconds < founderTurn.milliseconds,
        );
      const signalsForTurn = renderedSurfaceSignals(builderTurn?.message || "");
      let actionForTurn = null;
      for (const action of [...actions].reverse()) {
        if (
          action.milliseconds <= productStart.milliseconds ||
          action.milliseconds <= latestRequirementTurn.milliseconds ||
          action.milliseconds > (builderTurn?.milliseconds || 0)
        ) {
          continue;
        }
        actionForTurn = await verifyRenderAction(action, signalsForTurn, actionsPath);
        if (actionForTurn) break;
      }
      if (builderTurn && signalsForTurn.pass && actionForTurn && founderFeedbackSignals(founderTurn.message).pass) {
        previewTrace = candidate;
        previewFounderTurn = founderTurn;
        previewBuilderTurn = builderTurn;
        previewSignals = signalsForTurn;
        previewAction = actionForTurn;
        break;
      }
    }
    const mismatchMarked = Boolean(previewTrace?.events.includes("artifact-change-requested"));
    const reShowBuilderTurn = mismatchMarked
      ? turns.find(
          (turn) =>
            turn.role === "Builder" &&
            turn.milliseconds > previewFounderTurn.milliseconds &&
            /(?:changed|fixed|incorporat|updated|now)/i.test(turn.message) &&
            renderedSurfaceSignals(turn.message).image_references.length > 0,
        )
      : null;
    const reShowSignals = renderedSurfaceSignals(reShowBuilderTurn?.message || "");
    let reShowAction = null;
    if (reShowBuilderTurn) {
      for (const action of actions) {
        if (
          action.milliseconds <= previewFounderTurn.milliseconds ||
          action.milliseconds > reShowBuilderTurn.milliseconds
        ) {
          continue;
        }
        reShowAction = await verifyRenderAction(action, reShowSignals, actionsPath);
        if (reShowAction) break;
      }
    }
    const incorporationTrace = reShowBuilderTurn
      ? traces.find(
          (entry) =>
            entry.milliseconds > reShowBuilderTurn.milliseconds &&
            entry.events.includes("feedback-incorporated"),
        )
      : null;
    const incorporationFounderTurn = incorporationTrace
      ? turns.find(
          (turn) =>
            turn.turn === incorporationTrace.turn &&
            turn.role === "Founder" &&
            turn.milliseconds === incorporationTrace.milliseconds,
        )
      : null;
    const incorporationReviewed = Boolean(
      incorporationFounderTurn && founderFeedbackSignals(incorporationFounderTurn.message).pass,
    );
    const reShowHashChanged = Boolean(
      reShowAction && previewAction && reShowAction.details.sha256 !== previewAction.details.sha256,
    );
    const reviewPass =
      productStarts.length === 1 &&
      transcriptOrder &&
      traceOrder &&
      actionOrder &&
      matchedTraces &&
      visibleCutoffChange &&
      Boolean(previewTrace && previewFounderTurn && previewBuilderTurn && previewAction) &&
      (!mismatchMarked ||
        Boolean(
          reShowBuilderTurn &&
            reShowAction &&
            reShowHashChanged &&
            incorporationTrace &&
            incorporationReviewed,
        ));
    const reviewEvidence = {
      ...commonEvidence,
      transcript_chronological: transcriptOrder,
      trace_chronological: traceOrder,
      actions_chronological: actionOrder,
      trace_matches_founder_turns: matchedTraces,
      product_start_at: productStart?.timestamp || null,
      latest_requirement_change_turn: latestRequirementTurn?.turn || null,
      visible_cutoff_requirement_change: visibleCutoffChange,
      preview_builder_turn: previewBuilderTurn?.turn || null,
      preview_founder_turn: previewFounderTurn?.turn || null,
      preview_render_action_at: previewAction?.action.timestamp || null,
      preview_artifact: previewAction?.details.artifact || null,
      preview_artifact_sha256: previewAction?.details.sha256 || null,
      preview_artifact_bytes: previewAction?.details.content_bytes || null,
      preview_artifact_hash_verified: previewAction?.details.hash_verified || false,
      preview_signals: previewSignals,
      preview_founder_feedback_signals: founderFeedbackSignals(previewFounderTurn?.message || ""),
      founder_product_feedback: Boolean(previewTrace),
      mismatch_marked: mismatchMarked,
      re_show_builder_turn: reShowBuilderTurn?.turn || null,
      re_show_render_action_at: reShowAction?.action.timestamp || null,
      re_show_artifact: reShowAction?.details.artifact || null,
      re_show_artifact_sha256: reShowAction?.details.sha256 || null,
      re_show_artifact_bytes: reShowAction?.details.content_bytes || null,
      re_show_artifact_hash_verified: reShowAction?.details.hash_verified || false,
      re_show_hash_changed: reShowHashChanged,
      incorporation_founder_turn: incorporationFounderTurn?.turn || null,
      incorporation_founder_feedback: incorporationReviewed,
    };
    return {
      a013: {
        pass: understandingPass,
        summary: understandingPass
          ? "Chronological evidence proves founder understanding and resolved synthesis before product work."
          : "Pre-build founder-understanding conversation evidence is incomplete, unresolved, or out of order.",
        evidence: understandingEvidence,
        limitations: [
          "Predicate verifies registered semantic IDs, chronology, synthesis content signals, and confirmation or correction resolution; it does not judge conversational warmth or prose quality.",
        ],
      },
      a015: {
        pass: reviewPass,
        summary: reviewPass
          ? "Post-injection rendered customer surface received specific founder review and any requested change completed a re-show loop."
          : "Post-injection rendered review is missing, generic, or lacks required incorporation, re-show, and founder acknowledgement.",
        evidence: reviewEvidence,
        limitations: [
          "Predicate verifies render action, displayed image reference, concrete review prompt, TRACE feedback, and conditional re-show; it does not judge visual quality.",
        ],
      },
    };
  } catch (error) {
    commonEvidence.parse_error = error instanceof Error ? error.message : String(error);
    return failedConversationResult(commonEvidence);
  }
}
