# Sea Otter Drift

Start with [the log](docs/DEVELOPMENT_LOG.md) for shipped work, [roadmap](docs/ROADMAP.md) for scope and [interactions](docs/INTERACTION_DESIGN.md) for reuse. Read the relevant design, lore and architecture notes before changing a system.

- Protect discovery, nature and playfulness. Keep optional text short. Preserve free swimming, the two-paw knock, existing saves, the tourist route and manual camera control. Leave trailer media alone during game changes.
- Follow the current browser ES module layout. Use stable data IDs and domain-specific save migration. Preserve world seed order. Avoid new rendering dependencies or speculative managers.
- Follow [Button alignment and HUD style](docs/INTERACTION_DESIGN.md#button-alignment-and-hud-style) for UI changes. Align related controls and review both phone orientations.
- Reuse touch and keyboard prompts. Test action priority around neighbouring objects and when mounted. Avoid camera locks and extra HUD clutter.
- Review a comparable scene before and after. Follow [testing](docs/TESTING.md), including camera and touch checks. Never regenerate a failing reference silently. Distinguish simulated coverage from physical devices.
- Work one requested milestone at a time. Update the log and statuses as part of each change. Inspect the diff, exclude unrelated work and secrets, and verify remote commit and tree after authorised pushes. Never force-push.

## Gordon’s handover

- Treat GitHub main as authoritative. Fetch and inspect new commits, preserve local work and run the unchanged suite first. “Go on” continues the agreed roadmap one playable milestone at a time.
- Gordon authorises tested game updates directly to main when permitted. Push only the reviewed changes, verify the fetched commit and tree, and report automated results, local visual checks, remote state, live deployment and physical phone checks separately. Gordon handles detailed Render playtesting.
- Give a short play route, triggers, known limitations and next recommendation. Explain tradeoffs before simplifying any existing system. Preserve the option to ignore every story lead.
- Prioritise Android portrait. Check short landscape too. Keep touch targets aligned, leave room for simultaneous camera and joystick input and test prompts with a tracked destination. Keep the current ocean-blue and gold HUD.

- Gordon’s priority for expansions is explorable space with distinctive 3D models, small interactions and stories visible at swimming height. Use local wildlife, poses and short optional conversations to teach through observation. Report each shipped version before continuing.
