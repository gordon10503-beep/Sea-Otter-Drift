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
| Dive or rise | Hold Dive or Rise | Hold Q or E |
| Float on your back | Float at the surface | Space |
| Invite nearby otters within 10 m | Call | C |
| Release all followers | Roam | R |
| Use your stone | Knock | K |
| Interact with people, gather, crack or ride | Tap the action prompt | F |
| Charm the patrol or offer a shell | Plead (賣萌) or 收買 | P |
| Face the patrol | Tap Patrol or the chase marker | Click Patrol or the chase marker |

Dash gives you a short burst, then double swimming speed while you keep steering. Release the stick to slow down. You can dash again when the white ring clears.

## Bay map

Tap the minimap to open **Places** or **Forage**. Select a name or symbol to track it, then follow the yellow ring and distance readout. Zoom and drag to see the smaller landmarks, or tap **Find me** to see your surroundings. The chart faces north. The blue arrow shows which way the camera looks.

## What to try

- From Ferry Pier, head east to the Fish Market. Call near the counters and the vendors wave back. A red bridge crosses to the Rescue Station. Swim under it during a chase to earn 20 Naughtiness.
- Look for the red and white patrol boat on its regular circuit by the pier. Open the bay map and choose **Prank call the patrol** to start a chase anywhere, even out at sea. Watch the boat accelerate in open water, route around headlands and slow down when it reaches you.
- Hit the orange ticket office or ferry with your stone. Repeated knocks deepen the mark. Open the map to repair the damage.
- Find six powerboards around the bay. Take a guarded board to start a chase, or distract its owner from the side and sneak aboard within eight seconds. Approach people at the pier and the market for more interactions. Ring all five bell buoys for a challenge. The shell counter tracks Naughtiness. Foraging has its own collection score.
- Tap the patrol distance to turn toward the boat. Get within 10 m at the surface and use Plead when the captain can see you. A successful plea clears the alert and earns 15 points.
- Dive during a chase and a rescue diver will follow you. The gold diving mask tracks the diver. Hide in kelp, swim behind a reef or dash out of range until the countdown runs out. Within 5 m of the diver, offer a shell with 收買 for forgiveness. Each scallop refills one gift, up to three. Surface to face the boat again.
- Getting caught costs your stone. Dive to the turquoise marker to find a replacement. The chance of a fit increases from 1/3 to 2/3, then to 100%. Dash and Knock return as soon as you find a fit.

Your rank changes at 100, 250, 500, 1,000 and 2,000 Naughtiness. At 1,000 the second launch leaves Blue Channel during chases to approach from the other side. Pleading or offering a shell clears both units.

Scores, challenge progress, gear and impact marks are stored locally in the browser.

## Project layout

`index.html` contains the controls and map. `bay.js` runs the world, camera, input, animation and rendering. `coast.js` provides shorelines, rock formations and forests. `chart.js` draws the map and tracks waypoints. `otter.js` builds the otters. `surf.js` handles spray, wakes and wave lighting. `harbor.js` handles both launches and powerboards. `recovery.js` handles shell gifts and the replacement stone. `rescue.js` handles the diving pursuit. `waterfront.js` builds the market, bridge, rescue station and people on shore. `islands.js`, `contacts.js`, `marks.js` and `sound.js` handle scenery, collisions, damage and audio.

Three.js r170 is bundled in `three.js` under the [MIT license](three-LICENSE.txt). The game uses WebGL 2 where available and includes a lower-detail software renderer.

## Game tests

With Node.js 22.7 or newer, run `node --test tests/*.mjs` from the repository root. The tests cover routine patrols, repeat alerts, continuous movement around obstacles, distance-based pursuit speed, the diver, forgiveness kelp escapes, shell gifts and stone recovery. They run without a browser or graphics hardware.
