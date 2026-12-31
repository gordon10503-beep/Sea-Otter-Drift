# Sea Otter Drift · Behaviour checks

[Developer guide](ARCHITECTURE.md) · [Design decisions](GAME_DESIGN.md)

## Automated comparison

Run from the project root with Node 24.

After changing an import version, run `node --test tests/studio.mjs`. The preview walks the imports from the page’s entry script. Each preload must match a requested URL including its query, and each file must have only one URL. In a fresh browser session check the Network panel for one request each for coast.js, islands.js and camera.js.

```sh
node --test tests/*.mjs
STRICT_FRAMES=1 node --test tests/*.mjs
node tests/support/playback.mjs /tmp/drift-review
```

The last command emits nine PPM images and a JSON report for inspection. It uses a fixed seed, simulated browser controls, a 180 × 320 viewport and the game's software rasterizer. The fixture loads existing save data, advances the real update loop at 60 steps per second and records the otter position, camera position, pixel hash and resulting storage.

| Frames | What they protect |
| --- | --- |
| 01–03 | Starting pier, forward movement, explicit Dive and Dash |
| 04 | Underwater arcade view |
| 05–06 | Clock collapse, the dunk and return to the surface |
| 07–08 | Submarine lantern view and surface tour |
| 09 | High-tier pursuit, followed by confiscation and a blocked boost |

The reference in `tests/support/baseline.json` retains the original movement, camera, saves and frames 02–05. The reviewed 2.4.2 image for 01 includes North Quay’s stepped offices and new brick rooflines in the background and reflections. The 2.5.3 shallow crossings changed 38 pixels in 01 and four in 08. Both frames were compared with 2.5.2 before updating the hashes. Default tests check positions and camera coordinates within 0.00001 and compare saved data. Strict mode also fails on any RGB hash difference. When hashes vary across platforms, compare with the original build on the same runtime. For intentional changes, review the actual frames and changed values before replacing any affected reference. Keep the reason in the commit.

The renderer test records calls to a simulated GPU and verifies reflection reuse, layer visibility and scene restoration. It cannot detect GPU shader compilation problems or device-specific frame pacing.

## Hands-on release checks

| Try | Expected outcome |
| --- | --- |
| Move forward on the surface, drag down and press Dash | Stay at the surface until Dive is pressed. Dash still works while steering. |
| Hold Dive, slide across to Rise and let go outside the pad. Switch apps during a second hold. | No stuck depth input after release, cancellation or returning to the tab. Repeat on iPhone Safari and Android Chrome. |
| Ride under a pier and orbit past the lantern in both directions | Dragging remains responsive. The rider stays visible and the transition across the surface is continuous. |
| Recruit nearby adults and pups. Stop, turn, then move off. | Followers approach by swimming. The group settles and reforms without abrupt displacement. |
| Swim a completed course and an unfinished one | Each valid passage boosts the otter. Progress survives reloading the normal game. |
| Knock the clock until it falls, then escape | The impact briefly dunks the swimmer. It is possible to swim away and surface. |
| Reach 1,000 then 2,500 points, dive and resurface | Second launch then captain join. Divers leave from their ships and swim back. |
| Reload a save in a disposable browser profile | Check points, gifts, shell count, gear, trails, damage, marks, sound and camera preferences. |

Use the ordinary game for persistence checks. The local studio intentionally starts fresh on reload. Record the build, device, starting scene, action sequence and observed result for a failure.

## Discovery release gates

Compare the legacy save subset independently of new keys. Preserve the original nine image hashes and positions for unchanged scenes. Check the chart closed and open, keyboard and held mobile inputs, early exit and reload, duplicate pickups, future save versions, and denied storage. Run the same guided route past the pier, underwater gate, collapsing clock and submarine. Manually orbit through an obstruction and back, watch for hard fade edges, test surface crossing and check the entire tour. Record missing browser or hardware coverage. Compare elapsed playback time on the same runtime as a smoke check only.

### Lost and Found

Run `node tests/support/playback.mjs /tmp/drift-field field` for a second sequence. The test places the swimmer near each location, then advances real simulation ticks. Inspect the receiver, token, locked and unlocked recorder, meal and before/young/grown images. Check that both beds respond separately, that an ordinary scallop still supplies a gift and that a second interaction cannot collect a find. The route test samples 80 positions on the submarine loop, changing orbit and pitch and checking the mount, camera distance, fade bounds and both sides of the surface. It does not establish subjective smoothness.

