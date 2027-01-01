---
name: plan-i18n
description: Plans languages, translation keys, plural rules, formats and text length for a product. Use when a product has or may get more than one language, or when texts, dates, numbers or currencies are specified.
---

<!-- GENERATED - edit .ai/ instead, then run: node .ai/core/scripts/ai.mjs sync -->

# Plan internationalisation

Output: `docs/03-specs/i18n.md`. Template: `.ai/core/templates/i18n.md`.

1. Languages for version 1 and later, the default, how the language is chosen, and what happens when a text is missing.
2. Keys describe the place and purpose: `habit.edit.save`. Do not use the text itself as the key.
3. Never build sentences from parts. Use placeholders with names, and the plural rules of the language: Vietnamese has one form, English two, others more.
4. Dates, times, numbers and currencies come from the platform's locale functions. Note the first day of the week and the time zone rule.
5. Layout: allow about 40 % more length than English; check line height with Vietnamese diacritics; mirror the layout only if a right-to-left language is planned.
6. Say who writes and who checks translations.

One language only? Still keep texts in one resource file, and write in one sentence that i18n is postponed.
