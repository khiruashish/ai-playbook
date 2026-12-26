---
title: "Neural networks"
description: "Stack simple calculations until they can learn their own clues."
---

# Neural networks
Stack simple calculations until they can learn their own clues.
{ .promise }

<div class="stage" data-scene="network"></div>

## The incident

Meridian spent six weeks training a deep network to predict stock levels from a table of 4,000 rows. A boosted-tree model matched it in an afternoon, on a laptop. Two floors away, a photo-inspection team was struggling with hand-made rules, on a problem that really did need a network.

## How the network learns

```mermaid
sequenceDiagram
  autonumber
  participant X as Input 2
  participant H as Hidden (w1 = 1)
  participant Y as Output (w2 = 2)
  participant L as Loss
  X->>H: 2 × 1 = 2
  H->>Y: 2 × 2 = 4
  Y->>L: Target is 6, so error is -2 and loss is 4
  L-->>Y: Output slope: 2 × (-2) = -4
  Y-->>H: Slope for w2: -4 × 2 = -8
  H-->>X: Slope for w1: -4 × 2 × 2 = -16
  Note over H,Y: Rate 0.01 gives w1 = 1.16, w2 = 2.08
  X->>Y: Next output is 4.83, closer to 6
```

The solid arrows predict. The dashed arrows share the blame. That backward pass is backpropagation, and it is the same idea in a network with billions of weights.

## A training platform that survives failure

```mermaid
flowchart LR
  D["Versioned data"] --> Q["Job queue"]
  Q --> G["GPU workers"]
  G -- "every few minutes" --> K["Checkpoints"]
  K -- "restart after a failure" --> G
  G --> M["Metrics and alerts"]
  M -- "validation stops improving" --> S["Early stop"]
  S --> R["Model registry"]
  K --> R
  R --> O["Shrink and optimise"]
  O --> P["Serving"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Hand-made clues for images or sound | Months of brittle rules | The network learns its own |
| Curved, tangled patterns | A straight line cannot fit | Layers and activations bend it |
| Lost training runs | One crash wastes days | Checkpoints resume the job |
| Wasted computing | Trains long after it has peaked | Early stopping |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch08.py"
    --8<-- "labs/ch08.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch08.txt"
    ```

## Before production

- [ ] A simpler model was tried and measured first.
- [ ] The network can memorise ten examples, which proves the code learns.
- [ ] Checkpoints and restarts have been tested by killing a job.
- [ ] Training and validation loss are plotted together.
- [ ] Latency and memory are measured on the real serving hardware.
- [ ] Spending limits are set on the training account.

## Questions and answers

??? question "What does one neuron compute?"

    A weighted sum of its inputs plus a bias, passed through an activation function. With inputs 2 and 1, weights 3 and -1, and bias -2, the result is 3.

??? question "Why are activation functions necessary?"

    Without them, any stack of layers equals one linear layer. The bend lets the network represent curves and rules such as "exactly one switch is on".

??? question "Explain backpropagation without equations."

    Measure the error at the output, then work backward, asking how much each part contributed. Each weight receives its share and changes a little to reduce the error.

??? question "Training loss falls and validation loss rises. What do you do?"

    That is overfitting. Stop at the best validation point, add or vary the data, use dropout or weight decay, or make the network smaller.

??? question "When should you not use a neural network?"

    Small tables, strict explainability needs, tight computing budgets, or when a simple model already meets the target.

??? question "What are vanishing gradients?"

    In deep networks, slopes can shrink as they pass backward, so early layers barely learn. ReLU-style activations, normalisation, careful starting weights and skip connections all help.
