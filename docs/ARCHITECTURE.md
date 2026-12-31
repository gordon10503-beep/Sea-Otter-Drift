# Sea Otter Drift · Development guide

[Design and art direction](GAME_DESIGN.md) · [Behaviour checks](TESTING.md)

The game runs as browser ES modules with a bundled copy of Three.js r170. No bundler or dependency installation is needed. The GitHub checkout has the game at the root. The private site checkout serves the same files under `dist/`. Run development commands from the checkout root. Node 24 was used for the checks below.

## Try an idea without publishing it

Run `node tools/studio.mjs` and open [Local preview](http://127.0.0.1:4173/). Expand the panel, pick a scene, adjust a value and press **Restart with settings**. The address stores the starting scene and trial settings. Save it alongside feedback. Changing a value restarts the scene so even values read once at startup take effect.

| Starting point | Useful for |
| --- | --- |
| Ferry Cove | Surface motion, new game feel and pier clearance |
| Kelp bed · gather | Swim beside the northern urchin before the first meal |
| Kelp bed · Float | Start above a mature northern bed and try Float |
| Lantern Arcade | Steering from four metres before the first gate |
| North Quay clock | Two-paw knocks, collapse and getting free |
| Captain chase | Three-ship behaviour at 2,500 points |
| Submarine ride | Underwater view and tower occlusion |
| Surface tour | The waterline and skyline |

The server binds to loopback. It substitutes an in-memory save store and a copy of the rules in its HTTP responses. Reloading resets progress. **Restore defaults** also clears the trial settings. The normal game imports no panel code. A preset reproduces the starting conditions. For fixed input and timing, use the playback test.

## Where changes belong

| Concern | First file to open |
| --- | --- |
| World setup, action selection and simulation order | `bay.js` |
| Frame timing, pause, cutscenes and physics substeps | `frameLoop.js` |
| Keyboard actions and vertical touch controls | `controls.js` |
| Gestures, preferences, steering maths and camera solver | `camera.js` |
| Surface and dive camera placement, sightline, framing and projection | `cameraRig.js` |
| Movement, companion bonuses, pursuit thresholds, rewards and tour speeds | `tuning.js` |
| Storage keys, safe access and score loading | `saves.js` |
| Geometry builders and numeric helpers | `geometry.js`, `math.js` |
| Materials, GLSL, WebGL reflection pass and CPU fallback | `materials.js`, `renderer.js` |
| Ferry, pier, ticket office and ferry contact checks | `landing.js` |
| Contact probes, collapsible landmarks, marks and post-impact escape | `contacts.js`, `secrets.js`, `marks.js`, `collapse.js` |
| Otter models, formation, gear and shark | `otter.js`, `formation.js`, `recovery.js`, `shoal.js` |
| Patrols, divers, arcade, sightseeing and map | `harbor.js`, `rescue.js`, `depths.js`, `tram.js`, `chart.js` |

## Boundaries worth keeping

- The main loop samples travel mode once per frame. Physics advances in substeps. The last step poses the character, then the renderer draws. Pausing and cutscenes consume frame time.
- The camera rig retains its own boom length and recovery timing. Input supplies the requested view. The simulation supplies position, travel state and nearby geometry. A camera crossing the surface must never initiate a dive.
- Preserve the order of seeded world construction. The pier restores the previous random seed before generation continues.
- `saves.js` owns the eight existing keys. Domain-specific migration stays with the feature. A broken or inaccessible slot must leave unrelated progress intact.
- Browser module identity includes the URL query. Keep references to shared state such as `depths.js` consistent across imports. When updating a versioned dependency, refresh its importers up to the module preload and script in `index.html`.

## Keep revisions small

Start from a player observation. Record one scene, one desired change and one behaviour to preserve. Try the smallest change locally. Compare the same scene and the [checks](TESTING.md), then commit one coherent change. A branch helps when comparing two designs. A structural pass should keep the reference playback unchanged.

Example issue for the tower camera

> On the submarine ride, drag behind the lantern, then reverse slowly. Record where the orbit stalls. Keep the player's chosen zoom and the tour route. Compare both directions on desktop and on a phone. Attach the preset URL, device, build and a short clip.

## Extension boundaries

At 2.0 the world uses metres, Y up, X/Z chart coordinates. The otter position drives action candidates in opportunities and perform dispatches the selected command. The dialog pauses simulation. The current journal is a section of the chart. Sound owns feedback and browser audio preferences. Water shading follows the camera, movement follows the swimmer.

For 2.1 and 2.2, sample sites at a bounded cadence, persist stable identifiers independently of the eight legacy slots, and render notes inside the existing dialog. Feed local actions into the existing prompt after higher-priority actions. Keep growth local and independent of collision geometry, timing and seeded randomness.

The 3.0 climate module samples shelter and latitude four times a second and interpolates weather on the simulation clock. Only active horizontal input receives current, before collision resolution. The existing ocean pass adds near-field rain rings and wave height. A single mesh holds up to 720 falling drops or flakes, reduced to 210 with reduced motion. Create it on first precipitation to preserve the clear startup seed order. Both renderers use the same haze and shade values. Photo mode repositions the precipitation volume at frozen simulation time. No new save keys.

### 2.1 field notes

fieldNotes.js defines sites and depth bands. journal.js samples the player every 150 ms of game time. Its view changes only at startup or on a new entry. The chart uses native disclosure with no extra camera listener. The otter-field-notes slot holds version 1 and a found array. An unversioned ID array upgrades on the next find. Unknown later versions are never overwritten. Missing or denied storage leaves exploration playable.

### 2.2 interactions

- finds.js owns small survey models and a proximity selector. Supply an ID, world point, optional range and prerequisite ID, action labels and a collection callback. Use rechecks distance and ownership. The normal button and F dispatch through perform. The player can pin one point via chart.pinField.
- journal.js merges authored catalogues. A found ID represents a unique pickup, an observation or a completed local recovery. Adding an ID keeps the 2.1 schema compatible. Use stable identifiers for discoveries. The goal view derives remaining leads from the same IDs.
- forage.js extends the legacy forage payload with optional bed and resting fields. Old saves default to an unassigned meal and available food. Reordered sites are matched by species and location. Reload restores bounded remaining seconds using the local clock. The save remains local and editable.
- nursery.js connects two selected reef beds to meal completion. A shared mesh grows over 12 game seconds. Reloading restores the recovered state immediately. No time-stepped food web, collision changes or ambient randomness. Models appear on demand with a bounded count. The acoustic recording uses sound.js and the existing audio mix.

### Mission presentation

The journal derives six optional leads from the existing IDs. Never use trail order as a pickup gate. The map and Missions views share fieldPages, one waypoint and the pause dialog. The postcard module contains 20 compressed 320 × 160 WebP frames from the game's software renderer. It loads when the field book opens. Keep text and navigation usable without the pictures.

finds.js batches each persistent fixture into one mesh, created within 24 m. Portable items hide on use. Reuse the shared scallop glint path for both renderers and register each halo only once.

### Living habitats · 2.3

nursery.js owns growth, proximity, culling and the rest timer. kelp.js builds one stalk mesh, one floating canopy and one animated school per bed on demand. At most two beds and one belly wrap exist. Bed geometry uses the local depth and no world randomness. A school uses one vertex buffer for all eight fish. The rest pose changes no velocity, contacts or camera targets.

The mission catalogue adds raft to the original field slot. The two bed IDs still restore mature kelp on load. Journal tracking pins the surface for resting and the original rock for gathering. Two more 320 × 160 in-game captures illustrate the return and rest entries. Reset hides all associated meshes for reuse.

### Project Drift · 2.4

drift.js builds a nonblocking buoy and indicator within 18 m. It samples actual family body positions on interaction. Distance from the mooring rearms the counter at 10 m. Repeated actions closer in review the last reading. The version 1 field slot accepts an optional counts array with the two latest values, each from 1 to 20. The listening and rollcall IDs join the existing catalogue.

sound.js schedules two user-triggered synthetic takes. Switching takes, changing pages and closing the dialog stop the clip sources. The ambient mix stays intact. The station never uses a microphone.

skyline.js batches the old shipyard details and garden ledges with the static quay. They use cached shapes and indexed surfaces outside the collision, wheel and clock systems. Avoid allocating new Three.js primitives in these loops. UUID generation can shift the random sequence used by surf effects.

### North Quay · 2.4.2

district.js supplies buildings, shopfronts, stalls and pier finishes. skyline.js still owns the static mesh, tower, wheel, clock, contact surfaces and gardens. Each facade uses local coordinates facing its stretch of water. Detail builders run once after the offshore geometry. The mesh index range includes close detail inside 29 m of the quay bounds and drops it beyond 32 m. No additional meshes, animation loop or save fields are needed.

### Nagi Village · 2.5

nagi.js builds the landing near Lantern Gate once on approach. waterfront.js appends the two villagers after the existing cast. The reef uses the existing forage site at (−6, −91) and the nursery growth cycle. A local chart view shares the main world and waypoint.

The version 1 journal keeps collected IDs in found and earned but uncollected IDs in pending. Gameplay checks both sets so a skipped page cannot repeat a reward or block growth. Only collect moves an ID to found. Old found arrays remain collected. The session queue described in earlier release notes is superseded.

photo.js uses the pause gate and immediate redraw to copy the sky and scene into a clean PNG canvas. Image data stays on the device.

## Frozen Frontier · 3.1

frontier.js owns 11 authored surface discs beyond Lantern Gate. Snow intensity integrates on the simulation clock at the site even when the player is south. Growth pauses next to a resting player. Thin plates break on a dash. A strike splits a thick plate and the next breaks it. Horizontal contact removes inward velocity, while ascending across −0.32 m always breaks through. This local response runs after world collision and leaves the underwater route open. Companions dip under floes. Patrol hulls, the shark and paired swimmers clear space without granting discoveries.

Meshes are lazy, hidden beyond 55 m and independent of the generation RNG. Six chips are reused. Nagi’s roof caps follow the existing roof curves. Snow and holes are transient. Only the winter page uses the existing journal slot. The climate selector snapshots its blend on switching modes, even when the target stays the same.

## Beyond the Horizon · 3.2

`world.js` separates the original 120 m construction radius from the 200 m play boundary. Keep the original island array and order for seeded builders. Use `allIsles` for terrain queries. The chart, clamping, return routes and patrol coverage extend to the new perimeter.

`shelf.js` prioritises the nearest 10 m tiles within 94 m, retains them to 114 m and releases geometry and collision grid entries together. Shore groves build once. `outerWaters.js` creates two local scene roots on approach. The station reads the existing journal’s pending and collected identifiers for both halves of the repair. Reed and Pip have their own short, local swim and never occupy a sea otter companion slot. No save migration.

## Outer dock damage · 3.2.2

`harbourDamage.js` builds `drydock.js` and `fittings.js` in local roots on approach. A nearby cracked support wins over ordinary wood contacts after the original wreck check. Recheck reach and the same face on every strike. Completion stops a held swing, releases the removable collision batches, updates patrol routing and marks the first reward in the existing mischief record. The dory hull stays attached to the moving boat. The field pin follows its position while loaded and uses the southwest landing after a distant reload.

`otter-harbour-hardware-v1` holds validated integer hit counts, independent of original wrecks and marks. Never write a fresh slot until a strike. Preserve unreadable and newer versions. Rebuilding blocks until the swimmer clears any returning structure. Repairs leave discoveries, patrol and rewards intact.

## Into the Abyss · 3.3

The rendered and physical floor use the same trench profile. The new deep palette starts at camera depth 20 m in both renderers. The bell, Mica, station and grotto live in four local roots. On approach, build one per simulation step and register contacts before swimming nearby. Mica uses one moving hull. Her travel clock waits for a nearby player. The two repair entries activate the sightseeing lamp without rewriting tram state, unlock or course. A diver owns the light during pursuit.

The three catches use the existing harbour damage slot. An intact trap has no new saved field. A partial count restores its crack, a full count disables the solid and a repair drops the extra key. Pages and first rewards survive repairs. An underwater strike reports one position. Launches share that report until the player surfaces. Divers sample velocity only in sight, fan out, test short paths around obstructions and search the last sighting for a bounded time. Deep descents get a short travel allowance.

## The Pacific shore · 3.3.1

The tree builder shares the same trunk, branch and palette choices at both distances. A private seed handles the twigs and root flare. Keep the old grove samples, including both sets of draws on a beach sapling. Intertidal pockets use the bank mesh and a separate seed. Only the bough material reads the gust uniform.

The wave sampled by the otter, hulls and water grid comes from `tides.js`. The third sea attribute carries shelter into the normal and reflection calculations. The water pass reuses the existing slope textures. Local wakes, rain and the waterfall plume are layered over the common swell. The camera can still see the plaque through the thinner strips near Cedar Falls.

## A World Reclaimed · 4.0

Three new islands are appended to the shelf array. The hut, mother and pup build once on approach. The existing companion array keeps its earlier order. The chart appends markers for the new residents on the next animal update. The cove is inside the existing 200 m radius.

`homecoming.js` links existing journal actions to three deterministic gardens and their wildlife. Either the local trap release or the corresponding quiet activity starts the recovery clock. A saved action, including one waiting for collection, restores the full garden. Rebuilding equipment leaves those actions and memories intact. The separate `otter-resting-cove-v1` decoration slot stores only a version and bounded choice index. Cycling decorations cannot overwrite a future or unreadable slot.

The wildlife viewfinder captures the subject and offset on entry. The optional portrait button supplies a second orbit centre. Adjust restores the sliders without changing framing. Reset returns to the player. Flight stays within 32 m of the swimmer. Closing restores the original camera. The photo shutter still copies only sky and scene.

## 4.1 · Living Tides

The western inlet uses tideLevel, poolBed and drift in tides.js. Keep the shared wave and camera immersion on the local waterline. The reversing current only moves a floating otter close to the centre. chimePools.js builds static surfaces once on approach and hides small details at distance. The chart uses the shared channel position. Tide phase follows simulation time and creates no save data.

## Pacific City · 4.2

pacificCity.js builds the four quays on approach. Distance gates trim, the launch and the submerged car separately. The launch follows a timed loop with a moving hull contact. The crane and fare bell use the shore prompt and independent session timers. Shell gifts use the existing cap and save path. City fittings supply stable IDs and reuse harbour damage designs. The city pin follows existing destinations in chart.js.

## Giants of the Pacific · 4.3

giants.js uses a closed 88 s circuit, elapsed simulation time for the fin and tail poses and a separate 22 s breathing cycle. Both bodies deform reusable position buffers. The free camera samples poses silently. Three local seabed sites use independent timers and the existing shore interaction. They have no solid collision walls or persistent flags. sound.js routes calls, breaths and hardware through the existing Web Audio filter and mute.

## English and Traditional Chinese · 4.3.1

language.js stores en or zh-Hant in otter-language-v1. Use stable page IDs for story, title and goal translations. Keep place names consistent with the map. Render paired help paragraphs via the document language. Preserve option values and action IDs. A text-node observer handles changing journal and panel content in Chinese. Minimap scale is session-only and independent of the full chart and camera.

## Echoes Below · 4.4

echoes.js builds a fixed site on approach using shoreKit. Only the tunnel, pump casing and wreck structure register static surfaces. Camera and swim views sample the same simulation time. The valve uses a session timestamp and the bell has a separate three-second cooldown. Keep nearby shelf plants and fish out of this route without changing the local random draws. The map destination is appended after Whale Sound.

## Living Coastlines · 4.5

coastlines.js builds each shore once within 80 m and displays it within 72 m of the swimmer or photo camera. The simulation clock drives the poses. otter-coastlines-v1 stores completed site IDs independently of journal progress. Future versions are left untouched. Append chart destinations to preserve earlier place IDs.

## Shelf performance · 4.5.1

shelfLife.js caches seeded habitat data in 13 m cells. A 9 by 9 search retains one extra cell on each side, at most 121 entries. The 50 m range still gates sampling. Keep distance thinning and fish selection outside the cache. The floor is static. Invalidate samples if future terrain deformation changes it. Fixed inner beds bake their local transform once. Surface preparation rescans each batch after 4 m within a 7 m preload margin.

## Harbour weather · 4.5.2

climate.js keeps the existing precipitation limits. Rain uses four vertices per streak, with a soft transparent WebGL shader and a tapered software silhouette. Two cloud layers share one lazy 512 × 128 canvas with its own seed. WebGL varies fog with height and position. Reduced motion stops the new cloud and fog drift. The simulation clock controls rain travel independently of the camera.

## Companions · 4.5.3

companions.js reads otter-companions-v1 once and writes ordered IDs on successful arrivals and Roam. Keep original friendId values stable for both gifts and membership. The starter has a separate save ID. An empty array means solo. Load the Resting Cove pair once if needed. Restore formation at the ordinary start without running rewards. No player position or temporary invites are stored.
