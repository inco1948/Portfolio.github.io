# Registration builder showreel

The 9 s looping cover video on the Bizzabo card (`public/assets/covers/bizzabo-showreel.mp4`).
Real screens exported from the Figma file "Registration 2027" (`screens/`), animated with a cursor, clicks and a gentle camera.

Re-render (no installs: uses Google Chrome and Swift that ship with macOS):

1. Inline the screens: build `effect.html` from `effect.template.html` by replacing `<!--SCREENS-->` with one
   `<img class="screen" data-name="NAME" src="data:image/png;base64,…">` per file in `screens/`.
2. `node render.mjs frames 30 9` renders 270 PNG frames through `window.seek(t)`.
3. `swift encode.swift frames bizzabo-showreel.mp4 30 2500000` encodes the H.264 MP4.

Timing, cursor path and camera moves are the `SCREENS`, `CURSOR` and `CAMERA` tables at the top of the script.
