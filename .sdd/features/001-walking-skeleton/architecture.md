---
feature: 001-walking-skeleton
status: approved
---

# Architecture: Walking skeleton

## Approach

A guest opens `/tournaments/<id>`. `web-public` (Next.js) renders the page on the server: it picks the language, then sends one GraphQL query to `gateway`. The gateway forwards it to `competition`, which reads its own PostgreSQL schema with Drizzle and returns the tournament with its teams. The guest's browser never calls the gateway itself.

```mermaid
flowchart LR
  B[Browser] --> W[web-public<br/>Next.js]
  W -- GraphQL --> G[gateway<br/>NestJS]
  G -- subgraph --> C[competition<br/>NestJS]
  C --> D[(PostgreSQL<br/>competition schema)]
  M[migrate and seed<br/>one-shot container] --> D
```

`docker compose up --build` starts PostgreSQL, applies migrations, loads the sample data, then starts the three apps.

## Stack for this feature

Versions were checked on npm on 2026-12-30. The first ticket confirms they work together.

| Part | Choice |
|---|---|
| Workspace | Nx 24, npm, Node.js 24, TypeScript 6.0 |
| Web | Next.js 16 (App Router), React 19, Mantine 9, next-intl 4 |
| Services | NestJS 12, `@nestjs/graphql` and `@nestjs/apollo` 14, Apollo Server 5, `@apollo/gateway` 2, `graphql` 16 |
| Database | PostgreSQL, `pg`, Drizzle ORM 0.45, Drizzle Kit 0.31 |
| Checks | ESLint, Prettier, Vitest, Playwright, GitHub Actions |

Three packages are deliberately not on their latest major version:

- **TypeScript 6, not 7:** Nx and `typescript-eslint` don't accept 7 yet.
- **Apollo Server 5, not 6:** required by `@nestjs/apollo`.
- **`graphql` 16, not 17:** required by Apollo Server 5.

## Changes

Everything is new except `README.md`.

- `package.json`, `nx.json`, `tsconfig.base.json`, `eslint.config.mjs`, `.prettierrc`: workspace, tooling and module boundary rules
- `.gitattributes`: LF line endings, so scripts written on Windows run in Linux containers
- `apps/web-public/`: tournament page, not-found and error pages, language switcher, `uk` and `en` messages, Dockerfile
- `apps/gateway/`: federated endpoint, health endpoint, Dockerfile
- `apps/competition/`: starts the service and wires in `libs/competition`, health endpoints, Dockerfile
- `libs/competition/`: Drizzle tables, migrations, sample data, tournament query and its GraphQL types
- `libs/contracts/`: generated `competition` subgraph schema, combined supergraph schema, and TypeScript types for web queries. Generated files are committed
- `e2e/`: Playwright tests against the running Compose system
- `docker/postgres/`: script that creates the `competition` database user and schema
- `docker-compose.yml`: local system
- `.github/workflows/ci.yml`: pull request checks
- `README.md`: prerequisites, how to run and test, sample tournament link

`libs/ui` and `libs/identity` are not created yet, because nothing would use them.

## Data and interfaces

### Tables in the `competition` schema

| Table | Columns |
|---|---|
| `tournament` | `id` uuid, `name`, `city`, `category`, `start_at` timestamptz, `time_zone` (IANA name), `status` |
| `player_profile` | `id` uuid, `first_name`, `last_name` |
| `entry` | `id` uuid, `tournament_id`, `created_at` |
| `entry_player` | `entry_id`, `player_id`, `position` (1 or 2); unique on `entry_id` + `position` and on `entry_id` + `player_id` |

These are the MVP.md entities, with only the columns this page needs. Later features add the rest through migrations. `category` and `status` use every value listed in the README.

### GraphQL

```graphql
type Query {
  tournament(id: ID!): Tournament   # null if missing or if the id is malformed
}
type Tournament @key(fields: "id") {
  id: ID!
  name: String!
  city: String!
  category: TournamentCategory!     # MEN, WOMEN, MIXED
  startAt: DateTime!                # UTC
  timeZone: String!
  status: TournamentStatus!
  teams: [Team!]!                   # by registration time, then id
}
type Team { id: ID!  players: [TeamPlayer!]! }
type TeamPlayer { firstName: String!  lastName: String! }
```

`TeamPlayer` is a public type of its own, so columns added to `player_profile` later don't become public by accident.

### Health endpoints

- `GET /health/live` on both services: the process is running.
- `GET /health/ready` on `competition`: 200, or 503 when a database query fails.
- `GET /health/ready` on `gateway`: 200 once its schema is loaded. It doesn't depend on `competition`, so one stopped service doesn't mark the gateway as broken.

### Time limits

Database connection and query: 2 seconds. Gateway to `competition`: 4 seconds. Web to gateway: 6 seconds. Each limit is longer than the one behind it, and all fit within the 10 seconds in AC-13.

## Decisions

