const decisionCues = [
  "decision",
  "decided",
  "agreed",
  "approved",
  "green light",
  "start with",
  "not now",
  "defer"
];

const riskCues = [
  "risk",
  "concern",
  "blocker",
  "blocked",
  "security",
  "compliance",
  "legal",
  "privacy",
  "procurement",
  "budget",
  "approval",
  "api",
  "documentation",
  "integration",
  "unclear"
];

const actionCues = [
  "i will",
  "i'll",
  "we will",
  "we need to",
  "can you",
  "could you",
  "please",
  "let's",
  "send",
  "share",
  "draft",
  "schedule",
  "confirm",
  "introduce",
  "provide",
  "route",
  "follow up",
  "next step"
];

const outcomeCues = [
  "business outcome",
  "success metrics",
  "measure",
  "reduce",
  "increase",
  "faster",
  "time saved",
  "accuracy",
  "revenue",
  "audit trail",
  "justify"
];

const dueCues = [
  { label: "today", pattern: /\btoday\b/i, urgency: 3 },
  { label: "tomorrow", pattern: /\btomorrow\b/i, urgency: 3 },
  { label: "by Friday", pattern: /\bby friday\b/i, urgency: 2 },
  { label: "this week", pattern: /\bthis week\b/i, urgency: 2 },
  { label: "next week", pattern: /\bnext week\b/i, urgency: 1 },
  { label: "before next call", pattern: /\bbefore (our )?next call\b/i, urgency: 2 },
  { label: "this quarter", pattern: /\bthis quarter\b/i, urgency: 1 }
];

const routingRules = [
  {
    lane: "Technical owner",
    cues: ["api", "security", "architecture", "integration", "data", "documentation", "legal", "compliance"],
    fallback: "Technical lead"
  },
  {
    lane: "Sales / account",
    cues: ["questionnaire", "introduce", "account executive", "commercial", "procurement"],
    fallback: "Account team"
  },
  {
    lane: "Customer owner",
    cues: ["business case", "pilot owner", "success metrics", "confirm", "customer support", "operations"],
    fallback: "Customer sponsor"
  },
  {
    lane: "Builder",
    cues: ["scope", "draft", "prototype", "pilot brief", "workflow map", "architecture"],
    fallback: "Solution builder"
  }
];

const stopWords = new Set([
  "about",
  "after",
  "again",
  "against",
  "also",
  "anything",
  "before",
  "being",
  "business",
  "customer",
  "customers",
  "first",
  "from",
  "have",
  "into",
  "main",
  "manual",
  "next",
  "notes",
  "owner",
  "pilot",
  "right",
  "send",
  "should",
  "start",
  "status",
  "that",
  "their",
  "there",
  "thing",
  "this",
  "today",
  "until",
  "want",
  "where",
  "with",
  "workflow",
  "would"
]);

export function analyzeTranscript(input) {
  const transcript = normalizeTranscript(input?.transcript || input || "");
  const metadata = extractMetadata(transcript, input);
  const turns = parseTurns(transcript);
  const lines = turns.length ? turns : transcriptToFallbackTurns(transcript);
  const stakeholders = extractStakeholders(lines);
  const decisions = extractDecisions(lines);
  const risks = extractRisks(lines);
  const actions = extractActions(lines);
  const outcomes = extractOutcomes(lines);
  const keywords = extractKeywords(transcript);
  const routes = routeActions(actions);
  const score = scoreBrief({ decisions, risks, actions, outcomes, stakeholders });
  const nextSteps = buildNextSteps(actions, risks, decisions);
  const crmNotes = buildCrmNotes({ metadata, stakeholders, outcomes, decisions, risks, actions, keywords });
  const emails = buildEmailDrafts({ metadata, stakeholders, outcomes, decisions, risks, actions, nextSteps });

  return {
    account: metadata.account,
    title: metadata.title,
    callType: metadata.callType,
    generatedAt: new Date().toISOString(),
    summary: buildSummary({ metadata, outcomes, decisions, risks, actions }),
    score,
    stakeholders,
    decisions,
    risks,
    nextSteps,
    actions,
    routes,
    crmNotes,
    emailDrafts: emails,
    keywords
  };
}

