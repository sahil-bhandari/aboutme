---
name: copy-audit
description: >-
  Use this skill when auditing, reviewing, or editing user-facing copy in
  src/data/profile.ts, index.html, public/manifest.json, or UI components to
  keep text concise, concrete, and free of AI-sounding phrasing.
---

# Copy Audit (Detect-First)

1. Read only the text-bearing files: `src/data/profile.ts`, `index.html` (meta/title lines), and changed UI components.
2. Flag (do not auto-edit until confirmed unless the user asked for edits):
   - **AI buzzwords:** delve, tapestry, testament, leverage, empower, unlock, seamless, robust, cutting-edge, game-changer, holistic, synergy.
   - **Structural tells:** negative parallelism ("not just X, it's Y"), filler transitions, back-to-back ornamental rule-of-three lists.
   - **Low-specificity phrasing:** vague qualifiers ("scalable solutions", "steady delivery", "turned complex problems into clean, maintainable systems") and redundant modifiers ("Over 9+").
   - **Tool fingerprints:** leftover placeholders, raw markdown, citation markers, or UTM params.
3. Preserve em-dash separators in titles/metadata and factual tech stacks.
4. Never pull facts from PDF resume data; keep edits grounded strictly in existing repo facts.
5. After applying approved edits, run the `verify-change` skill.
