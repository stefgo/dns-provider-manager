# ⚙️ Backend Architecture

The server backend (`server/backend`) is the whole of DPM's control plane: it serves the
dashboard, keeps the records and talks to the DNS providers itself. There is no agent.

## 📂 Project Structure

**Fastify** with **TypeScript**, layered as **Routes → Controllers → Services → Repositories**.

```
server/backend/src/
├── config/
│   └── AppConfig.ts                  # config.yaml: read, validate, generate secrets, write back
├── controllers/                      # HTTP and WebSocket request handlers
│   ├── ActivityController.ts         # Activity list, seen state, deletion
│   ├── AuthController.ts             # Login, logout, session, OIDC
│   ├── ClusterController.ts          # How an AdGuard Home cluster keeps its nodes alike: status, preview, check, run, apply
│   ├── RecordController.ts           # Records CRUD
│   ├── SiteController.ts             # Sites CRUD
│   ├── ProviderController.ts         # Providers CRUD
│   ├── serviceReply.ts               # Answers with a service's result or its RequestError
│   ├── SettingsController.ts         # Settings and the schedulers' status
│   ├── UserController.ts
│   ├── WebhookController.ts          # Webhook CRUD and test delivery
│   ├── WebSocketController.ts        # The dashboard socket
│   └── websocket/
│       └── Heartbeat.ts              # ping/pong, terminates a socket that stops answering
├── core/
│   ├── Database.ts                   # SQLite (WAL) and the Umzug migration runner
│   ├── HealthFile.ts                 # Writes the address the container HEALTHCHECK asks
│   └── migrations/
│       ├── context.ts                # MigrationContext: the database Umzug hands a migration
│       ├── 00_initial.ts             # users, activity, activity_seen, scheduler_state, webhooks
│       ├── 01_dns.ts                 # providers, sites, site_providers, records, record_sites
│       ├── 02_provider_zones.ts      # provider_zones
│       ├── 03_record_links.ts        # record_links, providers.read_only
│       ├── 04_record_settings.ts     # record_settings: TTL and proxy per record and provider
│       ├── 05_adguard_cluster.ts     # provider_clusters, cluster_nodes, cluster_baselines, cluster_links
│       └── 06_cluster_holds.ts       # cluster_baselines.held
├── providers/                        # The clients that talk to the DNS servers
│   ├── DnsProvider.ts                # What dpm asks of one: zones, records, writes; what each type knows
│   ├── ConfigAreaSync.ts             # One area of AdGuard Home's configuration: read, normalise, diff, apply, describe
│   ├── configAreas.ts                # The areas a cluster keeps alike, in run order
│   ├── configState.ts                # Canonical JSON, hashes, the fields every node knows (pure)
│   ├── clients.ts                    # The client for a provider's type; adguardApiFor
│   ├── http.ts                       # One request over node:http(s), with the certificate check a setting
│   ├── cloudflare/                   # CloudflareClient (API v4, paged) and cloudflareMapping (pure)
│   ├── adguard/                      # AdGuardApi (Basic Auth), AdGuardClient (DNS rewrites), AdGuardClusterClient, adguardMapping (pure)
│   │   └── config/                   # The areas a cluster keeps alike, each with tests against recorded answers
│   └── samba/                        # SambaClient (LDAPS, ldapts), dnsRecord decoding, the domain's own names (pure)
├── repositories/                     # Database access
│   ├── ActivityRepository.ts         # insert (idempotent by id), seen state, retention
│   ├── ClusterRepository.ts          # A cluster's nodes (their passwords encrypted), areas, baselines and links
│   ├── HealthRepository.ts           # SELECT 1 for the liveness probe
│   ├── ProviderRepository.ts         # providers, without their secret on the way out, with their zones
│   ├── ProviderZoneRepository.ts     # provider_zones: what each reading found, which are ticked
│   ├── RecordLinkRepository.ts       # record_links: each record at each provider
│   ├── RecordRepository.ts           # records with their sites and settings per provider
│   ├── SiteRepository.ts             # sites with their providers and record count
│   ├── SchedulerStateRepository.ts   # scheduler_state: last run, planned run
│   ├── UserRepository.ts
│   └── WebhookRepository.ts          # webhooks, last delivery result
├── routes/
│   └── api.ts                        # Route registration (all endpoints)
├── services/
│   ├── ActivityService.ts            # Records events, applies level overrides, tells dashboards and webhooks
│   ├── AuthService.ts                # Local and OIDC sign-in, session validity
│   ├── ClusterSyncService.ts         # Keeps the nodes of each AdGuard Home cluster alike: scheduler, runs, preview, check
│   ├── clusterSyncPlan.ts            # What a run does per area and node: prepareArea, planArea (pure)
│   ├── DashboardService.ts           # The open dashboard sockets, broadcast and per-user sends
│   ├── NotificationCleanupService.ts # Retention of the activity history
│   ├── ProviderService.ts            # Providers: names, fixed type, the secret encrypted, ticked zones
│   ├── ProviderReadService.ts        # Reading the providers: scheduler, readings in memory, test
│   ├── UnmanagedService.ts           # What the providers hold and dpm does not; adopting it
│   ├── unmanaged.ts                  # Which entries are unmanaged (pure)
│   ├── zoneOwnership.ts              # Which provider uses a zone (pure)
│   ├── RecordService.ts              # Records: checks, store, write; drift actions
│   ├── SyncService.ts                # Brings records to their providers; previews, views, removals
│   ├── recordTargets.ts              # Which providers a record goes to, into which zone (pure)
│   ├── syncPlan.ts                   # What to do per provider: planRecord, observe (pure)
│   ├── providerQueue.ts              # One thing at a time per provider: reading or writing
│   ├── RequestError.ts               # A refusal with its HTTP status (400, 404, 409)
│   ├── SiteService.ts                # Sites: names, providers exist, no record left without a site
│   ├── changes.ts                    # What a change changed, for the *.changed events
│   ├── ScheduledJob.ts               # Timer, run bookkeeping and status of a scheduler
│   ├── SecretCrypto.ts               # AES-256-GCM with secretKey, for secrets the server reads back
│   ├── SessionCookie.ts              # The httpOnly session cookie and the readable flag beside it
│   ├── SettingsService.ts            # Settings retrieval, update and persistence
│   └── WebhookService.ts             # Renders and delivers events to the webhooks
├── testing/
│   ├── memoryDatabase.ts             # An in-memory database on the current schema, for tests
│   ├── adguardRecording.ts           # Plays recorded AdGuard Home answers back to an AdGuardApi
│   └── adguard/                      # What v0.107.79 and v0.107.33 answered, recorded from the images
├── types/
│   └── fastify.d.ts                  # Fastify request/instance augmentations
└── index.ts                          # Server setup and entry point
```

