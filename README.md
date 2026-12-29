# ASHKAN BET — Sports Information & Analytics Platform

<p align="center">
  <strong>A modern, bilingual platform for discovering sports, exploring statistics, and following competitions.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Status-In%20Development-10b981" alt="Project Status" />
  <img src="https://img.shields.io/badge/Frontend-Vanilla%20JavaScript-f7df1e" alt="Frontend" />
  <img src="https://img.shields.io/badge/Backend-Node.js-339933" alt="Backend" />
  <img src="https://img.shields.io/badge/Runtime-Node.js%2020%2B-339933" alt="Runtime" />
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="License" />
</p>

## Overview

**ASHKAN BET** is a sports information and analytics platform designed to bring match information, competition data, team profiles, player information, and statistical insights together in one responsive interface.

The application focuses on sports discovery and data presentation. It is an informational platform — it does not provide betting, gambling, odds, wallets, deposits, or financial transactions.

## Key Features

- **Bilingual experience:** Persian and English interfaces with RTL/LTR layout support.
- **Sports discovery:** Explore football, basketball, tennis, volleyball, and other supported sports.
- **Match centre:** Browse match schedules, results, and available match information.
- **Team profiles:** Discover teams and explore their available information.
- **Player profiles:** Search for players and view profile information.
- **League analytics:** Explore league standings, team performance, and available statistics.
- **Team comparison:** Compare recent performance and available head-to-head information.
- **Unified search:** Discover teams and players through a central search experience.
- **Responsive UI:** Designed for desktop, tablet, and mobile screens.
- **Provider abstraction:** A dedicated service layer separates application logic from the sports data provider.
- **Backend proxy:** Node.js server routes requests and handles caching and provider communication.

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript |
| Backend | Node.js built-in HTTP server |
| Data provider | TheSportsDB |
| API communication | Fetch API / REST |
| Runtime | Node.js 20+ |
| Architecture | Lightweight client-server architecture |

## Architecture

```text
ASHKAN BET
│
├── Frontend
│   ├── HTML pages and application structure
│   ├── Responsive CSS
│   ├── UI and interaction logic
│   └── Sports service layer
│
├── Backend
│   ├── HTTP server
│   ├── Sports API routes
│   ├── Provider integration
│   ├── Response normalization
│   └── Caching and request handling
│
└── External Data
    └── TheSportsDB
```

## Getting Started

### Prerequisites

- Node.js 20 or later
- npm (included with Node.js)

### Installation

```bash
git clone https://github.com/YOUR_USERNAME/ashkan-bet-sports-platform.git
cd ashkan-bet-sports-platform
npm install
```

### Environment Configuration

Copy the example environment file:

```bash
cp .env.example .env
```

Review the configuration and set the appropriate provider options if required.

### Run the Application

```bash
npm start
```

Open the local address printed by the server in your browser.

> If the project scripts or environment configuration change in later releases, follow the current instructions in `package.json` and `.env.example`.

## API Overview

The backend exposes application endpoints for sports data, including:

| Endpoint | Description |
|---|---|
| `GET /api/health` | API health check |
| `GET /api/sports/matches` | Match information |
| `GET /api/sports/leagues` | League discovery |
| `GET /api/sports/teams` | Team discovery |
| `GET /api/sports/players/search` | Player search |
| `GET /api/sports/search` | Unified team and player search |
| `GET /api/sports/teams/:teamId/recent` | Recent team performance |

The exact query parameters and response formats are documented in the project source and API contract examples.

## Design Principles

- Clean and maintainable code
- Separation of concerns
- Responsive and accessible user interfaces
- Safe rendering of external data
- Graceful handling of unavailable provider data
- Clear API boundaries
- Consistent bilingual user experience

## Data Provider

Sports information is retrieved through **TheSportsDB**.

Provider availability, endpoint coverage, and rate limits may vary by subscription level. Features such as premium live-score feeds are not assumed to be available in the free tier.

## Project Scope

ASHKAN BET is strictly an informational sports platform.

It does not include:
- Betting or gambling functionality
- Betting odds or wagering recommendations
- Wallets or payment processing
- Deposits, withdrawals, or financial transactions

## Roadmap

- [x] Responsive bilingual foundation
- [x] Sports API integration
- [x] Backend proxy and caching
- [x] Team and league profiles
- [x] Player discovery and profiles
- [x] Team comparison and recent form
- [x] League analytics dashboard
- [x] Unified sports discovery
- [ ] Sports news and editorial content centre
- [ ] Further improvements to testing, accessibility, and performance

## Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a pull request with a clear description.

## License

This project is intended to be released under the MIT License. Add a `LICENSE` file before describing the repository as officially MIT-licensed.

---

<p align="center">
  <strong>ASHKAN BET</strong><br/>
  Sports Data. Insights. Discovery.
</p>