- **Next.js for `web-public`:** server rendering is built in and Nx supports it. React Router was the alternative. Chosen by the user.
- **Drizzle for data access:** close to SQL and light. Prisma 8 was recommended for its stable release and migration workflow; the user chose Drizzle. We use the stable 0.45, not the 1.0 release candidate.
- **Mantine for components and styling:** ready-made accessible components instead of building them on Tailwind. Chosen by the user. Mantine's color scheme stays on light for now.
- **Supergraph schema is generated at build time and committed:** the gateway starts and recovers even when `competition` is down. The alternative, `IntrospectAndCompose`, reads schemas from running services, so the gateway couldn't start without them.
- **Language is kept in a cookie, not in the URL:** one shared link works for everyone, in their own language. The order is cookie, then browser preference, then Ukrainian. The switcher is a plain form, so it works without JavaScript. The downside is that search engines index only one language; adding `/uk` and `/en` later is possible.
- **Time zone label is our own translation:** the built-in formatter says "Ukraine Time", not Kyiv time. Known zones get a translated label; others show the zone's city and UTC offset.
- **Migrations run in a separate one-shot container:** services don't change the database when they start, which stays safe with several copies running. Sample data is a separate command, so it never runs in production by accident.
- **Sample data has fixed IDs and skips existing rows:** restarting doesn't duplicate it or undo a developer's edits.
- **CI runs lint, types, unit tests and builds only for affected projects.** The formatting check and the end-to-end tests always run.

## Risks

- **New major versions may not work together.** The first ticket only sets up the workspace and proves that each app builds, before any feature code.
- **Drizzle 1.0 may change its API.** Drizzle is used only inside `libs/competition`, so an upgrade stays in one place.
- **`@apollo/gateway` and `@apollo/composition` use the Elastic License 2.0, not an open source license.** It allows running them in our own product, but not offering them to others as a managed service.
- **Next.js can send status 200 before an error happens if the page streams.** The tournament page therefore has no `loading` file or Suspense boundary. End-to-end tests check the 404 and 5xx codes.
- **The error page needs JavaScript to show its message.** A guest without JavaScript still gets the 5xx status, but a blank page. AC-6 covers only the working page, so this meets the spec.
- **Docker builds in CI can be slow.** Docker layers and npm packages are cached.

## How each AC is met

"E2E" is a Playwright test against the Compose system.

- **AC-1:** page, query and sample tournament. E2E checks all five fields.
- **AC-2:** sample data has 16 teams of two. E2E checks the number, the rows and two names in each.
- **AC-3:** a second sample tournament has no teams. E2E checks the message.
- **AC-4:** the server formats the time in the tournament's zone with our label. E2E runs with the browser set to New York; unit tests cover summer and winter time.
- **AC-5:** the page is rendered per request, without caching. E2E changes the name in the database, reloads, then restores it.
- **AC-6:** content is rendered on the server. E2E runs with JavaScript off.
- **AC-7:** Mantine layout, one column on phones, long names wrap. E2E at 360 px checks there is no horizontal overflow; readability is checked by eye on a screenshot.
- **AC-8, AC-9:** language selection function. Unit tests cover the browser header; E2E covers Ukrainian, English and German browsers.
- **AC-10:** cookie valid for one year. E2E switches, reloads, and opens the page in a new tab.
- **AC-11:** all text comes from message files. A unit test checks that both files have the same keys and cover every category and status; E2E checks the page in both languages.
- **AC-12:** a `null` tournament shows the not-found page. E2E checks the message and 404 for an unknown and a malformed ID.
- **AC-13:** time limits plus the error page. E2E stops `competition`, then the database, and checks the message, the 5xx status, the 10-second limit and that no error details appear. A trial with Next.js 16.5.3 confirmed the 500 status, the error page and hidden details.
- **AC-14:** the database pool reconnects, and the gateway holds no connection state. E2E restarts the stopped part and reloads the page, without restarting anything else.
- **AC-15:** the fields don't exist in the schema. A test sends queries for them to the gateway and expects a validation error.
- **AC-16:** checked in code review of the sample data file. `player_profile` has no contact columns.
- **AC-17:** Docker is the only prerequisite for running the app. CI starts it from a fresh checkout with the README command; the README steps are also followed once by hand on Windows.
- **AC-18:** fixed IDs. CI runs the start command twice and compares row counts.
- **AC-19:** health endpoints. E2E checks them with the database running and stopped.
- **AC-20:** GitHub Actions workflow. Confirmed on this feature's own pull request.
- **AC-21:** Nx module boundary rule with one tag per domain. Only one domain exists now, so this is checked once with a temporary second library, and the output is pasted into the pull request. The error gives the file and line of the forbidden import.
- **AC-22:** all E2E tests use the real gateway, service and database, with nothing mocked.

The tests that stop services run after the others, one at a time, because they affect the whole system. Other E2E tests run in parallel, except the one for AC-5, which edits shared data.

## Open questions

- None
