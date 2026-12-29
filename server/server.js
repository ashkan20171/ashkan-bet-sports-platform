/**
 * ASHKAN BET — TheSportsDB server-side proxy
 * Node.js 20+; no third-party runtime dependencies.
 *
 * The browser talks to this same-origin server. Provider keys remain server-side.
 * Free TheSportsDB data is schedule/fixture oriented; premium is required for
 * the provider's 2-minute live-score feed. Never label free fixture data as live.
 */
"use strict";

const http = require("node:http");
const https = require("node:https");
const { URL } = require("node:url");
const fs = require("node:fs");
const path = require("node:path");

loadEnv(path.join(__dirname, "..", ".env"));

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.THESPORTSDB_API_KEY || "123";
const CACHE_TTL_MS = Number(process.env.CACHE_TTL_MS || 60_000);
const UPSTREAM_TIMEOUT_MS = 10_000;
const cache = new Map();
const BASE = `https://www.thesportsdb.com/api/v1/json/${encodeURIComponent(API_KEY)}`;

function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match || process.env[match[1]] !== undefined) continue;
    process.env[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
}
function send(res, status, body) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff"
  });
  res.end(JSON.stringify(body));
}
function getCached(key) {
  const entry = cache.get(key);
  if (!entry || Date.now() - entry.at > CACHE_TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.data;
}
function setCached(key, data) {
  cache.set(key, { at: Date.now(), data });
  if (cache.size > 250) {
    const oldest = cache.keys().next().value;
    cache.delete(oldest);
  }
}
async function providerGet(endpoint, params = {}) {
  const url = new URL(`${BASE}/${endpoint}`);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }
  const response = await fetch(url, { signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS) });
  if (!response.ok) {
    const error = new Error(`Sports data provider returned ${response.status}`);
    error.status = response.status === 429 ? 503 : 502;
    throw error;
  }
  return response.json();
}
function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim() ? value.trim() : fallback;
}
function toScore(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
function normalizeEvent(event) {
  const providerStatus = safeText(event.strStatus).toLowerCase();
  const finished = /finished|ft|after extra time|after penalties|ended/.test(providerStatus);
  const live = /live|1st half|2nd half|half-time|halftime|extra time|penalties|in progress/.test(providerStatus);
  return {
    id: String(event.idEvent || ""),
    sport: safeText(event.strSport, "Sport"),
    league: safeText(event.strLeague, "Competition"),
    home: safeText(event.strHomeTeam, "Home"),
    away: safeText(event.strAwayTeam, "Away"),
    homeIcon: safeText(event.strHomeTeamBadge, "🏅"),
    awayIcon: safeText(event.strAwayTeamBadge, "🏅"),
    homeScore: toScore(event.intHomeScore),
    awayScore: toScore(event.intAwayScore),
    minute: safeText(event.strProgress, safeText(event.strTime, "")),
    status: finished ? "finished" : live ? "live" : "upcoming",
    date: safeText(event.dateEvent, ""),
    venue: safeText(event.strVenue, ""),
    providerStatus: safeText(event.strStatus, "")
  };
}
function todayUtc() {
  return new Date().toISOString().slice(0, 10);
}
function validDate(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}
async function routeApi(url, res) {
  const pathname = url.pathname;
  if (pathname === "/api/health") {
    return send(res, 200, { status: "ok", provider: "TheSportsDB", mode: "fixtures" });
  }
  if (pathname === "/api/sports/matches") {
    const date = url.searchParams.get("date") === "today" || !url.searchParams.has("date")
      ? todayUtc()
      : url.searchParams.get("date");
    if (!validDate(date)) return send(res, 400, { error: "date must use YYYY-MM-DD or today" });
    const sport = url.searchParams.get("sport") || "Soccer";
    const key = `matches:${date}:${sport}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("eventsday.php", { d: date, s: sport });
    const result = {
      provider: "TheSportsDB",
      dataMode: "fixtures",
      date,
      matches: (Array.isArray(payload.events) ? payload.events : []).map(normalizeEvent),
      notice: "Fixture schedule data. Live-score availability depends on the provider plan."
    };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname.startsWith("/api/sports/matches/")) {
    const id = pathname.split("/").pop();
    if (!/^\d+$/.test(id)) return send(res, 400, { error: "Invalid match id" });
    const key = `match:${id}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookupevent.php", { id });
    const event = Array.isArray(payload.events) ? payload.events[0] : null;
    if (!event) return send(res, 404, { error: "Match not found" });
    const result = { match: normalizeEvent(event) };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname === "/api/sports/search") {
    const query = (url.searchParams.get("q") || "").trim();
    if (query.length < 2 || query.length > 80) return send(res, 400, { error: "q must contain 2 to 80 characters" });
    const sport = safeText(url.searchParams.get("sport"), "Soccer");
    const key = `global-search:${sport}:${query.toLowerCase()}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const [teamPayload, playerPayload] = await Promise.all([
      providerGet("searchteams.php", { t: query }).catch(() => ({ teams: [] })),
      providerGet("searchplayers.php", { p: query }).catch(() => ({ player: [] }))
    ]);
    const teams = (Array.isArray(teamPayload.teams) ? teamPayload.teams : []).slice(0, 15).map(item => ({
      id: String(item.idTeam || ""), name: safeText(item.strTeam), sport: safeText(item.strSport),
      country: safeText(item.strCountry), league: safeText(item.strLeague), badge: safeText(item.strTeamBadge)
    })).filter(item => item.id && item.name && (!sport || item.sport.toLowerCase() === sport.toLowerCase()));
    const players = (Array.isArray(playerPayload.player) ? playerPayload.player : []).slice(0, 15).map(item => ({
      id: String(item.idPlayer || ""), name: safeText(item.strPlayer), sport: safeText(item.strSport),
      team: safeText(item.strTeam), position: safeText(item.strPosition), nationality: safeText(item.strNationality),
      thumb: safeText(item.strCutout, safeText(item.strThumb))
    })).filter(item => item.id && item.name && (!sport || item.sport.toLowerCase() === sport.toLowerCase()));
    const result = { query, sport, teams, players };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname === "/api/sports/standings") {
    const leagueId = url.searchParams.get("leagueId");
    const season = url.searchParams.get("season");
    if (!leagueId || !/^\d+$/.test(leagueId)) return send(res, 400, { error: "leagueId is required" });
    if (!season || !/^\d{4}(?:-\d{4})?$/.test(season)) return send(res, 400, { error: "season must be YYYY or YYYY-YYYY" });
    const key = `standings:${leagueId}:${season}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookuptable.php", { l: leagueId, s: season });
    const standings = (Array.isArray(payload.table) ? payload.table : []).map(row => ({
      rank: Number(row.intRank) || null,
      teamId: String(row.idTeam || ""),
      team: safeText(row.strTeam, "Team"),
      badge: safeText(row.strTeamBadge),
      played: Number(row.intPlayed) || 0,
      won: Number(row.intWin) || 0,
      drawn: Number(row.intDraw) || 0,
      lost: Number(row.intLoss) || 0,
      goalsFor: Number(row.intGoalsFor) || 0,
      goalsAgainst: Number(row.intGoalsAgainst) || 0,
      goalDifference: Number(row.intGoalDifference) || 0,
      points: Number(row.intPoints) || 0
    }));
    const result = { leagueId, season, standings };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname.startsWith("/api/sports/leagues/")) {
    const id = pathname.split("/").pop();
    if (!/^\d+$/.test(id)) return send(res, 400, { error: "Invalid league id" });
    const key = `league:${id}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookupleague.php", { id });
    const item = Array.isArray(payload.leagues) ? payload.leagues[0] : null;
    if (!item) return send(res, 404, { error: "League not found" });
    const result = { league: {
      id: String(item.idLeague || id), name: safeText(item.strLeague), sport: safeText(item.strSport),
      country: safeText(item.strCountry), badge: safeText(item.strBadge), banner: safeText(item.strBanner),
      description: safeText(item.strDescriptionEN), formedYear: safeText(item.intFormedYear),
      website: safeText(item.strWebsite), gender: safeText(item.strGender)
    }};
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname === "/api/sports/leagues") {
    const sport = url.searchParams.get("sport") || "Soccer";
    const country = url.searchParams.get("country") || "England";
    const key = `leagues:${sport}:${country}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("search_all_leagues.php", { s: sport, c: country });
    const result = {
      leagues: (Array.isArray(payload.countries) ? payload.countries : []).map(item => ({
        id: String(item.idLeague || ""),
        name: safeText(item.strLeague),
        sport: safeText(item.strSport, sport),
        country: safeText(item.strCountry, country),
        badge: safeText(item.strBadge)
      }))
    };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname.startsWith("/api/sports/teams/") && pathname.endsWith("/recent")) {
    const id = pathname.split("/")[4];
    if (!/^\d+$/.test(id || "")) return send(res, 400, { error: "Invalid team id" });
    const key = `team-recent:${id}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("eventslast.php", { id });
    const events = (Array.isArray(payload.results) ? payload.results : []).map(normalizeEvent);
    const result = { teamId: id, matches: events.slice(0, 10) };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname.startsWith("/api/sports/teams/")) {
    const id = pathname.split("/").pop();
    if (!/^\d+$/.test(id)) return send(res, 400, { error: "Invalid team id" });
    const key = `team:${id}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookupteam.php", { id });
    const item = Array.isArray(payload.teams) ? payload.teams[0] : null;
    if (!item) return send(res, 404, { error: "Team not found" });
    const result = { team: {
      id: String(item.idTeam || id), name: safeText(item.strTeam), alternateName: safeText(item.strTeamAlternate),
      country: safeText(item.strCountry), league: safeText(item.strLeague), stadium: safeText(item.strStadium),
      description: safeText(item.strDescriptionEN), badge: safeText(item.strTeamBadge), jersey: safeText(item.strTeamJersey),
      website: safeText(item.strWebsite), formedYear: safeText(item.intFormedYear)
    }};
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname === "/api/sports/players/search") {
    const query = (url.searchParams.get("q") || "").trim();
    if (query.length < 2 || query.length > 80) return send(res, 400, { error: "q must contain 2 to 80 characters" });
    const key = `players:search:${query.toLowerCase()}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("searchplayers.php", { p: query });
    const players = (Array.isArray(payload.player) ? payload.player : []).slice(0, 30).map(item => ({
      id: String(item.idPlayer || ""), name: safeText(item.strPlayer), team: safeText(item.strTeam),
      sport: safeText(item.strSport), position: safeText(item.strPosition), nationality: safeText(item.strNationality),
      thumb: safeText(item.strCutout, safeText(item.strThumb))
    }));
    const result = { players };
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname.startsWith("/api/sports/players/")) {
    const id = pathname.split("/").pop();
    if (!/^\d+$/.test(id)) return send(res, 400, { error: "Invalid player id" });
    const key = `player:${id}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookupplayer.php", { id });
    const item = Array.isArray(payload.players) ? payload.players[0] : null;
    if (!item) return send(res, 404, { error: "Player not found" });
    const result = { player: {
      id: String(item.idPlayer || id), name: safeText(item.strPlayer), team: safeText(item.strTeam),
      sport: safeText(item.strSport), position: safeText(item.strPosition), nationality: safeText(item.strNationality),
      dateBorn: safeText(item.dateBorn), birthLocation: safeText(item.strBirthLocation), height: safeText(item.strHeight),
      weight: safeText(item.strWeight), number: safeText(item.strNumber), description: safeText(item.strDescriptionEN),
      thumb: safeText(item.strCutout, safeText(item.strThumb)), banner: safeText(item.strBanner)
    }};
    setCached(key, result);
    return send(res, 200, result);
  }
  if (pathname === "/api/sports/teams") {
    const leagueId = url.searchParams.get("leagueId");
    if (!leagueId || !/^\d+$/.test(leagueId)) return send(res, 400, { error: "leagueId is required" });
    const key = `teams:${leagueId}`;
    const cached = getCached(key);
    if (cached) return send(res, 200, cached);
    const payload = await providerGet("lookup_all_teams.php", { id: leagueId });
    const result = {
      teams: (Array.isArray(payload.teams) ? payload.teams : []).map(team => ({
        id: String(team.idTeam || ""),
        name: safeText(team.strTeam),
        country: safeText(team.strCountry),
        badge: safeText(team.strTeamBadge)
      }))
    };
    setCached(key, result);
    return send(res, 200, result);
  }
  return send(res, 404, { error: "Endpoint not found" });
}
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method !== "GET") return send(res, 405, { error: "Method not allowed" });
  try {
    if (url.pathname.startsWith("/api/")) return await routeApi(url, res);
    if (url.pathname === "/" || url.pathname.startsWith("/")) {
      const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
      const filePath = path.resolve(__dirname, "..", `.${requested}`);
      const publicRoot = path.resolve(__dirname, "..");
      if (!filePath.startsWith(publicRoot + path.sep) && filePath !== publicRoot) {
        return send(res, 403, { error: "Forbidden" });
      }
      if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
        return send(res, 404, { error: "File not found" });
      }
      const types = { ".html":"text/html; charset=utf-8", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8", ".svg":"image/svg+xml" };
      res.writeHead(200, { "Content-Type": types[path.extname(filePath)] || "application/octet-stream", "X-Content-Type-Options":"nosniff" });
      return fs.createReadStream(filePath).pipe(res);
    }
  } catch (error) {
    console.error(error);
    const status = error.status || (error.name === "TimeoutError" ? 504 : 502);
    return send(res, status, { error: "Sports data service is temporarily unavailable" });
  }
});
server.listen(PORT, () => console.log(`ASHKAN BET server running at http://localhost:${PORT}`));
