---
layout: page
permalink: /publications/
title: publications
nav: true
nav_order: 2
---

{% capture paper_count %}{% bibliography_count %}{% endcapture %}
{% assign paper_count = paper_count | plus: 0 %}
{% if paper_count > 1 %}{% include bib_search.liquid %}{% endif %}

<div class="publications">

{% bibliography %}

</div>
