---
title: "RAG and fine-tuning"
description: "Let the model read your documents, and only the ones this person may see."
---

# RAG and fine-tuning
Let the model read your documents, and only the ones this person may see.
{ .promise }

<div class="stage" data-scene="retrieval"></div>

## The incident

Meridian indexed its whole shared drive. On day two, a cashier asked the assistant about pay and received the salary bands for every manager. The answer was correct, and well sourced. The search had ignored **who was asking**.

## Answering with permissions

```mermaid
sequenceDiagram
  autonumber
  actor U as Cashier
  participant A as Assistant
  participant I as Identity service
  participant S as Search index
  participant K as Reranker
  participant M as LLM
  U->>A: "Can I get my money back?"
  A->>I: Which groups is this user in?
  I-->>A: Store staff
  A->>S: Meaning + keyword search, filter: store staff
  S-->>A: 20 passages this user may read
  A->>K: Order by usefulness
  K-->>A: Best 4
  alt Best score is high enough
    A->>M: Question + 4 passages + "use only these"
    M-->>A: Answer that cites the refunds page
    A-->>U: Answer with a link
  else Nothing relevant
    A-->>U: "I could not find that. Ask the help desk."
  end
```

The permission filter runs **inside** the search. Filtering afterwards is too late, because text the user must not see has already reached the model.

## Keeping the library fresh

```mermaid
flowchart LR
  D["Document added,<br/>changed or deleted"] --> P["Extract the text"]
  P --> C["Split into passages"]
  C --> X["Attach owner, groups,<br/>date and version"]
  X --> E["Create embeddings"]
  E --> I["Search index"]
  D -- "deleted" --> R["Remove its passages"]
  R --> I
  I --> T["Nightly test:<br/>100 questions, known pages"]
  T -- "score drops" --> AL["Alert the owner"]
```

## RAG, fine-tuning or a better prompt?

| You need | Use | Why |
|---|---|---|
| Clearer instructions | Prompting | Cheapest and quickest to change |
| Current or private facts | RAG | Update a page, not a model |
| Proof of where it came from | RAG | It can cite the page |
| A strict style or narrow skill | Fine-tuning | It changes behaviour |
| Lower cost on one repeated task | Fine-tuning a small model | Less computing per request |

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Outdated answers | Knowledge stops at training | Pages are read at question time |
| No evidence | "Trust me" | Each answer links to its source |
| Leaked documents | Everyone can ask about everything | Filter by the user's groups |
| Different words, same meaning | "Money back" misses "refunds" | Meaning and keyword search together |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install scikit-learn`.

=== "Code"

    ```python title="labs/ch12.py"
    --8<-- "labs/ch12.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch12.txt"
    ```

**Go deeper:** [chapter 18](18-advanced-rag.md) covers questions that need several searches, and [chapter 19](19-customising-models.md) covers fine-tuning in detail.

## Before production

- [ ] Permissions are applied inside the search and tested with a low-access account.
- [ ] Deleted documents disappear from the index within an agreed time.
- [ ] Retrieval is measured separately from answer quality.
- [ ] The assistant can say "I could not find that".
- [ ] Retrieved text is treated as data and never as instructions.
- [ ] Every answer links to its source.

## Questions and answers

??? question "What are the steps in RAG?"

    Prepare: clean, split, embed and index the documents. Answer: search for relevant passages, add them to the prompt, generate a reply and cite the sources.

??? question "RAG or fine-tuning for prices that change daily?"

    RAG, or a direct lookup in the price database. Fine-tuning would be out of date by the next day.

??? question "A RAG answer is wrong. How do you investigate?"

    Check whether the right passage was retrieved. If not, fix splitting, search or missing content. If it was, look at the prompt, conflicting passages and the model.

??? question "How do you choose passage size?"

    Large enough to make sense alone, and small enough to stay on one topic. Split at headings where possible, test a few sizes, and keep the title with each passage.

??? question "Does RAG remove hallucinations?"

    No. It reduces them. A model can misread or ignore a passage, so show sources, check that claims follow from them, and allow a refusal.

??? question "Why combine keyword and meaning search?"

    Meaning search finds different words for the same idea. Keyword search finds exact codes and names, such as "SKU-4471". Together they miss less.