## 🏗️ Core Components

- **Routes** (`routes/api.ts`) — every endpoint in one place. `/api/health` and the
  sign-in routes are public; everything under `/api/v1` runs behind a hook that verifies the
  session and asks `AuthService.isSessionCurrent` whether it is still valid (a deleted user
  or a changed password ends it).
- **Controllers** parse the request with the schema from `@dpm/shared` and answer `400` with
  the first issue when it does not match. They hold no logic of their own.
- **Services** hold the logic. `ActivityService.record` is the one way an event is written:
  it applies `activity_level_overrides`, stores the event and hands what was new to the
  dashboards (`ACTIVITY_APPENDED`) and the webhooks.
- **Repositories** are the only code that writes SQL.
- **Records, sites and providers** go through a service each, which checks what the schema
  cannot: names unique ignoring case, ids that exist, a record that clashes with another
  (`recordConflict` in `@dpm/shared`), a site that would leave a record without one. A refusal
  is a `RequestError`, answered by `serviceReply` with its status. Every change is an activity
  event with `source: "user"`; a `*.changed` event lists its `changes`.
- **Reading the providers** is `ProviderReadService`: the `provider-read` scheduler, a reading
  at startup and after a provider is saved, one provider or all on request. A reading fetches
  the zones (`ProviderZoneRepository`), works out which the provider uses (`zoneOwnership`),
  and keeps the A, AAAA and CNAME records of those in memory — a restart reads again. The
  moment a provider stops or starts answering is an activity event; every reading is a
  `READINGS_UPDATE` on the dashboard socket. A reading that succeeded is followed by
  `SyncService.afterReading`.
- **Writing** is `SyncService`. Where a record goes is `recordTargets` (every provider of its
  sites without zones; per site, the provider with zones whose used zone holds the name, the
  longest of nested ones). What to do at each is `planRecord`, pure and tested: it compares
  the record with `record_links` — what dpm last wrote there — and the last reading. A record
  changed in dpm is written; an entry changed at the provider is drift, left alone unless the
  provider is to be corrected; an entry the provider holds already is taken over rather than
  written twice; a provider never read gets nothing new. `SyncService` does what the plan
  says, in each provider's queue (`queueFor`, which readings use too): writes first, side by
  side, removals only after every provider the record goes to holds it. Each step keeps its
  link and the reading in memory true to it; a change of state is an activity event, and
  `RECORDS_UPDATE` tells the dashboards. A save waits for its record; site changes and
  adoptions write in the background; `afterReading` goes over every record for one provider —
  that is where drift is found and failures are tried again.
- **`record_links`** outlive their record: a deleted record keeps its links until each provider
  has removed it. A provider's links go with the provider; dpm then deletes nothing there.
  A provider that only lacks the zone for a record (`zoneless` of `recordTargets`) is not one the
  record left: `planRecord` answers `hold`, and the entry stays.
