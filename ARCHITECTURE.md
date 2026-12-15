# Chicken Ninja architecture

## 1. Context and scope
One player competes against device records and optional shared scores. The browser runs the entire round. Native clients are future ports.

## 2. Requirements
| ID | Acceptance |
|---|---|
| FR-01 | Swipe through flapping birds for roasts, points and combos. Flocks of two to four align near mid-screen. Three consecutive hits trigger a cheer. Bats deduct 50, reset the combo and trigger a violet impact and layered warning sound. |
| FR-02 | Play, pause, resume and replay a 60-second round. Keep the best completed score when storage permits. |
| FR-03 | Skip the opening, chain strokes without lifting, and view ten ranked scores. Sharing requires an explicit post. |
| FR-04 | Increase speed, spawn rate, drift and bat pressure with active time. Indicate each stage and preserve flock alignment. |
| NFR-01 | Play at 390 × 844 and 1280 × 800 with zero gameplay API calls. Verify with touch and mouse smoke tests. |

## 3. Use cases
```mermaid
flowchart LR
 Player --> Leaderboard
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
 Next.js -->|standings| Blob[Private Vercel Blob]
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

A single Next.js process serves the app and static assets on port 3000. The Docker image includes the standalone output and runs as UID 10001. The hosted game runs on Vercel with Node 26. Global scores use a private Vercel Blob store. The container can run independently with device scores.

The itch.io HTML5 edition uses a separate Vite entry point and the same React game
component. It bundles relative asset URLs for itch.io's nested hosting path and
uses only device scores, without Next.js routes or the Blob store. GitHub Actions
verifies the bundle and publishes verified pushes to `main` using butler.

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
 Opening --> Menu
 Menu --> Leaderboard
 Finished --> Leaderboard
 Leaderboard --> Playing
 Leaderboard --> Menu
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

A round owns transient flyers and hit effects. Flock members share the same flight duration and center. Normalized progress determines their positions across viewport changes. Solo flyers drift independently. The round clock drives the difficulty curve at 0, 15, 30 and 50 elapsed seconds. Solo flight rates and flock durations are set at spawn. Pausing freezes progression. Browser storage keeps chicken-best and the ten highest positive rounds in dojo-scores. The shared board stores up to ten tags, scores, bird counts and combos in dojo/top-ten.json.

## 9. Interfaces
GET /api/leaderboard reads standings. POST /api/leaderboard accepts a three-character tag and round stats, then writes the updated rankings using an ETag condition with up to three attempts. GET / loads the game. GET /api/health checks the process. Pointer coordinates and collision radii use CSS pixels. Time uses seconds.

## 10. Security
Client scores are self-reported. The server checks origin, request size, tag format and score bounds. A public entry is a casual record without identity or replay verification. Storage reads accept bounded positive integers. Gameplay requires no login, remote scripts or credentials.

## 11. Observability
CI reports check and build failures. The [runbook](docs/runbook.md) covers process health and client checks. No gameplay telemetry leaves the browser.

## 12. Scalability and performance
Canvas resolution caps at twice CSS resolution. A swipe checks only active targets. Hits expire after 850 ms and trail points after 180 ms. The server carries no session state.

## 13. Resilience and disaster recovery
Tab hiding pauses the clock. Users can play silently without Web Audio. Rebuild the server from a known good commit. Clearing browser storage loses the local record.

## 14. Environments and delivery
Local development uses pnpm. PRs pass verify and pr-policy into dev. Promotion to main needs owner approval.

## 15. Cost
Local play uses no hosted resources. Global reads and qualifying posts use Vercel Blob operations on the Hobby project.

## 16. Open source and dependencies
| Component | License | Verdict | Rationale |
|---|---|---|---|
| @vercel/blob 2.9.0 | Apache-2.0 | Adopt | Conditional writes and private storage via OIDC |
| Next.js 16.5.1 | MIT | Adopt | Tickit web shell and health check |
| React and React DOM 19.3.1 | MIT | Adopt | Screen state and controls |

 Lilita One ships under the SIL Open Font License in public/font-license.txt. Native Canvas and Web Audio keep the game independent of third-party engines.

## 17. Decisions
[ADR 0001](docs/adr/0001-record-architecture-decisions.md) and [ADR 0002](docs/adr/0002-browser-runtime.md).

## 18. Risks
Audio policies and touch handling differ by device. Verify on physical phones before native distribution. Reuse lib/game.ts and adapt the rendering, audio, input and persistence interfaces for each host.

## 19. Glossary
A flyer is a live target. A combo counts consecutive birds in a quick stroke. A bat hit shows the penalty above the field; reduced-motion mode removes traveling particles and the edge pulse. A bat, release, movement gap over 180 ms or hit gap over 550 ms resets the count.
