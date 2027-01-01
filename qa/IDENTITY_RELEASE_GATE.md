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
