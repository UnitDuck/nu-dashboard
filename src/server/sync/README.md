# Sync service

Reserved for the shared service called by manual refresh and the scheduled command in `scripts/`. This service will decide which hourly or exam-watch checks are due, fetch data through the Moodle integration, and compare complete snapshots by stable Moodle IDs. It will commit snapshots and alert batches together through `src/server/db/`.

Verify first-sync baselines, order-independent comparison, incomplete fetches, and overlapping runs when implementing the service. Update this guide when files in this folder change.
