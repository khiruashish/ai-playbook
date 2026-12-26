---
title: Governance templates
description: A model card, risk levels, a release gate and a decision record to copy.
---

# Governance templates

Short documents that answer the questions an auditor, a new colleague or a worried customer will ask.
{ .promise }

## The approval path

```mermaid
sequenceDiagram
  autonumber
  actor T as Product team
  participant R as Risk form
  actor V as Reviewers
  participant G as Release gate
  participant C as AI register
  T->>R: Purpose, users, data and worst outcome
  R-->>T: Risk level
  alt Low risk
    T->>G: Run the standard checks
  else Medium or high risk
    T->>V: Privacy, security and legal review
    V-->>T: Conditions to meet
    T->>G: Checks + evidence for each condition
  end
  G->>C: Record owner, version and next review date
```

## Risk levels

| Level | Example | Needed before launch |
|---|---|---|
| Low | Drafting internal notes | Owner, standard checks |
| Medium | Customer support answers | Plus privacy and security review, human handover |
| High | Decisions about jobs, credit or health | Plus legal review, group testing, human decision, appeal route |
| Not allowed | Secret scoring of people | Do not build |

These levels are a starting point. Laws differ by country and by use, so confirm your duties with legal counsel.

## Release gate { #release-gate }

- [ ] The purpose, owner and users are named.
- [ ] Quality limits were agreed before testing, and are met.
- [ ] Results are acceptable for each group of users.
- [ ] Attack tests passed.
- [ ] Data use is approved and documented.
- [ ] Monitoring and alerts are live.
- [ ] Rollback and the stop switch have been tested.
- [ ] Users know it is AI and can reach a person.

## Model card

```markdown
# Model card: <name, version>
Owner:                 Date:                 Next review:
Purpose, in one sentence:
Not to be used for:
Training data: source, dates, known gaps:
Results: overall, by group, compared with the baseline:
Known failures, with examples:
Human oversight: who can overrule it, and how:
Limits that trigger rollback:
```

## Decision record

```markdown
# Decision <number>: <title>
Status: proposed | accepted | replaced
Context: what forces this choice?
Options considered, with cost and risk:
Decision:
What becomes easier, and what becomes harder:
Review this when:
```

## Questions and answers

??? question "Does governance slow teams down?"

    Late surprises slow teams down. Risk levels keep light work light, and tell high-risk teams early what evidence they will need.

??? question "Who should own an AI system?"

    A named person in the business area that benefits from it, supported by a technical owner. A committee can advise, but it cannot be paged at night.

??? question "When is a model card out of date?"

    When the model, data, purpose or users change, or when its review date passes. Make updating it part of the release gate.
