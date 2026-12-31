# Development log

## Baseline and documentation

Inspected GitHub main at 67d1746 with the 2.0 refactor and README. The repository contains a static ES module game, bundled Three.js r170, procedural assets, Node tools and tests. The trailer is outside this tree. No build step. GitHub main ran 57 tests with strict frames on Node 24, including nine original views. The previous private checkout had an additional chart test. Use GitHub for this release.

Existing mechanics include shell gifts, replacement stones, three-hit urchin cracking, route lights, underwater tram, patrol and companion AI, a map journal and collapsible supports. The gate in Lantern Strait and Sun Arch are different models. Retain the populated harbour alongside abandoned infrastructure.

Known limits include a large coordinator, fixed map, no browser binary in the checkout and no measured mobile GPU timings. Keep the long-term roadmap provisional. Next up are 2.1 discovery, then 2.2 local interactions. Weather and expansion are deferred.

## 2.1 · Echoes of the Pacific

After docs commit 92bfba4, added eight optional discoveries covering harbour, gate, clock, survey lights, submarine berth and habitats. Existing sites and fittings serve as records. No new cutscene or map markers. Read via Bay map → Field journal. The separate versioned slot preserves old saves.

Node 24 syntax checks and 60 strict tests passed in about 3 seconds, including nine identical reference frames and unchanged legacy save payloads. The studio returned HTTP 200 locally but the cloud browser refused loopback. Physical touch, GPU fades and complete manual orbit remain unverified. Next, add contextual finds and a small local response to eating an urchin.

## 2.2 · Lost and Found

Built on verified 2.1 commit 395eaa0. The journal now contains 15 entries. Track one lead, collect a crossing token and a receiver, and use the receiver to hear a short synthesised survey signal with a readable record. The original tram unlock remains independent. Kept automatic shell gifts and stone replacement. Separate shell cracking remains a proposal.

Two local urchin beds grow kelp after a surface meal. Progress, carried bed and respawn cooldowns survive normal local saves. Recovery is illustrative, with returning grazers. A reload shows mature fronds immediately. The new action selector yields to existing interactions. Field playback exposed a buried recorder and a map framing issue. Moved the recorder to clear seabed and adjusted the tracked view.

Node 24 syntax checks and all 64 strict tests passed, including nine unchanged reference frames, the field sequence and 80 camera samples along the tram route. Three short software playback runs had median elapsed times of 2.657 s for 2.1 and 2.778 s for 2.2. This small sample cannot establish real GPU performance.

Next milestone is device validation. Check the regular game in iOS Safari, Android Chrome and desktop WebGL using TESTING.md. Verify persistent reloads, touch and keyboard navigation, audible playback and mute, held Dive, free orbit, surface crossings, obstruction fades and frame times on the tram. The browser could not reach the local preview. Live deployment and those manual checks remain unconfirmed. Keep weather and regional expansion in design until those checks are complete.

## 2.2.1 · History in view

Verified the public 2.2 map opened with a collapsed journal at 0/15. Replaced brief title notices with five-second story lines, available once per session per landmark even on existing saves. Added a trackable clock lead, a striped lantern mast on the survey recorder and in-play excerpts for finds. Retained all 15 identifiers. The Great Silence concerns quieter marine recordings in a working port.

65 strict tests passed including existing saves, delayed cues, departure, original reference frames and tour checks. Check the new version label, mast visibility, small screens and audio on devices after deployment. Further habitat and recording features remain planned.

## 2.2.2 · Missions and underwater clues

The map and the dedicated Missions shortcut share one journal and the existing pause gate. Explore shows one lead per trail. Journal shows recovered records with game captures. All 15 save IDs remain unchanged. Three non-solid scenes mark the old crossing, hydrophone and berth. A shared depth-tested glint marks finds and both recovery urchins as well as scallops.

All 66 strict playback and module tests passed, including all nine baseline frames, the J shortcut, tracking, retained scenery and collection. Reviewed the field sequence and card captures. A trial 32 m activation distance changed splash pixels in the clock replay. Restored 24 m and kept original baselines. Device checks should focus on touch, small landscape layout and reflections.

### Discovery replay

