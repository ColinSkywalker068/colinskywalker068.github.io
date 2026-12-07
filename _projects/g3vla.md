---
layout: page
title: G³VLA
description: Calibrated multi-view perception for vision-language-action models.
category: Robot Learning
importance: 1
img: assets/img/publication_preview/g3vla-teaser.webp
permalink: /projects/g3vla/
---

## Motivation

Calibrated cameras provide geometric information about how views relate. Vision-language-action models typically learn those relationships from image tokens. G³VLA studies how giving a model that information directly can help it reason across camera views during manipulation.

## Approach

G³VLA adds camera-ray embeddings, projective positional encoding, and cross-view attention to the visual pathway of pretrained policies. During training, the module can learn from simulator point maps or camera-based teacher predictions.

<figure class="research-figure">
  <img src="{{ '/assets/img/publication_preview/g3vla.webp' | relative_url }}" width="1200" height="645" loading="lazy" alt="G³VLA architecture showing the camera geometry module, policy backbone, and action prediction">
  <figcaption>Architecture diagram from Peng et al., <a href="https://arxiv.org/abs/2606.24472">G³VLA</a>, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Resized from the paper.</figcaption>
</figure>

## Evaluation

The paper evaluates G³VLA on LIBERO, RoboCasa24, RoboTwin2.0, and real-robot manipulation. The camera-shift experiments measure robustness when the camera viewpoint changes.

## Resources

[Publication and citation]({{ '/publications/#peng2026g3vla' | relative_url }}) · [Project website and demonstrations](https://sites.google.com/view/g3vla)
