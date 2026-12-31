---
name: verify-change
description: >-
  Use this skill when verifying code changes, running checks before a commit,
  or checking CI/deploy parity in this repo.
---

# Verify Change

Run the project's full check chain efficiently (PowerShell 5.1 syntax — use `;` and `if ($?)`):

1. Run targeted Vitest first while iterating:
   `npx vitest run <path-to-test>`
2. Run the full verification chain once before reporting done or committing:
   `npm run format:check; if ($?) { npm run lint }; if ($?) { npm test }; if ($?) { npm run build }`
3. If `public/sitemap.xml`, `public/robots.txt`, or `public/manifest.json` changed, confirm they exist in `build/`:
   `Test-Path build/sitemap.xml, build/robots.txt, build/manifest.json`
4. If `.github/workflows/ci.yml` or `.github/workflows/deploy.yml` changed, confirm both keep identical `format:check`, `lint`, `test`, `build`, and Linux native binding guard steps.
5. Report exact observed counts, durations, and bundle sizes from command output.
