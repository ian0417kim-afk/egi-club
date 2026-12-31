# EGI CLUB wearable release gate

Run before changing or releasing character rigs, wearable meshes, clothing shaders, or character animation. Uses the actual game entry point and existing WebGL renderer with a local synthetic save. External network calls are blocked, and no production save or player account is touched.

Install the Python Playwright package and its Chromium browser in a test workspace. Set EGI_QA_CHROME if using a custom Chromium binary and EGI_QA_OUTPUT for screenshots and JSON (default /tmp/egi-qa).

```sh
python qa/wardrobe_matrix.py .
python qa/wardrobe_shop.py . pc
python qa/wardrobe_shop.py . mobile
```

Release only when:
- Each of BRO, GO, MOON and JAY has exactly one dedicated wearable set; all old C3 bone children and old boot/hat meshes are invisible while the dedicated rig is active.
- Each boot, hat, glove and coat is equipped and removed; base appearance restores, and no unexpected active visual remains.
- Korean PC high quality and Japanese mobile auto quality purchase, swap and remove through store UI without wrong cash, inventory or save changes; no JavaScript or WebGL program errors.
- Inspect the saved **front, side, moving, seated and fishing** screenshots. A passing boolean alone is not a visual quality gate; reject detached shafts, duplicate boots, cuff/hair penetration, missing or overlapping accessories, or unnatural clipping.


## Optional campaign attribution release gate
`python qa/campaign_consent.py .` checks the actual analytics implementation in a browser with a synthetic transport and **all external traffic blocked**. It proves that entry alone binds no analytics records, consent can be declined, previous explicit denial is retained, only the allowlisted `src=yt-ja` / `src=yt-ko` promotional source and selected UI language + touch/pointer mode are tagged, and arbitrary URLs are ignored. The fixture is not a production user and never contacts Firebase.

The corresponding `firebase/beta67-campaign.fragment.json` is a narrowly scoped analytics-rule fragment. It must be merged at `rules.beta67` without replacing unrelated production authorization rules. Verify the old client and valid opt-in tags are accepted, unknown fields, contradictory or invalid tags, cross-user writes, unauthenticated writes, and user reads are denied before deploying the client. Do not collect behavior or campaign tags without explicit consent; report campaign session-days, not video clicks or unique people.


## Scene transition regression gate (3.12.27)
Run `python qa/scene_transitions.py . pc` and `python qa/scene_transitions.py . mobile` in an isolated workspace. It exercises actual travel menu, free bike, confirmation cancel/accept, port return, roadside dismount/remount, and visible canvas ownership. The fresh-frame cover must clear only after the appropriate render, the hidden modal must not shrink/render the road framebuffer, and cash/house must remain unchanged. The synthetic fixture blocks all external calls; no production user records are touched. A software renderer's absolute first load is not a real-phone FPS or latency measurement.

## Outdoor venue camera and entrance regression gate (3.12.28)
Run `python qa/interior_entries.py candidate pc` and `python qa/interior_entries.py candidate mobile` from the checkout with `EGI_QA_CHROME` pointing to an installed Chromium executable. Use the actual isolated game entry point, Korean desktop and Japanese mobile viewport. Tests place the synthetic player at legal approach positions, then use the actual keyboard/mobile interaction and venue/exit buttons. They verify that the market, fishing club and cafe buildings remain visible with the camera directed into their rear, front and side, that the chosen facade is restored when exiting, that a side click plans a walk rather than clipping through the walls, that the destination scene is rendered before the cover clears, and that SEA and home records are preserved. External calls are blocked. For the baseline reproduction only, copy the 3.12.27 index to /tmp/egi328-baseline.html and run `python qa/interior_entries.py baseline pc`. Do not interpret the software renderer's duration as physical-phone performance.

## First session, fishing and portable-save regression (3.12.29)
Run `python qa/camera_fishing.py pc` and `python qa/camera_fishing.py mobile` against this checkout with EGI_QA_CHROME. Uses synthetic fresh local records, actual guide, casting, bite, hook, repeated reel and landing/release, and captures views. It checks wide initial camera, live depth and line, real rod segment angle at hit, species catch SVG and in-world model, restoration of the walking view, and unchanged SEA. No production network traffic. Review screenshots; software rendering timing is not device FPS.
Run `node qa/rod_curve.mjs` for length-preserving rod curve and pulse timing. Run `python qa/portable_save.py` for actual separate browser profile export/invalid/cancel/reimport/previous backup download and Japanese label. Only synthetic records, not Firebase accounts or production storage.
Run `python qa/catch_preview.py pc` and `python qa/catch_preview.py mobile` for a synthetic port catch fixture: verify the newly rendered close-up is at the same player position, the processing dialog is restored without altering catch state, and the walk action is not blocked by the mobile dock. The fixture enters the genuine game and triggers the genuine landing UI; full natural fishing is covered separately by camera_fishing.py.

## Outdoor camera regression (3.12.30)
Run `python qa/outdoor_camera.py pc` and `python qa/outdoor_camera.py mobile` against an isolated checkout with EGI_QA_CHROME. Verifies real road menu, wide/near/cockpit view cycle, wheel/touch pinch, independent yaw/pitch and reset, camera terrain clearance, foot overview, manual zoom/drag, shoreline cast and automatic return to foot view, mount and port transitions, SEA and existing house. For a separate moving-vehicle test, run `python qa/outdoor_camera_moving.py mobile`. All fixtures block external requests; camera reach or frame time on a software renderer is not physical-phone performance.
