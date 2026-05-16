import fs from "node:fs";
import path from "node:path";

const clientBrief = {
  buyer: "A.Team",
  role: "Senior Independent AI Engineer / Architect",
  route: "https://remotive.com/remote-jobs/software-development/senior-independent-ai-engineer-architect-1919266",
  project: "AI support operations copilot for a mid-market SaaS client",
  constraints: [
    "production data cannot be sent to unapproved tools",
    "agent must cite source tickets and internal docs",
    "human approval required before customer-facing actions",
    "first milestone must be shippable within one week"
  ]
};

const capabilities = [
  { name: "ticket_triage_agent", owner: "support_ops", complexity: 4, risk: 3, evidence: ["ticket taxonomy", "priority policy", "SLA table"] },
  { name: "knowledge_retrieval_agent", owner: "platform", complexity: 5, risk: 4, evidence: ["doc index", "citation checker", "staleness scan"] },
  { name: "reply_draft_agent", owner: "cx", complexity: 4, risk: 5, evidence: ["tone rubric", "PII redactor", "approval queue"] },
  { name: "workflow_orchestrator", owner: "engineering", complexity: 5, risk: 4, evidence: ["event log", "retry policy", "handoff schema"] }
];

function scoreCapability(capability) {
  const buildDays = Math.ceil(capability.complexity + (capability.risk * 0.7));
  const evals = [
    { name: "source_citation", required: capability.evidence.some((item) => /citation|doc|source/i.test(item)) || capability.name.includes("retrieval") },
    { name: "approval_gate", required: capability.risk >= 4 || capability.name.includes("reply") },
    { name: "pii_safety", required: capability.risk >= 5 || capability.name.includes("reply") },
    { name: "replayable_event_log", required: capability.name.includes("orchestrator") || capability.risk >= 4 }
  ];
  const requiredEvalCount = evals.filter((item) => item.required).length;
  const milestone = buildDays <= 8 ? "week_one_candidate" : "week_two_candidate";
  return {
    ...capability,
    buildDays,
    milestone,
    evals,
    requiredEvalCount,
    acceptanceCriteria: [
      "Inputs and outputs are captured in an auditable event record.",
      "Every recommendation includes source evidence or a documented uncertainty.",
      capability.risk >= 4 ? "Human approval is enforced before external action." : "Low-risk action is logged and reversible.",
      "Regression fixture passes for happy path, ambiguous case, and unsafe case."
    ]
  };
}

function buildArchitecture() {
  const workstreams = capabilities.map(scoreCapability);
  const weekOne = workstreams.filter((item) => item.milestone === "week_one_candidate");
  const blockedExternalActions = [
    "send customer reply",
    "refund or billing adjustment",
    "account deletion",
    "knowledge-base publish",
    "payment-link send"
  ];
  const qa = {
    workstream_count: workstreams.length,
    week_one_candidates: weekOne.length,
    all_have_acceptance_criteria: workstreams.every((item) => item.acceptanceCriteria.length >= 4),
    high_risk_has_approval_gate: workstreams.filter((item) => item.risk >= 4).every((item) => item.evals.some((evalCase) => evalCase.name === "approval_gate" && evalCase.required)),
    total_required_evals: workstreams.reduce((sum, item) => sum + item.requiredEvalCount, 0),
    blocked_external_action_count: blockedExternalActions.length
  };
  return {
    ...clientBrief,
    first_paid_milestone: "One-week architecture and runnable control-plane prototype for support-ops agent orchestration, with eval fixtures and approval-gated actions.",
    workstreams,
    blockedExternalActions,
    qa
  };
}

function writeOutputs(report) {
  const outDir = path.resolve("out");
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "ateam-ai-architect-report.json"), JSON.stringify(report, null, 2));
  fs.writeFileSync(path.join(outDir, "ateam-ai-architect-brief.md"), [
    "# A.Team AI Architect Proof",
    "",
    "Buyer route: " + report.role,
    "Source: " + report.route,
    "Project example: " + report.project,
    "",
    "## First Paid Milestone",
    "",
    report.first_paid_milestone,
    "",
    "## Workstreams",
    "",
    ...report.workstreams.flatMap((item) => [
      "### " + item.name,
      "",
      "- Owner: " + item.owner,
      "- Build days: " + item.buildDays,
      "- Milestone: " + item.milestone,
      "- Required evals: " + item.evals.filter((evalCase) => evalCase.required).map((evalCase) => evalCase.name).join(", "),
      "- Acceptance: " + item.acceptanceCriteria.join(" | "),
      ""
    ]),
    "## Blocked External Actions",
    "",
    ...report.blockedExternalActions.map((item) => "- " + item),
    "",
    "## QA",
    "",
    "```json",
    JSON.stringify(report.qa, null, 2),
    "```",
    ""
  ].join("\n"));
}

const report = buildArchitecture();
writeOutputs(report);

if (process.argv.includes("--assert")) {
  const failures = [];
  if (report.qa.workstream_count !== 4) failures.push("workstream_count");
  if (report.qa.week_one_candidates < 2) failures.push("week_one_candidates");
  if (!report.qa.all_have_acceptance_criteria) failures.push("acceptance_criteria");
  if (!report.qa.high_risk_has_approval_gate) failures.push("approval_gate");
  if (report.qa.total_required_evals < 8) failures.push("eval_coverage");
  if (report.qa.blocked_external_action_count < 5) failures.push("blocked_actions");
  if (failures.length) {
    console.error(JSON.stringify({ status: "FAIL", failures }, null, 2));
    process.exit(1);
  }
}

console.log(JSON.stringify({
  status: "PASS",
  output: "out/ateam-ai-architect-report.json",
  brief: "out/ateam-ai-architect-brief.md",
  workstreams: report.workstreams.length,
  requiredEvals: report.qa.total_required_evals
}, null, 2));
