# Roadmap

Features in build order. Each becomes a spec with `/sdd-spec`. "MVP.md" shows which epic it covers.

## MVP

1. **Walking skeleton**: a guest opens a page on their phone and sees a sample tournament, loaded from the database through `gateway` and `competition`. Includes the Nx workspace, Docker Compose, tests, CI checks and both languages. _(MVP.md 2)_
2. **Bracket engine**: any field of 4 to 16 teams gets a correct double-elimination bracket, with byes, advancement, final places and the effects of a corrected score. A library, with no screens yet. _(MVP.md 1)_
3. **Accounts and organizer access**: people sign up and sign in with email and password or Google and can reset a password. An admin grants organizer access. Adds the `identity` service. _(MVP.md 2)_
4. **Deployment**: the team opens the app at a real address, and one service can be released without redeploying the others. Includes database backups. _(MVP.md 2)_
5. **Tournament setup**: an organizer creates and edits a tournament with its courts, adds teams by hand and gives assistants and referees access. _(MVP.md 3)_
6. **Player registration**: a player registers, invites a partner by link, and either can withdraw. The organizer approves, rejects, waitlists or replaces. _(MVP.md 3)_
7. **Draw and public bracket**: the organizer runs, repeats and publishes the draw, and can replace a team in its slot. Guests see the bracket from a shared link. _(MVP.md 4, 6)_
8. **Schedule**: every match has a court and start time, with warnings for unfinished feeder matches, short rest and an overlong day. Guests see the schedule by court. _(MVP.md 4, 6)_
9. **Score entry**: a referee enters set scores from a phone, and the next pairings appear after a refresh. _(MVP.md 5)_
10. **Match day exceptions**: the organizer handles no-shows, retirements, withdrawals and score corrections, with a record of who changed what. _(MVP.md 5)_
11. **Results and tournament list**: guests browse tournaments and see match results and final standings. _(MVP.md 6)_
12. **Personal data rights**: players give consent, export their data and delete their account, and a guardian consents for a minor. _(README requirement, missing from the MVP.md tasks)_

Feature 12 must be finished before real players register, even if a pilot runs earlier with teams entered by the organizer.

## After the MVP

13. **Tilt development environment**: a developer starts all services with one command and sees code changes applied automatically.
14. **Leagues and season rankings**: players see a season ranking calculated from finished tournaments. Adds `ranking` and the message broker.
15. **Notifications**: players hear about entry status, the bracket, upcoming matches and schedule changes. Adds `notification`.
16. **32-team bracket**: organizers can run larger tournaments.
17. **Final report export**: organizers download the report as XLSX or CSV.
18. **Referee self-application**: referees apply to work at a tournament.

Later: React Native app, courtside scoreboard, more bracket formats, King of the Court, organizer subscription.

## Decisions needed

| Question | Needed before |
|---|---|
| Which Kubernetes provider, and what monthly budget? | 4 |
| Which email provider? | 3 |
| In what format will the anonymized 30 August 2026 tournament be supplied? | 2 is finished |
| Is the federation player code required or optional, and who issues it? | 6 |
| Does the app track whether an entry fee was paid? Online payment is already out of scope. | 6 |
| What is the product name? The README uses both "volley-sideout" and "Sandraw". | 4 |
| What are the points table and tie rules? | 14 |
| What is the exact 32-team bracket? | 16 |
