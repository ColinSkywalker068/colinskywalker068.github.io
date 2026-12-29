---
layout: page
permalink: /personal/
title: personal
nav: true
nav_order: 5
---

Outside robotics, I’m interested in Chinese art history and Buddhist art.

<section class="art-study" aria-labelledby="art-title">
  <h2 id="art-title">Guanyin in Chinese sculpture</h2>
  <div class="gallery">
    {% for work in site.data.sculptures %}
      <a href="https://www.metmuseum.org/art/collection/search/{{ work.met_id }}">
        <figure>
          <img src="{{ work.image | relative_url }}" width="468" height="624" alt="{{ work.alt | escape }}">
          <figcaption>
            <span class="work-title">{{ work.dynasty }} dynasty</span>
            {{ work.date }}<br>{{ work.material }}
          </figcaption>
        </figure>
      </a>
    {% endfor %}
  </div>
  <p class="art-credit">Images courtesy of The Metropolitan Museum of Art, public domain.</p>
</section>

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
