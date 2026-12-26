---
title: "Data collection, cleaning and features"
description: "A model can only learn what the data shows it, so protect the data first."
---

# Data collection, cleaning and features
A model can only learn what the data shows it, so protect the data first.
{ .promise }

<div class="stage" data-scene="clean"></div>

## The incident

Meridian's churn model scored 98% in testing and close to a coin toss in real use. One column, `account_closed_date`, was filled in only **after** a customer left. The model had been reading tomorrow's newspaper.

## A record's journey

```mermaid
sequenceDiagram
  autonumber
  participant S as Source system
  participant V as Validator
  participant Q as Quarantine
  participant F as Feature store
  participant T as Training job
  participant P as Live service
  S->>V: Customer record, age 300
  V->>V: Check schema, range and duplicates
  V->>Q: Hold it, with the reason
  Q-->>S: Ticket for the data owner
  S->>V: Corrected record, age 30
  V->>F: Save the features with a timestamp
  T->>F: Features as known on 1 March
  F-->>T: Only values from before that date
  P->>F: Features for this customer now
  F-->>P: Same definitions as in training
```

Two details prevent the incident. Training asks for values **as known on a date**, so future information cannot leak in. And training and live use share one definition of each feature.

## Split before you calculate

```mermaid
flowchart TD
  R["Raw data<br/>kept unchanged"] --> D["Remove copies,<br/>fix formats"]
  D --> S{"Split by time<br/>or by customer"}
  S --> TR["Training set"]
  S --> TE["Test set, locked"]
  TR --> FIT["Learn the median,<br/>scale and encodings"]
  FIT --> A1["Apply to training"]
  FIT --> A2["Apply to test"]
  TE --> A2
  A1 --> M["Train"]
  A2 --> E["Final evaluation"]
  M --> E
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Leakage | 98% in testing, poor in real use | Time-based reads and early splits |
| Training and live mismatch | Two teams compute "age" differently | One shared definition |
| Bad records | Learned as if true | Held in quarantine with a reason |
| Personal data everywhere | Copies nobody can delete | Known owner, purpose and expiry |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install pandas`.

=== "Code"

    ```python title="labs/ch04.py"
    --8<-- "labs/ch04.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch04.txt"
    ```

## Before production

- [ ] Each feature would be known at prediction time.
- [ ] Splits keep the same customer, or a later date, out of training.
- [ ] Fill values and scales come from training data only.
- [ ] Each dataset has an owner, a purpose, a legal basis and a retention period.
- [ ] Raw data is unchanged, and every fix is in code.
- [ ] Coverage is checked for the groups the system will serve.

## Questions and answers

??? question "What is data leakage? Give two examples."

    Information reaches training that would not be available when predicting. Examples: a column filled in after the event, and a median calculated on the full dataset before splitting.

??? question "Should you delete rows with missing values?"

    Only after counting what you lose. Rows may be missing for a reason, so removing them can bias the data. Filling with a training median and adding a "was missing" column often keeps the signal.

??? question "Median or mean for filling gaps?"

    The median is less affected by extreme values. For 20, 30 and 1000, the median is 30 and the mean is 350.

??? question "When is a random split wrong?"

    When rows are related. For time-based data, train on the past and test on the future. For several rows per customer, keep each customer on one side.

??? question "What problem does a feature store solve?"

    It gives training and live systems the same feature definitions, and it can return values as they were at a past moment. Small teams can begin with one shared, versioned module.

??? question "An outlier appears. Do you remove it?"

    Investigate first. An age of 300 is impossible. A very large order may be your best customer.
