# Interaction catalogue

## Button alignment and HUD style

**Align related buttons as a group.** When adding a control, first choose the row or column it belongs to. Reuse the group's dimensions, spacing and visual treatment. Keep the otter and the surrounding water easy to see.

| Group | Layout and appearance |
| --- | --- |
| Map and tools | Stack Missions and Camera beneath the minimap controls, in that order. Match both edges, height, corner radius and icon size. Use an even gap and center each icon and label together. Keep the dark blue background and light text. |
| Nearby actions | Center Collect in the play area. Reuse the gold action button used for Talk and other interactions. If both appear, stack them on the same centerline with separate tap targets. Let a long journal title wrap inside the button. |
| Movement | Keep the joystick on the left and paired actions on the right. Align buttons in each row and keep the rows evenly spaced. When an action disappears, keep the remaining controls steady under the player's thumbs. |
| Photo mode | Keep the same left and right thumb positions for movement and depth. Pair Reset view and Save PNG in the footer. Keep all controls out of the saved image. |

### Layout review

- Use shared grid or flex styles for each group. On short screens, move the group together and preserve its order.
- Check portrait and landscape with a tracked destination, keyboard hints and a long Collect title while Talk to Hana is available. Make sure labels, icons and touch targets stay clear of one another and the screen edges.
- Compare the view before and after a prompt appears. Persistent controls should stay put, and the player should still be able to see the otter.

## Interaction catalogue by category

Entries marked planned are approved scope. Proposed entries need evaluation. The log tracks release evidence.

| Category | Interaction and player purpose | Dependencies and feedback | Target / status |
| --- | --- | --- | --- |
| Authentic sea otter behaviours | Gather urchins, crack on chest, find stones, collect scallops for gifts, call friends | Paw poses, sound, forage, gear and formation | 2.0 live |
| Authentic sea otter behaviours | Open shellfish with a stone, groom fur, anchor in kelp, rest with companions in a decorated home cove | Preserve automatic gift collection, add optional poses and safe attachment release | 2.3–4.0 proposed |
| Playful physics and destruction | Knock cracked supports, ring bells, ride boards and trigger a harmless shock | Existing contact probes, sound, collapse and recovery | 2.0 live |
| Playful physics and destruction | Trip a chain of old switches, ride floating debris | Bounded impulses, safe dismount and camera clearance | 3.0+ proposed |
| Historical and landmark discoveries | Read a pier sign, gate memory and survey notes | Near-site checks, optional map journal | 2.1 implemented |
| Historical and landmark discoveries | Recover an artefact and lost equipment, play a survey log | Context button, local cues and unique IDs. Preserve automatic submarine unlock | 2.2 implemented |
| Historical and landmark discoveries | Follow four photographed trails, read recovered notes and recognise the remaining underwater structures | Shared field book, chart pins and depth-tested glints | 2.2.2 implemented |
| Historical and landmark discoveries | Compare the listening buoy recordings and log return visits | Surface action, captioned takes and local counts | 2.4 implemented |
| Historical and landmark discoveries | Restore additional research machinery | Persistent switches and route safety | 3.3 proposed |
| Ecological restoration | Observe kelp, then eat an urchin from a local patch and revisit it | Existing three taps, controlled shoot growth and a field observation | 2.1 observation implemented, 2.2 prototype implemented |
| Ecological restoration | Free snagged nets, retrieve floating litter, observe returning fish and bioluminescent swimming | Habitat state, wildlife limits and light budget | 3.1–4.0 proposed |
| Ecological restoration | Watch kelp rise to the surface and swim beside returning fish | First meal per bed, local height display and a shoal that veers around the swimmer | 2.3 implemented |
| Authentic sea otter behaviours | Float among the floating blades to rest in a loose blade | Empty paws, calm water away from pursuit and a mature bed. Movement or Dive ends the pose | 2.3 implemented |
| Weather-dependent interactions | Break sheltered ice, push snowballs, surf storm swells | Regional temperature, safe exit, bounded fragments and wave audio | 3.0 storms, 3.1 ice and snow proposed |

Do not replace automatic scallop gifts with mandatory cracking. Defer more rides and physics chains until collision and camera tests cover them. Use natural materials, a nearby action and short feedback. No permanent task markers.

### 2.2 behaviour

Track a single optional lead from the journal. Existing boarding, stone recovery, forage, diver and NPC actions retain priority. A token explains a crossing. The orange receiver opens Tape 06 at a fixed recorder, even if the vessel has already left. Its signal is a sequence of synthesised pings with a written transcript. The ordinary shell gift also records a first find. Urchin gathering remains worth 10 points and the three-strike meal earns the original 40. Only the first meal from each nursery bed starts growth. One return visit unlocks a further observation.

### 2.3.1 field book

