# Chicken Ninja architecture

## 1. Context and scope
One player competes against a local record. The browser runs the entire round. Native clients are future ports.

## 2. Requirements
| ID | Acceptance |
|---|---|
| FR-01 | Swipe through flapping birds for roasts, points and combos. Flocks of two to four align near mid-screen. Three consecutive hits trigger a cheer. Bats deduct 25 and trigger a warning sound. |
| FR-02 | Play, pause, resume and replay a 60-second round. Keep the best completed score when storage permits. |
| NFR-01 | Play at 390 × 844 and 1280 × 800 with zero gameplay API calls. Verify with touch and mouse smoke tests. |

## 3. Use cases
```mermaid
flowchart LR
 Player --> Guide
 Player --> Play
 Play --> Swipe
 Swipe --> Score
 Play --> Pause
 Score --> Replay
```

## 4. System context
```mermaid
flowchart LR
 Player --> Browser
 Browser -->|GET| Next.js
 Browser -->|record| Storage[Local storage]
```

## 5. Containers
```mermaid
flowchart LR
 Server[Next.js 16] --> UI[React 19]
 UI --> Driver[play.ts]
 Driver --> Simulation[Round]
 Driver --> Canvas
 Driver --> Audio[Web Audio]
```
React owns screens. The animation loop updates the HUD only on score or clock changes.

## 6. Deployment
![Web deployment](docs/architecture/web.png)

A single Next.js process serves the app and static assets on port 3000. The Docker image includes the standalone output and runs as UID 10001. No managed infrastructure is required.

## 7. Runtime flows
```mermaid
sequenceDiagram
 participant Player
 participant Browser
 participant Round
 Player->>Browser: Press Play
 Browser->>Round: Advance with elapsed seconds
 Player->>Browser: Drag pointer
 Browser->>Round: Test segment against bodies
 Round-->>Browser: Ordered hits
 Browser-->>Player: Draw effects and update score
 alt Storage available at timeout
 Browser->>Browser: Persist maximum
 else Storage blocked
 Browser->>Browser: Retain session best
 end
```

## 8. Data
```mermaid
stateDiagram-v2
 Menu --> Guide
 Guide --> Menu
 Guide --> Playing
 Menu --> Playing
 Playing --> Paused
 Paused --> Playing
 Paused --> Menu
 Playing --> Finished
 Finished --> Playing
 Finished --> Menu
```
```mermaid
erDiagram
 ROUND ||--o{ FLYER : tracks
 ROUND ||--o{ HIT : displays
```

A round owns transient flyers and hit effects. Flock members share the same flight duration and center. Normalized progress determines their positions across viewport changes. Solo flyers drift independently. The sole persistent field is the integer chicken-best in origin-local storage.

## 9. Interfaces
GET / loads the game. GET /api/health checks the process. Pointer coordinates and collision radii use CSS pixels. Time uses seconds.

## 10. Security
The local score is untrusted and has no competitive authority. Storage reads accept bounded positive integers. Gameplay requires no login, remote scripts or credentials.

## 11. Observability
CI reports check and build failures. The [runbook](docs/runbook.md) covers process health and client checks. No gameplay telemetry leaves the browser.

## 12. Scalability and performance
Canvas resolution caps at twice CSS resolution. A swipe checks only active targets. Hits expire after 850 ms and trail points after 145 ms. The server carries no session state.

## 13. Resilience and disaster recovery
Tab hiding pauses the clock. Users can play silently without Web Audio. Rebuild the server from a known good commit. Clearing browser storage loses the local record.

## 14. Environments and delivery
Local development uses pnpm. PRs pass verify and pr-policy into dev. Promotion to main needs owner approval.

## 15. Cost
Local execution requires no paid service. Hosting and store accounts are outside the web build.

## 16. Open source and dependencies
| Component | License | Verdict | Rationale |
|---|---|---|---|
| Next.js 16.4.6 | MIT | Adopt | Tickit web shell and health check |
| React and React DOM 19.3.1 | MIT | Adopt | Screen state and controls |

 Lilita One ships under the SIL Open Font License in public/font-license.txt. Native Canvas and Web Audio keep the game independent of third-party engines.

## 17. Decisions
[ADR 0001](docs/adr/0001-record-architecture-decisions.md) and [ADR 0002](docs/adr/0002-browser-runtime.md).

## 18. Risks
Audio policies and touch handling differ by device. Verify on physical phones before native distribution. Reuse lib/game.ts and adapt the rendering, audio, input and persistence interfaces for each host.

## 19. Glossary
A flyer is a live target. A combo counts consecutive birds in one gesture. A bat resets the count.
