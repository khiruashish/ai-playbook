---
title: Incident runbook
description: What to do when an AI system gives harmful, wrong or expensive results.
---

# Incident runbook

Make it safe first, and understand it second.
{ .promise }

## The first fifteen minutes

```mermaid
sequenceDiagram
  autonumber
  participant M as Monitoring or user
  actor E as On-call engineer
  actor L as Incident lead
  participant S as AI system
  actor O as Product owner
  M->>E: Alert or complaint with a trace ID
  E->>E: Confirm with one real example
  E->>L: Declare the incident and its level
  alt Harm or a data leak is possible
    L->>S: Use the stop switch
  else Quality has dropped
    L->>S: Roll back one version
  end
  S-->>E: Confirm the safe state
  L->>O: Who is affected, what we did, next update time
  E->>E: Save logs, prompts and versions
```

## Choose the first action

```mermaid
flowchart TD
  A{"Could people be harmed,<br/>or data exposed?"} -- Yes --> K["Stop the feature.<br/>Call security and legal"]
  A -- No --> B{"Did something change<br/>in the last 48 hours?"}
  B -- Yes --> R["Roll back model,<br/>prompt or index"]
  B -- No --> C{"Is cost or load<br/>far above normal?"}
  C -- Yes --> Q["Lower the quotas,<br/>block the source"]
  C -- No --> D["Check for drift and<br/>broken data feeds"]
```

| Level | Meaning | Response |
|---|---|---|
| 1 | Harm, data leak or money lost | Stop now, tell leaders and legal immediately |
| 2 | Many wrong answers, or a key feature down | Roll back, update every 30 minutes |
| 3 | Limited quality drop | Fix in working hours, add a test |

!!! tip "Practise it"
    Once a quarter, pick a quiet hour and switch the feature off on purpose. Time how long it takes. A stop switch nobody has tested is only a hope.

## Review template

```text
What happened, in two sentences:
Who was affected, and for how long:
How we found out:
What made it possible (system causes, not names):
What worked well:
Test added so that this cannot return unnoticed:
Actions, each with an owner and a date:
```

## Questions and answers

??? question "Roll back or fix forward?"

    Roll back when a recent change is the likely cause and the old version is safe. It is faster and better understood. Fix forward only when the old version is also harmful or cannot run.

??? question "What is different about AI incidents?"

    The system can be up and fast while its answers are wrong. You need quality signals, saved examples and versions of prompts, data and models as well as code.

??? question "What evidence should be saved?"

    Trace IDs, inputs, outputs, retrieved passages, versions and times. Protect it, because it may contain personal data.