Missions → Debug → Reset discoveries clears the local field slot after confirmation. The two meal beds reset, preserving carried food and unrelated cooldowns. The empty slot suppresses legacy shell import on reload. Tested cancel, reset, re-collection, future saves and storage denial. All 67 strict checks passed.

## 2.3 · Living habitats

The old patch reached roughly two metres on a much deeper reef. Both beds now grow to local water level over 12 seconds. Shoots, Growing and Canopy share the location display with a height in metres. Eight fish swim into each recovering patch. Float among the golden bulbs for a loose kelp wrap, a resting pose and a sixteenth journal entry. The original 15 IDs and all other saves remain intact. Missions can track the new surface spot, including from a completed 2.2 journal.

Compared the original and revised field captures and reviewed additional views at the roots, in midwater and on the surface. Added two game captures to the journal and two studio presets. Node 24 syntax checks and both normal and strict suites passed all 70 tests. Coverage includes nine unchanged baseline images, both meal beds, touch and keyboard Float, Dive release, camera orbit, the 80-sample tour, reload and reset. Rendering checks used the software renderer. Physical touch, WebGL and phone performance still need device review. Project Drift recording comparisons remain planned for 2.4.

## 2.3.1 · A kelp blanket and illustrated field journal

Replaced the radial fan and belt with folded olive and bronze ribbons that run with the tide. The loose wrap shares the otter’s solid rendering pass to avoid the patterned foreground fade. Compared six orbit views and replaced the blanket postcard. New history, landmark and survey finds queue an illustrated book spread until controls are released and the swimmer is safe. Reopen any recovered page from Journal. The queue is session-only and resets with discoveries. Existing saves and 16 IDs remain unchanged.

All 71 strict tests passed, including page queueing, rereading, reset and the nine unchanged baseline frames. Physical devices remain unverified.

## 2.4 · Project Drift

The fifth mission trail leads to a listening buoy with a submerged hydrophone. Compare two captioned, synthesised recordings and count otters within 8 m. Swim 10 m away and return for the second entry. The journal retains two local readings and all 16 previous discoveries. Added two illustrated pages and refreshed North Quay’s picture and story.

The observation deck and selected roof terraces carry gardens. The quay’s older workshops retain their loading pulleys, timber braces, brass lamps and copper trim. Compared the sheds, wheel and tower from both sides of the quay. Reused cached geometry to keep the original bubble sequence. The reviewed starting pier image changed by 190 of 57,600 pixels where the new skyline and metalwork appear directly or in reflections. Updated only the 01-pier hash. The other eight images, camera, movement and legacy saves match the original references.

Node 24 syntax checks and all 74 tests passed in normal and strict mode. Coverage includes simulated touch and keyboard play, the 80-sample tour, repeat visits, local counts, reload, reset and simulated audio scheduling. Images used the software renderer. Actual playback quality, WebGL and phone performance remain for device review.

## 2.4.1 · Gardens at swimming height

Added 29 planters to the lower storefronts, shed windows, market pier and quay edges. The tower and camera are unchanged. The static quay mesh skips the new fine geometry at a distance. Compared both approaches, market views and tunnel markers before and after at swimming height. All 74 strict tests passed, including the nine existing frames, simulated controls, clock, wheel and tour. Phone performance remains unmeasured.

## 2.4.2 · North Quay streets

Reworked the 17 buildings on both sides of the district. Brick warehouses have framed windows, gables and a rooftop water tank. Office facades have graded glass, lit rooms and stepped tops. Added recessed shop doors, striped awnings, trade signs, two different loading sheds, stocked stalls, pier ironwork and masonry at water level. Refreshed the North Quay journal picture. The observation tower, contacts, camera and save format are unchanged.

Reviewed the Ferry Cove market, both shores, both tunnel approaches, the sheds and the full skyline in software. The starting pier background and reflection changed in 911 of 57,600 pixels. Updated only the reviewed 01-pier hash. All other reference frames, camera and movement values and legacy saves match. Node 24 syntax checks and all 75 normal and strict tests passed. The static district draws 25,080 triangles offshore and 50,598 close up, compared with 26,304 and 41,816 in 2.4.1. These are geometry counts. Physical phone frame times and WebGL still need device review.

