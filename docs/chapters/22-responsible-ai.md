---
title: "Responsible AI"
description: "Explain the decision, protect the person, and know the rules that apply."
---

# Responsible AI
Explain the decision, protect the person, and know the rules that apply.
{ .promise }

<div class="stage" data-scene="glass"></div>

## The incident

Meridian offered customers a store credit card. Sam was refused and asked why. Support looked at the screen and read out the only thing on it: "Score 36." Nobody could say what the number meant, what Sam could change, or who could review it. **A decision about a person had no person behind it.**

## A decision that can be questioned

```mermaid
sequenceDiagram
  autonumber
  actor S as Sam
  participant A as Application page
  participant M as Scoring model
  participant X as Explanation
  actor R as Trained reviewer
  participant L as Decision record
  S->>A: Apply for credit
  A->>M: Only the data that is needed
  M-->>A: Score 36, needs 50
  A->>X: Why, and what would change it?
  X-->>A: Debt lowered it most
  A->>L: Input, model version, reasons
  A-->>S: "Not now. Debt was the main reason. Ask for a review here."
  S->>R: "That debt was paid last month"
  R->>L: Read the record, check the proof
  R->>A: Correct the data and decide again
  A-->>S: New decision, with the reason
```

The reviewer needs time, training and the power to **overrule** the system. Otherwise the review is only decoration.

## Explaining a model

| Method | Question it answers | Limit |
|---|---|---|
| A simple model | How is every answer made? | May be less accurate |
| Feature importance | What matters overall? | Says nothing about one person |
| SHAP values | What moved this prediction? | Shows the model's reasons, not real causes |
| Counterfactual | What change would flip it? | Some changes are impossible or unfair to ask for |
| Asking an LLM why | A readable story | The story may not match how it decided |

If a decision seriously affects someone, consider a model that is simple enough to read. The scene above is one: move the slider and watch each part.

## Protecting personal data

```mermaid
flowchart LR
  Q["We want to use<br/>personal data"] --> N{"Do we really<br/>need it?"}
  N -- No --> X["Do not collect it"]
  N -- Yes --> P["Have a legal reason,<br/>tell people,<br/>set an end date"]
  P --> W{"Must it leave<br/>the device?"}
  W -- No --> F["Federated learning:<br/>send updates, not data"]
  W -- Yes --> R["Remove names,<br/>limit access"]
  F --> D["Differential privacy:<br/>add careful noise"]
  R --> D
  D --> U["Use, log, delete"]
```

- **Differential privacy** adds measured noise, so a result looks almost the same with or without one person. The lab also shows its limit: ask 20,000 times and the average gives the number back. Real systems therefore limit the total, called the *privacy budget*.
- **Federated learning** trains on many phones or hospitals and shares only model updates. Updates can still leak details, so combine it with other protection.
- **Removing names is not enough.** A postcode, a birth date and a job can point to one person.

## The rules

!!! warning "This is a summary for learning, not legal advice"

    Laws change, and they differ by country. Ask a lawyer about your own case. Last checked in December 2026.

The **EU AI Act** sorts uses by risk. It can apply to companies outside the EU if their system is used there.

```mermaid
flowchart TB
  A["Your AI use"] --> P{"Banned practice?<br/>e.g. social scoring"}
  P -- Yes --> S["Stop. Not allowed"]
  P -- No --> H{"High risk?<br/>e.g. hiring, credit"}
  H -- Yes --> HR["Risk management,<br/>good data, records,<br/>human oversight"]
  H -- No --> T{"Does it talk to people<br/>or make realistic media?"}
  T -- Yes --> TR["Tell people<br/>it is AI"]
  T -- No --> M["Few specific duties,<br/>good practice applies"]
```

| From | What applies |
|---|---|
| 2 February 2025 | Bans on certain practices |
| 2 August 2025 | Duties for general-purpose AI models |
| 2 August 2026 | Most transparency duties |
| 2 December 2027 | High-risk uses such as hiring and credit scoring |
| 2 August 2028 | High-risk AI inside regulated products such as machinery |

The last two dates were **postponed in July 2026** by a change known as the Digital Omnibus. Older articles give earlier dates. See the summaries by [Gibson Dunn](https://www.gibsondunn.com/eu-ai-act-omnibus-agreement-postponed-high-risk-deadlines-and-other-key-changes/) and [Jones Walker](https://www.joneswalker.com/en/insights/blogs/ai-law-blog/yes-august-2-still-matters-the-eu-approved-a-high-risk-ai-delay-but-most-trans.html), and confirm in the official text.

Privacy law such as the GDPR applies as well, and so do ordinary rules on discrimination, consumers and copyright. For fairness between groups, see [chapter 16](16-mlops.md). For ready-made documents, use the [governance templates](../enterprise/templates.md).

## What this solves

| Problem | Without it | With it |
|---|---|---|
| "Computer says no" | A number and a shrug | Reasons, and what would change them |
| Wrong data | The mistake stays | A person can correct it |
| Published totals reveal people | Compare two reports to find Sam | Careful noise hides one person |
| Legal surprises | Found by a regulator | Risk level decided before building |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy`.

=== "Code"

    ```python title="labs/ch22.py"
    --8<-- "labs/ch22.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch22.txt"
    ```

## Before production

- [ ] The risk level of the use is written down before building starts.
- [ ] People are told when AI is used and how to reach a human.
- [ ] Reasons given to people are tested against what the model really does.
- [ ] Reviewers can overrule the system, and sometimes do.
- [ ] Each piece of personal data has a purpose and a deletion date.
- [ ] Results are compared across groups of people.
- [ ] A lawyer has reviewed uses that affect jobs, money, health or rights.

## Questions and answers

??? question "What is the difference between a global and a local explanation?"

    A global explanation describes the model overall, such as 'debt matters most'. A local one explains a single result, such as why Sam was refused.

??? question "What is a counterfactual explanation?"

    The smallest change that would alter the result. In the lab: with debt of 2.6 or less, the answer would be yes. It gives people something they can act on.

??? question "Can you trust an LLM's explanation of its own answer?"

    Not as proof. It is new text that sounds reasonable and may not match how the answer was made. Rely on records, sources and tests.

??? question "What does differential privacy promise?"

    That results change very little whether or not any one person is included. Less noise gives more accurate results and weaker privacy, so the balance is a decision to make on purpose.

??? question "Does federated learning make data fully private?"

    No. The raw data stays in place, but updates can reveal details. Add secure aggregation or differential privacy, and control who takes part.

??? question "Is a store credit score high risk under the EU AI Act?"

    Assessing a person's creditworthiness is on the Act's high-risk list, with an exception for detecting financial fraud. Confirm the details with a lawyer.

??? question "Is putting a human in the loop enough?"

    Only if that person has time, information, training and the power to say no. People tend to agree with the machine, so measure how often reviewers overrule it.

??? question "Who is responsible for the decision?"

    The organisation that uses the system, and people named inside it. 'The model decided' is not an answer.
