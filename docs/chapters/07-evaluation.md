---
title: "Evaluation that tells the truth"
description: "Find out how a model fails before your customers do."
---

# Evaluation that tells the truth
Find out how a model fails before your customers do.
{ .promise }

<div class="stage" data-scene="threshold"></div>

## The incident

Meridian's first fraud model was 99% accurate. It had also caught nothing. Only 10 payments in 1,000 were fraud, so saying "safe" every time scored 99%. The second model scored 98.6% and caught eight of the ten.

## The release gate

```mermaid
sequenceDiagram
  autonumber
  actor D as Data scientist
  participant CI as Evaluation pipeline
  participant V as Validation set
  participant T as Locked test set
  actor O as Product owner
  O->>CI: Limits agreed first: recall 75%+, precision 35%+
  D->>CI: Submit candidate
  CI->>V: Score overall and by group
  V-->>CI: Recall 80%, precision 40%
  CI->>CI: Compare with the live model
  CI->>T: One final test
  T-->>CI: Recall 78%, precision 38%
  alt Every limit is met
    CI->>O: Report with real examples of mistakes
    O-->>CI: Approve
  else Any limit is missed
    CI-->>D: Blocked, with the failing group
  end
```

The product owner sets the limits **before** seeing results, because they own the cost of each mistake. The test set is opened once.

## Pick the metric from the cost

```mermaid
flowchart TD
  A{"What does the model output?"} -- Number --> N["Mean absolute error<br/>in real units"]
  A -- Category --> B{"Which mistake<br/>hurts more?"}
  B -- "Missing a real case" --> R["Put recall first<br/>then limit false alarms"]
  B -- "A false alarm" --> P["Put precision first<br/>then limit misses"]
  B -- "Both matter" --> F["Give each mistake a cost<br/>and minimise the total"]
  A -- "Free text" --> L["Checklist scored by people,<br/>plus a tested model judge"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Rare events | Accuracy hides total failure | Precision and recall show it |
| Overfitting | 100% in training, 80% on the test | The gap is visible before release |
| Moving goalposts | Limits bend to fit the result | Limits are fixed first |
| Unfair averages | One group carries the errors | Every group has its own score |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install scikit-learn`.

=== "Code"

    ```python title="labs/ch07.py"
    --8<-- "labs/ch07.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch07.txt"
    ```

## Before production

- [ ] Limits were agreed before the results were seen.
- [ ] Results are split by group, region and device.
- [ ] Confidence ranges are shown, not only a single number.
- [ ] Someone has read at least 50 real mistakes.
- [ ] The test set has not been used for tuning.
- [ ] An online test plan exists, with a rollback rule.

## Questions and answers

??? question "Explain precision and recall with one example."

    A detector flags 20 payments, and 8 are fraud: precision is 8 ÷ 20, or 40%. There were 10 frauds in total, and it caught 8: recall is 8 ÷ 10, or 80%.

??? question "Why can a less accurate model be better?"

    When one class is rare, accuracy mostly measures the common class. A model that catches real fraud at the price of a few false alarms can score lower on accuracy and be far more useful.

??? question "How do you recognise overfitting?"

    Training scores are much higher than scores on unseen data. Try more varied data, a simpler model or regularisation, then measure again.

??? question "Why keep both a validation set and a test set?"

    You make choices using validation, so you slowly fit to it. The test set stays closed to give one honest estimate at the end.

??? question "Offline metrics improved but the business result did not. Why?"

    The metric may not match the goal, live data may differ, users may react differently, or the change may be too small to detect. Run a controlled online test and inspect real cases.

??? question "How do you evaluate a chatbot?"

    Build a fixed set of real questions with expected facts. Score correctness, use of sources, safety and tone. If a model acts as judge, check it against human ratings first.
