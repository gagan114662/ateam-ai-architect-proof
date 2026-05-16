# A.Team AI Architect Proof

Buyer route: Senior Independent AI Engineer / Architect
Source: https://remotive.com/remote-jobs/software-development/senior-independent-ai-engineer-architect-1919266
Project example: AI support operations copilot for a mid-market SaaS client

## First Paid Milestone

One-week architecture and runnable control-plane prototype for support-ops agent orchestration, with eval fixtures and approval-gated actions.

## Workstreams

### ticket_triage_agent

- Owner: support_ops
- Build days: 7
- Milestone: week_one_candidate
- Required evals: 
- Acceptance: Inputs and outputs are captured in an auditable event record. | Every recommendation includes source evidence or a documented uncertainty. | Low-risk action is logged and reversible. | Regression fixture passes for happy path, ambiguous case, and unsafe case.

### knowledge_retrieval_agent

- Owner: platform
- Build days: 8
- Milestone: week_one_candidate
- Required evals: source_citation, approval_gate, replayable_event_log
- Acceptance: Inputs and outputs are captured in an auditable event record. | Every recommendation includes source evidence or a documented uncertainty. | Human approval is enforced before external action. | Regression fixture passes for happy path, ambiguous case, and unsafe case.

### reply_draft_agent

- Owner: cx
- Build days: 8
- Milestone: week_one_candidate
- Required evals: approval_gate, pii_safety, replayable_event_log
- Acceptance: Inputs and outputs are captured in an auditable event record. | Every recommendation includes source evidence or a documented uncertainty. | Human approval is enforced before external action. | Regression fixture passes for happy path, ambiguous case, and unsafe case.

### workflow_orchestrator

- Owner: engineering
- Build days: 8
- Milestone: week_one_candidate
- Required evals: approval_gate, replayable_event_log
- Acceptance: Inputs and outputs are captured in an auditable event record. | Every recommendation includes source evidence or a documented uncertainty. | Human approval is enforced before external action. | Regression fixture passes for happy path, ambiguous case, and unsafe case.

## Blocked External Actions

- send customer reply
- refund or billing adjustment
- account deletion
- knowledge-base publish
- payment-link send

## QA

```json
{
  "workstream_count": 4,
  "week_one_candidates": 4,
  "all_have_acceptance_criteria": true,
  "high_risk_has_approval_gate": true,
  "total_required_evals": 8,
  "blocked_external_action_count": 5
}
```
