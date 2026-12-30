# MVP: data model and tasks

Companion to [README.md](README.md). The MVP covers standalone tournaments with 4 to 16 teams, from registration to final standings.

## Data model

```mermaid
erDiagram
  TOURNAMENT ||--o{ TOURNAMENT_MEMBER : has
  TOURNAMENT ||--o{ COURT : has
  TOURNAMENT ||--o{ ENTRY : receives
  TOURNAMENT ||--o{ DRAW : has
  TOURNAMENT ||--o{ MATCH : contains
  ENTRY ||--|{ ENTRY_PLAYER : includes
  PLAYER_PROFILE ||--o{ ENTRY_PLAYER : plays
  COURT ||--o{ MATCH : hosts
  MATCH ||--|{ MATCH_SLOT : has
  ENTRY ||--o{ MATCH_SLOT : fills
  MATCH ||--o{ MATCH_SET : has
```

The diagram shows the `competition` service. `identity` owns `User` separately.

| Service | Entity | Key fields |
|---|---|---|
| `identity` | `User` | email, locale, `isOrganizer`, `isAdmin` |
| `competition` | `PlayerProfile` | names, date of birth, city, region, height, phone, federation code, `userId` (optional) |
| `competition` | `Tournament` | name, city, category, start time, time zone, match duration, bracket size, status, `ownerId` |
| `competition` | `TournamentMember` | `userId`, role: `ASSISTANT` or `REFEREE` |
| `competition` | `Court` | name, order |
| `competition` | `Entry` | status, draw position, final place |
| `competition` | `EntryPlayer` | entry, player, invitation status |
| `competition` | `Draw` | ordered entry IDs, author, time, published flag |
| `competition` | `Match` | number, round, court, start time, status, result type, winner |
| `competition` | `MatchSlot` | side (1 or 2), source (`S1`, `W9`, `L8`), entry once known |
| `competition` | `MatchSet` | set number, points for each side, winner |
| `competition` | `AuditLog` | author, time, action, old and new value |

**Rules**

- `userId` and `ownerId` point to `identity` by ID only, without a foreign key.
- `isOrganizer` and `isAdmin` travel in a short-lived access token. Access to a specific tournament is checked in `competition`.
- `PlayerProfile.userId` is optional, so an organizer can add a player who has no account.
- Unique per tournament: a player in active entries, a draw position and a match number.
- `Match.resultType` is `PLAYED`, `WALKOVER`, `RETIREMENT` or `BYE`.
- Replacing a partner or team before the start changes the entry, not the bracket.
- Bracket templates are versioned data in `bracket-engine`. A tournament stores the version it used.

**Added with seasons:** `League`, `Season` and an optional `seasonId` on `Tournament` in `competition`; `PointsTable` and `RankingEntry` in `ranking`; an event outbox in `competition`.

## Bracket templates

- **16 slots:** see [README.md](README.md#tournament-logic). Used for 9 to 16 teams.
- **8 slots:** follows the same crossing pattern. Used for 4 to 8 teams.

| Stage | Matches | Loser finishes |
|---|---|---|
| Winners round 1 | 1: S1–S8 · 2: S5–S4 · 3: S3–S6 · 4: S7–S2 | drops down |
| Winners round 2 | 5: W1–W2 · 6: W3–W4 | drops down |
| Losers round 1 | 7: L4–L3 · 8: L2–L1 | 7th |
| Losers round 2 | 9: W7–L5 · 10: W8–L6 | 5th |
| Semifinals | 11: W5–W10 · 12: W6–W9 | plays for 3rd |
| Third place | 13: L11–L12 | 4th |
| Final | 14: W11–W12 | 2nd |

A match with one empty slot is a bye: the present team advances and nobody drops down. A match with two empty slots is skipped.

## Tasks

Epics are in build order. `bracket-engine` comes first because it carries the most risk and needs no UI or database.

### 1. Bracket engine

- [ ] Template format and the 8- and 16-slot templates
- [ ] Random draw with an injectable random source
- [ ] Bye handling, including byes in the losers bracket
- [ ] Set and match validation: 21/21/15, two-point lead, best of three
- [ ] Advancing winners and losers, final places
- [ ] Score correction: list the later matches it affects

**Done when** the 30 August 2026 tournament can be replayed up to its last recorded match with identical pairings, and every team count from 4 to 16 produces 2N − 2 matches.

### 2. Foundation

- [ ] Nx workspace, module boundaries, lint, tests
- [ ] `gateway`, `identity` and `competition` as separate NestJS apps with a combined GraphQL schema
- [ ] PostgreSQL with a schema, user and migrations per service
- [ ] Container image and health check per service, Docker Compose for local work
- [ ] CI that builds and deploys only the affected services
- [ ] Sign-in, organizer access granted by an admin
- [ ] Per-tournament permission checks

**Done when** a user without organizer access is refused when creating a tournament, and `competition` can be redeployed without touching `identity`.

### 3. Tournament and registration

- [ ] Create and edit a tournament, courts and bracket size
- [ ] Register a team, invite a partner by link and confirm
- [ ] Organizer: add, approve, waitlist and remove teams, replace a partner
- [ ] Give assistants and referees access

**Done when** 16 teams can be entered by both routes: player registration and the organizer.

### 4. Draw and schedule

- [ ] Run, repeat and publish the draw
- [ ] Assign courts and calculate start times
- [ ] Warn about unfinished feeder matches, short rest and an overlong day
- [ ] Replace a team in its slot after the draw

**Done when** a published bracket shows a court and time for every match.

### 5. Match day

- [ ] Enter the final set scores after the match, from a phone
- [ ] Walkover, retirement and withdrawal
- [ ] Result correction with an audit record

**Done when** a referee can enter a result from a phone, and the next pairing appears after a page refresh.

### 6. Public pages

- [ ] Tournament list and tournament page
- [ ] Bracket, schedule by court and match results
- [ ] Final standings

**Done when** a guest can follow a tournament from a shared link and sees no private player data.