---
layout: page
permalink: /personal/
title: personal
description: Interests beyond computer science.
nav: true
nav_order: 5
---

## Chinese art history

Chinese art history is one of my interests outside computer science.

## Buddhist art

I’m also interested in Buddhist art.

{% assign notes = site.notes | sort: 'date' | reverse %}
{% if notes.size > 0 %}
## Notes and photographs

<ul class="notes">
  {% for note in notes %}
    <li><a href="{{ note.url | relative_url }}">{{ note.title }}</a></li>
  {% endfor %}
</ul>
{% endif %}

{% comment %}
Add confirmed essays, museum notes, and photo galleries to the notes collection.
{% endcomment %}
