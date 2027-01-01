# EGI CLUB account upgrade release gate (not live)
2027-01-01. Existing live game uses anonymous Firebase identity plus local browser state; Google account sign-in is not enabled by this file or the QA branch.

## Model
- Keep guest play free and frictionless. An account is optional, for transferring progress and recovering it on a new device.
- For a guest converting to a new Google account, link the provider to the current anonymous UID (not sign in as an unrelated user). Pause autosave, snapshot the local game, and verify the same UID and the saved record after completion. Do not reset nickname or progress.
- New-device returning players: keep the current guest/local record untouched until the Google identity is authenticated and the player has explicitly reviewed the existing cloud record and selected restoration or cancellation. Back up existing local progress before switching. Do not overwrite cloud automatically on sign-in.
- Existing-provider collision: stop the link; retain both records. Present recovery choices only after a verified backup and explicit confirmation. Never sum currencies, silently discard a house, or merge accounts merely because display names match. No automatic account deletion.
- Account switching requires teardown of old presence, nickname claim, listeners and auto-save association. Multiplayer.load currently caches uid; change lifecycle deliberately in candidate, not by swapping the authentication user behind a loaded session. Guest local progress must remain isolated from a newly authenticated account.
- Use the Google provider via a user gesture; test popup cancellation, network failure, browser restrictions and mobile in-app browser. Do not add redirect fallback until authorized domains and browser storage behavior are verified. Never save email or identity token in analytics/nickname/public presence.
- Reauth and verified account-deletion flow: inventory all account-linked records, define permitted retention for anonymized analytics, offer accessible deletion inside the app and via a web request page before app store submission; deleting just the Auth account is insufficient. Document policy, protect private records, no live deletion/migration during QA.

## Tested isolated building blocks (not production integration)
Local Firebase Auth + RTDB emulators, fake Google credential, synthetic record only:
1. Link anonymous user to Google, same UID and exact cloud record preserved.
2. Second independently initialized SDK signs in with the same Google credential, same UID, reads identical save.
3. Link collision leaves both accounts and both records intact; no silent merge.
4. Unrelated anonymous account cannot read the other user's record under synthetic owner-only test rules.
Run SDK 13.4.0 against local demo-egi-test auth port 9099, DB port 9000; use qa/cloud_save_emulator.rules.json test-only rules; EGI_QA_MODULES=/absolute/path/to/dependencies node qa/auth_link_emulator.mjs. No real Google OAuth or production Firebase access. These are foundational SDK tests, not proof of browser UI integration, real domain authorization, physical devices, or production rules.

## References
- https://firebase.google.com/docs/auth/web/account-linking
- https://firebase.google.com/docs/emulator-suite/connect_auth
- https://support.google.com/googleplay/android-developer/answer/13327111

## 3.12.38 personal cloud UI candidate (NOT live)
This branch implements same-UID Google linking for the current anonymous player and a separate authenticated personal-cloud restore session for a returning device. The latter intentionally keeps the public multiplayer UID and presence unchanged, rather than switching a cached Multiplayer UID behind a running session. The account panel states that the public online nickname is separate. The returning-device restore requires explicit confirmation, backs up the existing local profile, writes the new cloud binding only alongside the validated local restore, and never auto-overwrites the cloud at sign-in. The binding must match the Firebase secondary auth user for saves and restores; if authentication is lost, the app must not silently fall back to the guest cloud. Disconnect stops autosave and preserves local progress with an explicit warning.

Remaining release gates: real Google OAuth provider configuration and authorized domain, actual popup and mobile-browser behavior, a sign-out/account-switch flow that safely clears or explicitly preserves local data, public identity/nickname ownership across devices, in-app and web data deletion plus retention policy. No production activation or deployment before these responsibilities are resolved. The emulator wrapper uses fake Google credentials only, with actual SDK account linking and database authentication; it does not validate real OAuth.

Browser regression instructions: install SDK 13.4.0, CLI 14.27.0 and esbuild in a separate QA dependency folder. Copy qa/identity_emulator_sdk.mjs there and bundle using esbuild --bundle --format=esm --platform=browser; copy qa/identity_emulator.rules.json as the emulator-only rules. Start Auth and RTDB emulators under demo-egi-test at 127.0.0.1 ports 9099 and 9000. Run qa/identity_ui.py with EGI_QA_SDK absolute bundle and EGI_QA_CHROME absolute Chromium path. The script serves a patched candidate on loopback, blocks requests outside loopback and never uses real Google or production Firebase.

2027-01-01 10:19 KST: candidate browser test exited 0 (7 checks: KO guest, OAuth cancel, same-UID link+save; JA collision, restore cancel, validated 190000 SEA/home restore from 7000 SEA with prior backup, subsequent save to the original Google private UID). Synthetic OAuth provider and real Firebase local SDK; mobile viewport only, not physical phone. The original 18 SDK CAS/guard checks and 20 portable parser checks also passed. Expected blocked external request logs and the simulated credential-collision HTTP 400 were observed; no uncaught page error. Candidate is still isolated from main.
