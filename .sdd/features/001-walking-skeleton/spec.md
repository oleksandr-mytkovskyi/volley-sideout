---
feature: 001-walking-skeleton
status: approved
---

# Walking skeleton

## Problem

No code exists yet. Before building tournament features, we need proof that the agreed parts work together: a public page, the gateway, the competition service and the database. Finding a problem in that setup now is cheaper than finding it after several features depend on it.

For guests, this is the first version of the page they will open from a shared link. Today they depend on the organizer's spreadsheet.

## Scope

- A guest opens a link to a sample tournament, without signing in, and sees:
  - name, city, category, start date and time, and status
  - the number of teams and a list of them, each with the first and last names of both players
- The page is available in Ukrainian and English, with a switcher.
- The page works on a phone.
- A guest sees a clear message when the tournament doesn't exist or can't be loaded.
- A developer starts the whole system locally with one command, sample data included.
- Automated checks run on every pull request.

## Non-goals

- Creating or editing tournaments and teams. The data is a fixed, invented sample.
- Tournament list or search. The page is opened by its direct link.
- Player profiles, and any player data other than names.
- Accounts, sign-in and the organizer app (feature 3).
- Deployment to a public address (feature 4).
- Rules for who can see a draft tournament (feature 5).
- Bracket, schedule and results.
- Final visual design. The page must be readable, not finished.
- Translating data. Tournament, city and player names appear as they were entered.

## Acceptance criteria

### Tournament page

- **AC-1:** Given the system is running with sample data, when a guest opens the sample tournament's link without signing in, then they see its name, city, category, start date and time, and status.
- **AC-2:** Given the sample tournament has 16 teams, when a guest opens the page, then they see the number 16 and 16 teams, each with the first and last names of two players.
- **AC-3:** Given a tournament with no teams, when a guest opens its page, then they see the tournament details and a message that there are no teams yet.
- **AC-4:** Given a tournament in the Europe/Kyiv time zone that starts at 09:00 there, when a guest whose device is set to another time zone opens the page, then they see 09:00 and an indication that it is Kyiv time.
- **AC-5:** Given a tournament's name is changed in the database, when the guest reloads the page, then they see the new name.
- **AC-6:** Given JavaScript is disabled in the browser, when a guest opens the page, then the tournament details and teams are still shown.
- **AC-7:** Given a screen 360 pixels wide, when a guest opens the page, then all content is readable without horizontal scrolling or zooming.

### Language

- **AC-8:** Given a first visit, when the browser's preferred language is Ukrainian, then the page is in Ukrainian; when it is English, then the page is in English.
- **AC-9:** Given a first visit, when the browser asks for neither Ukrainian nor English, then the page is in Ukrainian.
- **AC-10:** Given a guest has switched the language, when they reload the page or return later in the same browser, then the page is in the language they chose, whatever the browser prefers.
- **AC-11:** Given either language, when a guest views the page or any of its messages, then all labels, the category, the status and the date are in that language.

### Failures

- **AC-12:** Given a link to a tournament that doesn't exist, when a guest opens it, then they see a "tournament not found" message and the response has HTTP status 404.
- **AC-13:** Given the competition service or the database is stopped, when a guest opens the tournament page, then within 10 seconds they see a message that the page can't be loaded right now and to try again later. The response has a 5xx HTTP status, and no technical error details are shown.
- **AC-14:** Given the stopped part is running again, when the guest reloads the page, then the tournament is shown without restarting anything else.

### Privacy

- **AC-15:** Given the public API, when anyone requests a player's phone, email or date of birth, then the request is refused because no such field exists.
- **AC-16:** Given the repository, when someone reads the sample data, then all people in it are invented and it contains no contact details.

### Development

- **AC-17:** Given a computer with only the prerequisites listed in the README and a fresh copy of the repository, when a developer follows the README, then one command starts the whole system and the sample tournament page opens.
- **AC-18:** Given the system is already set up, when a developer runs the start command again, then it starts without errors and the sample data is not duplicated.
- **AC-19:** Given the system is running, when a developer checks the health of the gateway or the competition service, then it reports healthy; when the database is stopped, then the competition service reports that it is not ready.
- **AC-20:** Given a pull request on GitHub, when it is opened or updated, then formatting, lint, type checks, tests and builds run, and the pull request shows whether they passed.
- **AC-21:** Given a change that makes one domain library import another, when the checks run, then they fail and name the forbidden import.
- **AC-22:** Given the automated tests, when they run, then at least one opens the sample tournament page and gets its data through the real gateway, competition service and database.

## Open questions

- None
