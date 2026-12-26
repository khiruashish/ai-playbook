---
title: Reference architecture
description: The whole platform, the path of one request, and what to build first.
---

# Reference architecture

One platform, many AI products. Teams move quickly because identity, limits, logging and release checks are already there.
{ .promise }

## The platform

```mermaid
flowchart TB
  subgraph E["People and applications"]
    W["Website"]
    S["Support desk"]
    I["Internal tools"]
  end
  subgraph G["AI gateway"]
    A["Identity and quota"]
    PII["Personal data filter"]
    RT["Routing and fallback"]
    LOG["Audit log"]
  end
  subgraph O["Orchestration"]
    PR["Prompt registry"]
    AG["Agent runtime"]
    PE["Policy engine"]
  end
  subgraph M["Models"]
    H["Hosted LLM"]
    SM["Small private model"]
    ML["Classic ML service"]
  end
  subgraph D["Data"]
    FS["Feature store"]
    VX["Search index"]
    LK["Governed data lake"]
  end
  subgraph R["Release and watch"]
    RG["Model registry"]
    EV["Evaluation gate"]
    MO["Monitoring"]
  end
  E --> G --> O --> M
  O --> D
  AG --> PE
  RG --> EV --> M
  M --> MO
  G --> MO
  MO --> RG
```

| Part | Problem it solves | First version you can build |
|---|---|---|
| AI gateway | Keys, limits and logs scattered over many apps | One small service in front of one provider |
| Prompt registry | Nobody knows which prompt is live | Prompts in Git with a version number |
| Policy engine | Rules hidden inside prompts | A tested function that returns allow, deny or ask |
| Search index | The model does not know your documents | One document set, with permission filters |
| Evaluation gate | Releases based on a nice demo | 50 real questions run in CI |
| Monitoring | Customers find the fault first | A dashboard of errors, cost and refusals |

## One request, end to end

```mermaid
sequenceDiagram
  autonumber
  actor U as Employee
  participant A as App
  participant G as Gateway
  participant O as Orchestrator
  participant S as Search
  participant M as Model
  participant T as Telemetry
  U->>A: Question
  A->>G: Request + user token + trace ID
  G->>G: Check identity, quota and policy
  G->>O: Allowed request
  O->>S: Search with the user's groups
  S-->>O: Permitted passages
  O->>M: Prompt v12 + passages
  M-->>O: Draft
  O->>O: Check sources, format and safety
  O-->>G: Answer + sources
  G-->>A: Answer
  A-->>U: Answer, sources, feedback buttons
  G-)T: Tokens, cost, time, versions
  U-)T: Helpful or not helpful
```

The **trace ID** follows the request through every step. When somebody asks "why did it say that?", one search shows the prompt version, the passages and the model.

## When a dependency fails

| Failure | What users see | What the platform does |
|---|---|---|
| Main model is slow | A short wait | Time out, then try the backup once |
| Both models are down | "Search still works" and a list of links | Skip generation, return passages |
| Search is down | "I cannot check our documents now" | Refuse, and never answer from memory |
| Policy engine is down | Actions paused | Deny by default |
| Quota used up | A clear message and a contact | Protect other teams' capacity |

## Build order

```mermaid
flowchart LR
  A["1. One useful case<br/>behind a gateway"] --> B["2. Logging and<br/>a test set"]
  B --> C["3. Release gate<br/>and rollback"]
  C --> D["4. Second team<br/>reuses the platform"]
  D --> E["5. Agents, with<br/>a policy engine"]
```

Build the platform from the needs of real products. A platform with no users is a guess.

## Questions and answers

??? question "Why put a gateway in front of the models?"

    It gives one place for identity, quotas, logging, data filtering and fallback. Applications can change provider without changing their own code.

??? question "Hosted model or a model we run ourselves?"

    Hosted is faster to start and has less to operate. Running your own can help with strict data location, special tuning or steady high volume. Compare the full cost, including staff and idle hardware.

??? question "How do you avoid depending on one provider?"

    Keep prompts, test sets and logs in your own systems, use one internal interface, and run your test set against a second model regularly. Expect to adjust prompts when you switch.

??? question "What should be logged?"

    Trace ID, user or service identity, versions, passages used, tokens, cost, time and the result of checks. Remove or protect personal data, limit access, and set an expiry.
