# Localization / 현지화

`locale.js` is a same-origin, display-only adapter. It is generated from `i18n/locale.tsv` (stable key, Korean, Japanese, English, Traditional Chinese, Simplified Chinese) and `i18n/runtime-template.js`:

```
python i18n/build.py
node --check locale.js
```

Change language in title or settings; the only locale-specific stored preference is `egi-locale-v1`. Canonical Korean item/region IDs, save state and user-provided nicknames remain unchanged. Existing 3D name/sign sprites refresh on region rebuild or reload. Text not covered by the catalog falls back to Korean rather than inventing new data. No external translation service is called.

**RC scope:** 549 five-language keyed entries. Five locale entry and language switch/save integrity tests, English actual guided catch/sale and elder interaction tested in the browser (market and elder travel fixture shortcuts in English-specific test). Long NPC conversations, some catalog text and dynamic labels, rare startup errors and full accessibility/native language QA remain pending. Foreign-language release is not yet certified. Use a native speaker per locale and verify every player-facing string before overseas launch.
