---
title: "Supervised learning"
description: "Learn from examples with known answers, then prove it beats something simple."
---

# Supervised learning
Learn from examples with known answers, then prove it beats something simple.
{ .promise }

<div class="stage" data-scene="boundary"></div>

## The incident

Meridian's fruit sorter labelled a smooth, 158-gram apple as an orange. The model compared items by distance, and weight in grams swamped smoothness on a 0 to 10 scale. Eight grams counted for more than the whole skin.

## Training and serving

```mermaid
sequenceDiagram
  autonumber
  participant D as Labelled data
  participant T as Training pipeline
  participant E as Evaluation
  participant R as Model registry
  participant S as Prediction API
  participant C as Sorting line
  D->>T: Weight, smoothness, correct name
  T->>T: Fit scaling and model together
  T->>E: Candidate model
  E->>E: Compare with the baseline and live model
  alt Better on unseen data
    E->>R: Register version 7 with its metrics
    R->>S: Deploy version 7
  else Not better
    E-->>T: Reject, keep version 6
  end
  C->>S: 158 g, smoothness 7
  S-->>C: Apple, confidence 0.94, version 7
```

Scaling is saved **with** the model. If they are shipped separately, one will change without the other. Returning the version makes every decision traceable.

## Which model first?

```mermaid
flowchart TD
  Q{"What is the target?"} -- "A number" --> R["Regression"]
  Q -- "A category" --> K["Classification"]
  R --> B1["Baseline: predict the average"]
  K --> B2["Baseline: predict the most common class"]
  B1 --> L["Linear model<br/>simple to explain"]
  B2 --> L
  L --> G{"Good enough?"}
  G -- Yes --> D["Ship the simple one"]
  G -- No --> F["Boosted trees or random forest<br/>strong on tables"]
  F --> N{"Images, audio or<br/>long text?"}
  N -- Yes --> NN["Neural network<br/>Chapter 8"]
  N -- No --> D2["Ship the best tested model"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Inconsistent decisions | Depends on who is on shift | Same input, same answer |
| Many weak clues | Rules miss combinations | The model weighs them together |
| Unclear value | "The AI is good" | Measured gain over a baseline |
| Untraceable errors | Nobody knows which model ran | Version stored with each decision |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install scikit-learn`.

=== "Code"

    ```python title="labs/ch05.py"
    --8<-- "labs/ch05.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch05.txt"
    ```

**Go deeper:** [chapter 21](21-recommendations-forecasting.md) uses these ideas for recommendations and sales forecasts.

## Before production

- [ ] A baseline is recorded, and the model beats it on unseen data.
- [ ] Preprocessing and model are saved as one unit.
- [ ] You know who created the labels, and how often they disagree.
- [ ] Inputs outside the training range are flagged.
- [ ] Each prediction stores the model version and the inputs used.

## Questions and answers

??? question "Regression or classification: how do you decide?"

    By the target. "How many minutes?" is regression. "Will it be late?" is classification. The same data can support both.

??? question "Why did nearest neighbours say orange while the tree said apple?"

    Nearest neighbours uses distance, so grams dominated. A tree checks one feature at a time, so scale does not matter to it. Rescaling the weight changes the nearest-neighbours answer to apple.

??? question "Why begin with a linear model?"

    It is quick, hard to break and easy to explain. It also tells you how much a complex model really adds.

??? question "What is the difference between a random forest and boosting?"

    A forest trains many trees independently and combines them, which reduces instability. Boosting adds trees in order, each reducing the errors that remain. Boosting often scores higher but needs more careful tuning.

??? question "Your model predicts well. Does a feature cause the outcome?"

    No. It may only move together with the cause. To claim cause, run an experiment or use a causal method.

??? question "How do you explain a decision to a customer?"

    Give the main factors in plain words, say what would change the result, and offer a human review. Prefer an interpretable model where decisions affect people's rights or money.
