---
title: "Advanced RAG"
description: "When one search is not enough, follow the links and check the evidence."
---

# Advanced RAG
When one search is not enough, follow the links and check the evidence.
{ .promise }

<div class="stage" data-scene="graph"></div>

## The incident

Nordpack, a supplier, stopped deliveries. The operations manager asked Meridian's assistant: "Which shops are affected?" It found the Nordpack page and said: "Nordpack supplies gift boxes." That was true and useless. No single page held the answer, because it was **spread across four documents**.

## Choose the search that fits

[Chapter 12](12-rag.md) covers basic RAG: search once, then answer. Some questions need more.

```mermaid
flowchart LR
  Q["Question"] --> R{"What kind<br/>of question?"}
  R -- "One fact" --> B["Basic RAG:<br/>one search"]
  R -- "Exact numbers" --> D["Query the database"]
  R -- "Linked facts" --> G["Graph RAG:<br/>follow connections"]
  R -- "Open research" --> A["Agentic RAG:<br/>search, read, search again"]
  B --> E{"Enough<br/>evidence?"}
  D --> E
  G --> E
  A --> E
  E -- Yes --> W["Answer with sources"]
  E -- No --> N["Search again,<br/>or say so"]
```

Start with basic RAG. Each step to the right of it costs more, takes longer and adds ways to fail, so move only when your tests show that you need to.

## Graph RAG: following the links

A **knowledge graph** stores facts as things and the links between them: *Nordpack → supplies → gift boxes*. To find who is affected, start at Nordpack and follow the arrows. The 3D scene above does exactly this.

```mermaid
flowchart LR
  N["Nordpack"] -- supplies --> G["Gift boxes"]
  G -- "used in" --> H["Winter hamper"]
  H -- "sold in" --> O["Oslo shop"]
  H -- "sold in" --> W["Web shop"]
  P["Paperly"] -- supplies --> B["Paper bags"]
  B -- "used in" --> K["Bergen shop"]
```

## Agentic RAG: search, read, think, search again

```mermaid
sequenceDiagram
  autonumber
  actor U as Operations manager
  participant A as Research agent
  participant S as Document search
  participant G as Knowledge graph
  participant C as Evidence check
  U->>A: "Which shops lose stock if Nordpack stops?"
  A->>A: Plan: products first, then shops
  A->>S: "Nordpack supplies"
  S-->>A: Gift boxes
  loop Until enough evidence, at most 5 searches
    A->>G: What depends on this?
    G-->>A: Winter hamper, then two shops
  end
  A->>C: Draft answer + 4 passages
  C->>C: Is every claim in a passage?
  alt All claims supported
    C-->>A: Pass
    A-->>U: "Oslo and the web shop", with 4 links
  else A claim has no source
    C-->>A: Remove it or search again
  end
```

## Test the search and the answer separately

A wrong answer has two possible causes, and each needs a different repair.

| Question to ask | Measure | If it is low |
|---|---|---|
| Did we find the right passages? | Recall | Fix splitting, search or missing pages |
| Did we avoid useless ones? | Precision | Add reranking, send fewer passages |
| Does the answer follow the passages? | Faithfulness | Fix the prompt, check each claim |
| Does it answer the question? | Relevance | Fix the prompt or the routing |

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Facts spread over pages | Finds one piece | Follows the links to all of them |
| Vague questions | One poor search | Rewrites the question and tries again |
| Questions about totals | Guesses from text | Asks the database |
| "Is it good?" | Opinions | Scores for each stage |

## Try it

This lab repeats the idea with numbers small enough to check by hand. It needs only Python 3.

=== "Code"

    ```python title="labs/ch18.py"
    --8<-- "labs/ch18.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch18.txt"
    ```

## Before production

- [ ] Basic RAG was measured first, and its failures are written down.
- [ ] A test set lists the passages that each question really needs.
- [ ] Search and answer quality have separate scores.
- [ ] Searches per question, time and cost have limits.
- [ ] Permissions apply to the graph and to every extra search.
- [ ] Facts taken from text by a model are sampled and checked by people.
- [ ] The assistant says when the evidence is not enough.

## Questions and answers

??? question "What is Graph RAG?"

    RAG that uses a network of things and their links. It helps when the answer depends on connections across documents, such as suppliers, products and shops.

??? question "What makes RAG agentic?"

    The model decides what to search for, reads the results and chooses whether to search again. Basic RAG always does one fixed search.

??? question "When is Graph RAG not worth it?"

    When most questions need one page. Building and updating a graph takes work, and wrong links give wrong answers.

??? question "What is recall in RAG?"

    The share of needed passages that the search found. If a question needs four passages and you find one, recall is 25%.

??? question "Recall is high but answers are wrong. Where is the fault?"

    Probably after the search. Check whether the answer stays faithful to the passages, whether passages conflict, and whether too many were sent.

??? question "What is query rewriting?"

    Turning the user's words into better searches. For example, 'and in Oslo?' becomes 'opening hours of the Oslo shop', using the earlier messages.

??? question "Should a question like 'How many boxes did we sell in May?' use document search?"

    No. Send it to the sales database through a safe, read-only query. Text search finds similar passages and does not add up numbers.
