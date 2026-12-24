# Proposed beta architecture

Use a TypeScript React Native app with an Expo development build. Spike native map rendering, attribution, foreground permission, limited accuracy and SQLite survival on the oldest supported iPhone before locking versions. Android follows the same contracts. Maintain apps/mobile, services/api, infra/cdk and packages/contracts when implementation begins. Separate development and production accounts, budgets, Cognito pools and CDK stacks.

## Request and event paths

Mobile → Cognito authorization code with PKCE → OS-protected refresh token → API Gateway HTTP API JWT authorizer → scoped Lambda → DynamoDB. Validate issuer, audience/client, expiry and scopes. Derive owner from the token. Refresh once after expiry, then request interactive sign-in while retaining the owner-scoped local queue. Sign-out clears readable caches and protects pending writes against a different account.

Mobile → Places proxy → Amazon Location Places for nearby, text and stored place resolution. Debounce manual queries and cancel stale responses. Foreground coordinates are transient. Use a limited map-only credential with attribution and usage alarms for map tiles. Validate IAM and provider storage rights before persisting any returned fields. Keep search functional when a user declines location. Start regional, use bounding boxes for viewport queries and client-side clusters; test date-line wrap and large histories before expanding. Territory remains a separate opt-in coarse-cell experiment.

Discovery transaction → DynamoDB Stream → Lambda projector → derived activity and geography. Retry failed batches with bounded retries and a failure queue. Include event ID and source revision in each projection. Atomically check revision and apply changes. Rebuild derived rows from authoritative visits after a poison event. Emit duration, error class and lag without usernames, notes, coordinates or query strings. Alert on oldest queue item, sustained 5xx, throttling, projection lag and cost. Use capped retention, dev alarms, per-user query budgets and a rate-limited gateway.

## Data and lookup paths

| Entity | Key or index | Invariant |
|---|---|---|
| Profile / username claim | userId / normalized handle | Transaction reserves one handle. Search exact opted-in handles only. |
| Place / alias | internal placeId / provider+externalId | Merge aliases explicitly. Retain source, attribution, locality, approved coordinates and region IDs. |
| Visit | owner + clientVisitId; owner/date index | Immutable identity, place, UTC instant and visit-local date, audience, optional reaction, revision, deletion tombstone. |
| Place membership | owner + placeId | Transactional count of active visits. First active visit increments unique total, last removal decrements it. Conditional version conflicts retry. |
| Friendship | sorted pair key; endpoint adjacency index | One directed pending request. Only recipient accepts. Either party removes. Block takes precedence over every edge. |
| Feed activity | actor + sharedAt/visitId | Derived pointer. Read canonical visit and current permissions before returning. |
| Save / appreciation | owner + placeId / user + activityId | Idempotent toggles. Unlink private provenance on revocation. |
| City progress / stats | owner + city / owner + category | Separate unique places, visits and revisits. Recompute on deletion and merges. |
| Collection / membership | owner + collectionId / collectionId + placeId | Private by default. |
| Adventure | owner + sessionId | Separate explicit consent and route retention before future rollout. |

Begin with fan-out on read. Fetch small sorted pages for accepted friends in parallel with bounded concurrency, merge by share time and ID, sign a cursor bound to viewer and query. Capture a high-water mark on page one. Recheck blocks both ways, visibility and deletion using authoritative reads even for cached activity IDs. Stop at last seen. Benchmark p95 with skewed friend counts; introduce per-viewer inboxes only when read amplification warrants them. The same read-time checks apply to direct URLs, reactions, profile, search and media.

## Versioned API contracts

JSON over HTTPS under /v1. List endpoints take limit (1–50) and opaque cursor, return items and nextCursor. Errors carry code, requestId and optional field errors. Return 400 for validation, 401 for expired auth, 404 for inaccessible objects, 409 for revision or idempotency conflict and 429 with Retry-After for throttling.

| Route | Request → success | Access and retry |
|---|---|---|
| PUT /me/profile | handle, discoverable → profile | Owner; unique claim |
| GET /users?handle= | exact handle → permitted summary | Authenticated, block-filtered |
| POST /places/nearby or /places/search | bounded coordinates or text + locality → candidates | Throttle, no raw query logging |
| PUT /me/visits/{uuid} | placeId, occurredAt, visibility, reaction? → 201 visit or 200 replay | Owner; transaction binds UUID to payload hash; mismatched replay 409 |
| PATCH or DELETE /me/visits/{uuid} | If-Match revision, edits → new revision or 204 | Tombstone dominates stale queue replay |
| GET /me/visits, /me/world, /me/passport | date, bounds or city → history, markers or totals | Owner |
| PUT /friends/{id}/request or /accept | empty → pair state | Prevent self, blocked and invalid transitions |
| DELETE /friends/{id}; PUT /blocks/{id} | empty → 204 | Actor only; block suppresses both directions |
| GET /feed; GET /activity/{id} | cursor or ID → permitted cards | Authoritative read gate |
| PUT or DELETE /me/saves/{placeId} | optional sourceActivityId → 204 | Verify source visibility |
| PUT or DELETE /activity/{id}/appreciation | empty → 204 | Visible activity only |
| POST /reports | targetId, reason → 202 receipt | Restricted moderator queue |
| DELETE /me | recent auth → 202 job | Disable immediately; revoke sessions, purge graph, visits, derived rows, media and caches; audit job completion |

## Offline and conflict design

A SQLite transaction inserts visit and outbox row before showing a local receipt. Use an account-scoped UUID and stable payload on every retry. Pending means device-only. Rehydrate before first network read. Resume on foreground or reconnect with exponential backoff and jitter. ACK replaces pending with canonical revision in one transaction. A crash after server commit but before ACK safely replays. Separate a genuine revisit (new UUID) from network replay. Resolve aliases on server. Show rejected inputs inline with edit/discard. Keep unsent deletion or visibility restrictions ahead of older pending edits. Clear a pending create locally if it never left the device. For uncertain delivery, enqueue deletion by the same UUID. Test two-device edits with If-Match and a visible conflict resolution path.

## Decision records

1. **Native iOS-first shell**. A map and foreground consent are first-class device behaviors. Browser studies test interactions only. Reconsider Expo if the native map spike cannot meet performance or attribution requirements.
2. **DynamoDB and Lambda**. Known owner/history and friend-edge lookups favor bounded key access. A spatial join across all users would need a new index and a privacy review.
3. **Deferred enrichment**. Confirm after durable local write. A projector failure can delay aggregate counts without losing a visit.
4. **Simple suggestions**. Initially rank eligible places by distance and explicit category, with a separate source label for a friend's save. Suppress visited places only when users ask for new places. Learn weighting from outcomes after beta.
5. **Private capture**. No background movements in beta. A later share uses its own publication time. Media follows private object storage, signed access after authorization, type/size validation, metadata removal and tested deletion.
