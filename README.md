# Sea Otter Drift

A 3D browser game about a small sea otter with a stone, two paws and a talent for getting out of trouble. Explore Ferry Cove, dive through the kelp, find the pups or borrow a powerboard and see how long it takes the harbour patrol to notice.

## Run locally

From the repository root, start a local web server with Python 3.

```sh
python3 -m http.server 8000
```

Open [localhost on port 8000](http://localhost:8000/) in a browser. The game uses ES modules, so serve the directory over HTTP. No build step, account or external assets are required.

## Controls

| Action | Touch | Keyboard or mouse |
| --- | --- | --- |
| Swim | Left joystick | WASD or arrow keys |
| Dash | Tap Dash while steering | Shift |
| Look around | Drag on the water | Drag with the mouse |
| Zoom | Pinch or tap + and − | Scroll or use + and − |
| Dive or rise | Hold Dive or Rise and slide to switch | Hold Q or E |
| Float on your back | Float at the surface | Space |
| Invite nearby otters within 10 m | Call | C |
| Release all followers | Roam | R |
| Use your stone | Knock | K |
| Interact with people, gather, crack or ride | Tap the action prompt | F |
| Charm the patrol or offer a shell | Plead or Bribe | P |
| Face the patrol | Tap Patrol or the chase marker | Click Patrol or the chase marker |

Dash gives you a short burst, then double swimming speed while you keep steering. Release the stick to slow down. You can dash again when the white ring clears.

## Bay map

Tap the minimap to open **Places**, **Otters** or **Forage**. Select a name or symbol to track it, then follow the yellow ring and distance readout. Zoom and drag to see the smaller landmarks, or tap **Find me** to see your surroundings. The chart faces north. The blue arrow shows which way the camera looks.

The bay extends 120 m from its centre. Head north for Lantern Strait, east for the turbines at Windward Point, south for the sails at Driftwood Keys or west to dive among the ribs at Whale Fall.

## Companions

There are 19 other sea otters, including the pup that starts beside you. **Call** invites otters within 10 m. They turn and swim over, joining within 2.35 m. Bonuses and welcome gifts wait for arrival. **Roam** cancels pending invitations, which also expire after 18 seconds. Calling shows mint arrows towards more distant groups for eight seconds. Select **Otters** on the map and zoom in to separate nearby paws.

Each follower adds 2% swim speed, up to 10%. Friends within 8 m slow pursuing boats and divers by 3% each, up to 12%. See your active bonuses in the map journal. Each new friend has a 15% chance of offering a shell on their first invitation. Releasing and calling the same friend preserves the first result.

Open **Bay map → Camera** to tune look sensitivity (60% by default) and pinch or scroll sensitivity (75%). Both range from 20% to 120% of the original sensitivity. Toggle smoothing, automatic Float and patrol turns, group zoom and the dash field of view effect. Settings are saved in this browser. The camera widens as more friends join by default. Drag to orbit, or zoom manually to keep your preferred distance. Tap the crosshair to restore automatic framing. Friends spread out, make short dives and swim at different depths underwater.

## What to try

- From Ferry Pier, head east to the Fish Market. Call near the counters and the vendors wave back. A red bridge crosses to the Rescue Station. Swim under it during a chase to earn 20 Naughtiness.
- Look for the red and white patrol boat on its regular circuit by the pier. Open the bay map and choose **Prank call the patrol** to start a chase anywhere, even out at sea. Watch the boat accelerate in open water, route around headlands and slow down when it reaches you.
- Hit the orange ticket office or ferry with your stone. Repeated knocks deepen the mark. Open the map to repair the damage.
- Find eight powerboards around the bay. Angry surfers run along the quay or jump in from a raft for a short pursuit. Take a guarded board to start a chase, or distract its owner from the side and sneak aboard within eight seconds. Approach people at the pier and the market for more interactions. Ring all five bell buoys for a challenge. The upper-left display separates Naughtiness and available shell gifts. The journal keeps your lifetime collection score.
- Tap the patrol distance to turn toward the boat. Get within 10 m at the surface and use Plead when the captain can see you. A successful plea clears the alert and earns 15 points.
- Dive during a chase and a rescue diver will follow you. The gold diving mask tracks the diver. Hide in kelp, swim behind a reef or dash out of range until the countdown runs out. Within 5 m of the diver, offer a shell with **Bribe** for forgiveness. Each scallop refills one gift, up to three. Surface to face the boat again.
- Getting caught costs your stone. Dive to the turquoise marker to find a replacement. The chance of a fit increases from 1/3 to 2/3, then to 100%. Dash and Knock return as soon as you find a fit.

Face a nearby otter in open water and tap Knock for a friendly boop. Three boops start a chorus. Boats and other physical objects take priority. Friendly boops never start a chase.

<details>
<summary>Two hidden harbour secrets</summary>

Zoom in on Places to find the Pilot Tug and Bait Shed near Ferry Cove, the Signal Tower east of Gull Village, the Ice Works east of the Rescue Station and the Bath House near Blue Channel. Look for branching cracks on the south face at the waterline. In the city, try the seawall beneath West Fish Shop and Market Hall, the west support of the red Canal Bridge and the east support of the teal North Bridge. Watch the vendors and pedestrians swim for a ladder after a collapse. Hold Knock or K at the joint. Cracks spread every six knocks and progress saves separately for each spot. Up to two followers within 7 m can swim into position and contribute one extra knock apiece per swing.

Knock 30 sinks the tug or collapses the shed. Each gives 400 Naughtiness and refills the three shell slots. Dive down to explore the wreckage. To replay, choose **Rebuild wrecks next visit** in the journal and reload.

</details>

Your rank changes at 100, 250, 500, 1,000 and 2,000 Naughtiness. Divers accelerate after descending under their own boats. At 1,000 the second launch leaves Blue Channel, predicts your course and swings wide to cut off escape. Both launches can send divers after you. Bribing either one clears the pursuit. When both boats have a clear view at the surface within 5.6 m and their bearings are over 120° apart, Boxed appears and capture progresses 40% faster. Dash sideways or dive to break the pincer. Pleading or offering a shell clears both units.

Scores, challenge progress, gear and impact marks are stored locally in the browser.

## Project layout

`index.html` contains the controls and map. `bay.js` runs the world, camera, input, animation and rendering. `coast.js` provides shorelines, rock formations and forests. `world.js` defines the bay limits, `formation.js` handles companion spacing and framing, and `secrets.js` manages breakable structures. `chart.js` draws the map and tracks waypoints. `otter.js` builds the otters. `surf.js` handles spray, wakes and wave lighting. `harbor.js` handles both launches and powerboards. `recovery.js` handles shell gifts and the replacement stone. `rescue.js` handles the diving pursuit. `waterfront.js` builds the market, bridge, rescue station and people on shore. `islands.js`, `contacts.js`, `marks.js` and `sound.js` handle scenery, collisions, damage and audio.

Three.js r170 is bundled in `three.js` under the [MIT license](three-LICENSE.txt). The game uses WebGL 2 where available and includes a lower-detail software renderer.

## Game tests

With Node.js 22.7 or newer, run `node --test tests/*.mjs` from the repository root. The tests cover routine patrols, repeat alerts, continuous movement around obstacles, distance-based pursuit speed, the diver, forgiveness, kelp escapes, shell gifts, stone recovery, companion bonuses, camera framing, map layers, Call bearings and persistent wrecks. They run without a browser or graphics hardware.