- **AdGuard Home clusters** are providers of type `adguard-cluster` with nodes of their own
  (`cluster_nodes`, each with its password). For reading and writing records a cluster is one
  provider: `AdGuardClusterClient` reads its primary and writes a record to the primary, then
  to every node whose rewrites are in step; a node it does not reach is marked behind.
  `providerAccess.ts` builds the client of a stored provider or of the editor's draft, the
  nodes' passwords decrypted. Keeping the nodes alike is `ClusterSyncService`, on a scheduler
  of its own (`cluster-sync`, every 5 minutes by default) and on request; a run of a cluster goes
  through the cluster's queue, so no record is written to it meanwhile. A run reads the areas
  of the primary and of every node, and per area `prepareArea` compares them on the fields
  every node knows (`commonShape`) and `planArea` decides per node: nothing, bring it up,
  write over a change made there, or wait for it. Two hashes per node keep "behind" apart from
  "changed by hand": what it holds on the compared fields, against the primary, and everything
  it holds, against what dpm last wrote there (`cluster_links.written_hash`).
  `cluster_baselines` hold the primary's state the last run found, which tells a change at the
  primary -- and a loss: an area that is a list names its `entries`, and where too many of the
  baseline's are gone (`heavyLoss`) the area is held back, its baseline left as it is, until
  they are back or `applyHeld` is asked for. A rewrite dpm removes itself leaves the baseline
  with it (`onRemoved` in `providerAccess.ts`). An area is a `ConfigAreaSync` in `providers/adguard/config/`: reading and writing
  talk to AdGuard Home through `AdGuardApi`, the rest is pure and tested against recorded
  answers. After writing, the run reads the node back. `CLUSTER_UPDATE` tells the dashboards.
- **`DashboardService`** keeps every open dashboard socket with the user who opened it.
  `broadcastToDashboard` and `sendToUser` take a `DashboardMessage`, so a message that is not
  part of the union in `shared/src/dashboardMessages.ts` does not compile.

## 🔁 Process Lifecycle (`src/index.ts`)

1. Migrate the database, initialise OIDC, create the `admin` user on an empty database.
2. Mark scheduler runs that a previous process did not finish as `interrupted`; start the
   schedulers.
3. Register the plugins (CORS off, rate limit for the login, helmet, cookies, JWT, static
   files, WebSocket) and the routes.
4. Listen, write the health file, log which proxies are trusted.

`SIGINT` and `SIGTERM` stop the schedulers and close the server, with a 5-second limit so a
socket that never answers cannot hold the container until Docker kills it.

## 📝 Logging

pino, through `@dpm/shared/node`. `LOG_LEVEL` wins over `logLevel` in `config.yaml`;
`LOG_FORMAT` picks between pretty single lines and JSON (default: JSON in production).
Requests are logged at `debug`, failed ones at `warn`, server errors at `error`.

## 🗄️ Database Management

SQLite through better-sqlite3, in WAL mode, at `server/backend/data/server.db`, with foreign
keys switched on explicitly for every connection, rather than relying on how better-sqlite3 was
compiled. The schema
is managed by Umzug: each migration is a module in `core/migrations/` and is listed in
`Database.ts`. `00_initial.ts` is the schema DPM starts from; every later change is a
migration of its own.

| Table | Contents |
| :---- | :------- |
| `users` | Accounts, bcrypt hashes, allowed sign-in methods, `token_version` (raising it ends every session of the user) |
| `activity` | Events: kind, level, subject and data as JSON, `occurred_at`, `received_at` |
| `activity_seen` | Which user has seen which event |
| `scheduler_state` | Per scheduler: the run in progress, the last finished run, the planned run |
| `webhooks` | Targets, filters, body template, the result of the last delivery |
| `providers` | Type, name, `settings` (JSON, what is particular to the type), `secret` (encrypted with `secretKey`), auto-correct, last contact |
| `provider_zones` | The zones a provider's last reading found, and which are ticked under "Selected zones". Who uses a zone is derived, not stored |
| `sites`, `site_providers` | Sites and which providers belong to them |
| `records`, `record_sites` | Records — unique by name, type and value — and their sites. A site cannot be deleted under a record that has no other (RESTRICT) |
| `record_settings` | TTL and proxy of a record at one provider; no row is the provider's defaults. Goes with the record and with the provider |

## 🔐 Authentication Flow

A login (local or OIDC) sets the session as an httpOnly cookie (`dpm_session`) holding a JWT
with the user's id and `token_version`. The same JWT is accepted in an `Authorization: Bearer`
header for scripts. The dashboard socket reads the cookie from the handshake.

## ⚙️ Configuration (`src/config/AppConfig.ts`)

Reads `server/config.yaml`, generates `jwtSecret` and `secretKey` when they are missing and
writes them back, validates the file against `AppConfigSchema` from `@dpm/shared` and stops the
start on the first invalid value. Unknown keys are kept and logged. `DPM_SERVER_PORT` and
`DPM_TRUSTED_PROXIES` override their keys.

## 📦 Key Dependencies

Fastify 5 with `@fastify/cookie`, `cors`, `helmet`, `jwt`, `rate-limit`, `static` and
`websocket`; better-sqlite3 and Umzug; openid-client; bcryptjs; yaml; pino; ldapts for Samba AD.
