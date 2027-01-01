# 3.12.41 home-only camera cutaway gate

## Regression target
A 3.12.40 modern home on an emulated Japanese landscape phone rendered as a small dollhouse, roughly 35% of the image width, with a large flat grey surround. The shared store camera is inappropriate for the much smaller house. The first 3.12.41 candidate also showed a foreground wall covering the avatar on entry. This was caught by inspecting actual renderer screenshots, not merely by checking projected coordinates.

## Narrow fix
A home-specific preset (tilt .66, range 6.55; 60° landscape / 76° portrait FOV; portrait scaling) biases the target 78% toward the room centre, retaining player following, orbit and zoom. The home background is muted deep teal. Home-only cutaway wall logic hides walls on the camera-facing outside sides before normal ray occlusion; other indoor rooms and outdoor movement preserve their existing camera. Reset restores the home-specific distance. No production records, home pricing, owned lots, equipment or save schema are changed.

## Actual regression
Source index blob: dfe7ffa276c2bb531b3a2cdd070760dfc96fb4c7. Reproduce with qa/home_actual_gate.py. Synthetic offline saves on egi.local; local signed-in state and external production network are not used. Modern Japanese landscape viewport: wrong PIN rejected; correct PIN entered; equipped boots stored (auto-unequipped) and retrieved with ownership retained; egi stored and retrieved; visible tea sip and interruption by movement; returned to owned plot; SEA 190,000 unchanged. Eight logged steps and no page or shader errors. Actual rendered entry and kitchen screenshots show visible avatar and furniture. Basalt Korean desktop viewport: real entrance/exit with the same synthetic fixture, no page or shader errors, no SEA change. Actual entry screenshot inspected. SEA construction plans 80,000 / 100,000 / 140,000. 
Inline JS syntax and script SRI verified; portable save parser 20/20; rod curve and pulse regression passed.
The cutaway may crop the nearest floor edge at close distances by design; it must not obscure the avatar. Emulated browser viewports and software renderer are not a physical-phone FPS test. 
White Japanese landscape viewport: real entrance/exit, costs, same SEA; actual screenshot inspected, avatar visible, no page or shader errors.

Portrait Japanese emulated viewport: actual entry, zoom-out button, zoom-in button, 90-pixel touch pointer drag, reset and exit. Zoom 6.55→8.55→6.55; orbit π→2.3976→π; modeled hero centre within normalized x .50–.71, y .57–.61 throughout. Screenshots inspected: front and side walls cut away as expected; hero visible throughout; zero page/shader errors and unchanged SEA. Both landscape and portrait visual screenshots are renderer output only (not HUD captures or physical devices).
