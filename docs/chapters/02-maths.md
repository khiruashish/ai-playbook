---
title: "The maths that makes models learn"
description: "Three ideas carry most of AI: vectors describe things, slopes improve things, and probability handles doubt."
---

# The maths that makes models learn
Three ideas carry most of AI: vectors describe things, slopes improve things, and probability handles doubt.
{ .promise }

<div class="stage" data-scene="descent"></div>

## The incident

Meridian retrained its delivery-time model overnight. By morning, every parcel was predicted to arrive in "nan" minutes. Someone had raised the learning rate to save time. The steps grew until the numbers overflowed, and the job still reported success because nobody checked the loss.

## One training step

```mermaid
sequenceDiagram
  autonumber
  participant D as Data batch
  participant M as Model weights
  participant L as Loss
  participant O as Optimiser
  participant G as Training guard
  D->>M: Distance 2 km, real fare 6
  M->>L: Prediction 2 (weight is 1.0)
  L->>L: Error -4, loss 16
  L->>O: Slope is -16
  O->>M: New weight = 1.0 - 0.1 × (-16) = 2.6
  M->>G: Report the loss
  alt Loss is a normal number and not rising
    G-->>D: Send the next batch
  else Loss is nan or keeps growing
    G-->>O: Stop, restore the last checkpoint
  end
```

The slope says which way is uphill, so the update moves the other way. The **guard** is the part the incident was missing: a run that diverges must stop loudly.

## From a real thing to a decision

```mermaid
flowchart LR
  E["Email"] --> V["Vector<br/>[3 links, 2 exclamation marks]"]
  W["Weights<br/>[2, 1]"] --> DP
  V --> DP["Dot product<br/>3×2 + 2×1 = 8"]
  DP --> S["Squash to a probability"]
  S --> T{"Above the<br/>threshold?"}
  T -- Yes --> Q["Quarantine"]
  T -- No --> I["Inbox"]
```

Linear algebra does the scoring, calculus finds the weights, and probability turns a score into a decision you can tune.

## What this solves

| Problem | Without the idea | With it |
|---|---|---|
| Comparing unlike things | "Similar" is a feeling | Vectors give a distance |
| Choosing weights | Guess and hope | Gradient descent finds them |
| Unstable training | Fails overnight, unnoticed | Loss checks stop the run |
| False certainty | "It is spam" | "90% likely", with a threshold you own |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch02.py"
    --8<-- "labs/ch02.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch02.txt"
    ```

## Before production

- [ ] Loss is logged at every step and checked for `nan`.
- [ ] Checkpoints are saved, and restoring one has been tested.
- [ ] Inputs are scaled to similar ranges.
- [ ] Random seeds are recorded with each run.
- [ ] Thresholds are set by the cost of mistakes, not left at 0.5.

## Questions and answers

??? question "What does the gradient tell you?"

    How the loss changes when each weight changes a little. It points in the direction of steepest increase, so training steps the opposite way.

??? question "What happens if the learning rate is too large or too small?"

    Too large, and steps overshoot and may grow without limit. Too small, and training is slow or appears stuck. In the 3D view above, a rate of 0.3 explodes and 0.01 crawls.

??? question "Why square the error instead of using it directly?"

    Squaring makes every loss positive and punishes large errors more. It also gives a smooth slope. The cost is sensitivity to outliers, so absolute error can be better when extreme values are noise.

??? question "What is a dot product, and why is it everywhere?"

    Multiply matching numbers and add the results. It combines clues with weights in a neuron, and it measures how well two vectors align in search and attention.

??? question "A model says 90%. How do you know it means 90%?"

    Check calibration. Collect the cases scored near 90% and see whether about nine in ten were correct. If not, recalibrate before using the score in decisions.

??? question "Two groups have the same mean. Are they similar?"

    Not necessarily. 4, 5, 6 and 1, 5, 9 both average 5, but the second is far more spread out. Look at the standard deviation, and plot the data.
