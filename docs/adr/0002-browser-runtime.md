# 0002. Browser runtime

## Status
Proposed

## Context
The game needs responsive slicing and future phone support. Each round is independent.

## Decision
Keep simulation and scoring in plain TypeScript. Use Canvas 2D and Web Audio in the browser, with a local record. A hosted leaderboard would require identity and score verification. A separate native engine would duplicate rule tests.

## Alternatives considered
A native engine would duplicate rule tests. Server-side scoring adds latency.

## Consequences
No network round trips during play. Records stay on device and can be edited by players. Native clients need platform adapters or an embedded web runtime.
