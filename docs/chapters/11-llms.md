---
title: "Large language models and prompting"
description: "Use a brilliant text predictor without mistaking it for a source of truth."
---

# Large language models and prompting
Use a brilliant text predictor without mistaking it for a source of truth.
{ .promise }

<div class="stage" data-scene="tokens"></div>

## The incident

A customer asked Meridian's assistant about returns. "You have 60 days!" it said, warmly. The policy is 30. The model had never seen the policy, and it produced the most *likely* sentence. Likely is not the same as true.

## A production LLM call

```mermaid
sequenceDiagram
  autonumber
  actor U as Customer
  participant A as App
  participant G as AI gateway
  participant M as LLM
  participant V as Output checks
  U->>A: "How long do I have to return shoes?"
  A->>G: Prompt template v12 + question + user ID
  G->>G: Check quota, remove personal data, log
  G->>M: Send, with a timeout
  alt The model is slow or down
    M--xG: Timeout
    G->>M: Try the backup model once
  end
  M-->>G: Draft answer as JSON
  G->>V: Valid format? Source named? Safe?
  alt Checks pass
    V-->>A: Answer with its source
    A-->>U: "30 days, with a receipt"
  else Checks fail
    V-->>A: Refuse
    A-->>U: "Let me connect you to a colleague"
  end
```

The gateway is the important box. It gives every team one place for keys, limits, logging and fallback, so changing the model does not mean changing every app.

## A prompt is a product

```mermaid
flowchart LR
  W["Write: task, context,<br/>format, limits"] --> T["Run on a fixed<br/>set of questions"]
  T --> S{"Better than the<br/>live version?"}
  S -- No --> W
  S -- Yes --> R["Review and version it"]
  R --> C["Release to 5%"]
  C --> O["Watch quality, cost, speed"]
  O -- "add new failures" --> T
```

=== "Weak prompt"

    ```text
    Write about our sale.
    ```

=== "Strong prompt"

    ```text
    Task: write a message to past customers about our winter shoe sale.
    Context: shoes are 20% cheaper until Sunday. Customers bought from us before.
    Format: 60 words at most, friendly, one call to action.
    Limits: do not promise free delivery. If a fact is missing, ask me for it.
    ```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Invented facts | A confident wrong policy | Sources, checks and permission to say "I do not know" |
| Provider outage | Every feature fails together | Gateway fallback |
| Surprise bills | Found at the end of the month | Quotas per team and user |
| Prompt changes break things | Discovered by customers | Tested and versioned like code |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch11.py"
    --8<-- "labs/ch11.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch11.txt"
    ```

**Go deeper:** [chapter 17](17-context-engineering.md) shows how to choose what the model reads in a long chat.

## Before production

- [ ] Prompts are in version control and have a test set.
- [ ] Output is checked before another system uses it.
- [ ] Timeouts, one retry and a fallback are in place.
- [ ] Keys live in a secret store and never in the browser.
- [ ] The provider's data use, region and retention terms are approved.
- [ ] Users know they are talking to an AI and can reach a person.

## Questions and answers

??? question "Why do LLMs hallucinate?"

    They are trained to produce likely text, and a fluent false sentence can be likely. Reduce it by supplying sources, allowing "I do not know", checking the output and keeping people involved when stakes are high.

??? question "What does temperature do?"

    It changes how sharply the model prefers likely tokens. Low values are steadier, and high values are more varied. A low temperature does not make an answer true.

??? question "What belongs in a strong prompt?"

    The task, the context, the format and the limits. Add two or three examples when a style is easier to show than to describe.

??? question "What is a context window?"

    The amount of text the model can use at once, including the instructions and its own answer. More context costs more, and irrelevant text can lower quality.

??? question "How do you reduce LLM cost without losing quality?"

    Send less text, cache repeated parts, use a smaller model for easy requests, limit answer length, and measure quality after each change.

??? question "How do you test a prompt change?"

    Run the old and new versions on a fixed question set, score facts, format and safety, read the differences, then release to a small share of users.
