import { sampleTranscripts } from "../data/sample-transcripts.js";
import { analyzeTranscript, toActionCsv, toCrmJson, toMarkdownBrief } from "./parser.js";

const STORAGE_KEY = "call-to-action-brief-generator.state";

const elements = {
  accountInput: document.querySelector("#accountInput"),
  callTypeInput: document.querySelector("#callTypeInput"),
  transcriptInput: document.querySelector("#transcriptInput"),
  sampleSelect: document.querySelector("#sampleSelect"),
  loadSampleButton: document.querySelector("#loadSampleButton"),
  analyzeButton: document.querySelector("#analyzeButton"),
  scorePill: document.querySelector("#scorePill"),
  briefSummary: document.querySelector("#briefSummary"),
  decisionList: document.querySelector("#decisionList"),
  riskList: document.querySelector("#riskList"),
  routeBoard: document.querySelector("#routeBoard"),
  crmNotes: document.querySelector("#crmNotes"),
  emailDraft: document.querySelector("#emailDraft"),
  exportOutput: document.querySelector("#exportOutput"),
  copyCrmButton: document.querySelector("#copyCrmButton"),
  copyMarkdownButton: document.querySelector("#copyMarkdownButton"),
  copyJsonButton: document.querySelector("#copyJsonButton"),
  copyCsvButton: document.querySelector("#copyCsvButton"),
  metricScore: document.querySelector("#metricScore"),
  metricDecisions: document.querySelector("#metricDecisions"),
  metricRisks: document.querySelector("#metricRisks"),
  metricActions: document.querySelector("#metricActions")
};

let activeBrief = null;
let activeDraft = "client";

hydrateSampleSelect();
loadSavedState();
analyzeCurrentTranscript();

elements.loadSampleButton.addEventListener("click", () => {
  const sample = sampleTranscripts.find((entry) => entry.id === elements.sampleSelect.value) || sampleTranscripts[0];
  setTranscript(sample);
  analyzeCurrentTranscript();
});

elements.analyzeButton.addEventListener("click", analyzeCurrentTranscript);

elements.transcriptInput.addEventListener("input", saveState);
elements.accountInput.addEventListener("input", saveState);
elements.callTypeInput.addEventListener("input", saveState);

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    activeDraft = tab.dataset.draft;
    document.querySelectorAll(".tab").forEach((entry) => entry.classList.toggle("active", entry === tab));
    renderEmailDraft();
  });
});

elements.copyCrmButton.addEventListener("click", () => copyText(elements.crmNotes.textContent));
elements.copyMarkdownButton.addEventListener("click", () => {
  const text = toMarkdownBrief(activeBrief);
  elements.exportOutput.value = text;
  copyText(text);
});
elements.copyJsonButton.addEventListener("click", () => {
  const text = JSON.stringify(toCrmJson(activeBrief), null, 2);
  elements.exportOutput.value = text;
  copyText(text);
});
elements.copyCsvButton.addEventListener("click", () => {
  const text = toActionCsv(activeBrief);
  elements.exportOutput.value = text;
  copyText(text);
});

function hydrateSampleSelect() {
  elements.sampleSelect.innerHTML = sampleTranscripts
    .map((sample) => `<option value="${sample.id}">${sample.account}</option>`)
    .join("");
}

function loadSavedState() {
  const saved = readSavedState();
  if (saved?.transcript) {
    elements.accountInput.value = saved.account || "";
    elements.callTypeInput.value = saved.callType || "";
    elements.transcriptInput.value = saved.transcript;
    return;
  }
  setTranscript(sampleTranscripts[0]);
}

function readSavedState() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function saveState() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      account: elements.accountInput.value,
      callType: elements.callTypeInput.value,
      transcript: elements.transcriptInput.value
    })
  );
}

function setTranscript(sample) {
  elements.accountInput.value = sample.account;
  elements.callTypeInput.value = sample.type;
  elements.transcriptInput.value = sample.transcript;
  elements.sampleSelect.value = sample.id;
  saveState();
}

function analyzeCurrentTranscript() {
  activeBrief = analyzeTranscript({
    account: elements.accountInput.value,
    callType: elements.callTypeInput.value,
    transcript: elements.transcriptInput.value
  });
  render();
  saveState();
}

function render() {
  renderMetrics();
  renderSummary();
  renderDecisions();
  renderRisks();
  renderRoutes();
  renderOutputs();
}

function renderMetrics() {
  elements.metricScore.textContent = activeBrief.score;
  elements.metricDecisions.textContent = activeBrief.decisions.length;
  elements.metricRisks.textContent = activeBrief.risks.length;
  elements.metricActions.textContent = activeBrief.actions.length;
  elements.scorePill.textContent = `${activeBrief.score}/100`;
}

function renderSummary() {
  elements.briefSummary.innerHTML = `
    <p>${escapeHtml(activeBrief.summary)}</p>
    <div class="keyword-row">
      ${activeBrief.keywords.map((keyword) => `<span>${escapeHtml(keyword)}</span>`).join("")}
    </div>
  `;
}

function renderDecisions() {
  elements.decisionList.innerHTML = activeBrief.decisions.length
    ? activeBrief.decisions.map((decision) => infoCard(decision.text, decision.owner)).join("")
    : emptyState("No explicit decisions found.");
}

function renderRisks() {
  elements.riskList.innerHTML = activeBrief.risks.length
    ? activeBrief.risks
        .map((risk) => infoCard(risk.text, `${risk.severity} - ${risk.owner}`, `risk-${risk.severity}`))
        .join("")
    : emptyState("No explicit risks found.");
}

function renderRoutes() {
  elements.routeBoard.innerHTML = activeBrief.routes
    .map((route) => {
      const cards = route.actions.length
        ? route.actions.map((action) => actionCard(action)).join("")
        : `<div class="empty-route">No routed action.</div>`;
      return `
        <section class="route-column">
          <h3>${escapeHtml(route.lane)}</h3>
          ${cards}
        </section>
      `;
    })
    .join("");
}

function renderOutputs() {
  elements.crmNotes.textContent = activeBrief.crmNotes;
  renderEmailDraft();
  elements.exportOutput.value = toMarkdownBrief(activeBrief);
}

function renderEmailDraft() {
  if (!activeBrief) return;
  elements.emailDraft.textContent = activeBrief.emailDrafts[activeDraft];
}

function infoCard(text, meta, className = "") {
  return `
    <article class="info-card ${className}">
      <p>${escapeHtml(text)}</p>
      <span>${escapeHtml(meta)}</span>
    </article>
  `;
}

function actionCard(action) {
  return `
    <article class="action-card">
      <div>
        <strong>${escapeHtml(action.owner)}</strong>
        <span>${escapeHtml(action.due)}</span>
      </div>
      <p>${escapeHtml(action.task)}</p>
      <small>${escapeHtml(action.confidence)} confidence</small>
    </article>
  `;
}

function emptyState(message) {
  return `<div class="empty-state">${escapeHtml(message)}</div>`;
}

async function copyText(text) {
  elements.exportOutput.value = text;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    elements.exportOutput.select();
    document.execCommand("copy");
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
