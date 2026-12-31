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
