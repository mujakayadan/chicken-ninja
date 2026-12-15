# Web runbook

## Deploy
Run `pnpm install --frozen-lockfile`, `pnpm run check` and `pnpm build` on Node 26. Build with `docker build -t chicken-ninja .` and start with `docker run --rm -p 127.0.0.1:3000:3000 chicken-ninja`.

## Publish to itch.io

The **itch.io build and publish** workflow runs checks and builds the static browser
edition on pull requests to `dev` and `main`, on pushes to `main`, and when run
manually. Its `chicken-ninja-itch` artifact is a ZIP with `index.html` at its root.
The browser build uses device scores and does not call the hosted leaderboard API.

A successful push build on `main` uploads automatically. Configure the destination
and secret below before promoting the workflow to `main`.

1. In GitHub **Settings → Secrets and variables → Actions**, add the repository
   variable `ITCH_TARGET` in `owner/game:channel` format. Use the established butler
   channel if there is one; for a new channel, use `html5`.
2. Generate an [itch.io API key](https://itch.io/user/settings/api-keys) with an
   account authorized to upload to the game. Save it directly in GitHub as the
   repository Actions secret `BUTLER_API_KEY`.
3. After the first upload, smoke-test the game on itch.io. For a new channel,
   open the game's itch.io edit page, mark the upload **Playable in browser**,
   and save before testing. If a manual upload is already playable, verify the
   new channel before disabling the manual upload.

To retry publishing the current `main` build, run **itch.io build and publish**
on `main` with **publish** checked.

A manual run with **publish** unchecked only builds and packages the game.
See the [butler upload guide](https://itch.io/docs/butler/pushing.html) for the
channel setup.

## Rollback
Redeploy the last verified image and repeat the smoke test.

## Configuration and secrets
The container listens on port 3000. Device play works without configuration. Connect the production project to private Vercel Blob with OIDC and BLOB_STORE_ID for shared standings.

## Monitoring and alerts
Expect HTTP 200 on /api/health and /. Check that GET /api/leaderboard returns a JSON array on production. A 503 leaves device play available. Check the project connection and storage quota. CI reports build failures. There is no external alert service.

## Incident response
On a failing health check, inspect process logs and port mapping. If art is missing, check that public and .next/static match the server build. For an input failure, record browser version, viewport, pointer type and gesture.

## Backup and restore
Git stores the source and art. Device records and the casual top ten have no separate backup. Restoring the app keeps the connected store.

## Disaster recovery
Rebuild from a verified commit if the image is unavailable. Repeat deployment and the smoke test.

## Routine operations
After each update open How to play, start, swipe through a bird, pause, rotate and resume. Complete a round, reload and check the best score. Test audio after a user gesture and confirm mute works. Slice a bat and verify the violet impact, descending warning, 50-point loss and combo reset. Check that the penalty stays legible with reduced motion enabled.
