# Browser Storage Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans; test exact scope in both packaged paths.

**Goal:** Show where standalone translation stores exact categories; independently clear rebuildable cache without touching protected records or SOP.
**Architecture:** The existing application remains the sole authority for persistence and deletion. A small panel reads only registered keys and existing sanitized counters, and invokes existing category actions without broad clears. SOP retains its own settings panel and isolated translation bridge.
**Tech Stack:** Static HTML, ECMAScript modules, LocalStorage, IndexedDB, Playwright.
**Spec:** This document's constraints implement the 2026-12-21 owner's two-site storage-management request.
- The filesystem path of browser data is not exposed; use origin and logical storage type, with only the name for a previously selected backup folder.
- Never claim the origin quota estimate is per-site; size of LocalStorage is approximate data bytes, not allocation; IndexedDB uses existing record counts.
- Only same-file repeat cache one-click; explicit confirmation for durable records or other saved research. Do not add automatic deletion of personal history, or delete original files, and do not share the standalone UI into the SOP helper.
- Backups keep existing checked restore/deletion barriers; do not create a new backup or network path.
- [ ] RED: unit/panel coverage missing on original package.
- [ ] GREEN: exact-key inventory and actionable control; exercise packaged site with a safe cache, protected translator item, and unrelated exact same-origin key.
- [ ] Verify build and required Actions on final code-only PR, then independently verify public surfaces once permitted.
