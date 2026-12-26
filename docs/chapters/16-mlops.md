---
title: "MLOps, safety and ethics"
description: "Launch day is the start of the work."
---

# MLOps, safety and ethics
Launch day is the start of the work.
{ .promise }

<div class="stage" data-scene="drift"></div>

## The incident

Meridian's spam filter shone at launch. Eight weeks later, real orders were vanishing into quarantine. Nobody had changed the code. The average email had gone from three links to five. The world moved, and the only thing being watched was whether the server was up.

## Catching drift and recovering

```mermaid
sequenceDiagram
  autonumber
  participant L as Live model v7
  participant W as Monitoring
  actor E as On-call engineer
  participant T as Training pipeline
  participant G as Release gate
  participant C as Canary (5%)
  L->>W: Inputs, predictions, later outcomes
  W->>W: Average links 3 to 5, up 67%
  W->>E: Alert with affected groups
  E->>E: Broken feed, or a real change?
  E->>L: Raise the threshold for now
  E->>T: Retrain with the last 8 weeks
  T->>G: Candidate v8
  G->>G: Accuracy, group gap, security checks
  G->>C: Release to 5% of traffic
  alt Better for 48 hours
    C->>L: v8 to everyone
  else Worse
    C->>L: Stay on v7
  end
```

Investigate before retraining. If the cause is a broken data feed, a new model would carefully learn the broken data.

## The production loop

```mermaid
flowchart LR
  D["Versioned data"] --> T["Train"]
  T --> E["Evaluate<br/>overall and by group"]
  E --> G{"Release gate"}
  G -- "limits missed" --> D
  G -- "approved" --> R["Registry"]
  R --> C["Canary"]
  C --> P["Production"]
  P --> M["Monitor system,<br/>inputs and results"]
  M -- "drift or errors" --> D
  P -- "one step back" --> R
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Slow decay | Customers notice first | Drift alerts |
| Bad release | Everyone is affected | A 5% canary and rollback |
| Hidden unfairness | 90% overall looks fine | 95% and 70% by group blocks it |
| "Which model decided this?" | Nobody can say | Data, code and model versions linked |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch16.py"
    --8<-- "labs/ch16.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch16.txt"
    ```

## Your capstone

Build one small system for one real person. Bring these to the review:

1. The problem, the user and the success measure, in three sentences.
2. The data source, the permission to use it and its known gaps.
3. A simple baseline, then a model that beats it on unseen data.
4. Results by group, with real mistakes.
5. A sequence diagram of a normal request **and** of a failure.
6. A completed [release gate](../enterprise/templates.md#release-gate).

**Go deeper:** [chapter 22](22-responsible-ai.md) covers explaining decisions, privacy and the EU AI Act.

## Before production

- [ ] Inputs, predictions and outcomes are monitored, as well as uptime.
- [ ] Rollback has been practised, not only written down.
- [ ] Release limits were set before testing.
- [ ] A named person can switch the system off.
- [ ] People can question a decision and reach a human.
- [ ] Legal and privacy reviews are recorded.

## Questions and answers

??? question "What is data drift, and how is it different from concept drift?"

    Data drift means the inputs change, such as emails with more links. Concept drift means the link between input and answer changes, such as spammers sending emails with no links. The second usually needs new labels to detect.

??? question "How do you detect drift when true answers arrive late?"

    Watch input distributions, prediction distributions, confidence and complaint rates. Label a small random sample each week as an early check.

??? question "What is a canary release?"

    Sending a small share of traffic to the new version, comparing it with the old one, and widening only if the results hold.

??? question "A model is 90% accurate. Is it fair?"

    You cannot tell from one number. In the lab, 90% overall hides 95% for one group and 70% for another. Compare groups, find the cause and decide with the people affected.

??? question "What must be versioned to reproduce a prediction?"

    The code, data, features, settings, model file, prompt if there is one, and package versions, plus the input that was used.

??? question "When should you retrain?"

    When monitoring shows a real loss of quality, or on a schedule if the world changes quickly. Every retrained model passes the same gate as a new one.

??? question "Who is responsible when an AI system causes harm?"

    People are. Name an owner before launch, record the decisions made, and give that owner the power to stop the system.
