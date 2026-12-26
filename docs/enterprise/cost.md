---
title: Cost and capacity
description: Estimate, watch and reduce the running cost of AI systems.
---

# Cost and capacity

A pilot costs pocket money. The same design at full traffic may not.
{ .promise }

## Where the money goes

```mermaid
flowchart LR
  R["Requests per day"] --> X["×"]
  T["Tokens in and out"] --> X
  P["Price per token"] --> X
  X --> M["Model cost"]
  M --> TOT["Monthly total"]
  S["Search, storage,<br/>logging"] --> TOT
  H["Human review time"] --> TOT
  N["Agent steps<br/>multiply requests"] -.-> R
```

## Estimate it

The prices below are **made-up round numbers** to show the method. Replace them with your provider's current price list.

```python title="labs/cost.py"
--8<-- "labs/cost.py"
```

```text title="Output"
--8<-- "labs/output/cost.txt"
```

## Send each request to the right place

```mermaid
sequenceDiagram
  autonumber
  participant A as App
  participant G as Gateway
  participant K as Cache
  participant S as Small model
  participant L as Large model
  A->>G: Question
  G->>K: Asked before, same permissions?
  alt Found and still fresh
    K-->>A: Saved answer
  else New question
    G->>S: Try the small model
    S-->>G: Answer + check result
    alt The check passes
      G-->>A: Small model answer
    else It fails
      G->>L: Send to the large model
      L-->>A: Large model answer
    end
  end
```

| Lever | Why it helps | Watch out for |
|---|---|---|
| Send fewer tokens | You pay for each one, on each request | Cutting facts the answer needs |
| Route easy work to a small model | Many requests are simple | Quality on the hard ones |
| Cache | A repeat costs almost nothing | Never share private answers between users |
| Limit agent steps | One task can become fifty calls | Stopping useful work too early |
| Batch non-urgent work | Often cheaper, smoother load | Delay |

## Before production

- [ ] The estimate includes peak traffic, retries and human review.
- [ ] Every team has a budget, an alert and a hard limit.
- [ ] Cost is reported per **useful result**, not only per request.
- [ ] A load test at twice the expected peak has passed.

## Questions and answers

??? question "Why measure cost per useful result?"

    A cheap model that fails half the time creates repeat requests and staff work. Cost per solved case shows the true price.

??? question "Why did the bill grow while traffic stayed flat?"

    Look for longer prompts, more passages, longer answers, retries or agents taking more steps. Compare tokens per request over time, by version.

??? question "How do you plan capacity for a self-run model?"

    Measure tokens per second on your real hardware with real prompt lengths, then size for peak load with spare room. Average load hides the queue at nine in the morning.
