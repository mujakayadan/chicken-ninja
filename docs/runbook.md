# Web runbook

## Deploy
Run `pnpm install --frozen-lockfile`, `pnpm run check` and `pnpm build` on Node 26. Build with `docker build -t chicken-ninja .` and start with `docker run --rm -p 127.0.0.1:3000:3000 chicken-ninja`.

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
After each update open How to play, start, swipe through a bird, pause, rotate and resume. Complete a round, reload and check the best score. Test audio after a user gesture and confirm mute works.
