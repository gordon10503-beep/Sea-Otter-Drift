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
| Call or release the family | Call or Roam | C |
| Use your stone | Knock | K |
| Gather, crack or ride | Tap the action prompt | F |
| Charm the patrol (賣萌) | Plead | P |
| Face the patrol | Tap the alert | Click the alert |

Dash gives you a short burst, then double swimming speed while you keep steering. Release the stick to slow down. You can dash again when the white ring clears.

## What to try

- Hit the orange ticket office or ferry with your stone. Repeated knocks deepen the mark. Open the map to repair the damage.
- Swim to the orange powerboard or ring the five red bell buoys. The shell counter tracks Naughtiness. Foraging has its own collection score.
- Tap the patrol distance to turn toward the boat. Get within 10 m at the surface and use Plead when the captain can see you. A successful plea clears the alert and earns 15 points.
- Escape by diving below 1.3 m for four seconds, hiding in the kelp or getting far enough away.

Scores, challenge progress and impact marks are stored locally in the browser.

## Project layout

`index.html` contains the controls and map. `bay.js` runs the world, camera, input, animation and rendering. `otter.js` builds the otters. `surf.js` handles spray, wakes and wave lighting. `harbor.js` contains the patrol and powerboard. `islands.js`, `contacts.js`, `marks.js` and `sound.js` handle scenery, collisions, damage and audio.

Three.js r170 is bundled in `three.js` under the [MIT license](three-LICENSE.txt). The game uses WebGL 2 where available and includes a lower-detail software renderer.
