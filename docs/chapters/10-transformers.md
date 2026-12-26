---
title: "Language and transformers"
description: "Give every word its context, all at once."
---

# Language and transformers
Give every word its context, all at once.
{ .promise }

<div class="stage" data-scene="attention"></div>

## The incident

Meridian's keyword search sent "my card was charged twice" to the greeting-card team. The word *card* matched. The meaning did not. Context was the missing part, and context is what attention provides.

## What happens inside attention

```mermaid
sequenceDiagram
  autonumber
  participant B as "bank" (query)
  participant R as "river" (key, value)
  participant S as Softmax
  participant N as New meaning
  Note over B,R: Vectors are [water, money]
  B->>R: How well do we match? [1,1] · [2,0] = 2
  B->>B: Compare with myself: [1,1] · [1,1] = 2
  B->>S: Scores 2 and 2
  S-->>B: Shares 50% and 50%
  R->>N: Half of [2,0]
  B->>N: Half of [1,1]
  N-->>B: [1.5, 0.5], leaning toward water
```

With "money" in place of "river", the same steps give [0.5, 1.5]. One word, two sentences, two meanings.

## A message router built on it

```mermaid
flowchart LR
  T["Customer message"] --> K["Tokens"]
  K --> E["Embeddings<br/>+ position"]
  E --> L["Attention + small network<br/>repeated in many layers"]
  L --> U{"How is it used?"}
  U -- "Read both ways" --> C["Classify: billing"]
  U -- "Average to one vector" --> V["Search by meaning"]
  U -- "Look back only" --> G["Predict the next token<br/>Chapter 11"]
  C --> Q["Billing queue"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Words with several meanings | Card means one thing | Neighbours decide the meaning |
| Long messages | The start is forgotten | Every token can reach every other |
| Slow training | Words processed in turn | Tokens processed together |
| Many languages | One rule set per language | One multilingual model, tested per language |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy`.

=== "Code"

    ```python title="labs/ch10.py"
    --8<-- "labs/ch10.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch10.txt"
    ```

## Before production

- [ ] Quality is measured separately for each language you serve.
- [ ] Very long inputs have a defined behaviour: split, summarise or refuse.
- [ ] Personal data is removed or protected before text is stored.
- [ ] Embeddings are versioned, and changing the model triggers a full re-index.
- [ ] Results are checked for stereotypes before use in decisions about people.

## Questions and answers

??? question "What is a token?"

    A small piece of text: a word, part of a word or a punctuation mark. Models read tokens, and hosted services usually charge by them.

??? question "What are query, key and value?"

    The query says what a token is looking for. The key says what each token offers. The value is the information it passes on. A good match between query and key means more of that value is mixed in.

??? question "Why do transformers need position information?"

    Attention compares all tokens at once and has no built-in order. Without position, "dog bites man" and "man bites dog" would look the same.

??? question "Why did transformers replace older recurrent networks?"

    They link distant words directly and train in parallel, so they could scale to far more data.

??? question "What limits very long inputs?"

    Standard attention compares every pair of tokens, so work grows with the square of the length. Memory, cost and quality on details in the middle can all suffer.

??? question "Encoder or decoder model: which do you choose?"

    Models that read in both directions suit classification and search. Models that look back only suit generation. For simple routing, a small encoder is often quicker and cheaper.
