# Gestão Financeira Corporativa — Agent Guide

## Agent skills

### Issue tracker

Issues and specs for this repo live as GitHub Issues in `Fazekas31/gestaofinanceira` via the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Canonical labels (`needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). See `docs/agents/triage-labels.md`.

### Domain docs

Single-context domain docs (`GLOSSARY.md` at repo root). See `docs/agents/domain.md`.

## Repository Rules

- Follow `CODING_STANDARDS.md` and `GLOSSARY.md` across all backend and frontend work.
- Work in small vertical slices (tracer bullets), test-first (Red → Green) at the agreed seams, with small descriptive commits referencing `#<issue>`.
- Avoid over-engineering: keep NestJS modular (`AuthModule`, `UsersModule`, `CategoriesModule`, `TransactionsModule`) and React functional, clean, and concise.