On a phone, open Bay map → Field journal, track an object and close the map. Check that only one optional pin appears. Try a locked recorder, fetch the receiver and return with sound enabled. Repeat muted. Reload the normal game before and after a meal. Confirm the journal and plant survive. The local studio intentionally forgets progress.

### Missions

Open Missions under the minimap or press J while swimming. Check scrolling, both tabs, close, resume and the ordinary map. Track the token, inspect the sign, collect, then reload and revisit. The sign should persist without the token or glint. Check the radio before the recorder and try the opposite order on a fresh save. Confirm that terrain occludes glints, that only one waypoint is active and that progress still appears with postcards.js unavailable. Check a narrow portrait phone and short landscape with and without a destination.

### Living habitats

Use the studio at [the northern rock](http://127.0.0.1:4173/?scene=bed) and [the mature canopy](http://127.0.0.1:4173/?scene=canopy). Test the regular game separately for saves.

- Compare before, young, growing, grown and blanket in the field playback. Check the silhouette from the side and above. Confirm that one bed can be tall while the other is still bare.
- Swim through the returning fish. Rise under the floating blades. Try Float, Space, a manual orbit, then Dive or steer away. Check that resting never holds the otter in place, steals the stone action or moves a requested camera angle.
- Load a 15-entry journal. Track the new note to the surface. Confirm 16/20 after collecting the resting page if Fieldwork is untouched. Reset discoveries and verify both beds can grow again. Check that points and shell gifts survive.
- On phone hardware, check height text beside the depth display, thumb reach, card scrolling, frame pacing through both schools and reflections when crossing the waterline.

Leave several pages pending and reload. Collect one via Missions and one via the HUD. Check that each opens the correct spread, remains open on Escape, and closes with ×. Reopen via Journal → Read.

### Listening buoy and North Quay

- Load a complete 2.3.1 journal. Track Fieldwork. Check the buoy from the surface and the caged sensor below. Try F, touch, a mounted approach and a deep pass. Only a free swimmer at the surface should see the buoy action.
- Compare both takes aloud and muted, switch mid-clip, close, then reopen in Journal. Check captions, scroll, focus and both screen orientations. Repeat a reading without leaving. Travel 10 m away, call a friend and return. Check the latest two readings, 18/20 before Nagi Village, reload and reset.
- Compare the market from the wheel side with the old sheds on the opposite side. Look for the tower garden, clear clock and open tidal tunnels. Inspect the starting pier reflection and check for frame drops near the quay on WebGL.

### North Quay streets

Swim toward each loading shed, through both channels and back toward the wheel side. Compare the window boxes and awnings with the Ferry Cove market at the same pitch. Watch for gaps at the sills, signs blocking a character, or camera interference. Approach and retreat at the edge of the detail range. The automated skyline test checks both shores, hysteresis, vertex data, mesh reuse and the two static contact batches.

### Nagi Village and photographs

Visit both elders before and after the meal. Verify the landing, rack, underwater glow, school, dialogue, reset and reloaded bed. Check the local map and waypoint. Capture a floating otter, dive and repeat. Verify orbit, framing, pan, rotation of the device, return to swim, actual PNG dimensions, sky and absence of HUD on phones. Check WebGL and software separately.

In photo mode check that motion starts paused. Play, orbit, pause, pan, save and resume. Compare the frozen image with the PNG. Check a kelp nap and exit during motion. Open again and verify the clock is paused.

## The first return

Run `node tests/support/playback.mjs /tmp/arrival-review intro` to capture the five shots. The fixture exercises initial playback, natural completion, button and keyboard skips, camera restoration and save isolation.

On a phone, check Skip at the top right in both orientations, caption contrast at the pier and the transition into swimming. Reload to check the intro stays dismissed. Replay from Bay map underwater and compare the camera on return. Check reduced motion allows manual replay only.


## Free camera and shallows

Run `node tests/support/playback.mjs /tmp/flight flight` for the same pose from above and below water. Use `node tests/support/playback.mjs /tmp/crossings passes` for both approaches to each passage. The crossing test checks actual movement and compares depth with the launch draft.

On a phone try holding Dive while moving the joystick and dragging to look. Check Reset, Play, PNG and Back to swim. Check Collect beside Talk to Hana and Camera below Missions in both orientations with a destination tracked.

### 3.0 · The Changing Pacific

Run `node tests/support/playback.mjs /tmp/bay-weather weather` to compare the harbour across five conditions, two frozen photo views and a dive. The software harness captures the world layer. Review the separate sky, WebGL reflections, rain sound and exported PNG in a browser. In portrait and landscape, change Weather from the map, close it and allow three seconds. Check the surface hint, then dash east and west. Dive through 3 m, release the stick and resurface. Check that Cuddle remains stationary. Return to Auto and allow a full 252-second cycle.

## Frozen Frontier · 3.1

Run `node tests/support/playback.mjs /tmp/drift-winter winter` for the open channel, formation, fracture, breathing hole, underside, landscape portrait, roofs and thaw. The scenario also checks the actual Knock sequence, dash, local Collect range, book and stone-free rise. The separate frontier tests cover 30, 60 and 120 Hz, the central lane, passive traffic and fragment reuse.

On Android, track Frozen Frontier, select Snow, then close the map. Swim through Lantern Gate while dragging the camera. Try holding Knock, dashing through a thin plate, diving and rising under a thick one. Photograph a companion. Check the journal close button and reload. Test both orientations, frame pacing and ice sounds. Set Clear and watch the roofs and ice thaw.

## Beyond the Horizon · 3.2

Run `node tests/support/playback.mjs /tmp/drift-horizon horizon` to cross the original perimeter, visit Jo and compare portraits, follow the leaves, reach the carving and restore the listening post. The studio scenes are `?scene=cedar`, `?scene=falls` and `?scene=station`. Try each with and without tracking and check both orientations. Leave the inlet during the swim and try Roam. Reload the regular game between station repairs. Swim back and revisit both shores to check for terrain seams or missing collisions.

## Driftwood Yard · 3.2.2

Run `node tests/support/playback.mjs /tmp/drift-yard yard` or start the studio with `?scene=yard`. Swim into the open slip and leave before collecting. Hold Knock at the cracked post beside the wheel and follow the dory. Try reading the page beside the drifting boat after escaping the patrol. Rebuild from outside the workshop. Test the hoist, fender and tide gauge, then revisit Jo and the starter. Check a normal reload mid-damage and after launch, with the camera in both phone orientations.

## Into the Abyss · 3.3

Use the [deep studio start](http://127.0.0.1:4173/?scene=deep) or track the site from the bay. Run `node tests/support/playback.mjs /tmp/drift-deep abyss` for the buoy, sub, receiver, grotto, trap releases and approach of a diver. The scenario also checks a keyboard descent, rising through the chimney, six explicit collections, delayed collection after pursuit and repair clearance. Separate cases cover a full small-phone orbit at the receiver, paired divers, obstructed paths and Mica yielding.

On a phone, hold Knock at the front of each trap. Move behind cover after the first hit, listen for the search to end and return to finish the release. Check a reload mid-repair, photo pause, the launch of the little sub and the lamp on an unlocked sightseeing trip. Deep water needs GPU and touch checks on a real device.

## The Pacific shore · 3.3.1

Compared all nine views with 2edc604 on the same Node runtime before updating the five changed hashes. The image differences are listed below. All camera and otter positions, legacy saves and the four other image hashes matched exactly. An intermediate change to bubble placement disappeared after restoring the shared basal trunk primitive.

| View | Pixels changed | Reviewed content |
| --- | ---: | --- |
| 01 | 186 | Trees behind the pier and reflections |
| 06 | 960 | Trees and water through the gap beside the quay |
| 07 | 22 | Distant water at the edge of the submerged view |
| 08 | 24,126 | Northern water tint, new hillside silhouettes and reflections |
| 09 | 1,949 | Beach trees, wrack and reflections |

On a phone approach from open water and check the trunk positions through the detail change. Compare the bridge reflection and the spray at Cedar Falls. Confirm the close camera can still see the carving. Check the inlet in a storm and with reduced motion, then turn south for an exposed swell.

## A World Reclaimed · 4.0

Open [Resting Cove in the studio](http://127.0.0.1:4173/?scene=cove). Swim in from the north. Test the mother and pup, Float, change the garland beside the west post, then leave and return. Normal game saves retain the choice. Studio saves intentionally reset.

Run `node tests/support/playback.mjs /tmp/drift-home home` for the cove, three garlands, three paired wildlife views, eelgrass and the closing gathering. The scenario supplies earlier quiet-route milestones through the journal, then plays the actual interactions. Earlier field, horizon and abyss scenarios exercise those source activities. Additional tests cover each trap alternative, restoration on reload, lamp state, camera return and unreadable saves.

On a phone try Call at the old helmet, surface east of the inlet trap and visit the deep sea fans. Choose Camera, the visitor name, Adjust, Reset view and Back to swim. Check all buttons in portrait and short landscape, including a PNG with no HUD. Return to the hut, float and call with three lamps lit. Collect and close the entry, then leave the cove by swimming or diving.

## Starfall return · 4.0.3

At 28.4 m near the bell, track a discovery, open Bay map → Settings and tap Return to start. Check the start pier, normal camera movement, tracked page and unchanged gear. Repeat while aboard. Check the same buttons in short landscape. Swim southwest below the surface through Blue Channel and compare cable colours from the bell. Check flakes against the dark shore in Snow and the transition back to rain.

## Starfall current · 4.0.4

Tap the Starfall current label in Trails. At 4.5 m swim southwest from the first ring. Try stopping, turning away, switching to Camera, then returning from the bell. Verify no new trial or tram progress. Dive near rings 2, 6 and 9 and Call within five metres of each wreck. Check the route with and without a tracked pin and return to Ferry Cove from Settings.

## Outer kelp beds · 4.0.5

Compare both sides of the shelf at 10–16 m depth. Leave, return and check holdfast positions. Surface and dive with the free camera. Check ring speed, turning out of the current and calling at the unmarked machines. On the map pinch off-centre, pan after lifting one finger and release without tracking. Zoom back out, then try the buttons and tap a place. Check the overview, crowded ferry landing and Trails layer in both orientations.

## 4.1 · Living Tides

Track Chime Pools on Places. Enter at the bell on a flood or the north opening on an ebb. Float down the middle and swim across the current to exit. Dive beside the gauge, rise and test the two western side openings. Check at least one tide change with sound on, photograph the opening anemones and Call beside a crab. Try the camera under the low shelves and verify that the surrounding ocean stays level. Run `node --test tests/chimePools.mjs tests/tides.mjs`.

## Pacific City · 4.2

Run node --test tests/pacificCity.mjs for canal clearance, the moving hull, delivery timing, fare bell and fitting repair. On a phone, approach from the south with Places on. Lower the basket in portrait and collect once. Dive under the southwest market in landscape and ring the bell. Check camera clearance under the launch, then swim away and return to check detail transitions.

## Giants of the Pacific · 4.3

Swim west from Whale Fall to Whale Sound. In portrait, look for two plumes, dive to 5 m, Call and follow the calf. Test Camera with motion paused. Check mute during the reply. In short landscape, approach the cargo door (100, -90), capstan (125, 82) and hydrophone (-120, -68) from the south at 12–15 m. Tap once, leave and come back after ten seconds. Check the prompts disappear on leaving and do not displace mounted actions.

## English and Traditional Chinese · 4.3.1

Switch from Missions, open a collected story, switch back and check that the page and collection count stay put. Reopen in Traditional Chinese and reload. Check the weather option still selects the right mode. Pinch the live minimap while moving, release both fingers, then tap it once. Wheel over a landmark on the full map. Test on Android in portrait and short landscape.

## Echoes Below · 4.4

Track Old Drain on Places. Try both entrances at 15 m, rise through the middle and orbit the camera by the ladder. Check the valve before and after a touch or F, leave and return, then reload. At 12 m swim through the stern towards the bell. Confirm it cannot ring from above the cabin. Check both languages in short landscape and portrait.

## Two kinds of otter · 4.4.1

Choose 繁體中文, visit Jo at Cedar Inlet and check that the sea otter player and both North American river otters are named correctly. Switch photos twice. Compare the long tapering tail and the shorter tail. Check the 海獺 tab, follower count, map legend and camera in both orientations.

## Living Coastlines · 4.5

At (123, 69), dive to 14 m and roll up the net. Swim north through the frame and wave at the anemones. At (-113, -80), clear the surface buoy and follow a full 22-second dive. Check both portrait buttons and reload. The clearances persist and the wave remains available.

## Shelf performance · 4.5.1

tests/depths.mjs checks short backtracking, long travel, eviction and deterministic regrowth. For profiling, call diveLife at 201 evenly spaced points around a circle of radius 155 m at y = -10, including the repeated start. Use the same point for eye and swimmer. Count floor calls independently of frame rate. Also dash, reverse and dive on device.

## Harbour weather · 4.5.2

At Blue Channel switch Rain → Storm → Fog → Snow. Check the streak angle against rooftops, fog near the waterline and the six-point flakes. Try reduced motion, frozen Camera and a dive. The software fallback uses solid tapered drops and distance fog.

## Companions · 4.5.3

Call at Ferry Cove. After arrivals refresh and compare the count and gifts. Repeat with Resting Cove residents, revisit the cove and check for duplicates. Roam and reload to verify solo play. An untouched browser should still start with a pup.