## 2.5 · Nagi Village, photographs and journal collection

Added a local island map, three timber houses, Hana, Ren and a visibly recovering drying rack. Compared the empty landing with the grown bed in software. Added two illustrated records. All 20 records now await Collect before entering the book. Existing collected IDs remain intact. Camera mode freezes the current pose and exports the sky and world together.

All 77 normal and strict Node 24 tests passed. Coverage includes all nine unchanged reference images, village interaction and regrowth, pending saves, explicit page opening, reset and mocked camera controls and PNG download. Physical downloads, touch layout and WebGL remain unverified.

### 2.5.1 · Photo motion

Play and Pause control a portrait pose clock while the simulation stays frozen. Closing restores the entry pose and camera. Compared three software frames at the pier. The moving frame changed and the restored frame matched the original pixel hash. All 78 strict tests passed, including pause, resume, framing, export and sleeping paws. Phone testing remains open.

### 2.5.2 · The first return

Added a 22.5-second opening using the live otter, Lantern Gate, Hana and Ferry Cove. Completion or Skip writes only `otter-first-return-v1`. Replay is available from the map. Reviewed software captures in portrait and landscape and adjusted the pier shot to include Hana. The 79-test suite covers the opening and nine unchanged gameplay references. Phone controls, final caption layout and WebGL remain open for device review.

### 2.5.3 · Free camera and shallow crossings

Added camera-relative joystick movement, independent Rise and Dive and drag to look. The camera stays within 32 m horizontally and above the seabed. Moved Camera below Missions and centered Collect with the gold interaction styling. Cut shallow otter passages near Beacon Isle and Gull Village using shared map contours and collision geometry.

Reviewed the software views above and below the swimmer and both approaches to the crossings. Compared 2.5.2 and 2.5.3 on Node 24. Updated only the pier and surfacing hashes for changes in shoreline detail and reflections. All 81 normal and strict tests passed. Touch inputs were simulated. Browser layout, physical touch and WebGL still need device review.

### UI design guidance after 2.5.3