export function toMarkdownBrief(brief) {
  const actionLines = brief.actions.map((action) => {
    return `- [ ] ${action.task} | Owner: ${action.owner} | Due: ${action.due} | Lane: ${action.lane}`;
  });

  const riskLines = brief.risks.map((risk) => `- ${risk.text} (${risk.severity})`);
  const decisionLines = brief.decisions.map((decision) => `- ${decision.text}`);
  const nextStepLines = brief.nextSteps.map((step) => `- ${step}`);
  const stakeholderLines = brief.stakeholders.map((person) => {
    return `- ${person.name}${person.role ? `, ${person.role}` : ""}`;
  });

  return `# Call To Action Brief: ${brief.account}

## Snapshot

${brief.summary}

Score: ${brief.score}/100

## Decisions

${decisionLines.join("\n") || "- No explicit decisions found."}

## Risks

${riskLines.join("\n") || "- No explicit risks found."}

## Owner / Action Routing

${actionLines.join("\n") || "- No explicit actions found."}

## Next Steps

${nextStepLines.join("\n") || "- Confirm next step with customer."}

## Stakeholders

${stakeholderLines.join("\n") || "- No named stakeholders found."}

## CRM Notes

${brief.crmNotes}

## Client Email Draft

${brief.emailDrafts.client}

## Internal Recap Draft

${brief.emailDrafts.internal}
`;
}

export function toCrmJson(brief) {
  return {
    account: brief.account,
    callType: brief.callType,
    score: brief.score,
    summary: brief.summary,
    stakeholders: brief.stakeholders,
    decisions: brief.decisions.map((decision) => decision.text),
    risks: brief.risks.map((risk) => ({
      text: risk.text,
      severity: risk.severity,
      owner: risk.owner
    })),
    actions: brief.actions.map((action) => ({
      task: action.task,
      owner: action.owner,
      due: action.due,
      lane: action.lane,
      confidence: action.confidence
    })),
    nextSteps: brief.nextSteps,
    crmNotes: brief.crmNotes
  };
}

export function toActionCsv(brief) {
  const rows = [["Account", "Task", "Owner", "Due", "Lane", "Confidence"]];
  brief.actions.forEach((action) => {
    rows.push([brief.account, action.task, action.owner, action.due, action.lane, action.confidence]);
  });
  return rows.map((row) => row.map(csvCell).join(",")).join("\n");
}

function normalizeTranscript(value) {
  return String(value || "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractMetadata(transcript, input = {}) {
  const account = input.account || matchField(transcript, "Account") || "Unknown account";
  const callType = input.type || input.callType || matchField(transcript, "Call type") || "Discovery call";
  const title = input.title || `${account} ${callType}`;
  return { account, callType, title };
}

function matchField(text, field) {
  const escaped = field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = text.match(new RegExp(`^${escaped}:\\s*(.+)$`, "im"));
  return match ? match[1].trim() : "";
}

function parseTurns(transcript) {
  const headerFields = new Set(["account", "call type", "date", "title"]);
  return transcript
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^([^:]{2,80}):\s*(.+)$/);
      if (!match) return null;
      const speakerParts = match[1].split(",").map((part) => part.trim());
      if (headerFields.has(speakerParts[0].toLowerCase())) return null;
      return {
        speaker: speakerParts[0],
        role: speakerParts.slice(1).join(", "),
        text: cleanSentence(match[2])
      };
    })
    .filter(Boolean);
}

function transcriptToFallbackTurns(transcript) {
  return transcript
    .split(/[.!?]\s+/)
    .map((sentence) => cleanSentence(sentence))
    .filter(Boolean)
    .map((text) => ({ speaker: "Unknown", role: "", text }));
}

function extractStakeholders(lines) {
  const seen = new Map();
  lines.forEach((line) => {
    if (!line.speaker || line.speaker === "Unknown") return;
    const current = seen.get(line.speaker) || { name: line.speaker, role: "", mentions: 0 };
    current.role = current.role || line.role;
    current.mentions += 1;
    seen.set(line.speaker, current);
  });
  return [...seen.values()].sort((a, b) => b.mentions - a.mentions);
}

function extractDecisions(lines) {
  return lines
    .filter((line) => hasCue(line.text, decisionCues))
    .map((line) => ({
      text: cleanDecisionText(line.text),
      owner: line.speaker,
      source: line.speaker
    }))
    .slice(0, 8);
}

function extractRisks(lines) {
  return lines
    .filter((line) => isRiskLine(line.text))
    .map((line) => ({
      text: line.text,
      owner: inferRiskOwner(line),
      severity: inferRiskSeverity(line.text),
      source: line.speaker
    }))
    .slice(0, 8);
}

function extractActions(lines) {
  const actions = lines
    .filter((line) => hasCue(line.text, actionCues))
    .flatMap((line) => splitActionCandidates(line).map((candidate) => ({ ...line, text: candidate })))
    .map((line) => {
      const task = cleanActionText(line.text);
      return {
        task,
        owner: inferActionOwner(line),
        due: inferDue(line.text).label,
        urgency: inferDue(line.text).urgency,
        lane: inferLane(task),
        confidence: inferActionConfidence(line.text),
        source: line.speaker
      };
    })
    .filter((action) => action.task.length > 12);

  return dedupeBy(actions, (action) => `${action.owner}:${action.task.toLowerCase()}`)
    .sort((a, b) => b.urgency - a.urgency)
    .slice(0, 10);
}

