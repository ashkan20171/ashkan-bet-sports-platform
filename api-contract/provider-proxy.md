# TheSportsDB integration — Stage 4

## Backend endpoints
- `GET /api/health`
- `GET /api/sports/matches?date=today&sport=Soccer`
- `GET /api/sports/matches/{eventId}`
- `GET /api/sports/leagues?sport=Soccer&country=England`
- `GET /api/sports/teams?leagueId={leagueId}`

## Provider mapping
The Node.js proxy calls TheSportsDB V1 endpoints:
- `eventsday.php`
- `lookupevent.php`
- `search_all_leagues.php`
- `lookup_all_teams.php`

The proxy normalizes provider-specific field names to the frontend contract. The provider key is read from `.env` on the server only.

## Run locally
1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Run `npm run dev` (or `npm start`).
4. Open `http://localhost:3000`.

No third-party Node packages are required.

## Free-tier limitations
The free plan is suitable for testing schedules and basic event metadata. The provider documentation lists a 30 requests/minute general limit and endpoint-specific limits; the day schedule endpoint has a lower free-tier allowance. Live-score feed and shorter-interval score updates are premium features. The UI must not describe a fixture schedule response as a live score feed.

## Production checklist
- Replace the public demo key with an account key if your plan requires it.
- Restrict allowed origins and add request throttling at the proxy.
- Monitor upstream HTTP 429 responses.
- Keep provider responses cached according to the plan's rate limits.
- Add attribution according to the provider's current terms.


## Team profile

`GET /api/sports/teams/{teamId}` returns `{ "team": { "id", "name", "alternateName", "country", "league", "stadium", "description", "badge", "jersey", "website", "formedYear" } }`. Optional provider fields may be empty strings. Team IDs must be numeric.
