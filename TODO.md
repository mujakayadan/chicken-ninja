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

## Future platforms
Android and iOS distribution are deferred. Validate safe areas, gestures, suspend and resume, audio interruptions and record persistence on physical devices before store delivery.
