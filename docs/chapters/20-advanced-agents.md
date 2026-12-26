---
title: "Advanced agents"
description: "Several agents, one plan, and a check on every hand-over."
---

# Advanced agents
Several agents, one plan, and a check on every hand-over.
{ .promise }

<div class="stage" data-scene="team"></div>

## The incident

Meridian split its purchasing agent into a team: one to research, one to negotiate, one to order. On Friday night the ordering agent crashed after paying, restarted, and **paid again**. Meanwhile the researcher and the negotiator thanked each other for six hours. Each agent worked. The team did not.

## Do you need a team?

```mermaid
flowchart LR
  T["A task"] --> A{"Are the steps<br/>always the same?"}
  A -- Yes --> W["A fixed workflow"]
  A -- No --> B{"Can one agent with<br/>good tools do it?"}
  B -- Yes --> O["One agent<br/>Chapter 13"]
  B -- No --> C{"Why not?"}
  C -- "Too much to read" --> P["Helpers that read<br/>in parallel"]
  C -- "Different permissions" --> S["Specialists with<br/>separate access"]
  C -- "Needs a second opinion" --> K["A maker<br/>and a checker"]
```

More agents mean more cost, more waiting and more places to misunderstand. Add one only when it removes a real limit.

## A supervised team at work

```mermaid
sequenceDiagram
  autonumber
  actor B as Buyer
  participant S as Supervisor
  participant R as Researcher
  participant C as Checker
  participant O as Ordering agent
  participant T as Order system
  B->>S: "Order 200 boxes at the best price"
  S->>R: Goal, limits, expected format
  R-->>S: "Nordpack", no source
  S->>C: Does this meet the contract?
  C-->>S: No, the source is missing
  S->>R: Try again, include the quote
  R-->>S: "Nordpack", quote 118
  S->>C: Check again
  C-->>S: Pass
  S->>B: Approve 400 coins?
  B-->>S: Approved
  S->>O: Order, key PO-77
  O->>T: Place order PO-77
  Note over O,T: Crash, then restart
  O->>T: Place order PO-77
  T-->>O: Already done, nothing repeated
  O-->>S: Done
  S-->>B: Ordered once, with the full record
```

The key **PO-77** is the quiet hero. The order system remembers it, so the same order can arrive twice and still happen once.

## A hand-over is a contract

Agents should not chat freely. Each hand-over states the same things:

| Field | Example |
|---|---|
| Goal | Find the cheapest supplier of 200 gift boxes |
| Limits | Approved suppliers only, 5 searches, 2 minutes |
| Tools allowed | Read quotes, no ordering |
| Result format | Supplier, price, quote number |
| Done when | Three quotes compared |
| If stuck | Return what you have and say why |

## What a team remembers

```mermaid
flowchart LR
  W["Working memory:<br/>the current context"] --> C{"True, useful and<br/>allowed to keep?"}
  C -- No --> X["Forget it"]
  C -- Yes --> E["Events:<br/>what happened before"]
  C -- Yes --> F["Facts:<br/>what is true about us"]
  C -- Yes --> P["Procedures:<br/>how we do things"]
  E --> S["Find what helps<br/>the next task"]
  F --> S
  P --> S
  S --> N["Context of<br/>the next run"]
```

Working memory lasts for one run. Events, facts and procedures are kept outside the model. Check before saving: one false "fact" in memory can mislead every later run, and an attacker may try to plant one.

## Guardrails on both sides

| Where | Check | Example |
|---|---|---|
| Input | Is this request allowed here? | Refuse to share another customer's order |
| Tool call | Right agent, right limits? | The researcher cannot place orders |
| Tool result | Is it data or a hidden command? | Text from an email stays data |
| Output | Is it true, safe, in the right format? | Every price has a quote number |

Use plain code wherever a rule can be written down. Use a second model for judgement, and remember that it can be wrong too.

## Testing a team

Score the **result** and the **path**. An agent that gives the right answer after opening a file it should not touch has failed.

- **Outcome:** did the task succeed, compared with a known answer?
- **Path:** which tools, in what order, and was anything forbidden?
- **Effort:** steps, time and cost.
- **Steadiness:** run each task several times, and report the share that succeeds.

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Long tasks fail | Ten steps at 95% finish 60% of the time | Check and retry reaches 93% in the lab |
| Double payments | A restart repeats the action | A key makes the repeat harmless |
| Endless conversations | Agents talk all night | A supervisor, a contract and limits |
| Too much access | One agent holds every permission | Each specialist holds only its own |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch20.py"
    --8<-- "labs/ch20.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch20.txt"
    ```

## Before production

- [ ] One agent was tried first, and its limits are measured.
- [ ] Each hand-over has a goal, limits, a format and an end.
- [ ] Each agent has its own narrow permissions.
- [ ] Repeating any action that changes something is safe.
- [ ] Total steps, time and cost are limited for the whole team.
- [ ] One trace ID follows the task through every agent.
- [ ] New memories are checked, and can be listed and deleted.
- [ ] Tests cover forbidden paths as well as final answers.

## Questions and answers

??? question "When do several agents beat one?"

    When work can be read in parallel, when parts need different permissions, or when an independent check adds value. Otherwise one agent is simpler and cheaper.

??? question "What does a supervisor do?"

    It splits the goal, gives each specialist a clear task, checks results, handles failures and decides when to stop.

??? question "What is an idempotency key?"

    A unique name for one action, such as PO-77. If the same key arrives twice, the system returns the first result and does nothing new.

??? question "In the lab, how does checking lift success from 60% to 93%?"

    Each step is right 95% of the time. A checker notices 90% of the errors and one retry follows, so a step succeeds about 99.3% of the time. Ten such steps give about 93%. This assumes that steps are independent, which real ones may not be.

??? question "How do MCP and A2A differ?"

    MCP connects an agent to tools and data. A2A, the Agent2Agent protocol, lets agents from different makers find each other and pass tasks. They can work together, and neither replaces permissions.

??? question "Why is long-term memory a security risk?"

    A false or hostile note can affect every later run. Record where each memory came from, check before saving, separate users, and allow deletion.

??? question "How do you find the fault when a team fails?"

    Follow the trace. Find the first hand-over whose output broke its contract. Later errors are often only the result of that one.
