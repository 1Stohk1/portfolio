+++
title = '{{ replace .Name "-" " " | title }}'
date = {{ .Date }}
draft = true
featured = false
weight = 10
category = "Engineering"
year = "{{ now.Format "2006" }}"
impact = "Key measurable outcome"
description = "Concise one-line project summary for blueprint cards."

# Tech Stack & Links
tech_stack = ["Python", "TypeScript"]
live_url = ""
github_repo_url = ""
featured_image = ""

# S.T.A.R. Method
[star]
  situation = "Describe the context, technical constraint, or initial opportunity."
  task = "What was the specific engineering objective?"
  action = "Detail your architecture decisions, implementation, and core technologies."
  result = "Summarize measurable outcomes, benchmarks, or adoption impact."
+++

## Technical Deep Dive

Expand here with architecture notes, diagrams, benchmarks, or code snippets.
