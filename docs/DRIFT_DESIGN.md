# Sea Otter Drift 2.0 · Design decisions

The player is a small, curious otter with a stone and a whole harbour to explore. A quiet float with friends and a ridiculous chase both belong here. The consequence of trouble should be readable, funny and recoverable.

## What to preserve

| Reference or goal | What should come through in play | A useful review shot |
| --- | --- | --- |
| Toba sea otters | A pale face, dark eyes, fine whiskers, grey wet coat and an elongated body. Paws share the stone. Pups are smaller and darker. | Compare a three-quarter face view, a swimming profile and a held knock. |
| Resting otter groups | Friends swim in, settle close together on their backs and part naturally when the player moves. | Hold still, then turn and dash away. Watch the last companion. |
| Seattle waterfront | A wheel seen from the water, a layered skyline, a busy promenade and room to swim under the quay. | Approach from offshore, then look back from below the pier. |
| Undersea exploration | Distant landmarks show through graduated blue light. Glowing shells, schools of fish and curved trails invite a dive. | Show the entrance and the next gate together in a portrait view. |
| Mischief | Impacts leave visible damage. Witnesses react. Patrolling boats and divers give the player a way to escape, plead or give a gift. | Hold a single wide shot through the impact, dunk and escape. |

## Controls and camera

- Surface swimming stays level when the player looks up or down. Dive initiates voluntary submersion. A collapsing landmark can still dunk the otter.
- Underwater, aim and swim forward to steer vertically when enabled. Rise and Dive provide explicit control. Touch steering works while other fingers operate actions.
- Keep the player's requested orbit and zoom meaningful near geometry. Recover gently when the obstruction clears. Test manual orbit on the submarine as well as swimming.
- A friend or a boat should reach a position by travelling there. Rendering a more detailed companion should preserve its position and pose.

## How to use new references

For each reference, pick the specific trait to carry over and a scene where it can be judged. Record the current behaviour to protect. A screenshot can establish the wheel's placement. To judge whether the camera sticks behind it, use a short recording with a slow drag in both directions.

For a release trailer, agree on the shot sequence and caption timing against a rough cut before the final capture. Keep the existing word choices if only pacing changes. Introduce 2.0 immediately. Show underwater exploration, the waterfront, then the first collapse with “Be naughty”, NPC reactions, the pursuit and a brief submarine tease.

## Next work, in suggested order

1. Record the same pier, diving and tour routes on iPhone Safari and Android Chrome. Keep the device, build and input sequence with each issue.
2. Isolate one remaining subsystem at a time. Board handling and companion travel are good candidates once their edge cases have repeatable tests.
3. Try balance changes in the [local studio](DRIFT_GUIDE.md). Keep approved values in the shared rules. Keep new ideas here until a separate gameplay change is chosen.

These are review priorities. They do not schedule a release or change the game.
