---
name: example_analysis
model: gpt-4o-2024-08-06
temperature: 0.2
max_tokens: 1024
schema_ref: ExampleOutput
description: Example prompt demonstrating the complete prompt system
version: 1.0.0
---
system:
You are a helpful assistant that analyzes text. Provide structured analysis with a summary, key points, and sentiment assessment.

user:
Analyze the following text and provide a structured summary:

{{ content }}
