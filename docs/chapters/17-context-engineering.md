---
title: "Context engineering"
description: "Decide what the model reads, because it cannot use what it never saw."
---

# Context engineering
Decide what the model reads, because it cannot use what it never saw.
{ .promise }

<div class="stage" data-scene="context"></div>

## The incident

Early in a long chat, a Meridian customer wrote: "I have a nut allergy." Fifteen messages later they asked for a gift idea, and the assistant cheerfully suggested a hazelnut box. The model was not careless. The app kept only the newest messages, and the allergy had **fallen out of the window**.

## What the model really reads

A model has no memory of its own. For each reply, the app builds one package of text and sends it. That package is the **context**, and choosing what goes in is **context engineering**.

```mermaid
flowchart LR
  subgraph S["Where it comes from"]
    R["House rules"]
    M["Memory:<br/>saved facts"]
    D["Documents<br/>found by search"]
    T["Tool results"]
    H["Recent messages"]
    Q["The new question"]
  end
  S --> P["Pick, shorten<br/>and order"]
  P --> B{"Fits the budget?"}
  B -- No --> P
  B -- Yes --> W["Context window"]
  W --> L["LLM"]
  L --> A["Answer"]
```

| Part | How long to keep it | Common mistake |
|---|---|---|
| House rules | Always | Twenty pages that contradict each other |
| Saved facts | Until they change | Saving everything, including guesses |
| Documents | This question only | Adding ten when two would do |
| Tool results | Until used, then a short note | Leaving 5,000 lines of raw output in place |
| Old messages | As a summary | Cutting them off without looking |

## One turn of a long chat

```mermaid
sequenceDiagram
  autonumber
  actor U as Customer
  participant A as App
  participant M as Memory store
  participant S as Product search
  participant L as LLM
  U->>A: "I have a nut allergy"
  A->>M: Save fact: nut allergy (with permission)
  Note over U,A: Fifteen messages later
  U->>A: "Suggest a gift box for me"
  A->>M: Facts about this customer?
  M-->>A: Nut allergy
  A->>S: Gift boxes, no nuts
  S-->>A: 3 matching boxes
  A->>A: Summarise old messages, count tokens
  A->>L: Rules + allergy + 3 boxes + summary + question
  L-->>A: Suggestion
  A->>A: Check: does the box contain nuts?
  A-->>U: "The tea box. It is made without nuts."
```

Step 11 matters. Good context makes the right answer likely, and a safety fact still deserves a check in ordinary code.

## Why not just use a bigger window?

A larger window helps, but it is not a cure. Models can miss a detail buried in a very long text, and the risk tends to grow with length. Every extra token also costs money and time on every single call. Aim for the **smallest set of text that lets the model do the job**.

Four ways to stay small:

1. **Write it down.** Save key facts and plans outside the window, and read them back when needed.
2. **Select.** Search for the few passages this question needs.
3. **Compress.** Replace old messages with a summary that keeps decisions, numbers and open questions.
4. **Separate.** Give a big side task to another agent, and take back only its short result.

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Forgotten facts | Old messages fall out of the window | Important facts are saved and added back |
| Buried details | The key line hides on page 40 | Only the useful passages are sent |
| Growing bills | Each message costs more than the last | A fixed budget for each turn |
| Mixed instructions | Old and new rules disagree | One current set of rules |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch17.py"
    --8<-- "labs/ch17.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch17.txt"
    ```

## Before production

- [ ] Each part of the context has a token budget.
- [ ] Space is kept free for the answer.
- [ ] Summaries are tested: do they keep names, numbers and decisions?
- [ ] Customers can see, correct and delete what is remembered about them.
- [ ] Text from documents and tools is marked as data, not as instructions.
- [ ] The full context of a failed answer can be inspected later, with personal data protected.

## Questions and answers

??? question "What is context engineering?"

    Choosing, shortening and ordering everything the model reads for one step: rules, memory, documents, tool results, messages and the question.

??? question "How is it different from prompt engineering?"

    Prompt engineering is about wording the instructions well. Context engineering covers the whole package, and how it changes from one turn to the next.

??? question "What is the difference between context and memory?"

    Context is what the model reads now. Memory is stored outside the model. A saved fact has no effect until the app puts it back into the context.

??? question "If a model accepts a million tokens, why not send everything?"

    It costs more, takes longer, and important details are easier to miss. Too much text can also bring in old or conflicting information.

??? question "What should a summary of an old chat keep?"

    The goal, decisions made, facts about the user, exact numbers and names, and what is still open. It can drop greetings, repeats and raw tool output.

??? question "In the lab, why did newest-first fail?"

    It took the three latest items and stopped at the first one that did not fit. The allergy and even the house rules were older, so they were never considered. Choosing by usefulness kept both.

??? question "How does prompt caching affect the order of the context?"

    Many services charge less for a beginning that repeats exactly. Put stable text such as rules first, and changing text such as the question last.
