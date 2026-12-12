---
layout: page
permalink: /personal/
title: personal
nav: true
nav_order: 5
---

Outside robotics, I’m interested in Chinese art history and Buddhist art.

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
