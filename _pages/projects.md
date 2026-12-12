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
{% if projects.size == 1 %}
  {% assign project = projects.first %}
  <section class="project-overview">
    <h2>{{ project.title }}</h2>
    {{ project.content }}
  </section>
{% elsif site.enable_project_categories and page.display_categories %}
  {% for category in page.display_categories %}
    {% assign group = projects | where: "category", category %}
    {% if group.size == 0 %}{% continue %}{% endif %}
    <h2 class="category" id="{{ category | slugify }}">{{ category }}</h2>
    <div class="row row-cols-1 row-cols-md-2">
      {% for project in group %}
        {% include projects_horizontal.liquid %}
      {% endfor %}
    </div>
  {% endfor %}
{% else %}
  <div class="row row-cols-1 row-cols-md-2">
    {% for project in projects %}
      {% include projects_horizontal.liquid %}
    {% endfor %}
  </div>
{% endif %}
</div>