function splitActionCandidates(line) {
  const text = cleanSentence(line.text);
  if (!/^next step:/i.test(text)) return [text];
  return text
    .replace(/^next step:\s*/i, "")
    .split(/,\s+and\s+|,\s+| and (?=[A-Z][a-z]+\s|I\s)/)
    .map((item) => cleanSentence(item))
    .filter(Boolean);
}

function extractOutcomes(lines) {
  return lines
    .filter((line) => hasCue(line.text, outcomeCues))
    .map((line) => cleanOutcomeText(line.text))
    .slice(0, 5);
}

function extractKeywords(transcript) {
  const counts = new Map();
  const words = transcript.toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [];
  words.forEach((word) => {
    if (stopWords.has(word)) return;
    counts.set(word, (counts.get(word) || 0) + 1);
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);
}

function routeActions(actions) {
  const lanes = {};
  routingRules.forEach((rule) => {
    lanes[rule.lane] = [];
  });
  actions.forEach((action) => {
    const lane = lanes[action.lane] ? action.lane : "Builder";
    lanes[lane].push(action);
  });
  return Object.entries(lanes).map(([lane, laneActions]) => ({ lane, actions: laneActions }));
}

function scoreBrief({ decisions, risks, actions, outcomes, stakeholders }) {
  let score = 35;
  score += Math.min(decisions.length * 9, 24);
  score += Math.min(actions.length * 7, 28);
  score += Math.min(outcomes.length * 6, 18);
  score += Math.min(stakeholders.length * 3, 12);
  if (risks.length) score += 8;
  if (actions.some((action) => action.due === "today" || action.due === "tomorrow")) score += 8;
  return Math.max(0, Math.min(100, score));
}

function buildSummary({ metadata, outcomes, decisions, risks, actions }) {
  const outcome = outcomes[0] || "The call needs a clearer measurable business outcome.";
  const decision = decisions[0]?.text || "No explicit decision was captured.";
  const risk = risks[0]?.text || "No blocking risk was captured.";
  const action = actions[0] ? `${actions[0].owner} owns the next action: ${actions[0].task}` : "Next owner is not yet assigned.";

  return `${metadata.account} call type: ${metadata.callType}. ${outcome} Decision: ${decision} Main risk: ${risk} ${ensurePeriod(action)}`;
}

function isRiskLine(text) {
  const lower = text.toLowerCase();
  if (["risk", "concern", "blocker", "blocked"].some((cue) => lower.includes(cue))) return true;
  if (lower.includes("questionnaire")) return false;
  const constraintCue = ["security", "compliance", "legal", "privacy", "api", "documentation", "integration", "approval"].some((cue) =>
    lower.includes(cue)
  );
  const blockerCue = ["review", "signs off", "not well documented", "cannot", "can't", "slow", "may need", "until"].some((cue) =>
    lower.includes(cue)
  );
  return constraintCue && blockerCue;
}

function buildNextSteps(actions, risks, decisions) {
  const directActions = actions.slice(0, 4).map((action) => `${action.owner}: ${action.task}`);
  const riskStep = risks[0] ? `Resolve risk: ${risks[0].text}` : "";
  const decisionStep = decisions[0] ? `Anchor work around decision: ${decisions[0].text}` : "";
  return [...directActions, riskStep, decisionStep].filter(Boolean).slice(0, 6);
}

function buildCrmNotes({ metadata, stakeholders, outcomes, decisions, risks, actions, keywords }) {
  const sponsor = stakeholders.find((person) => !/riley/i.test(person.name)) || stakeholders[0];
  const sections = [
    `Account: ${metadata.account}`,
    `Call type: ${metadata.callType}`,
    `Primary sponsor: ${sponsor ? `${sponsor.name}${sponsor.role ? `, ${sponsor.role}` : ""}` : "Unknown"}`,
    `Business outcome: ${outcomes[0] || "Clarify measurable outcome on next call."}`,
    `Decision: ${decisions[0]?.text || "No explicit decision captured."}`,
    `Risk: ${risks[0]?.text || "No explicit risk captured."}`,
    `Next action: ${actions[0] ? `${actions[0].owner} - ${actions[0].task}` : "Confirm owner and next action."}`,
    `Keywords: ${keywords.join(", ") || "none"}`
  ];
  return sections.join("\n");
}

function buildEmailDrafts({ metadata, outcomes, decisions, risks, actions, nextSteps }) {
  const clientActions = actions.slice(0, 4).map((action) => `- ${action.owner}: ${action.task} (${action.due})`).join("\n");
  const riskLine = risks[0] ? `\nOpen risk to watch: ${risks[0].text}\n` : "";
  const decisionLine = decisions[0]?.text || "We should confirm the exact pilot decision in writing.";
  const outcomeLine = outcomes[0] || "The target outcome should be confirmed before implementation.";

  return {
    client: `Subject: ${metadata.account} pilot next steps

Hi team,

Thanks for the call today. My read is that the immediate path is:

${decisionLine}

Target outcome:
${outcomeLine}
${riskLine}
Next actions:
${clientActions || "- Confirm owner, scope, and timing."}

I will keep the first pass focused on a small proof we can validate quickly.

Best,
Riley`,
    internal: `Subject: Internal recap - ${metadata.account}

Snapshot:
${nextSteps.slice(0, 3).map((step) => `- ${step}`).join("\n") || "- Needs follow-up scoping."}

CRM note:
${metadata.account} is ${withArticle(metadata.callType)} opportunity with ${actions.length} captured action(s), ${decisions.length} decision(s), and ${risks.length} risk(s).`
  };
}

function withArticle(phrase) {
  const clean = String(phrase || "discovery").trim();
  const article = /^[aeiou]/i.test(clean) ? "an" : "a";
  return `${article} ${clean}`;
}

function ensurePeriod(text) {
  return /[.!?]$/.test(text) ? text : `${text}.`;
}

function hasCue(text, cues) {
  const lower = text.toLowerCase();
  return cues.some((cue) => lower.includes(cue));
}

function cleanSentence(text) {
  return String(text || "").replace(/\s+/g, " ").trim();
}

function cleanDecisionText(text) {
  return cleanSentence(text).replace(/^decision\s*(for today)?:\s*/i, "");
}

function cleanActionText(text) {
  return cleanSentence(text)
    .replace(/^next step:\s*/i, "")
    .replace(/^please\s+/i, "")
    .replace(/^let's\s+/i, "Let's ");
}

function cleanOutcomeText(text) {
  const cleaned = cleanSentence(text)
    .replace(/^so the business outcome is\s*/i, "")
    .replace(/^the business outcome is\s*/i, "")
    .replace(/\s+is that right\??$/i, "")
    .replace(/\.$/, "");
  return `${cleaned.charAt(0).toUpperCase()}${cleaned.slice(1)}.`;
}

function inferActionOwner(line) {
  const text = line.text.toLowerCase();
  if (text.includes("i will") || text.includes("i'll")) return line.speaker;
  if (/^i\s+\w+/.test(text)) return line.speaker;
  const namedOwner = line.text.match(/\b([A-Z][a-z]+)\s+(sends|send|confirms|confirm|drafts|draft|provides|provide|introduces|introduce)\b/);
  if (namedOwner) return namedOwner[1];
  const pilotOwner = line.text.match(/\bowner (on our side )?is ([A-Z][a-z]+)\b/);
  if (pilotOwner) return pilotOwner[2];
  return line.speaker || "Unassigned";
}

function inferRiskOwner(line) {
  const lower = line.text.toLowerCase();
  if (lower.includes("security") || lower.includes("api") || lower.includes("integration") || lower.includes("documentation")) {
    return "Technical owner";
  }
  if (lower.includes("legal") || lower.includes("compliance") || lower.includes("privacy")) {
    return "Security / legal";
  }
  if (lower.includes("budget") || lower.includes("procurement")) {
    return "Business sponsor";
  }
  return line.speaker || "Unassigned";
}

function inferRiskSeverity(text) {
  const lower = text.toLowerCase();
  if (["blocked", "blocker", "legal", "compliance", "security", "privacy"].some((cue) => lower.includes(cue))) {
    return "high";
  }
  if (["api", "documentation", "approval", "slow", "budget"].some((cue) => lower.includes(cue))) {
    return "medium";
  }
  return "low";
}

function inferDue(text) {
  return dueCues.find((cue) => cue.pattern.test(text)) || { label: "unassigned", urgency: 0 };
}

function inferLane(text) {
  const lower = text.toLowerCase();
  const rule = routingRules.find((entry) => entry.cues.some((cue) => lower.includes(cue)));
  return rule ? rule.lane : "Builder";
}

function inferActionConfidence(text) {
  const lower = text.toLowerCase();
  if (lower.includes("i will") || lower.includes("i'll") || lower.includes("agreed")) return "high";
  if (lower.includes("please") || lower.includes("can you") || lower.includes("next step")) return "medium";
  return "low";
}

function dedupeBy(items, getKey) {
  const seen = new Set();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replace(/"/g, '""')}"`;
}
