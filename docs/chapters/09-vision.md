---
title: "Computer vision"
description: "Turn pixels into decisions that still hold in bad light."
---

# Computer vision
Turn pixels into decisions that still hold in bad light.
{ .promise }

<div class="stage" data-scene="filter"></div>

## The incident

Meridian's shelf camera read price tags with 98% accuracy in the lab. A technician then bumped the bracket. The picture moved slightly and accuracy collapsed. The lab below repeats it: shift every image by **one pixel** and a 98% model falls to 47%.

## Checking a parcel on a conveyor

```mermaid
sequenceDiagram
  autonumber
  participant C as Camera
  participant E as Edge computer
  participant M as Vision model
  participant B as Conveyor control
  actor O as Operator
  C->>E: Frame, with light level and time
  E->>E: Is it sharp, bright and framed?
  alt Image quality is poor
    E->>O: "Clean or adjust camera 4"
  else Image is usable
    E->>M: Cropped parcel
    M-->>E: Damaged corner, 0.91, with box position
    E->>B: Divert to inspection
    B-->>O: Show the photo and highlighted area
    O->>E: Confirm or correct
  end
```

The quality check comes first. A model will give a confident answer for a blurred photo, so do not ask it. The model runs beside the belt because a round trip to the cloud can be slower than the parcel.

## Inside the model, and around it

```mermaid
flowchart LR
  I["Pixels"] --> F1["Filters find edges"]
  F1 --> P["Pooling keeps<br/>strong signals"]
  P --> F2["Shapes and parts"]
  F2 --> T{"Which task?"}
  T --> C["Classify<br/>one label"]
  T --> D["Detect<br/>boxes"]
  T --> S["Segment<br/>every pixel"]
  A["Shifted, darker,<br/>rotated copies"] -. "training only" .-> I
```

## What this solves

| Problem | Without it | With it |
|---|---|---|
| Tired inspectors | Checks fade late in a shift | Every item gets the same check |
| Small camera changes | Accuracy collapses | Augmentation and quality checks |
| Few labelled photos | Not enough to train | Transfer learning |
| Unexplained rejects | "The computer said no" | A box shows the reason |

## Try it

This lab repeats the idea with numbers small enough to check by hand. Install what it needs with `pip install numpy scikit-learn`.

=== "Code"

    ```python title="labs/ch09.py"
    --8<-- "labs/ch09.py"
    ```

=== "Output"

    ```text
    --8<-- "labs/output/ch09.txt"
    ```

## Before production

- [ ] Test photos come from the real cameras, at night and when dusty.
- [ ] Small shifts, rotations and dark images are in the test suite.
- [ ] Poor images are refused, not guessed.
- [ ] Boxes are checked for position as well as label.
- [ ] Faces and number plates are blurred or never stored, unless you have a clear legal basis.
- [ ] There is a safe behaviour when the camera or model is offline.

## Questions and answers

??? question "What does a convolution do?"

    It slides a small grid of weights over the image, multiplying and adding at each position. A high result means the pattern was found there.

??? question "Why is that better than connecting every pixel to every neuron?"

    It uses far fewer weights and can find the same pattern anywhere in the image, instead of learning each position separately.

??? question "Classification, detection and segmentation: what is the difference?"

    Classification gives one label per image. Detection adds a box for each object. Segmentation labels each pixel. Labelling cost rises in that order.

??? question "What is data augmentation, and when does it hurt?"

    It creates changed copies, such as shifted or darker images, with the same label. It hurts when the change alters the meaning: a 6 turned upside down is a 9.

??? question "You have 300 photos. What do you do?"

    Start from a model already trained on a large image collection and retrain its last layers. Add careful augmentation, and test on photos from different days and cameras.

??? question "The model finds cows only on grass. What happened?"

    It learned a shortcut from the background. Vary the backgrounds, test on unusual scenes and inspect which areas affect the decision.