Recorded [button alignment and HUD style](INTERACTION_DESIGN.md#button-alignment-and-hud-style) as a standing design preference. Future controls should join an existing group where possible, share its alignment and spacing, and stay predictable as prompts appear. This documentation update leaves the game unchanged.

### 2.5.4 · Camera visibility and local collection

Moving Camera below Missions in 2.5.3 left its markup behind the full-screen canvases. Both buttons now follow the canvases and share a positive stacking order. Collect checks proximity and depth every frame and again on tap. Pending pages remain available through Missions. No save migration is required.

All 82 tests passed in normal and strict mode. Checked CSS positions at three portrait and three landscape sizes and exercised leaving Hana, returning, switching sites and collecting through Missions. A live browser and physical phone review remain pending.

### 2.5.5 · Photo zoom and Ren’s landing

Added pinch, wheel and slider zoom from 0.6× to 4× in orbit and free camera. Reduced photo drag sensitivity by 30% at 1× and horizontal joystick speed by 25%. Zooming in further reduces turn speed. Water reflections refresh on lens changes. Leaving Photo mode restores the previous projection.

Moved Ren onto a timber landing in front of the shop curtain beside the net. Compared water-level views from the front and from Hana’s side before and after the move. Checked the interaction target, village route, underwater and overhead shots, zoom controls, pose restoration and simulated reflection passes using the repository code in a V8 harness. The full Node suite, browser layout, WebGL and physical touch review remain pending.

### 2.5.6 · Live turbine boundaries

Both damaged Windward Point turbines now enforce a spherical boundary with clearance for each swimmer. The player keeps the shock response. Other otters and the shark check their goals and final positions independently of that response. Deep water stays open.

Compared software frames before and after activation with swimmers inside the field. Both turbine scenarios and the nine-scene gameplay playback ran in the V8 harness. The new scenario checks activation delay, ejection, depth clearance and a cleared damage count. Full Node tests, strict image hashes and live device review remain pending.

### 2.5.7 · Hold paws and portrait focus

Floating with empty paws near a surface friend offers Hold paws through the existing action control. Nearby tasks retain priority. The partner swims into position using the normal collision solver. The forepaws reach for each other only once the shoulders are close enough. Let go, move or dive to separate. The roadmap records the smaller otter resting on a larger otter’s tummy as a future pose.

The saved horizontal swipe setting applies to play and photography. Lens blur starts disabled. The software path reads reciprocal depth. WebGL uses a depth texture and two filter passes, releasing the targets on exit. Both use the same focal distance for the view and PNG.

Compared solo, pup and adult poses in software and compared the pier with blur off, automatic focus and focus at 33 m. Ran camera, photo and renderer checks and the paw, gameplay, field and flight scenarios through V8. The Node suite, strict hashes, GPU shader compilation and physical phone layout still need review.

## 2.5.8 · Pup on tummy

Cuddle appears after a pup takes the player's paw. The pup climbs from the side, settles between the forepaws and slides back towards the original contact point when released. Set down keeps the player floating. The camera preserves the pose.

Reviewed software views from above, in front and at water level. All 88 Node tests passed in normal and strict modes, including the original nine frame hashes and new checks for touch, keyboard, photo mode, release and diving. Phone layout and live GPU rendering still need device review.

## 2.6 · Hana’s album

Both Nagi pages now compare their own moment with a childhood photograph. The three matching views use the software renderer and load on opening a Nagi page. This preserves the journal unlocks and keeps the recovery image off the first page. Reviewed all three renders and ran all 88 tests in strict mode. Phone review remains open.

## 3.0 · The Changing Pacific

Automatic weather and a session selector bring rain, storm swells, fog and snow to the bay. Surface travel picks up an eastward current. Dashing with a storm gives a 24% burst bonus. Cold sends fish deeper and softens their tail motion. Rain, wind and cold change the surface sound.

Reviewed software harbour views, a repeated frozen snow portrait and a dive. Delayed particle mesh creation to preserve the clear-scene random sequence. All 91 tests passed in normal and strict modes with the nine original hashes. In one local 100-call Node sample, median ocean geometry update time was 3.35 ms in 2.6, 3.17 ms in clear weather and 3.28 ms in a storm. These figures exclude rendering. Physical phone layout, sound, sky compositing and GPU performance still need review. Sheltered ice remains planned for 3.1.

## 3.1 · Frozen Frontier

Started from a6136f2 with 91 passing tests. Added two sheltered groups of floes, thin and thick ice, cracks, two-paw breaking, dash and surfacing breaks, six reusable fragments, ice sounds, a cold idle shake and snow on Nagi roofs. Hana’s illustrated A little window is the 21st journal page. Added a trackable lead and a contextual depth hint. The v3.0 selector could jump backwards when switching to Auto during a blend toward the same front. It now resumes from the current intensity.

Reviewed software frames of formation, strikes, surfacing, the gate and snow-covered roofs. A companion surfaced through a floe in an early capture. Companions now dip under the ice. Local headless Chrome with a temporary in-memory scene setup exercised touch Knock and Collect at 320 × 568 and 568 × 320. Removed a duplicate notice and separated short landscape controls. All 95 Node tests passed in normal and strict mode, including the original nine hashes. Physical Android input, GPU cost, sound and Render playtesting remain pending.

## 3.2 · Beyond the Horizon

The 200 m bay adds Cedar Inlet and Breakwater Station. Jo, Reed and Pip share a landing, a three-leaf swim and a comparison of two otter species. The listening station has two independent repairs. Five new discoveries use the existing Collect flow. The follow-up on main at 3ac2416 included the reshaped river otter faces, journal photos and HUD weather selector.

## 3.2.1 · Sky, ice and diving

Connected the existing reef preparation to the surface draw loop, one batch per frame. Free-camera dives show submerged scenery without awarding trail progress. The first fracture follows the actual stone contact. A splash accompanies breakup unless reduced motion is enabled. The weather menu fits both short phone orientations. A small otter tab icon replaces the missing favicon.

The incoming 126 tests passed. After integration all 126 passed in strict mode, including the nine original frame hashes, a side knock, the HUD Snow choice and a photo dive. Local headless Chrome with simulated touch selected Snow at 320 × 568 and Clear at 568 × 320. Physical Android performance and live play remain unverified. Driftwood Yard and the outer dock fittings are still standalone modules pending gameplay integration.

## 3.2.2 · Driftwood Yard

Started from db5969b with 126 tests. Opened the southeast yard and three replaceable fittings on the earlier shores. Connected two-paw impacts, timed splashes, patrol response, once-only rewards, saved damage and safe rebuilding. Two stowaways is page 27. The boat can be visited under the shed or after launch. Its waypoint follows the boat.

All 128 tests passed in normal and strict runs with the nine reviewed hashes unchanged. Local Chrome with simulated touch and in-memory positioning checked the 320 × 568 approach, tracking, book, a held Knock, a reload into the launched state, repair at 568 × 320 and the three smaller sites. The software route exercised all four breaks and repeated a repaired fitting. Physical Android input, real GPU pacing and live Render play are pending.

## 3.3 terrain checkpoint

Starfall Deep now reaches roughly 36 m at (−118, 116) on the southwest shelf. The core and sloping rim use denser streamed tiles. The earlier submarine circuit and inner islands keep their original depths. This checkpoint contains terrain only. The lookout, grotto, survey sub and pursuit changes are still in development.

## 3.3 · Into the Abyss

Built on c220e4b and its 129-test baseline. Starfall Deep now has a bell descent, the survey sub Mica, a listening station, a glowing swim-through and a chimney. All three can be explored freely. Mica and the receiver bring a survey lamp to the existing tour. Three breakable fish traps and six illustrated entries bring the journal to 33. Divers investigate underwater hits, follow visible movement, split up and search the last known location. A swimmer can lose them behind solid cover.

All 148 tests passed in standard and strict runs. The nine original reference images are unchanged. The software playthrough reached the bottom, opened all three traps and brought a diver within five metres of the deep latch. Local headless Chrome with simulated 320 × 568 and 568 × 320 touch checked a tracked destination, both repairs, Call, Collect, held Knock and saved progress on reload. Physical Android, sustained GPU performance and the live deployment remain unverified. Close manual camera angles can still use the normal foreground fade. Next, vary the trees and water along the islands.

## 3.3.1 · The Pacific shore

Started from the 148-test 3.3 release. Cedar, spruce, wind-bent pine and broken trunks share silhouettes across distance changes. Branches respond to gusts in WebGL. Driftwood, pebbles, seaweed and starfish share the nearby bank mesh on 19 islands. Added a sheltered swell, regional water colour, clearer inlet reflections, mottled wet rock and moving streaks and foam at the falls. No changes to the collision surfaces, shipping channels or save schema.

All 155 strict tests passed. Reviewed all nine original views against 2edc604 and updated five image hashes for trees, banks and regional water. The comparison and counts are in TESTING.md. The original positions, camera, saved data and frames 02–05 matched. Restoring the lower trunk primitive fixed an incidental spray difference before review. Checked WebGL in local headless Chrome, including 320 × 568 tracking, Jo and her page, and 568 × 320 approach to the waterfall and carving. Physical Android, sustained performance and live play are unverified.

## 4.0 · A World Reclaimed

Started with b5f2f2f and 155 strict tests. Added three southern islands, the Resting Cove watch hut, resident mother and pup, three saved decorations and a replayable gathering. The three fishing-trap releases and alternative quiet activities now restore local gardens. Call brings a wave from the helmet octopus, a head tilt from the harbour seal and a turn from the skate. Five pages including three wildlife comparisons take the journal to 38. Camera offers a guest portrait or group framing.

The first phone check caught Play intercepting the landscape subject button and the portrait sliders covering the animals. Fixed the button bounds and added a compact preset with Adjust. Continued the blue haze behind the water to remove a bright tile boundary in the seal portrait.

All 167 tests passed in ordinary and strict runs. No changes to the 3.3.1 reference frames. Local headless Chrome with in-memory positioning and prior quiet milestones exercised touch at 320 × 568 and 568 × 320. Checked all four framing presets, the actual HUD-free skate PNG, the comparison page, closing story, and reload with the selected garland and a pending page. The software scenario checked all garlands and no new Naughtiness along the quiet path. Physical Android performance and Render play remain unverified. Next, check low-end device performance and explore a chain of tidal pools.

### 4.0 startup follow-up

Chrome requested coast.js, islands.js and camera.js twice with different version numbers. Matched the two page preloads and the camera rig import to the versions used by the game. A fresh local Chrome load went from 73 to 70 JavaScript requests with no console errors. The studio regression check caught both old preloads before the fix. All 167 strict tests passed afterward. No gameplay, save or reference image changes.

At the first public check after 609aaf9, Render still served `bay.js?v=107` and returned HTTP 404 for `homecoming.js?v=400`. The updated entry script is `bay.js?v=401`. Confirm the public version before live playtesting.

## 4.0.1 · Ice and companions

Replaced silent ice removal for paired otters, the shark and patrol boats with the six moving wedges, nearby wake and a quieter ice sound. Kept the five-second traffic cooldown, reduced motion, three-burst pool and player-only notebook. Narrowed the plush shark’s shoulders and belly, reshaped the jaw and fin roots and tapered the tail.

Nine focused ice and startup tests passed. Compared both shark meshes in local Chrome WebGL. Full replay, physical phone and live checks pending.

## 4.0.2 · A softer shark

The previous pass took too much height out of the belly. Adjust width and depth independently. The widest cross section now sits behind the gills. Restored a deeper belly, moved the fin roots and lights, rounded the snout and reduced eye and tooth sizes. Reviewed side, three-quarter, front and overhead WebGL previews against 4.0.1. No changes to movement or contact distances.

## 4.0.3 · Lights on the descent

Bay map → Settings → Return to start releases rides, paired poses and movement, then returns the swimmer and camera to Ferry Cove. No save reset. Seven distance-limited schools share the existing swim buffers. Coloured light pools and a single WebGL glow batch mark the three survey cables. The snow mesh has rotating six-point flakes and separate rain streaks.

37 focused tests passed. Simulated Chrome touch at 320 × 568 and 568 × 320 returned from the bell at 28.4 m and from a simulated mounted state. Compared the descent before and after, checked the approach fish, lamps and snow, aligned the two Settings buttons and moved the first two schools clear of shallows after sampling the bed. The specific obstruction in the phone screenshot was not reproduced. No solid was removed. Physical Android and live play pending.

## 4.0.4 · Starfall current

Restored the original 4.0 shark from f7245c4, retaining ice animations and Return to start. The Trails map tracks a two-way current from Fan Coral Grove to Starfall. Amber gates lead to a thrown-track crawler, a broken listening dish and a downed survey glider. Call for a short signal and a line of history. These are open scenery with no new collision barriers, rewards or saved flags.

Twenty focused tests passed. Local Chrome with simulated phone sizes traversed the twelve gates from each end in roughly nine seconds with steady input and checked all three Call responses. Physical phone and live checks pending.

## 4.0.5 · Outer kelp beds

Local seeds place swaying kelp, seagrass and sponge patches around the expanded shelf. Reusable meshes and up to four nearby schools share geometry. Removed the indicator dots, flashing lights and amber ring tips for the three machines. Their Call responses remain. Both kinds of ring now use a 16.8 m/s boost. The Starfall trip took about six seconds in local Chrome.

Map names use short leaders to their actual coordinates. The overview prioritises outer destinations, with dense labels revealed on zoom. Pinch zoom centres on the gesture and continues as a one-finger pan. The HUD uses the closest overlapping zone. Compared WebGL views at four outer sites, the listening dish and both ring directions. Simulated Chrome touch covered portrait and short landscape. Physical phone performance remains unverified.

## 4.1 · Living Tides

Three linked basalt pools occupy the western shelf at (−143, −33). The local tide turns every 36 seconds, rings the tide bell and animates the anemones. Float rides the channel. Swimming, diving and the two side exits leave it. Three shore crabs answer Call with a staggered claw wave. Added a Places pin and kept the old map IDs, ferry and submarine routes.

23 focused tests passed including both directions at 30, 60 and 120 Hz, clearances and tide boundaries. The first shelter test caught an overly wide transition near Gull Village. Narrowed it and reran the checks. Compared the open water before and after in local Chrome WebGL. Checked the map, float ride, crab response and both tide levels with simulated 320 × 568 and 568 × 320 screens. Physical Android and live Render checks pending.

## Pacific City · 4.2

Opened four quays in existing northeast waters with two red bridges and a moving pilot boat. Added a crane delivery, two repairable fittings and a sunken streetcar beneath the clock market. Reviewed the approach, shell pickup and fare bell in local Chrome with emulated phone viewports. All 29 focused tests passed. Render and physical Android review remain pending.

## Further underwater views · 4.2.1

Extended ring visibility from 32 to 58 m and wrecks from 33 to 65 m. Extended submerged terrain on WebGL to 88 m. The software fallback retains its conservative cap. Added checks inside and outside detail ranges and corrected the 4.2 playback expectation for both new undamaged fittings. No reference images changed. Compare dives during a ring boost on Android.

## Giants of the Pacific · 4.3

Added a swimming pair with surfacing breaths, a Call response, three repeatable seabed interactions and original procedural sound effects. Checked the adult and calf in Chrome, tapped all three prompts and checked mute with simulated phone input. Tightened the short landscape location label so the hydrophone notice clears it. Physical phone audio and frame pacing remain open.

## English and Traditional Chinese · 4.3.1

Added a language switch to Missions, the journal spread and map Settings. Translated the 38 journal stories and leads, opening captions, 25 help paragraphs and core controls. Shortened English help and explained the difference between camera and map zoom. Added independent live minimap pinch and wheel zoom, plus wheel zoom around the pointer on the full map. Chrome phone emulation covered a two-finger pinch, tap to open, journal language switching and reload.

## Echoes Below · 4.4

Added Old Drain and a sunken service boat south of Pacific City with a two-part swim route, a valve rescue and a swinging bell. Added Traditional Chinese for waterfront dialogue, wildlife encounters, photo controls and additional chase and exploration prompts. Local Chrome review used emulated phone sizes. The first preview caught an already-open grate. The regression test now checks that time alone cannot move the crabs.

## Two kinds of otter · 4.4.1

Corrected the map, companion messages, Jo’s dialogue, photo captions and wood carving. The map companion layer only covers sea otters. The two river otters have their own leaf game. The camera now uses a round icon. Added a torii to the Nagi shortcut and revised the board, Chime Pools and Starfall map symbols. Verified both comparison photos and the camera button in emulated Chrome.

## Map controls · 4.4.2

Opening the minimap centres the swimmer at local scale regardless of depth. Opening the destination frames both endpoints. Switching layers preserves the view. Find me retains close zoom at the edge of the world. Whole bay restores the overview. Reviewed the western edge to Old Drain route in portrait and short landscape.

## 4.5 · Living Coastlines

Added Star Garden’s rolling net, sea stars and responsive anemones, plus Puffin Rock’s tangled buoy and repeating fishing dives. Both sites use Places, the existing action prompt and optional Camera portraits. Cleanup persists independently of journal resets. Added Traditional Chinese prompts. All 191 automated tests passed. Local Chrome touch simulation covered both phone orientations, portraits and reload. Physical phone review pending.

## Shelf performance · 4.5.1

Reduced repeat sampling on the outer shelf and skipped redundant inner bed transforms and surface scans. In local headless Chrome, five 201-position laps at radius 155 m and depth 10 m gave median diveLife CPU times of 69.0 ms before and 37.7 ms after per lap. Repeat laps used 7,242 floor calls instead of 117,560. This benchmark excludes rendering. Compared Star Garden portrait and Puffin Rock landscape before and after. Physical Android performance remains unmeasured.

## Harbour weather · 4.5.2

Replaced opaque rain strips with varied tapered drops, stronger eastward storm slant and soft WebGL edges. Added two layers of overcast and low coastal fog. Snow, weather selection, dash rules and saves are unchanged. Reviewed Blue Channel and Ferry Cove in local Chrome phone layouts. Physical Android testing pending.

## Companions · 4.5.3

Sea otters now return in order after refresh. Roam persists an empty group. Added two missing formation positions for the maximum 21 swimmers. In landscape the book and camera share a slim column beside the minimap and the action buttons omit shortcut text. Local portrait and landscape Chrome touch simulation confirmed three followers, five including the cove residents, unchanged gifts and zero after release. Physical phone review pending.
