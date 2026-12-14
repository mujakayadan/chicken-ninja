# 0002. Browser runtime

## Status
Proposed

## Context
The game needs responsive slicing and future phone support. Each round is independent.

## Decision
Keep simulation and scoring in plain TypeScript. Use Canvas 2D and Web Audio in the browser, with a local record. Players can opt into a casual public top ten. Store initials and round totals in a bounded private Blob object and expose rankings via Next.js.

## Alternatives considered
A native engine would duplicate rule tests. Server-side scoring adds latency.

## Consequences
No network round trips during play. Device scores remain available offline. Public scores are self-reported, unsuitable for prizes. Native clients need platform adapters or an embedded web runtime.
