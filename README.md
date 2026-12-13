# Chicken Ninja

Swipe or drag through the flock before the 60-second timer runs out. Birds flap across the sky and turn into roasts when sliced. A new swipe resets the combo. Every extra bird in a swipe earns an additional 5 points per combo step.

| Target | Points |
|---|---:|
| Chicken | 10 |
| Duck | 15 |
| Puffin | 20 |
| Goose | 25 |
| Parrot | 30 |
| Owl | 35 |
| Turkey | 50 |
| Bat | −25 and combo reset |

Look for flocks of two to four birds. They fly in from above, line up near the middle of the screen and spread out again. Swipe across the line to score a combo. A trio earns 15 bonus points on top of the bird values. Bats fly separately.

Birds call occasionally. Three or more hits in one swipe trigger a cheer. Slicing a bat plays a squeak and a descending honk.

Press Escape or use Pause to stop the clock. Leaving the tab pauses the round. Sound and fullscreen controls appear on the title screen where supported. Best scores stay in the current browser.

## Development

Use Node.js 26 and pnpm. Open http://localhost:3000 after starting the development server.

```shell
pnpm install --frozen-lockfile
pnpm run check
pnpm build
pnpm dev
```

See the [architecture](ARCHITECTURE.md), [delivery plan](TODO.md), [runbook](docs/runbook.md) and [agent guide](AGENTS.md).

## License

[Apache-2.0](LICENSE). Lilita One by Juan Montoreano is distributed under the [SIL Open Font License](public/font-license.txt).
