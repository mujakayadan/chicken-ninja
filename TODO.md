# Chicken Ninja delivery plan

## Milestones
| ID | Milestone | Exit criteria | Target date |
|---|---|---|---|
| M1 | Web game | Playable round, passing tests and production build | 2026-12-13 |

```mermaid
gantt
 title Web game
 dateFormat YYYY-MM-DD
 section M1 Web
 E-01 Browser arcade :e01, 2026-12-13, 1d
```

## Definition of done
Verify the rules and both pointer types, update the runbook and pass CI before integration.

## E-01 Browser arcade

### T-001 Deliver web gameplay
- **Milestone:** M1
- **Depends on:** none
- **Traces:** FR-01, FR-02, NFR-01, ARCHITECTURE.md §7
- **Estimate:** 1d
- **Issue:** #1

Use lib/game.ts for simulation and app/play.ts for the browser loop.

**Acceptance criteria**

- [x] Verify scoring, missed swipes, timer, bat penalty and combo order.
- [x] Test the guide, swiping, pause and resume on a phone viewport.
- [x] Verify replay and local record retention on desktop.

### T-002 Coordinate flocks and audio feedback
- **Milestone:** M1
- **Depends on:** T-001
- **Traces:** FR-01, NFR-01, ARCHITECTURE.md §8
- **Estimate:** 1d
- **Issue:** #8

Use the round simulation to coordinate flight paths and the browser sound layer for calls and reactions.

**Acceptance criteria**

- [x] Verify flock convergence and combo scores on touch and desktop layouts.
- [x] Include puffins, parrots and owls in the guide and scoring table.
- [x] Render calls, cheers and a distinct bat penalty sound. Verify mute silences the output.

### T-003 Open the dojo and rank rounds
- **Milestone:** M1
- **Depends on:** T-002
- **Traces:** FR-03, NFR-01, ARCHITECTURE.md §9
- **Estimate:** 1d
- **Issue:** #13

**Acceptance criteria**

- [x] Test skipping the doors, ongoing drags, combo resets and directional strikes.
- [x] Check device persistence, global posting and concurrent updates.

### T-004 Increase round difficulty
- **Milestone:** M1
- **Depends on:** T-003
- **Traces:** FR-04, ARCHITECTURE.md §8
- **Estimate:** 4h
- **Issue:** #16

**Acceptance criteria**

- [x] Verify safe opening, increasing pressure and late flock combos.
- [x] Verify all four timer labels, pause, resume and replay in portrait and landscape.

## Future platforms
Android and iOS distribution are deferred. Validate safe areas, gestures, suspend and resume, audio interruptions and record persistence on physical devices before store delivery.
