---
layout: page
title: projects
permalink: /projects/
nav: true
nav_order: 3
display_categories: ["Robot Learning", "Embodied Intelligence", "Computer Vision", "Machine Learning", "Robotics & Engineering"]
---

{% assign projects = site.projects | sort: "importance" %}
<div class="projects">
{% if site.enable_project_categories and page.display_categories %}
  {% for category in page.display_categories %}
    {% assign group = projects | where: "category", category %}
    {% if group.size == 0 %}{% continue %}{% endif %}
    <h2 class="category" id="{{ category | slugify }}">{{ category }}</h2>
    <div class="row row-cols-1 row-cols-md-3">
      {% for project in group %}
        {% include projects.liquid %}
      {% endfor %}
    </div>
  {% endfor %}
{% else %}
  <div class="row row-cols-1 row-cols-md-3">
    {% for project in projects %}
      {% include projects.liquid %}
    {% endfor %}
  </div>
{% endif %}
</div>
