---
title: "Unsupervised learning"
description: "Find structure when nobody has written the answers down."
---

# Unsupervised learning
Find structure when nobody has written the answers down.
{ .promise }

<div class="stage" data-scene="clusters"></div>

## The incident

Meridian split its customers into five "personas" and printed them on posters. The next month, the same method produced five different ones. The groups were never stable. K-means gives you exactly as many groups as you ask for, real or not.

## Spotting the unusual, safely

```mermaid
sequenceDiagram
  autonumber
  participant P as Payment stream
  participant A as Anomaly model
  participant Q as Review queue
  actor H as Fraud analyst
  participant L as Label store
  P->>A: 900 coins, 03:12, new device
  A->>A: Compare with this customer's normal
  A->>Q: Unusual, score 0.97, with reasons
  Q->>H: Show the payment and its context
  alt The customer confirms it
    H->>L: Label: genuine holiday purchase
  else It is fraud
    H->>P: Block the card
    H->>L: Label: fraud
  end
  L-->>A: Labels train a supervised model later
```
"Unusual" is a question, not a verdict. The analyst's answers create the labels that Chapter 5 needs, so unsupervised work often comes first.

## From groups to a decision

```mermaid
flowchart LR
  D["Customer features"] --> S["Rescale"]
  S --> K["Try k = 2 to 8,<br/>many starts each"]
  K --> E["Check the spread<br/>and separation"]
  E --> T{"Same groups on<br/>a new sample?"}
  T -- No --> X["Do not use them"]
  T -- Yes --> H["Experts read real<br/>examples from each"]
  H --> A{"Would we treat<br/>them differently?"}
  A -- No --> X
  A -- Yes --> U["Use, and recheck<br/>each quarter"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| No labels | Work cannot start | Structure is found first |
| New kinds of fraud | Known rules miss them | Anything far from normal is flagged |
| Too many columns | Nobody can see the shape | PCA keeps the main variation |
| Invented personas | Posters built on noise | Stability test before use |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy scikit-learn`.

=== "Code"

    ```python title="labs/ch06.py"
    --8<-- "labs/ch06.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch06.txt"
    ```

## Before production

- [ ] Features are on fair scales.
- [ ] Groups stay similar on a different sample and random start.
- [ ] A subject expert has read real examples from each group.
- [ ] Each group leads to a different action.
- [ ] Groups do not stand in for a sensitive trait.
- [ ] Flagged cases reach a person before anyone is penalised.

## Questions and answers

??? question "How does k-means work?"

    Place k centres, assign each point to the nearest one, move each centre to the average of its points, and repeat until nothing changes.

??? question "How do you choose k?"

    Look for the bend where extra groups stop reducing the spread much, check separation and stability, and ask whether the groups are useful. There may be no single correct value.

??? question "Why run k-means from several starting points?"

    A poor start can settle in a poor solution. Running several times and keeping the tightest result reduces that risk.

??? question "When does k-means fail?"

    With long or curved shapes, very different group sizes, mixed scales and extreme values. Density-based methods handle odd shapes and can leave outliers alone.

??? question "What does PCA do, and what do you lose?"

    It combines columns into fewer directions that keep the most variation. You lose some detail, and the new columns are harder to name. High variation is also not always what matters for your task.

??? question "How do you evaluate a model with no right answers?"

    Combine internal measures, stability across samples, expert review of examples, and the result of acting on the groups in a small test.
