# Chicken Ninja

Swipe or drag through the flock before the 60-second timer runs out. Birds flap across the sky and turn into roasts when sliced. A new swipe resets the combo. Every extra bird in a swipe earns an additional 5 points per combo step.

| Target | Points |
|---|---:|
| Chicken | 10 |
| Duck | 15 |
| Goose | 25 |
| Turkey | 50 |
| Bat | −25 and combo reset |

Press Escape or use Pause to stop the clock. Leaving the tab pauses the round. Sound and fullscreen controls appear on the title screen where supported. Best scores stay in the current browser.

## Development

Use Node.js 24 and pnpm. Open http://localhost:3000 after starting the development server.

```shell
pnpm install --frozen-lockfile
pnpm run check
pnpm build
pnpm dev
```

See the [architecture](ARCHITECTURE.md), [delivery plan](TODO.md), [runbook](docs/runbook.md) and [agent guide](AGENTS.md).

## License

[Apache-2.0](LICENSE). Lilita One by Juan Montoreano is distributed under the [SIL Open Font License](public/font-license.txt).
