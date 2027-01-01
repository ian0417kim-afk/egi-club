# EGI CLUB release gates

**Objective:** A free, relaxing Jeju fishing and settlement game for Korean and Japanese players. Progress only after the previous gate is verified; a deployment succeeding is not the same as a game test passing. Keep the current live free web build available and never reset production player data.

| Gate | Required evidence | Current status (2027-01-01 KST) |
|---|---|---|
| 1. Core loop | New nickname/avatar, guided first cast, hook/land, shime/keep, correct market proceeds, purchase equipment, inspect priced lots, same-browser save/reload, KO/JA | Passed browser regression in 3.12.34 (physical devices are separate) |
| 2. Movement & stability | All ten port destinations, legal shore and venue access, fresh-frame transitions (including road/foot, cancel/return), front/back/side indoor access, road/foot/mount, reasonable responsive controls | Passed web gate in 3.12.35: ten port changes, road/foot and indoor routes; real-device performance remains Gate 5 |
| 3. Data & identity | Export/import/cancel/corrupt-save recovery, equipment/SEA/home preservation, scoped authenticated storage and rules, account linking and multi-device merge protection, privacy and clear consent, user-data deletion path if accounts are introduced | In progress: 3.12.36 validated portable backups; 3.12.37 candidate passed 18 local Firebase SDK emulator/guard tests; Google identity migration and production rules compatibility remain separate |
| 4. Gameplay & presentation | Four avatars, walking/running/bicycle, gesture transitions, equipment clipping, fish animation, house types/interiors/storage, underwater feedback, contextual camera, map signs and complete natural KO/JA language | Pending; inspect rendered images as well as assertions; no paid asset dependencies |
| 5. Release candidate | Real Android/iOS mobile and desktop play tests, supported browser/device matrix, network reconnect and load, published build hash, rollback plan, clear release notes, no critical blockers | Pending; hardware FPS and real-device OS/browser verification cannot be inferred from software rendering |

## Evidence and stop rules
- Use the live game's exact version as the base, record the candidate commit and published file hashes. Never write test records to Firebase production. Use local synthetic profiles and block all external requests.
- No real-money changes, destructive resets, broad rule relaxations, or paid tools without approval. User data and progress must survive updates.
- Test a reproduced bug before the fix, verify it after the fix, re-run related regressions, and only then deploy a narrowly scoped patch. Stop on critical data loss, broken first session, unusable controls, or unsafe storage access.
- Separate actual rendered views and software-only simulation from real physical smartphone performance. Capture real device results separately.
- Phase 2 scripts: existing scene_transitions.py and interior_entries.py plus stage2_ports.py. The last runs the actual free-port UI on all ten destinations, observes the immediate visible cover and destination framebuffer, and checks legal shoreline/entrances and unchanged SEA/home data. It draws a real frame when the scene key changes; other observation frames omit redundant GPU work. Run with EGI_QA_CHROME and EGI_QA_OUTPUT set.
- Record findings with date, exact platform / locale, scope and unresolved items. Do not call a gate complete if a required test remains unverified.

## Gate 3, revision conflict check (2027-01-01 KST)
- 3.12.36 baseline: exact shipped sync function lost a competing save in a synthetic two-client local database test. This does not establish that a production player lost data.
- 3.12.37: compare the confirmed cloud revision/body/timestamp in an SDK transaction and abort on a different record, account or active gameplay. The auto-save marker compares revision and exact body because SDK timestamp snapshots may be estimated. No new database fields.
- Repeatable test: install Firebase JS SDK 13.4.0 and Firebase CLI 14.27.0 in a separate folder (Java 21). Copy qa/cloud_save_emulator.rules.json to database.rules.json, use a firebase.json database emulator at 127.0.0.1:9000, start with project demo-egi-test, then run EGI_QA_MODULES=/absolute/path/to/dependencies node qa/cloud_save_emulator.mjs candidate. Rules are synthetic test-only rules, NEVER deploy them. Test targets the local demo-egi-test-default-rtdb namespace.
- Evidence: 18 pass, including competing creation/deletion/new revision/same-revision different body, automatic save, cancel, offline, identity changes during read and confirmation, invalid local save, cross-account access denied under synthetic owner-only rules, local restore guard. Existing portable 20-case parser suite and browser export/import regression also passed. No production records touched.
- Existing old browser versions are not retroactively patched; require refresh for the client-side protection. Do not claim that emulator success validates deployed production rules. Google account linking, account recovery and deletion require a separately verified plan; no provider activation or data migration in this patch.
