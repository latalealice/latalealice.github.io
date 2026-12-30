---
layout: none
permalink: /alice-classic/writing.js
sitemap: false
---
window.ALICE_WRITING = [
{% for entry in site.posts %}{% if entry.alice_studio == true %}
{
 slug: {{ entry.slug | jsonify }},
 title: {{ entry.title | jsonify }},
 canonical: {{ entry.url | jsonify }},
 date: "{{ entry.date | date: '%Y-%m-%d' }}",
 tags: {{ entry.tags | jsonify }},
 category: {{ entry.category | jsonify }},
 subtitle: {{ entry.excerpt | strip_html | normalize_whitespace | jsonify }},
 cover: {{ entry.cover | jsonify }},
 text: {{ entry.content | strip_html | normalize_whitespace | jsonify }}
},
{% endif %}{% endfor %}
];
