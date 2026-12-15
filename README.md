# Chicken Ninja

Swipe or drag through the flock before the 60-second timer runs out. Birds flap across the sky and turn into roasts when sliced. Keep a finger down or hold the mouse button across multiple strokes. A pause over 180 ms, more than 550 ms between hits, lifting or hitting a bat resets the combo. Every extra bird in a swipe earns an additional 5 points per combo step.

The timer shows four stages. Warm-up starts with five bat-free seconds. Swift begins after 15 seconds, Frenzy after 30, and Final rush after 50. Each stage brings faster drops, more sideways movement and more frequent bats. Two bats never spawn in a row. The score rules stay the same.

| Target | Points |
|---|---:|
| Chicken | 10 |
| Duck | 15 |
| Puffin | 20 |
| Goose | 25 |
| Parrot | 30 |
| Owl | 35 |
| Turkey | 50 |
| Bat | −50 and combo reset |

Look for flocks of two to four birds. They fly in from above, line up near the middle of the screen and spread out again. Swipe across the line to score a combo. A trio earns 15 bonus points on top of the bird values. Bats fly separately.

Birds call occasionally. Three or more hits in one swipe trigger a cheer. Slicing a bat cracks the screen with a violet shockwave and plays a bass hit and falling screech. Reduced-motion mode keeps the penalty text and a stationary hit marker.

Press Escape or use Pause to stop the clock. Leaving the tab pauses the round. Sound and fullscreen controls appear on the title screen where supported. Best scores stay in the current browser.

Tap to skip the dojo opening. Reduced-motion preferences skip it automatically. Open Leaderboard to see your ten best positive rounds on this device. After a round you can post a three-character tag, score, combo and bird count to the public global top ten. The itch.io edition keeps scores on the device.

## Development

Use Node.js 26 and pnpm. Open http://localhost:3000 after starting the development server.

```shell
pnpm install --frozen-lockfile
pnpm run check
pnpm build
pnpm dev
```

See the [architecture](ARCHITECTURE.md), [delivery plan](TODO.md), [runbook](docs/runbook.md) and [agent guide](AGENTS.md).

## itch.io

Run `pnpm run build:itch` to create the browser bundle in `build/itch`. GitHub Actions
packages it for download and publishes verified pushes to `main` to itch.io. See
the [publishing runbook](docs/runbook.md#publish-to-itchio) to configure the destination.

## License

[Apache-2.0](LICENSE). Lilita One by Juan Montoreano is distributed under the [SIL Open Font License](public/font-license.txt).
