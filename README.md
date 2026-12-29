# ASHKAN BET — Sports Information Hub

Bilingual Persian/English sports information website using HTML5, CSS3 and vanilla JavaScript, with a small dependency-free Node.js proxy.

## Stage 4 — TheSportsDB integration
- Server-side proxy for TheSportsDB V1
- Today's football fixtures and event details
- League and team lookup endpoints
- Provider response normalization
- Server cache and upstream timeout
- Provider key stored server-side in `.env`
- Frontend remains usable with labelled sample data if the provider is unavailable

## Run
Requirements: Node.js 20+.

```bash
# Copy .env.example to .env, then:
npm run dev
```

Open `http://localhost:3000`.

## API endpoints
See `api-contract/provider-proxy.md`.
- `/api/health`
- `/api/sports/matches?date=today&sport=Soccer`
- `/api/sports/matches/{eventId}`
- `/api/sports/leagues?sport=Soccer&country=England`
- `/api/sports/teams?leagueId={leagueId}`

## Important live-data limitation
TheSportsDB free access provides fixture and event data with restricted endpoint limits. The provider documents its short-interval live-score feed as a premium feature. Therefore this stage connects the fixture schedule and event metadata; it does not claim that free-tier data is a true real-time score feed. Upgrade the provider plan if live score updates are required.

## Scope
Information-only. No betting, odds, wallet, deposits, withdrawals, payouts or payment processing.


## Stage 5 — Match discovery and details

- Search today's events by home team, away team, competition, or sport.
- Filter by event status and optionally show favorites.
- Open an accessible match-details dialog with score, competition, date, status, and venue.
- Toggle favorite state for the current browser session (not persisted across reloads).
- Added `GET /api/sports/teams/{teamId}` using TheSportsDB `lookupteam.php` for team profile data.
- Existing league-team endpoint remains `GET /api/sports/teams?leagueId={leagueId}`.

The provider connection indicator means that data was successfully received; it does not mean every event is live. Actual live-score coverage depends on the TheSportsDB subscription and endpoint access. The current UI does not provide betting, odds, wallet, or payment functionality.


## Stage 6 — Match calendar and league standings

- Select a match date using the date picker; the server validates the `YYYY-MM-DD` date before requesting fixtures.
- Favorites are persisted in browser `localStorage` and remain available after reload on the same browser.
- League selector loads available leagues through the same-origin proxy.
- League standings are requested through `GET /api/sports/standings?leagueId={id}&season={season}` and normalized into rank, team, played, wins, draws, losses, goal difference and points.
- The standings endpoint validates league IDs and season values and uses the existing server-side cache.

### Standings availability

Standings depend on the provider having a table for the selected league and season. An empty response is displayed as unavailable; no synthetic rankings are generated. The default league discovery currently uses Soccer / England and can be changed in `js/app.js` when adding a country selector.


## Stage 7 — Team & League Directory

- Team directory populated by selected league through TheSportsDB.
- Search/filter teams by name and country.
- Team profile dialog with badge, country, league, stadium, formation year, description and official website when supplied.
- League profile proxy endpoint: `GET /api/sports/leagues/{leagueId}`.
- Team profile endpoint: `GET /api/sports/teams/{teamId}`.
- All provider requests remain server-side and are cached. Missing provider fields are displayed as unavailable rather than fabricated.

This remains an informational sports platform. It does not provide betting, odds, deposits, wallets or payment transactions.


## Stage 8 — Player Discovery

- Search player records through TheSportsDB (`GET /api/sports/players/search?q=...`).
- Player profile details through `GET /api/sports/players/{playerId}`.
- Responsive player cards and profile dialog.
- Search input validation, bounded result count, server-side cache and provider-key isolation.
- Missing provider attributes are omitted; no player statistics are invented.

The platform remains informational only and contains no betting, odds, wallet or payment features.


## Stage 9 — Team Comparison & Head-to-Head

- Compare two teams using their latest provider-listed finished matches.
- Summarize wins, draws, losses, goals for and goals against from available results.
- Display recent form sequence and head-to-head meetings found in the two recent-results feeds.
- New proxy endpoint: `GET /api/sports/teams/{teamId}/recent` (TheSportsDB `eventslast.php`).
- Results are limited to data returned by the provider; the interface does not claim complete historical coverage. Missing data is shown as unavailable, never estimated.

This remains an informational sports platform. No betting, odds, wallets, deposits or payment transactions are included.


## Stage 10 — League Analytics Dashboard

- Interactive league analytics dashboard based on provider standings.
- KPI summaries: teams, estimated total matches, goals scored, and average points.
- Top-five team views by points and goal difference.
- Full league overview table.
- Responsive layout and safe empty/error states.
- Player goalscorer and assist rankings are not fabricated; they require a separate reliable provider dataset.

The application remains a non-transactional sports information platform. No betting, odds, wallet, deposits, or payment features are included.


## Stage 11 — Unified Sports Discovery

- Unified search for teams and players by query and selected sport.
- League discovery by sport and country using TheSportsDB league directory.
- Result tabs for teams, players and leagues.
- Sport tiles now request the selected sport's fixtures instead of all linking to the same static view.
- Server-side proxy and cache; provider credentials remain outside the browser.
- Search validates query length and filters results by the requested sport.

Provider coverage varies by sport, country, competition and subscription tier. Empty results are shown as unavailable rather than replaced with invented data.
"# ashkan-bet-sports-platform" 
