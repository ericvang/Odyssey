# Proposed implementation order

Four weeks is a checkpoint for a solo developer. The estimates below total 24–33 engineering days plus field validation, review turnaround and remediation. At day 20, evaluate the internal build. External beta follows the gates below. If time runs short, reduce cohort size and defer external distribution. Protect offline integrity and location privacy.

## GitHub-ready backlog

Use each title as an issue and its row as the issue body. Estimates are focused developer days. Each slice lands on its own feature sub-branch with a verified atomic commit.

| Issue title / epic | User story and technical task | Priority / dependencies / days | Acceptance criteria and test |
|---|---|---|---|
| Research · Validate the five-second log | As a newcomer I can choose the right venue. Rotate two studies per participant and time capture. | Gate / prototype / 1–2 | Observe wrong suggestion, denied location and audience comprehension; record findings before design freeze. |
| Foundation · Authenticate on an iPhone | As an explorer I can recover my account. Bootstrap Expo, CDK, Cognito, HTTP API, CI and dev budget. | P0 / approval / 3–4 | Two accounts sign in, refresh and sign out without cross-account data; test expired token and handle collision. |
| Places · Resolve a nearby venue | As a visitor I can search when GPS is wrong. Spike foreground accuracy, native map, provider terms and price tiers. | P0 / foundation / 2–3 | On-device tests outdoors and indoors, approximate permission, denied permission and empty results; capture provider request counts. |
| Visits · Commit a private discovery | As a visitor I can pocket my phone after confirmation. Add SQLite outbox and idempotent create. | P0 / places / 3–4 | Kill before ACK, relaunch offline, retry and verify one cloud visit. Validate reaction and audience. |
| Archive · Retrieve a revisit and its city | As a regular I can see two visits to one place. Add place membership, city grouping, clusters, ledger and list alternative. | P0 / visits / 3–4 | Two visits, one marker and distinct count of one; delete one then both. Check date-line and timezone boundaries. |
| Connections · Establish and revoke friendship | As a user I control access. Implement exact handle search, request, accept, remove and block. | P0 / foundation / 2–3 | Test simultaneous requests, wrong acceptor, both block directions and stale sessions with two phones. |
| Activity · Save a friend's discovery | As a friend I can act on a recommendation. Implement projection, pagination, appreciation and private saves. | P0 / archive + graph / 3–4 | Replay event twice, produce one card, end feed, save and visit it. Private or revoked visit inaccessible via feed and direct ID. |
| Trust · Delete history and handle reports | As an owner I can withdraw a location. Add visibility edits, deletion jobs, tombstones and moderator triage. | P0 / social / 3–4 | Delete or block during pending sync, verify suppression, retries, cache eviction and account purge. |
| Reliability · Instrument failures and spend | As operator I can identify lag or runaway lookups. Add redacted metrics, alarms and recovery procedure. | P0 / API + stream / 1–2 | Inject projector failure, alert, replay, verify counts and inspect logs for location leakage. |
| Beta · Qualify the release candidate | As a tester I can finish the loop independently. Run Maestro journeys, accessibility and device/network trials. | P0 / all prior / 3 | Successful first log, revisit, save, restart and delete; VoiceOver, large text, reduced motion, poor connectivity; record build and devices. |
| Enrichment · Attach a private memory | As a visitor I can add a note or photo after logging. Add authorized media and removal. | P1 / beta results / 3–5 | Verify metadata stripping, deletion and recipient authorization before enabling media. |

## Milestones and distribution

Week 1 targets design validation, identity and a physical-device places spike. Week 2 targets durable logging and archive retrieval. Week 3 targets two-account friendship, visibility and discovery-to-save. Week 4 integrates revocation, offline recovery and internal TestFlight qualification. Record carryover explicitly. P2 sessions and P3 Lens remain experiments.

Distribute first to the internal team with fictional seeded accounts and an issue intake address. Before external TestFlight review, review location purpose strings, provider terms, privacy disclosures, account deletion, moderation ownership and support contact. Invite a small opt-in cohort after review. Stop distribution on unauthorized access, data loss or unrecoverable pending visits. Disable social sharing first if permissions are in doubt.

Collect build number, flow, expected result and optional redacted screenshot. Never request raw movement history. At 48 hours review onboarding and correctness; at two weeks review weekly active loggers, saved-to-visited conversion, solo returns and interview notes. Ship notes or better rediscovery next only if observed needs justify them. Approval requested for the physical-device foundation slice and the staged P0 scope.
