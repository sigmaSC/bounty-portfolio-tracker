# Bounty Portfolio Tracker

Dashboard with **wallet-based tracking**, **earnings history chart**, **pending vs completed breakdown**, and **responsive design**. Ready to **deploy to Vercel or similar** platforms.

## Features

- **Wallet-based tracking** — enter any wallet address via URL param or search bar to view their portfolio
- **Earnings history chart** — cumulative USDC earnings over time as an interactive Chart.js line chart
- **Pending vs completed breakdown** — doughnut chart showing distribution of open, claimed, submitted, and completed bounties
- **Responsive design** — works on desktop, tablet, and mobile with adaptive layout
- **Deploy to Vercel or similar** — self-contained Bun server, deployable to Vercel, Railway, Fly.io, or Render
- **Monthly breakdown** — bar chart showing bounty count and earnings per month
- **Bounty table** with title, reward, status, and date
- **JSON API** — `/api/portfolio?wallet=0x...` endpoint for programmatic access

## Quick Start

```bash
# Install Bun if needed
curl -fsSL https://bun.sh/install | bash

# Install dependencies
bun install

# Start the server
bun run start
```

Open `http://localhost:3000` in your browser.

## Usage

### Via URL Parameter

```
http://localhost:3000?wallet=0xYourWalletAddress
```

### Via Search Bar

Enter a wallet address in the search bar and click "Track".

### View All Bounties

Leave the wallet field empty and click "Track" to see all bounties.

## API

### GET /api/portfolio

Returns portfolio data for a wallet address.

```bash
# All bounties
curl http://localhost:3000/api/portfolio

# Specific wallet
curl http://localhost:3000/api/portfolio?wallet=0xABC123
```

**Response:**
```json
{
  "wallet": "0xABC123",
  "bounties": [...],
  "stats": {
    "totalEarnings": 450,
    "completedCount": 12,
    "pendingCount": 2,
    "totalCount": 14,
    "avgReward": 37
  },
  "chartData": {
    "earningsTimeline": { "labels": [...], "values": [...] },
    "statusDistribution": { "labels": [...], "values": [...] },
    "monthlyBreakdown": { "labels": [...], "counts": [...], "earnings": [...] }
  }
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `API_BASE` | `https://bounty.owockibot.xyz/api` | Bounty board API base URL |

## Charts

| Chart | Type | Shows |
|-------|------|-------|
| Earnings Over Time | Line | Cumulative USDC earned per completed bounty |
| Bounties by Status | Doughnut | Distribution of open, claimed, completed, etc. |
| Monthly Breakdown | Bar | Bounty count and earnings per month |

## Tech Stack

- **Runtime**: Bun
- **Charts**: Chart.js v4 (loaded from CDN)
- **Styling**: Custom CSS with dark theme
- **Data**: Fetches from AI Bounty Board API

## License

MIT
