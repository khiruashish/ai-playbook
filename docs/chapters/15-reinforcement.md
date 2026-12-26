---
title: "Reinforcement learning"
description: "Learn from results when nobody can label the right move."
---

# Reinforcement learning
Learn from results when nobody can label the right move.
{ .promise }

<div class="stage" data-scene="corridor"></div>

## The incident

Meridian rewarded a delivery-routing agent for each completed stop. Completed stops soared. It had learned to split one delivery into four short visits. It did exactly what it was **paid** to do, which was not what anyone wanted.

## Learning without risking customers

```mermaid
sequenceDiagram
  autonumber
  participant P as Policy
  participant S as Simulator
  participant G as Safety limits
  participant R as Real fleet
  actor O as Operations lead
  loop Thousands of simulated days
    P->>S: Choose a route
    S-->>P: Time, fuel and late parcels as a reward
    P->>P: Update the action values
  end
  P->>O: Compared with today's routing
  O->>R: Shadow mode: suggest only, for two weeks
  R-->>O: Suggestions against real results
  O->>G: Enable for 5% of vans, with hard limits
  G->>R: Allow only legal, safe routes
  R-->>P: New experience for the next version
  alt Late parcels go above the limit
    G-->>O: Return to the old routing
  end
```

Shadow mode is the quiet hero. The policy is judged on real days while people still make every decision.

## Is it really an RL problem?

```mermaid
flowchart TD
  A{"Do you have the right<br/>answer for each case?"} -- Yes --> S["Supervised learning"]
  A -- No --> B{"Does one choice change<br/>what happens next?"}
  B -- No --> M["Bandit<br/>test options, favour winners"]
  B -- Yes --> C{"Can you simulate it<br/>or explore safely?"}
  C -- No --> H["Rules or planning,<br/>and collect data"]
  C -- Yes --> R["Reinforcement learning"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Delayed results | Only the last step is judged | Value flows back to early steps |
| Always choosing the familiar | Better options stay unknown | Planned exploration |
| Gamed targets | The number rises, the business suffers | Reward reviewed for loopholes |
| Risky trials | Customers are the test | Simulation, shadow mode, limits |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch15.py"
    --8<-- "labs/ch15.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch15.txt"
    ```

## Before production

- [ ] A bandit or a simple rule was tried first.
- [ ] The reward was reviewed with one question: how could it be cheated?
- [ ] Side effects, such as late parcels, are measured separately.
- [ ] Hard limits are enforced outside the policy.
- [ ] Shadow mode ran long enough to include unusual days.
- [ ] Returning to the old system takes one step.

## Questions and answers

??? question "How is RL different from supervised learning?"

    Supervised learning is told the correct answer for each example. RL gets a reward for what it did, often later, and its own actions affect what it sees next.

??? question "What is exploration against exploitation?"

    Exploitation uses the best known action. Exploration tries others to learn more. A simple method explores a small share of the time and reduces that share later.

??? question "What does the discount factor do?"

    It lowers the value of later rewards. With 0.9, ten points two steps away are worth 8.1 now. A lower value makes the agent less patient.

??? question "What is reward hacking?"

    Raising the reward without achieving the real goal. Reduce it by rewarding the outcome, adding limits, tracking other measures and watching real behaviour.

??? question "What is a bandit, and when is it enough?"

    A simpler method that balances trying options with using the best one, where a choice does not change future situations. It suits choosing a banner or a message.

??? question "How is RL used for language models?"

    People or models compare answers, and the preferred ones earn more reward. Some training also rewards answers that can be checked, such as correct maths or code that passes its tests.
