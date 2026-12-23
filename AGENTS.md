# Sea Otter Drift

Start with [the log](docs/DEVELOPMENT_LOG.md) for shipped work, [roadmap](docs/ROADMAP.md) for scope and [interactions](docs/INTERACTION_DESIGN.md) for reuse. Read the relevant design, lore and architecture notes before changing a system.

- Protect discovery, nature and playfulness. Keep optional text short. Preserve free swimming, the two-paw knock, existing saves, the tourist route and manual camera control. Leave trailer media alone during game changes.
- Follow the current browser ES module layout. Use stable data IDs and domain-specific save migration. Preserve world seed order. Avoid new rendering dependencies or speculative managers.
- Follow [Button alignment and HUD style](docs/INTERACTION_DESIGN.md#button-alignment-and-hud-style) for UI changes. Align related controls and review both phone orientations.
- Reuse touch and keyboard prompts. Test action priority around neighbouring objects and when mounted. Avoid camera locks and extra HUD clutter.
- Review a comparable scene before and after. Follow [testing](docs/TESTING.md), including camera and touch checks. Never regenerate a failing reference silently. Distinguish simulated coverage from physical devices.
- Work one requested milestone at a time. Update the log and statuses as part of each change. Inspect the diff, exclude unrelated work and secrets, and verify remote commit and tree after authorised pushes. Never force-push.
