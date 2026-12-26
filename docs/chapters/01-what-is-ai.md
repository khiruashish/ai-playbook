---
title: "What AI is, and when to use it"
description: "Choose between a rule, a trained model and generative AI, and be able to defend the choice."
---

# What AI is, and when to use it
Choose between a rule, a trained model and generative AI, and be able to defend the choice.
{ .promise }

<div class="stage" data-scene="nested"></div>

## The incident

Meridian's support team asked for "an AI" to sort returns. A vendor sold them a chatbot. It wrote charming replies and sent damaged-goods claims to the wrong team, because nobody had asked whether the job was to **write** or to **sort**. The fix was a small classifier and six rules.

## How a request should flow

```mermaid
sequenceDiagram
  autonumber
  actor C as Customer
  participant A as Returns app
  participant R as Rules
  participant M as Classifier
  participant H as Support agent
  C->>A: "The mug arrived broken"
  A->>R: Is the order older than 30 days?
  R-->>A: No, continue
  A->>M: Which team should handle this text?
  M-->>A: Damaged goods, confidence 0.93
  alt Confidence is 0.80 or more
    A->>H: Send to the damaged goods queue
  else Confidence is lower
    A->>H: Send to a person to sort
  end
  H-->>C: Refund offered
  H->>M: Correct label saved for retraining
```

Rules run first because the 30-day limit is policy: it must be exact and explainable. The model handles only the messy part, free text. Low confidence goes to a person, and that person's answer becomes training data.

## Choosing the approach

```mermaid
flowchart TD
  A["What must the system do?"] --> B{"Can you write the rule<br/>on one page?"}
  B -- Yes --> R["Use rules<br/>exact, cheap, easy to audit"]
  B -- No --> C{"Is the output a label,<br/>score or number?"}
  C -- Yes --> D{"Do you have<br/>labelled examples?"}
  D -- Yes --> M["Train a classic model"]
  D -- No --> L["Collect labels, or start<br/>with an LLM as a sorter"]
  C -- No --> G["Generative AI<br/>with checks on the output"]
```

## What this solves

| Problem | Without a clear choice | With this approach |
|---|---|---|
| Wrong tool bought | A chatbot does a sorting job | The output type picks the tool |
| Policy broken by a model | A model "decides" the refund limit | Rules hold policy, and models hold judgement |
| Silent mistakes | Every answer looks equally sure | Low confidence reaches a person |
| No improvement | The same error repeats | Corrections become training data |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch01.py"
    --8<-- "labs/ch01.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch01.txt"
    ```

## Before production

- [ ] The decision the system makes is written in one sentence.
- [ ] A non-AI baseline has been measured.
- [ ] Policy lives in rules, outside the model.
- [ ] There is a path to a person when confidence is low.
- [ ] Someone owns the result and can switch it off.

## Questions and answers

??? question "What is the difference between AI, machine learning, deep learning and generative AI?"

    AI is the whole field, including hand-written rules. Machine learning finds patterns from data. Deep learning is machine learning with many-layered neural networks. Generative AI creates new content, and today's best-known tools are built with deep learning.

??? question "When is a rule better than a model?"

    When the logic is stable, short and must be exact, such as a legal limit. Rules are cheaper to run, simple to test and easy to explain to an auditor.

??? question "What is the difference between training and inference?"

    Training adjusts the model using examples. Inference uses the finished model on new input. Training is occasional and heavy. Inference happens on every request, so it usually shapes latency and running cost.

??? question "Our learned spam rule makes zero mistakes on six emails. Why not ship it?"

    It was tested on the same six emails it learned from. That shows it can fit them, not that it works on new ones. Test on emails it has never seen, including unusual ones.

??? question "A stakeholder says 'add AI to this product'. What do you ask first?"

    Which decision or task should improve, how it is done today, how you will measure success, and what a wrong answer costs. If those have no answer, the project is not ready.

??? question "Is an LLM a good classifier?"

    Often, especially when you have few labels. Compare it with a small trained model on accuracy, latency, cost per request and privacy. At high volume, the small model frequently wins on cost.
