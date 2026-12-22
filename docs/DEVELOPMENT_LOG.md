# Development log

## Baseline and documentation

Inspected GitHub main at 67d1746 with the 2.0 refactor and README. The repository contains a static ES module game, bundled Three.js r170, procedural assets, Node tools and tests. The trailer is outside this tree. No build step. GitHub main ran 57 tests with strict frames on Node 24, including nine original views. The previous private checkout had an additional chart test. Use GitHub for this release.

Existing mechanics include shell gifts, replacement stones, three-hit urchin cracking, route lights, underwater tram, patrol and companion AI, a map journal and collapsible supports. The gate in Lantern Strait and Sun Arch are different models. Retain the populated harbour alongside abandoned infrastructure.

Known limits include a large coordinator, fixed map, no browser binary in the checkout and no measured mobile GPU timings. Keep the long-term roadmap provisional. Next up are 2.1 discovery, then 2.2 local interactions. Weather and expansion are deferred.

## 2.1 · Echoes of the Pacific

After docs commit 92bfba4, added eight optional discoveries covering harbour, gate, clock, survey lights, submarine berth and habitats. Existing sites and fittings serve as records. No new cutscene or map markers. Read via Bay map → Field journal. The separate versioned slot preserves old saves.

Node 24 syntax checks and 60 strict tests passed in about 3 seconds, including nine identical reference frames and unchanged legacy save payloads. The studio returned HTTP 200 locally but the cloud browser refused loopback. Physical touch, GPU fades and complete manual orbit remain unverified. Next, add contextual finds and a small local response to eating an urchin.
