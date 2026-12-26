---
title: "Generative media and multimodal AI"
description: "Create images, voice and video, and be honest about how they were made."
---

# Generative media and multimodal AI
Create images, voice and video, and be honest about how they were made.
{ .promise }

<div class="stage" data-scene="diffusion"></div>

## The incident

Meridian's marketing team published a generated kitchen photo. It showed a kettle the company does not sell, with six buttons that do not exist. Customers asked to buy it. Nobody had been asked to check the picture against the real product.

## From request to published picture

```mermaid
sequenceDiagram
  autonumber
  actor D as Designer
  participant S as Studio app
  participant C as Content policy
  participant G as Image model
  participant R as Review
  participant P as Publishing
  D->>S: "Our blue kettle on a winter table"
  S->>C: Real person, brand or unsafe content?
  C-->>S: Allowed, product photo required
  S->>G: Prompt + real kettle photo + seed 4471
  loop 30 small steps
    G->>G: Guess the noise and remove some
  end
  G-->>S: Four candidates
  S->>R: Compare with the product sheet
  R-->>D: Candidate 2 approved, 3 rejected
  D->>P: Publish candidate 2
  P->>P: Add AI label and origin record
```

Saving the seed, prompt and model version means you can recreate an image, or explain it later.

## One model, many senses

```mermaid
flowchart LR
  I["Photo"] --> IE["Image encoder"]
  T["Question"] --> TE["Text encoder"]
  A["Speech"] --> AE["Audio encoder"]
  IE --> M["Shared model"]
  TE --> M
  AE --> M
  M --> O1["Written answer"]
  M --> O2["Search by picture"]
  M --> O3["Spoken reply"]
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Slow creative tests | Days for each idea | Several drafts in minutes |
| Pictures without descriptions | Shut out blind users | Draft descriptions, checked by a person |
| Fake or wrong products | Customers misled | Real reference photo and review |
| Unclear origin | "Is this real?" | Label and origin record |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy`.

=== "Code"

    ```python title="labs/ch14.py"
    --8<-- "labs/ch14.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch14.txt"
    ```

## Before production

- [ ] No real person's face or voice is used without written permission.
- [ ] The tool's licence covers commercial use.
- [ ] Product images are checked against the real product.
- [ ] Published media is labelled where viewers could be misled.
- [ ] Prompt, seed, model version and reviewer are stored.
- [ ] A takedown process has an owner and a response time.

## Questions and answers

??? question "How does a diffusion model create an image?"

    In training, it learns to guess the noise that was added to real images. To create, it begins with pure noise and removes a little at a time, guided by your prompt.

??? question "Why does the same prompt give different pictures?"

    Each run usually starts from different random noise. Fix the seed and settings to repeat a result, as long as the model version is unchanged.

??? question "What does multimodal mean?"

    The model works with more than one kind of information, such as text, images and sound, often by mapping them into a shared space.

??? question "How do you keep a character consistent across scenes?"

    Use the same reference images and description, fix the seed where possible, keep clips short and review each frame that matters.

??? question "How should a company handle deepfake risk?"

    Require consent, verify urgent requests through a second channel, train staff to check the source, monitor for misuse of the brand and prepare a takedown plan.

??? question "Who owns a generated image?"

    It depends on the country, the tool's terms and how much a person contributed. Rules are changing, so ask a legal expert before relying on ownership.
