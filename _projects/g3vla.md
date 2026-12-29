---
layout: page
title: G³VLA
description: How can a robot combine images from different camera angles?
category: Robot Learning
importance: 1
img: assets/img/publication_preview/g3vla.webp
img_alt: G³VLA camera geometry and training architecture
permalink: /projects/g3vla/
---

We use camera calibration to help a vision-language-action model combine views of the same scene. The model encodes the direction of each camera ray and uses cross-view attention to match features across images.

We tested G³VLA on real robots and three simulation benchmarks (LIBERO, RoboCasa24, and RoboTwin2.0). We also measured how changes in camera position affected manipulation.

<div class="project-links">
  <a class="btn btn-sm" href="{{ '/publications/#peng2026g3vla' | relative_url }}">Paper and citation</a>
  <a class="btn btn-sm" href="https://sites.google.com/view/g3vla">Robot demonstrations</a>
</div>

<figure class="research-figure">
  <img src="{{ '/assets/img/publication_preview/g3vla.webp' | relative_url }}" width="1200" height="645" loading="lazy" data-zoomable alt="G³VLA architecture showing the camera geometry module, policy backbone, and action prediction">
  <figcaption>G³VLA architecture. Resized from <a href="https://arxiv.org/abs/2606.24472">Peng et al.</a> (<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>).</figcaption>
</figure>
