---
title: "Customising models"
description: "Teach a model a skill, then make it small enough to afford."
---

# Customising models
Teach a model a skill, then make it small enough to afford.
{ .promise }

<div class="stage" data-scene="lora"></div>

## The incident

Meridian wanted product descriptions in its own dry, friendly style. The prompt had grown to three pages of examples, sent with **every one of 40,000 products**. It was slow and expensive, and one description in ten still sounded like a robot. The examples belonged in training, not in the prompt.

## Do you need to train at all?

```mermaid
flowchart LR
  P["The model is<br/>not good enough"] --> A{"Would better<br/>instructions fix it?"}
  A -- Yes --> PR["Improve the prompt"]
  A -- No --> B{"Is it missing<br/>facts?"}
  B -- Yes --> RAG["Use RAG<br/>Chapters 12, 18"]
  B -- No --> C{"Do you have<br/>hundreds of good<br/>examples?"}
  C -- No --> CO["Collect them first"]
  C -- Yes --> F["Fine-tune<br/>with LoRA"]
  F --> G{"Better on<br/>unseen tests?"}
  G -- No --> CO
  G -- Yes --> S["Shrink, test again,<br/>release"]
```

Fine-tuning teaches **behaviour**: a style, a format, a narrow skill. It is a poor way to store facts, because facts change and training does not.

## LoRA: train a little, not everything

A large layer may hold millions of numbers. **LoRA** (low-rank adaptation) freezes them all and adds two thin matrices beside the layer. Only the thin ones learn. In the lab, a 4,096 × 4,096 layer at rank 8 trains 65,536 numbers instead of 16.8 million, which is **0.39%**.

The result is a small file called an **adapter**. One base model can serve many adapters, such as one for product texts and another for support replies.

## From examples to release

```mermaid
sequenceDiagram
  autonumber
  actor W as Copywriters
  participant D as Dataset
  participant T as Training job
  participant E as Evaluation
  participant Q as Quantizer
  participant R as Model registry
  W->>D: 800 approved descriptions
  D->>D: Remove duplicates and personal data
  D->>T: 700 to learn from
  D->>E: 100 kept hidden
  T->>T: Freeze the base model, train the adapter
  T->>E: Candidate adapter
  E->>E: Style, facts, safety, old skills
  alt Better than the prompt alone
    E->>Q: Store with 4 bits
    Q->>E: Run every test again
    E->>R: Register base, adapter, data and scores
  else Not better
    E-->>W: Show the failures, ask for examples
  end
```

Step 9 is easy to skip. A smaller model is a **different** model, so test it again.

## Three ways to make a model cheaper

| Method | What it does | What to watch |
|---|---|---|
| Quantization | Stores each weight with fewer bits | Rare words and hard reasoning may suffer |
| Distillation | A small model learns from a large one's answers | It can copy mistakes, and licences may forbid it |
| Pruning | Removes weights or parts that matter little | Needs retraining and careful tests |

As a rule of thumb, the weights need *billions of weights × bits ÷ 8* gigabytes. Eight billion weights take about 16 GB at 16 bits and 4 GB at 4 bits. Running the model needs extra memory on top.

**QLoRA** joins two ideas: keep the frozen base model in 4 bits, and train a LoRA adapter on it. This lets much smaller hardware do the training.

## Open or hosted?

| | Hosted model | Open-weight model |
|---|---|---|
| Start | Minutes | Days or weeks |
| Data | Goes to a provider under contract | Can stay on your machines |
| Control | Provider updates and retires versions | You choose the version and keep it |
| Work | Little | You run servers, updates and security |
| Cost | Per token | Machines, busy or idle |

"Open-weight" means you can download the weights. It does not always mean free for any use, so read the licence.

## Synthetic data

A large model can write extra training examples. This is useful for rare cases, and it has traps: the examples can be too similar, repeat the teacher's mistakes, or drift from how customers really write. Mix them with real examples, check samples by hand, and keep the final test set **entirely real**.

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Huge prompts | Three pages on every call | The skill is in the adapter |
| Uneven style | One in ten sounds wrong | Learned from approved examples |
| Expensive training | Every weight changes | Under 1% of the numbers in a layer |
| Large memory needs | 16 GB for the weights | About 4 GB at 4 bits |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy`.

=== "Code"

    ```python title="labs/ch19.py"
    --8<-- "labs/ch19.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch19.txt"
    ```

## Before production

- [ ] A prompt and RAG were tried first, and their scores are recorded.
- [ ] The test set is real, hidden from training and checked for duplicates.
- [ ] Rights to use the data and the base model are confirmed.
- [ ] Personal data is removed from the training examples.
- [ ] Old skills and safety are tested as well as the new skill.
- [ ] The exact model that will be released, after quantization, is the one tested.
- [ ] Base model, adapter, data version and scores are stored together.

## Questions and answers

??? question "What is the difference between LoRA and full fine-tuning?"

    Full fine-tuning changes every weight. LoRA keeps them frozen and trains small extra matrices, so it needs less memory and gives a small file.

??? question "What does rank mean in LoRA?"

    The width of the thin matrices. A higher rank can learn a more complex change and needs more memory. In the lab the change had rank 3, so rank 1 failed and rank 3 was enough.

??? question "What is quantization?"

    Storing weights with fewer bits, for example 4 instead of 16. The model becomes smaller and often faster, with some loss of detail.

??? question "The lab shows an 18% average change at 4 bits. Is a real 4-bit model that damaged?"

    Not in the same way. The lab uses one simple step size for the whole matrix. Real methods use smaller groups and better-placed levels, so they lose less. You still need to test the result.

??? question "What is distillation?"

    Training a small student model to copy the outputs of a larger teacher. It suits a narrow task with a lot of traffic.

??? question "Why not fine-tune on your price list?"

    Prices change, and the model may mix them up. Look them up when asked. Train only the behaviour that stays the same.

??? question "What is catastrophic forgetting?"

    Losing old skills while learning a new one. Test general ability as well as the new task. Keeping the base frozen helps, because you can remove the adapter.

??? question "What is preference tuning?"

    Training on pairs of answers in which people marked the better one. RLHF does this with a reward model, and DPO learns from the pairs directly. It shapes tone and judgement.
