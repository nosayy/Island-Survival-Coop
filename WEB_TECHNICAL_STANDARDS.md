# Web Technical Standards — Archipelago Survival

This document records the web-platform practices that should guide implementation of Archipelago Survival. It is a project-specific engineering reference, not a requirement to adopt every browser feature. Prefer stable, broadly supported APIs and verify compatibility on Android before relying on newer capabilities.

## 1. Architecture and responsibilities

- **HTML** owns semantic structure and controls: buttons are buttons, form controls have labels, dialogs use appropriate dialog semantics, and the document has a correct language and viewport declaration.
- **CSS** owns presentation, responsive layout, visual states, and UI-only transitions.
- **JavaScript** owns game state, simulation, input interpretation, persistence, rendering orchestration, and network messages.
- Keep the existing Vanilla JS ES-module architecture. Split modules by domain and responsibility; avoid a giant `main.js`, circular imports, hidden global state, and DOM access inside pure simulation systems.
- Prefer small functions with explicit inputs/outputs. Validate untrusted data at system boundaries and return clear result/error states.
- Do not introduce a framework or heavy engine without a measured need and an explicit architecture decision.

## 2. JavaScript practices for game systems

- Use ES modules with explicit named imports/exports. Avoid creating new global variables.
- Use `const` by default, `let` only for reassignment, and avoid `var`.
- Use `Map`/`Set` for keyed collections and membership checks where they fit better than repeatedly scanning arrays.
- Use `async`/`await` for asynchronous storage/network work; catch failures at boundaries and do not leave rejected promises unhandled.
- Keep simulation functions deterministic where possible: pass the world seed, world time, and random source explicitly. Do not use ambient `Math.random()` for outcomes that must reproduce across saves or co-op peers.
- Separate simulation time from render time. Use a fixed or bounded simulation step and a frame-time accumulator; clamp large frame gaps after tab suspension so the game does not simulate a huge catch-up burst.
- Use `requestAnimationFrame` for rendering. Do not drive visual animation with `setInterval`.
- Use Web Workers only after profiling identifies CPU work that can be isolated from DOM and canvas ownership; workers communicate through messages and structured-cloneable data.
- Avoid per-frame allocations and repeated object creation in hot loops when profiling shows garbage-collection pressure. Reuse buffers/collections carefully and never trade correctness for speculative micro-optimization.
- Keep input handling separate from world rules. A touch button and a keyboard key should call the same gameplay action.

## 3. Simulation, AI, and world scale

- Keep authoritative game rules independent of rendering and DOM.
- Use deterministic IDs and seeded generation for world landmarks, loot, resources, and animal spawns.
- For many entities, introduce spatial partitioning (tile buckets, uniform grid, or chunk-local lists) before expensive all-pairs scans become a bottleneck.
- Update distant or inactive entities at a lower frequency when gameplay permits; keep important state transitions deterministic and bounded.
- Use line-of-sight and sensory queries as pure functions with explicit obstacles, range, and environmental inputs.
- Make collision and interaction validation happen in gameplay systems, not just in UI previews.
- Treat save migration as a first-class feature whenever persisted schemas change.

## 4. Canvas and rendering

- Keep the current 2D Canvas renderer unless profiling and design requirements justify a later WebGL/WebGPU path.
- Render only visible world chunks/entities; cull objects outside the camera viewport.
- Cache static terrain/chunk layers and repeated visual elements on offscreen canvases; invalidate only when the underlying world data changes.
- Batch similar draw operations and minimize unnecessary canvas state changes (`save`/`restore`, styles, shadows, text).
- Avoid expensive `shadowBlur` and repeated image scaling in the frame loop. Pre-render commonly used scales where practical.
- Use integer destination coordinates where it avoids unnecessary sub-pixel work. Set `imageSmoothingEnabled` intentionally to match the chosen art style.
- Size the backing canvas for device pixel ratio, but cap effective render resolution on weaker devices to protect frame time and battery.
- Use `requestAnimationFrame`; measure frame time and profile on real target Android hardware.
- Consider OffscreenCanvas/Workers only as an optional later optimization after profiling and device compatibility checks.

## 5. CSS and responsive game UI

- Use CSS Grid for two-dimensional panel layouts and Flexbox for one-dimensional rows/columns.
- Prefer intrinsic sizing, `minmax()`, `clamp()`, logical properties, and container queries where supported over brittle fixed pixel layouts.
- Design mobile-first and explicitly test portrait/landscape, short screens, tablet widths, and desktop.
- Account for display cutouts and system bars with safe-area insets.
- Use large touch targets, visible focus states, and clear disabled/selected states.
- Use Pointer Events for unified mouse/touch/pen input where appropriate; capture pointers for joystick/drag gestures and handle `pointercancel`.
- Apply `touch-action` narrowly to game interaction surfaces. Do not disable browser gestures globally unless the game surface truly owns them.
- Prefer animating `transform` and `opacity` for UI transitions. Avoid animating layout properties such as width, height, top, or left unless necessary.
- Do not add `will-change` everywhere; use it only after measuring a real rendering issue.
- Respect `prefers-reduced-motion`; provide battery/performance presets and reduce decorative effects on low-power devices.

