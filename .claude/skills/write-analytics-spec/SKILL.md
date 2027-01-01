---
name: write-analytics-spec
description: Defines the few product events and metrics that show whether the goals are met, with privacy rules. Use when the PRD has measurable goals, or when someone asks to track behaviour.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Write the analytics spec

Output: `docs/03-specs/analytics.md`. Template: `.ai/core/templates/analytics.md`.

1. Start with the goals in the PRD. For each: the question, the metric, the smallest set of events that answers it. No goal, no event.
2. Event names: `object_action` in the past tense, for example `habit_completed`. For each: when exactly it fires, properties with type and allowed values, the screen, the story.
3. **Privacy:** no names, email addresses, free text or exact location in events. Say whether consent is needed, how to refuse, and how long data is kept.
4. Events never block or slow down the product, and fail silently.
5. Test builds do not send events to the production project.

Around ten events are enough for a first version.
