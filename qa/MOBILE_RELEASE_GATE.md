# Mobile release gate — 3.12.44 candidate (not production)
Base 3.12.42 main f26b5d157aafe1550a182c79ca2ec2ac1b02911e. This is independent of the account/security candidate 3.12.43. Do not overwrite or merge the latter without approval/revalidation.

Observed in isolated Chromium at 360×640 KO: tutorial button y544–596, harbor entry y612–658 (bottom cut off) and optional controls below viewport. At 390×844 JA all entry controls visible. Compact portrait CSS for short portrait screens keeps nickname, four characters, tutorial, harbor, scenic, guide, and sound within 360×640 in KO and JA; actual touch selection and harbor entry passed in both languages. Review screenshots. The layout change does not affect local or cloud saves, analytics, or authentication.

Fishing: the software-rendered 360×640 baseline sink screenshot shows player's head/body clipped on the left. Candidate increases fishing portrait vertical FOV 57→74 and decreases lure lead 1.65→0.72 maximum (fight lead .48). Landscape framing, automatic hit distance, manual zoom and catch processing stay unchanged. Recheck measured projection and screenshots before release: no side clipping, important rod/catch visible, actual controls accessible. Do not use sampled screenshots as physical-phone FPS evidence.

Test scripts:
- `EGI_QA_CHROME=... python qa/mobile_entry_gate.py ko 360 640`; repeat ja.
- `EGI_QA_CHROME=... python qa/mobile_fishing_frame.py ko 360 640`; repeat ja.
- `EGI_QA_CHROME=... python qa/mobile_release_gate.py ko 360 640`; repeat ja 390 844. Actual tap events and rotation, cast/land/market workflow; all external traffic blocked. Render on phase/scene transitions and on-demand screenshot to keep software renderer manageable. Baseline actual touch avatar select, guide, orientation, cast, bite and hook succeeded. Full completion must be verified.
- Hardware Android/iOS, keyboard and safe-area effects, frame rates, sustained thermal behavior still unverified. Do not claim mobile store release readiness.

Final exact .44 candidate Japanese actual touch sink/hook/fight projection PASS at 360×640; both framebuffer images visually confirm character entirely in frame and visible rod bend. See evidence/mobile44. Korean actual post-rotation route reached landing using coordinate touches; completion still pending, not released.

**Actual post-rotation Korean touch test found a second release blocker:** landing touch succeeded and reached landed. At 360×640, shime y594–638 was intercepted by modal, keep y645–689 below viewport. Added scoped short-portrait catch-result grid with safe-height row, compact art and two-column action buttons, full-width keep button. Must test actual shime/keep + preview/back and release and market in both languages before deployment. `qa/mobile_catch_gate.py` sets synthetic legal shore catch but uses real landing and actual touchscreen target checks thereafter. Baseline defect evidence pre-catch-fix-ko360.json.