## 6. HTML semantics and accessibility

- Use semantic elements and native controls before recreating their behavior with generic `div` elements.
- Every input needs a programmatic label; buttons need meaningful accessible names.
- Use `<button>` for actions and proper disabled states; preserve keyboard operation for PC users.
- Use native `<dialog>` for modal interfaces when it fits, with a clear close/cancel action and sensible focus handling.
- Ensure panels hidden from interaction are actually non-interactive; manage focus and inert/background interaction when opening modals.
- Provide text labels or accessible names for icon-only controls and status indicators.
- Do not communicate critical survival state using color alone.

## 7. Persistence, offline operation, and PWA

- Keep save data versioned, validated, and migrated from older versions.
- Use localStorage only for small preferences or tiny state. Consider IndexedDB for larger structured saves, multiple save slots, asset metadata, or future world data; migrate only with tests and a clear rollback plan.
- Keep save writes atomic where possible: prepare and validate the new snapshot before replacing the previous valid save.
- Provide export/import for player-controlled backups and validate imported JSON before applying it.
- A service worker may cache the static shell and versioned assets for offline launch. Service workers require a secure context (HTTPS, with localhost for development) and have no DOM access. Never cache mutable multiplayer/session responses as if they were immutable game assets.
- Handle quota errors, unavailable storage, corrupted saves, and interrupted writes without silently destroying a valid save.

## 8. Audio and visibility lifecycle

- Use Web Audio for procedural effects when needed, but create/resume the audio context in response to a user gesture and handle browser autoplay restrictions.
- Pause or reduce simulation, audio, and background work when the page becomes hidden, according to the game's save/pause rules.
- On resume, reset frame timing so the simulation does not jump forward due to a long hidden interval.

## 9. Future co-op networking

- Keep networking behind a transport adapter so gameplay systems do not depend directly on PeerJS/WebRTC details.
- Define explicit message schemas, protocol version, entity IDs, sequence numbers, and validation rules.
- Separate reliable ordered messages (world edits, inventory transactions, save/control events) from frequent replaceable state updates (movement snapshots), where the transport supports it.
- Treat the host as authoritative for shared world state; clients send intent/commands, not trusted final state.
- Validate ownership, range, resources, cooldowns, and action legality on the authoritative side.
- Handle disconnect, reconnect, duplicate/out-of-order messages, host migration policy, and save consistency explicitly.
- Never trust client-provided resource counts, damage, inventory, or progression.

## 10. Security and reliability

- Never inject player-controlled or network-provided strings with `innerHTML`; use `textContent` and DOM creation, or a maintained sanitizer when rich HTML is genuinely required.
- Validate imported saves and all network payloads against allowlisted shapes, ranges, and IDs.
- Do not store secrets or private credentials in client-side JavaScript, localStorage, or the public repository.
- Use HTTPS for network features and a restrictive Content Security Policy when compatible with the hosting setup.
- Catch and report failures at system boundaries; do not hide errors with empty catch blocks.
- Add regression tests for bug fixes, save migrations, deterministic generation, and gameplay rules.

## 11. Performance workflow

1. Reproduce the issue on the target device and record viewport, device pixel ratio, frame time/FPS, and steps.
2. Profile before optimizing; identify whether the bottleneck is JavaScript, layout, paint, canvas draw calls, memory, or network.
3. Change one focused area at a time.
4. Run automated tests and static checks.
5. Capture before/after screenshots and compare visual output.
6. Re-test on Android; desktop emulation is not a substitute for physical-device acceptance.
7. Record the change and exact verification status in `plan.md` and `planandroid.md`.

## 12. Reference library

Primary and authoritative references consulted:

- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide)
- [MDN JavaScript modules](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules)
- [MDN JavaScript memory management](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Memory_management)
- [MDN JavaScript performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/JavaScript)
- [MDN CSS layout and responsive design guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/css/css-layout)
- [MDN CSS performance optimization](https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Performance/CSS)
- [MDN HTML forms and native controls](https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content/HTML_forms)
- [Chrome Modern Web Guidance — HTML](https://developer.chrome.com/docs/modern-web-guidance/guides/html/html)
- [MDN Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- [MDN OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas)
- [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)
- [MDN multi-touch interaction](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events/Multi-touch_interaction)
- [MDN Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API)
- [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [MDN PWA caching](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Caching)
- [MDN Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [MDN Web Audio best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- [MDN WebRTC data channels for games](https://developer.mozilla.org/en-US/docs/Games/Techniques/WebRTC_data_channels)
- [OWASP JavaScript and TypeScript security cheat sheet](https://cheatsheetseries.owasp.org/cheatsheets/JavaScript_and_TypeScript_Security_Cheat_Sheet.html)

These practices should be applied incrementally. Do not refactor working systems solely to match a guideline; first establish a concrete benefit, compatibility, tests, and a migration plan.


## 13. External services and browser API integration register

Important distinction: the game does not embed arbitrary websites as gameplay screens. It uses selected web services for hosting/deployment and browser APIs for gameplay features. No external runtime backend or third-party game service is currently configured in `package.json` (there are no npm dependencies).

### Confirmed project infrastructure

| Service | Current status | Purpose and limits |
|---|---|---|
| GitHub repository | In use | Source control, issue/plan history, code and assets. It is a development platform, not an in-game API. |
| GitHub Pages | In use | Hosts the static HTML/CSS/JS game over HTTPS so Android and PC browsers can load it. It does not execute a custom backend, host authoritative multiplayer sessions, or provide a game database. |
| GitHub Actions | In use | Runs automated Node.js tests and publishes the static site after repository events. This is CI/deployment automation, not a runtime game dependency. |

### Planned runtime networking

| Technology/service | Status | Intended use | Important constraints |
|---|---|---|---|
| PeerJS | Planned for M7 co-op | Simplifies browser WebRTC peer creation, connection setup, and data transfer between the two players. | Requires a signalling server; PeerJS Cloud can provide signalling, or we can self-host PeerServer. Some NAT/network combinations require a TURN relay. Do not treat P2P transport as authoritative game logic. |
| WebRTC DataChannel | Planned with PeerJS | Send player intents, movement snapshots, world edits, inventory transactions, and other co-op messages. | Use reliable ordered delivery for critical transactions and consider unordered/unreliable delivery only for replaceable movement snapshots. Validate every received message; encryption does not prove that a client is honest. |
| TURN/STUN service | Conditional, not selected | Helps peers discover routes and relays traffic when direct NAT traversal fails. | A public STUN example is not a production TURN service. TURN can add operating cost and must be tested on mobile networks and restrictive NATs. |

### Browser capabilities to use when needed

| API | Status | Game function | Decision |
|---|---|---|---|
| Canvas 2D | In use | Isometric world and entities. | Keep current renderer; optimize before considering a renderer rewrite. |
| Pointer Events | In use / improve incrementally | Unified touch, pen and mouse input for joystick, gestures and controls. | Test pointer capture, cancellation and multi-touch on physical Android. |
| Web Audio API | In use | Procedural sound effects and future ambience. | Create/resume audio after a user gesture; handle mobile autoplay restrictions. |
| Page Visibility API | In use | Pause/save or reduce simulation when the tab is hidden. | Reset frame timing on resume to avoid a simulation time jump. |
| localStorage | In use for current save/preferences | Small local state and current save flow. | Keep schema versioning and validation. Do not use for large worlds or secrets. |
| IndexedDB | Candidate for later | Larger save slots, structured world data and asset metadata. | Migrate only when actual save size/requirements justify it; retain tested export/import and migration paths. |
| Service Worker + Cache API | Candidate for later PWA/offline improvements | Cache versioned static assets and game shell for offline launch. | Requires HTTPS/secure context; use versioned cache invalidation. Do not cache live multiplayer data as static assets. |
| Web Workers / OffscreenCanvas | Conditional optimization | Move isolated CPU-heavy work or rendering work off the main thread. | Only after profiling proves a bottleneck and target Android browsers support the required features. |
| WebSocket + server backend | Alternative, not selected | Could support server-authoritative worlds, matchmaking or persistent cloud services. | Requires a maintained server and hosting. Not needed for the planned two-player PeerJS first implementation. |
| WebGL | Not selected for current renderer | Hardware-accelerated graphics path for a future rendering redesign. | Do not migrate from Canvas 2D without measured evidence that Canvas cannot meet performance/art requirements. |
| Fetch API | Optional future content delivery | Download versioned remote configuration or optional content. | Keep the core game playable if remote content is unavailable; validate and version all downloaded data. |

### Explicitly not selected

- No Firebase, Supabase, PlayFab, Photon, Nakama, external analytics, advertising SDK, login provider, or cloud-save provider is currently selected or integrated.
- Do not add any of these just because a tutorial recommends them. First define the exact requirement, data ownership, privacy implications, cost, offline behavior, and whether it fits the two-player host-authoritative design.
- Do not load third-party web pages inside the game as a substitute for implementing native game UI.

### Research references

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [GitHub Actions workflows](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflows)
- [PeerJS](https://peerjs.com/)
- [PeerJS FAQ — signalling and TURN](https://peerjs.com/client/faq)
- [MDN WebRTC data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Using_data_channels)
- [MDN game development platform overview](https://developer.mozilla.org/en-US/docs/Games/Introduction)
- [MDN Canvas optimization](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas)
- [MDN IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [MDN Service Worker API](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [MDN Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)
- [MDN Pointer Events](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events)
