---
title: "Recommendations and forecasting"
description: "Suggest what fits, predict what sells, and beat the simple answer first."
---

# Recommendations and forecasting
Suggest what fits, predict what sells, and beat the simple answer first.
{ .promise }

<div class="stage" data-scene="forecast"></div>

## The incident

Meridian's web shop recommended tents to people who had **just bought a tent**. In the same week, a clever new forecast ordered 40% too much bread. It had been compared with nothing. A note saying "the same as last Thursday" would have done better.

These two systems rarely make headlines, and they earn money in ordinary companies every day.

## How recommendations work

```mermaid
flowchart LR
  I["Every product:<br/>50,000"] --> C["Find candidates:<br/>about 500"]
  C --> R["Rank them for<br/>this person"]
  R --> F["Apply rules:<br/>in stock, not owned,<br/>variety"]
  F --> S["Show 10"]
  S --> O["Clicks, sales,<br/>returns"]
  O -- "learn" --> C
  O -- "learn" --> R
```

A quick step narrows the choice, and a careful step orders what remains. Rules in plain code stop the embarrassing ones.

| Approach | Idea | Weak point |
|---|---|---|
| Popular items | Show what sells most | The same for everyone |
| Content-based | Similar to what you liked | Never surprises you |
| Collaborative filtering | People like you also bought | New people and new products have no history |
| Hybrid | Combine them | More to build and test |

## One page view

```mermaid
sequenceDiagram
  autonumber
  actor M as Maya
  participant W as Web shop
  participant P as Profile store
  participant C as Candidate search
  participant R as Ranking model
  participant B as Business rules
  M->>W: Opens the page after buying a tent
  W->>P: Recent activity, if she agreed
  P-->>W: Bought: tent
  W->>C: What goes with a tent?
  C-->>W: Sleeping bag, torch, tents...
  W->>R: Score each one for Maya
  R-->>W: Ordered list
  W->>B: Remove owned types and sold-out items
  B-->>W: Sleeping bag, torch
  W-->>M: "Goes well with your tent"
  M->>W: Buys the sleeping bag
  W->>P: Save the result for learning
```

## How forecasting works

Sales over time usually mix three things: a **trend** (slowly up or down), a **season** (every Saturday is busy) and **noise** (nobody knows why). Holidays and promotions come on top.

```mermaid
flowchart LR
  H["Past sales"] --> B["Simple forecast:<br/>same day last week"]
  H --> M["Better model:<br/>trend, season,<br/>holidays, weather"]
  B --> T["Test both on weeks<br/>they have not seen"]
  M --> T
  T --> Q{"Does the model beat<br/>the simple one?"}
  Q -- No --> B2["Use the simple one"]
  Q -- Yes --> R["Give a range,<br/>not one number"]
  R --> D["Order stock"]
```

Two rules prevent most disasters:

- **Never shuffle time.** Train on the past and test on what came after. Mixing the days lets the model peek at the future.
- **Give a range.** "Between 40 and 55 loaves" helps a manager decide. The scene above shows the range growing with distance.

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Too much choice | Customers leave | A short list that fits |
| Silly suggestions | A second tent | Rules remove what they own |
| Waste and empty shelves | Orders by gut feeling | Forecasts with a range |
| Fancy but worse models | Nobody notices | Every model must beat a simple one |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy`.

=== "Code"

    ```python title="labs/ch21.py"
    --8<-- "labs/ch21.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch21.txt"
    ```

## Before production

- [ ] A simple baseline is measured, and the new system beats it.
- [ ] Tests always use later dates than training.
- [ ] New customers and new products have a sensible fallback.
- [ ] A live test compares sales and returns, not only clicks.
- [ ] People can turn personal suggestions off.
- [ ] The list has variety, and it does not push harmful or unsuitable items.
- [ ] Forecasts include a range, and someone checks the largest errors each week.

## Questions and answers

??? question "What is collaborative filtering?"

    Finding patterns in what many people bought or liked. If tent buyers often buy sleeping bags, suggest one to the next tent buyer. It needs no description of the products.

??? question "What is the cold-start problem?"

    A new person or product has no history. Use popular items, product descriptions or a few questions until there is enough activity.

??? question "Why can clicks be a bad goal?"

    Shocking or misleading items get clicks, and they may bring returns and lost trust. Watch purchases, returns and long-term visits too.

??? question "What is a feedback loop in recommendations?"

    People can only click what they are shown, so popular items become more popular. Keep a small share of slots for exploring other items.

??? question "Why must a forecast be tested on later dates?"

    That copies real life. If you mix the days, the model learns from days after the ones it predicts, and the score looks better than it is.

??? question "What is a seasonal baseline?"

    A forecast that repeats the same point in the last cycle, such as the same day last week. In the lab it misses by 2.0 items a day, and the plain average misses by 11.8.

??? question "How do you choose between two forecasts?"

    Test both over several past periods, compare their average error with the baseline, and look at what the errors cost. Too little bread and too much bread rarely cost the same.
