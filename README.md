# volley-sideout

> Working title. Beach volleyball tournaments, leagues and season rankings in one place.

**Status:** draft, high-level specification. Items marked _(proposed)_ are suggestions awaiting a decision; see [Open questions](#open-questions). Data model and first-release tasks are in [MVP.md](MVP.md).

## Overview

Sandraw is a mobile-first web application for organizing and following beach volleyball competitions. It replaces the current spreadsheet workflow, where one file per tournament holds the entry list, bracket, schedule, scores and final report.

**Goals**

- An organizer can create a tournament, accept registrations, generate the bracket and publish it without a spreadsheet.
- Entering a match result updates the bracket and the next pairings.
- Players can find tournaments, register, and see their next match, results and season ranking.
- Season rankings are calculated from finished tournaments, not maintained by hand.

**Not in the first release:** courtside scoreboard, live point-by-point scores, offline mode, online payments, live streaming, native store apps, sports other than beach volleyball.

## Users and roles

| Role | Can do |
|---|---|
| Guest | Browse public tournaments, brackets, schedules, results and rankings |
| Player | Everything above, plus register with a partner, withdraw, see own matches and history |
| Referee / assistant | Enter and correct scores in tournaments where the organizer gave them access |
| Organizer | Create and run own leagues and tournaments, approve entries, run the draw, schedule, enter scores, grant access |
| Platform admin | Grant organizer access, manage users, resolve disputes |

One account can hold several roles. Referee and assistant access is granted per tournament.

Creating tournaments requires organizer access, which a platform admin grants on request. Regular players cannot create tournaments. A paid subscription may later become another way to get this access.

## Core concepts

- **League**: a series run by an organizer, divided into **seasons**.
- **Tournament**: a single event with a date, city, start time, chief referee, courts and category (men, women, mixed). It belongs to a league season or stands alone.
- **Team**: two players entered together in one tournament. Partners can change between tournaments, so ranking points belong to players.
- **Entry**: a team's registration, with a status and a draw position.
- **Match**: two slots, a round, a court, a start time and up to three sets. A slot holds a team or a reference such as "winner of match 9".
- **Ranking**: points per player, per season and category.

## Features

### Leagues and tournaments

- Create, edit, duplicate and cancel tournaments, inside a league or standalone.
- Lifecycle: `Draft → Registration open → Registration closed → Bracket published → In progress → Finished`, plus `Cancelled`.

### Registration

- **Teams:** one player registers and invites a partner, who confirms. The organizer can also add teams manually.
- **Entry status:** pending, confirmed, waitlisted, withdrawn or rejected.
- **Partner replacement:** allowed until the tournament starts.
- **Withdrawal:** until the tournament starts, the organizer can remove a team and put another in its place. If the draw is already done, the new team takes the same bracket slot.
- **Referees:** the organizer adds them to the tournament. Self-application comes later.
- **Player profile:** last name, first name, patronymic, date of birth, city, region, height, contact details and the federation player code used in the current spreadsheet.

### Bracket

- **Random draw:** the confirmed teams are shuffled, and the resulting order gives draw positions 1 to N. Position 1 plays 16, 2 plays 15 and so on.
- The organizer can repeat the draw until the bracket is published. Each draw is logged.
- **Bracket size is configurable:** 8, 12, 16 or 32 teams.
- **Two losses and you are out**, up to the semifinals. See [Tournament logic](#tournament-logic).
- Empty slots become byes, so other team counts work too.
- Later: seeding by ranking, single elimination, groups plus playoff, King of the Court.

### Schedule and scoring

- Matches are assigned to courts, and start times follow from the tournament start and match duration. The organizer can override both.
- The result is entered once, after the match, by the organizer or anyone they gave access to. No second confirmation is needed.
- Viewers see the new result and pairings the next time the page loads or refreshes.
- Winners and losers advance automatically. Corrections are logged and flag any affected later matches.
- **No-show:** the opponent advances by walkover. The organizer can also withdraw the absent team, which turns its remaining matches into walkovers.
- Retirement during a match is recorded as its own result type.

### Ranking

- Points are awarded by final place when a tournament is finished, using a points table configured per league.
- Ranking can be rebuilt from results at any time.

### Notifications

- Entry status, partner invitation, bracket published, upcoming match, schedule change, final result.
- Email first, then web push. Other channels later.

## Tournament logic

Derived from the spreadsheet used today. This section is the reference for bracket engine tests.

### Match rules

- Best of three sets: sets 1 and 2 to 21 points, set 3 to 15, always with a two-point lead.
- Quick score entry uses one signed number per set. The number is the losing side's points, and the sign shows who won: `15` means 21:15 for team 1, `-12` means 12:21, `-24` means 24:26.
- The winner's score is derived: 21 (or 15 in set 3), or the loser's score plus two once extended.
- Signed entry cannot represent a set lost with zero points, because zero has no sign. The app must store the set winner explicitly.

### 16-team double elimination

30 matches. `W1` is the winner of match 1, `L1` its loser, `S1` the team in draw position 1.

| Stage | Matches | Loser finishes |
|---|---|---|
| Winners round 1 | 1: S1–S16 · 2: S9–S8 · 3: S5–S12 · 4: S13–S4 · 5: S3–S14 · 6: S11–S6 · 7: S7–S10 · 8: S15–S2 | drops down |
| Winners round 2 | 9: W1–W2 · 10: W3–W4 · 11: W5–W6 · 12: W7–W8 | drops down |
| Losers round 1 | 13: L8–L7 · 14: L6–L5 · 15: L4–L3 · 16: L2–L1 | 13th |
| Losers round 2 | 17: W13–L10 · 18: W14–L9 · 19: W15–L12 · 20: W16–L11 | 9th |
| Winners round 3 | 21: W9–W10 · 22: W11–W12 | drops down |
| Losers round 3 | 23: W17–W18 · 24: W19–W20 | 7th |
| Losers round 4 | 25: W23–L22 · 26: W24–L21 | 5th |
| Semifinals | 27: W21–W25 · 28: W22–W26 | plays for 3rd |
| Third place | 29: L27–L28 | 4th |
| Final | 30: W27–W28 | 2nd |

The two undefeated teams and the two losers-bracket winners meet in the semifinals. From there it is single elimination, with no second final. Teams knocked out in the same round share a place: 5th, 7th, 9th and 13th.

### Other bracket sizes

| Teams | Bracket used | Matches | Notes |
|---|---|---|---|
| 8 | 8 slots | 14 | Template in [MVP.md](MVP.md) |
| 12 | 16 slots, 4 byes | 22 | Positions 1–4 skip winners round 1 |
| 16 | 16 slots | 30 | Current spreadsheet format |
| 32 | 32 slots | 62 | Template still to be agreed |

- With this format, N teams always play 2N − 2 matches. Byes are not counted.
- With 32 teams, 45-minute matches and three courts, play alone takes at least 15.5 hours. The app should warn the organizer and support more courts or a second day.

### Schedule

- Each match has a court. Its start time is the previous match on that court plus the match duration.
- The first match on each court starts at the tournament start time. The reference file uses 09:00, 45 minutes and three courts, dropping to two later in the day.
- The app must also check that both feeder matches are over and that teams get a minimum rest. The spreadsheet checks neither.

### Final report

For each player: final place, draw position, profile data, and match counts by score (2–0, 2–1, 1–2, 0–2). Exportable to XLSX or CSV.

### What the new system must fix

- Teams are matched by surname text, so two pairs with the same surnames would be mixed up. Use stable IDs.
- Personal data sits in the same file as public results. Keep them separate.
- The bracket is fixed at 16 slots. Describe brackets as data, not as hard-coded logic.

## Architecture

### Applications

| App | Audience | Purpose |
|---|---|---|
| `web-public` | Guests, players, referees | Discover tournaments, register, follow results and rankings |
| `web-organizer` | Organizers, admins | Back office: create and run leagues and tournaments |
| `gateway` | Both web apps, later mobile | Single GraphQL endpoint in front of the services |

Referee score entry sits in `web-public` _(proposed)_, so referees need no back-office access.

### Backend services

One repository and one shared codebase, deployed as separate services. Each service has its own container, configuration, health check and release.

| Service | Responsibility | From |
|---|---|---|
| `gateway` | Public GraphQL endpoint, token validation, routing to services | MVP |
| `identity` | Accounts, sign-in, organizer and admin access | MVP |
| `competition` | Player profiles, tournaments, leagues, registration, brackets, schedule, results, tournament access | MVP |
| `ranking` | Points tables and season rankings | Seasons |
| `notification` | Email and push delivery, templates, preferences | Seasons |

```mermaid
flowchart LR
  P[web-public] --> G[gateway]
  O[web-organizer] --> G
  G --> I[identity]
  G --> C[competition]
  G --> R[ranking]
  I --> DI[(identity schema)]
  C --> DC[(competition schema)]
  R --> DR[(ranking schema)]
  C -- events --> B{{message broker}}
  B --> R
  B --> N[notification]
  N --> DN[(notification schema)]
```

**Rules that keep services independently deployable**

- **Thin apps, logic in libraries.** An app in `apps/` only wires up one domain library from `libs/`. Nx blocks one domain from importing another. Only shared contracts are common.
- **Each service owns its data.** One PostgreSQL instance to start with, but a separate schema, database user and migrations per service. No cross-schema queries or foreign keys; other services' records are referenced by ID.
- **GraphQL Federation _(proposed)_.** Each service publishes its own subgraph, and the gateway combines them. `notification` has no public API at first.
- **Events for side effects.** `competition` publishes facts such as `TournamentFinished`. `ranking` and `notification` react to them, so entering a result never waits for them.
- **Reliable events.** Events are saved in the same transaction as the data (outbox) and then sent. Consumers must handle duplicates.
- **Compatible changes.** API and event contracts change in a backward-compatible way, because services are released at different times.
- **Bracket and results stay in one service.** They change in one transaction, so they are not split further.

The message broker (RabbitMQ _(proposed)_) is added together with `ranking` and `notification`. The MVP does not need it.

For local development, one command starts everything with Docker Compose.

### Tech stack

| Area | Choice | Notes |
|---|---|---|
| Language | TypeScript | Shared across the repository |
| Web | React | Server rendering for public pages _(proposed)_, for search and link previews |
| Mobile | React Native | After the responsive web MVP. Shares types, API client and domain logic with the web, not screens |
| Backend | NestJS | One app per service |
| API | GraphQL | Federated subgraphs behind the gateway _(proposed)_ |
| Database | PostgreSQL | Data is relational: players, teams, entries, matches, rankings. JSONB covers bracket templates |
| Monorepo | Nx | Builds and deploys only affected services, enforces module boundaries, React and NestJS support |

### Repository structure

```text
apps/
  web-public/
  web-organizer/
  mobile/             # React Native, after the MVP
  gateway/
  identity/
  competition/
  ranking/            # With seasons
  notification/       # With seasons
libs/
  bracket-engine/     # Pure TypeScript, no framework or database
  identity/           # Domain logic for each service
  competition/
  ranking/
  notification/
  contracts/          # Shared event and API types
  ui/
```

## Non-functional requirements

- **Mobile first:** every player and referee flow works one-handed on a small screen, in bright sunlight.
- **Result updates:** a saved result is visible on the next page load. No real-time channel in the MVP.
- **Independent deployment:** one service can be released or restarted without redeploying the others.
- **Privacy:** phone, email and full date of birth are never public. Consent, export and deletion are supported, with guardian consent for minors.
- **Auditability:** score, draw and ranking changes record who made them and when.
- **Localization:** Ukrainian and English from the start.
- **Time zones:** times are stored in UTC and shown in the tournament's time zone.

## Roadmap

1. **MVP:** accounts, standalone tournaments, team registration, random draw, double elimination for up to 16 teams, schedule, score entry, public results page.
2. **Seasons:** leagues, rankings, 32-team bracket, referee self-application, notifications, report export.
3. **Growth:** React Native app, courtside scoreboard with live scores and offline entry (to be decided), more bracket formats, King of the Court, organizer subscription.

**The MVP is done when** a real 16-team tournament is run from registration to final standings without the spreadsheet.

## Open questions

1. How many ranking points does each place earn? Do all tournaments count, or only a player's best results?
2. How are ties in the season ranking resolved?
3. What is the exact 32-team bracket: which losers meet which teams?
4. Are entry fees collected, and should the app only track payment status?
5. Which federation issues the player code, and is its report format mandatory?
6. Will the app include a courtside scoreboard? Live updates and offline entry depend on it.
7. What is the final product name?