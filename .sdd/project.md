# volley-sideout

A mobile-first web app for running and following beach volleyball tournaments. It replaces the spreadsheet organizers use today for entries, bracket, schedule, scores and the final report. Organizers and referees run the event in it; players and guests register and follow results.

Product scope, tournament rules and architecture are in [README.md](../README.md). The data model and bracket templates are in [MVP.md](../MVP.md). This file holds only what every step needs, plus decisions made since.

**The MVP is done when** a real 16-team tournament is run from registration to final standings without the spreadsheet.

## Stack

- TypeScript 6 everywhere, in one Nx 24 monorepo. Node.js 24 and npm
- Web: Next.js 16 (App Router), React 19, Mantine 9, next-intl 4
- Backend: NestJS 12, one app per service. GraphQL Federation behind `gateway`, with Apollo Server 5 and `graphql` 16
- Database: one PostgreSQL instance, with a separate schema, user and migrations per service. Drizzle ORM 0.45 and Drizzle Kit 0.31
- Tests and checks: Vitest, Playwright, ESLint, Prettier, GitHub Actions
- Sign-in: email and password, and Google
- Hosting: Docker containers on Kubernetes; provider not chosen yet
- Local environment: Docker Compose, later Tilt

## Structure

`apps/web-public`, `apps/gateway` and `apps/competition` exist as empty apps. The other paths are planned.

- `apps/web-public`: public pages, registration, referee score entry
- `apps/web-organizer`: back office for organizers and admins
- `apps/gateway`: single GraphQL endpoint, token validation
- `apps/identity`: accounts, sign-in, organizer and admin access
- `apps/competition`: players, tournaments, entries, brackets, schedule, results
- `libs/bracket-engine`: pure TypeScript, no framework or database
- `libs/identity`, `libs/competition`: domain logic for each service
- `libs/contracts`: shared API types
- `libs/ui`: shared components

After the MVP: `ranking`, `notification` and `mobile`.

## Commands

Node.js 24.13 or newer 24.x is required (`.nvmrc`).

- Install: `npm ci`
- Run everything: `docker compose up --build` _(planned, not working yet)_
- Run one app: `npx nx start @volley-sideout/<app>`; for the web app with live reload, `npx nx dev @volley-sideout/web-public`. Ports: `web-public` 3000, `gateway` 4000, `competition` 4001
- Test: `npx nx run-many -t test`
- Lint and type check: `npx nx run-many -t lint typecheck`
- Build: `npx nx run-many -t build`
- Format: `npx prettier --write .`

## Conventions

- Every project has a `type:` and a `domain:` tag in its `package.json`. A new domain also needs a rule in `eslint.config.mjs`.
- The services are ES modules, because NestJS 12 is. Relative imports in them end in `.js`. TypeScript builds them without a bundler.
- Apps only wire things up. Logic goes in `libs/`, and one domain never imports another.
- A service never reads another service's schema. It stores the other record's ID, without a foreign key.
- Organizer and admin flags come from the access token. Access to a specific tournament is checked in `competition`.
- Brackets are versioned data, not hard-coded logic. A tournament stores the template version it used.
- Match results by entry ID, never by surname.
- Store the set winner explicitly. The signed score shorthand cannot express a set lost with zero points.
- Entering a result and advancing the teams happen in one transaction.
- Never expose phone, email or full date of birth through public queries.
- Record author and time for every draw, score and correction.
- Store times in UTC and show them in the tournament's time zone.
- Every user-facing text exists in Ukrainian and English from the first screen.
- Design player and referee screens for a phone first.
- No real names or personal data in git, including test fixtures.
- Use Drizzle only inside the domain libraries, so an upgrade to 1.0 stays contained.
- Services never run migrations when they start. Migrations and sample data are separate commands.
- Commit the generated GraphQL schemas and types, and regenerate them after a schema change.
- Every service has `/health/live` (process is running) and `/health/ready` (it can do its job). Kubernetes probes will use them.

## Decisions

- 2026-12-30: Sign-in supports email and password as well as Google, so players without a Google account can register. Password reset and email verification need an email provider in the MVP, before the `notification` service exists.
- 2026-12-30: The three items marked _(proposed)_ in the README's architecture for the MVP are accepted: GraphQL Federation, server rendering for public pages, and referee score entry in `web-public`.
- 2026-12-30: Deploy to Kubernetes. This replaces the earlier reading of "Docker from option 2" as a managed platform such as Railway or Render.
- 2026-12-30: Start local development with Docker Compose and move to Tilt later. The user pointed to `valstro/tilt`, a fork of `tilt-dev/tilt`. Tilt is a development tool, so it doesn't replace production hosting. It can also run Compose projects, so adopting it doesn't require Kubernetes.
- 2026-12-30: The 30 August 2026 tournament will be added as an anonymized fixture, with team numbers instead of names. The user provides it.
- 2026-12-30: The first feature is a thin end-to-end version, followed by the bracket engine. MVP.md lists the engine first; it stays early because it carries the most risk.
- 2026-12-30: Next.js, Drizzle and Mantine chosen by the user. Reasons and alternatives are in the [walking skeleton architecture](features/001-walking-skeleton/architecture.md).
- 2026-12-30: TypeScript, Apollo Server and `graphql` stay one major version behind until Nx, `typescript-eslint` and NestJS support the newer ones.
- 2026-12-30: The gateway uses a supergraph schema generated at build time, so it starts even when a service is down.
- 2026-12-30: The page language is kept in a cookie, not in the URL. Language-specific addresses can be added later.
- 2026-12-30: ESLint stays on version 9, because plugins that `eslint-config-next` uses don't accept 10 yet.
