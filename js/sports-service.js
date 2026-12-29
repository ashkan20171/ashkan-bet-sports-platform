/**
 * Browser-side client for ASHKAN BET's same-origin sports proxy.
 * No provider credentials are stored in the browser.
 */
(() => {
  "use strict";
  const BASE = window.ASHKAN_CONFIG?.apiBaseUrl || "/api/sports";
  async function get(path, params = {}, force = false) {
    const url = new URL(`${BASE}${path}`, window.location.origin);
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) url.searchParams.set(key, String(value));
    });
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      credentials: "same-origin",
      cache: force ? "no-store" : "default",
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(`Sports proxy error: ${response.status}`);
    return response.json();
  }
  window.AshkanSportsService = Object.freeze({
    searchAll: (query, sport = "Soccer") => get("/search", { q: query, sport }),
    getTodayMatches: (options = {}) => get("/matches", { date: "today", sport: "Soccer" }, options.force),
    getMatch: id => get(`/matches/${encodeURIComponent(id)}`),
    getLeagues: (sport = "Soccer", country = "England") => get("/leagues", { sport, country }),
    getTeams: leagueId => get("/teams", { leagueId }),
    getTeam: id => get(`/teams/${encodeURIComponent(id)}`),
    getTeamRecent: id => get(`/teams/${encodeURIComponent(id)}/recent`),
    searchPlayers: query => get("/players/search", { q: query }),
    getPlayer: id => get(`/players/${encodeURIComponent(id)}`),
    getLeague: id => get(`/leagues/${encodeURIComponent(id)}`),
    getStandings: (leagueId, season) => get("/standings", { leagueId, season }),
    getMatchesByDate: (date, sport = "Soccer") => get("/matches", { date, sport })
  });
})();