---
title: "Python and the data tools"
description: "Turn a question into an answer you can repeat, review and run every night."
---

# Python and the data tools
Turn a question into an answer you can repeat, review and run every night.
{ .promise }

<div class="stage" data-scene="trips"></div>

## The incident

Meridian's finance team saw an average taxi fare of 23 coins and set a 25-coin limit. Every airport trip was rejected on Monday. The average described no real trip at all: city rides cost 6 to 12, and airport rides cost 40 to 48.

## From notebook to nightly job

```mermaid
sequenceDiagram
  autonumber
  actor A as Analyst
  participant N as Notebook
  participant G as Git and CI
  participant S as Scheduler
  participant W as Warehouse
  participant R as Report
  A->>N: Explore the trips, find two prices
  A->>G: Move the logic to a tested module
  G->>G: Run tests on five known trips
  G->>S: Publish version 1.4
  S->>W: Read yesterday's trips at 02:00
  W-->>S: Rows and schema
  alt Schema and row count look right
    S->>R: Write the price per km by type
  else Something changed
    S-->>A: Alert, and keep yesterday's report
  end
```

A notebook is for discovery. A job needs tests, versions and a refusal to publish when its input looks wrong.

## The tool chain

```mermaid
flowchart LR
  F["Files, APIs,<br/>databases"] --> P["pandas<br/>tables with names"]
  P --> N["NumPy<br/>fast number grids"]
  P --> C["Matplotlib<br/>pictures"]
  N --> K["scikit-learn<br/>classic models"]
  N --> T["PyTorch<br/>neural networks"]
  K --> A["Saved model + metrics"]
  T --> A
```

## What this solves

| Problem | Without the tools | With them |
|---|---|---|
| Hidden groups | One misleading average | `groupby` shows two prices |
| Slow loops | Minutes per calculation | Array operations in one line |
| "It worked on my machine" | Nobody can repeat it | Locked versions and a clean environment |
| Broken input | A wrong report arrives on time | The job stops and says why |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy pandas matplotlib`.

=== "Code"

    ```python title="labs/ch03.py"
    --8<-- "labs/ch03.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch03.txt"
    ```

## Before production

- [ ] The logic is in a module with tests, not only in a notebook.
- [ ] Package versions are locked.
- [ ] The notebook runs from top to bottom after a restart.
- [ ] Inputs are checked for schema, row count and freshness.
- [ ] Every number in a report can be traced to a query and a version.

## Questions and answers

??? question "NumPy array or Python list: what changes when you multiply by 3?"

    A list is repeated three times. An array has each value multiplied by three. Mixing them up is a common silent bug.

??? question "When do you use pandas instead of NumPy?"

    When columns have names and different types, or you need joins, filters and grouping. NumPy suits plain numeric grids. pandas uses arrays underneath.

??? question "What is vectorisation, and why is it faster?"

    Applying one operation to a whole array. The loop runs in compiled code over compact memory, instead of in the Python interpreter.

??? question "The average looks fine. What else do you check?"

    The spread, the median, the row count and the groups. Then plot it. An average can sit in a gap where no real data exists.

??? question "How do you move a notebook to production?"

    Extract functions, add tests with known answers, lock versions, pass configuration in from outside, add input checks and logging, and schedule it from version control.

??? question "When is pandas the wrong choice?"

    When data does not fit comfortably in memory or many users query it at once. Push the work to the database, or use an engine built for larger-than-memory data.