New history, place and survey entries wait for the swimmer to stop. A two-page view shares the map pause gate. Ordinary meals and habitat discoveries stay in play. All entries support rereading from Journal.

### 2.4 fieldwork

Tracking points to the buoy. A deliberate surface action opens the station page. Nearby pickups, boarding and existing interactions keep priority. The reader can compare the two takes even when muted. Moving 10 m from the mooring enables another reading. Calling companions can change the result. The second entry unlocks even when the count stays the same.

### 2.5 · Collect and photograph

World actions make pages available across every category. The HUD shows the newest offer in reach and hides it when the swimmer leaves the area or depth band. Missions lists all pending pages. Collect opens a paused spread with an explicit × exit. The camera freezes the current pose, permits orbit and framing, and exports a PNG. No photo is required for progression.

### Floating with a pup

Keep Hold paws available for both adults and pups. Once a pup takes the player's paw, show Cuddle alongside Let go in the same centred row with matching gold buttons. Let the player choose when to bring the pup closer. Set down returns the pup to the water while the player stays afloat. Movement also releases the pup. Opening Camera keeps the pair together.

## Frozen Frontier · 3.1

The depth line gives an ice hint in reach. Use the existing Knock input at the rim, Dash into thin ice or Rise through either thickness. Keep hands free for normal interactions away from floes. A player break offers A little window locally. Leaving the floes hides Collect, and Missions retains the pending page. The illustrated spread uses the same pause and explicit close as other entries.

## Outer shores

Use Talk and Collect separately for Jo. The photo comparison stays inside the paused book until ×. Call near the inlet starts the three-leaf swim. Roam releases the river pair. At Breakwater Station, either repair can come first. Keep both discoveries local, including when just one is left to collect. Check short dialogue beside Missions at 320 × 568 and 568 × 320.

## Driftwood Yard · 3.2.2

Offer the same Collect button under the hanging dory and beside it when it floats away. Losing the stone never locks the story. Show Hold Knock near the split plates and progress in the depth line during swings. Use the existing map repair group and disable rebuilding while the swimmer occupies a damaged site. The older wrecks still rebuild on reload.

## Starfall Deep · 3.3

Keep the three lines optional. A light and its waypoint should both lead to reachable water. Use the normal action for a net or receiver and accept Call as well as the action at the grotto. A replay is available after collecting the receiver page. A trap accepts the usual held knock at its front catch. An escape may take the player far from the released fish, so preserve the queued page and offer Collect again on return. Do not open a book during a chase.

## Wildlife and Resting Cove · 4.0

Wildlife tracks an available visitor first. Otherwise it offers a quiet activity. Lost fishing gear still tracks each gold latch. Call or the contextual action can invite a visitor. Let the player swim away, return and Collect at leisure. The journal shares a comparison button between wildlife and Hana’s album and replaces the handler on every page.

By the west piling the regular action changes the garland. In the kelp ring Float, Call, Hold paws and Cuddle keep their ordinary meanings. Never move the play camera for a photo. When a guest or family is in range the camera adds one button between Play and Back to swim. Keep all three tap areas separate. The compact view retains flight, shutter and reset. Adjust restores the full controls.

## Giants of the Pacific · 4.3

Call near the western pair gives the calf a short wave and a vocal reply. Leave the group free to swim past. Keep the underwater machinery repeatable, within the existing shore action and without map markers or automatic journal entries.

## English and Traditional Chinese · 4.3.1

Use short, familiar English and Traditional Chinese in the journal and help. Explain unfamiliar equipment through what it does. Leave place names readable against the map. Let players switch language without closing a spread. Pinch or scroll directly over either map. A drag or pinch on the live minimap must never also open the map.

## Echoes Below · 4.4

Keep the passage open even when the pump grate is shut. Only the crabs pass through it. The valve and bell use the shore action, leaving the stone, camera and free swimming available. The rescue persists during that visit to the game and can be replayed by reloading.

## Two kinds of otter · 4.4.1

Use 海獺 for the player, all map companions and pups. Use 北美水獺（河獺） on first introduction for Reed and Pip and 北美水獺 thereafter. Name both species explicitly when they share a scene. A comparison caption identifies the animal on screen. The switch button names the next animal. Keep the icon-only camera centered beneath Missions with an accessible label.

## Map controls · 4.4.2

Opening the minimap centres the swimmer at local scale regardless of depth. Opening the destination frames both endpoints. Switching layers preserves the view. Find me retains close zoom at the edge of the world. Whole bay restores the overview. Reviewed the western edge to Old Drain route in portrait and short landscape.

## Living Coastlines · 4.5

Approach the net underwater or the buoy on the surface. Use the shared shore action to clear each once. Wave again after the anemones reopen. Camera offers a nearby animal portrait at the right depth and leaves framing under manual control.
