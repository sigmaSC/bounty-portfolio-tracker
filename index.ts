import { serve } from "bun";

const PORT = parseInt(process.env.PORT || "3000");
const API_BASE = process.env.API_BASE || "https://bounty.owockibot.xyz";

interface Bounty {
  id: number;
  title: string;
  reward: number;
  status: string;
  tags: string[];
  created_at: string;
  claimed_at?: string;
  completed_at?: string;
  claimed_by?: string;
  submitted_by?: string;
}

async function fetchBounties(): Promise<Bounty[]> {
  try {
    const res = await fetch(`${API_BASE}/bounties`);
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : data.bounties || [];
  } catch {
    return [];
  }
}

function filterByWallet(bounties: Bounty[], wallet: string): Bounty[] {
  if (!wallet) return bounties;
  const w = wallet.toLowerCase();
  return bounties.filter(
    (b) =>
      (b.claimed_by && b.claimed_by.toLowerCase() === w) ||
      (b.submitted_by && b.submitted_by.toLowerCase() === w)
  );
}

function dashboardHTML(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Bounty Portfolio Tracker</title>
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
<style>
  :root {
    --primary: #6C5CE7;
    --primary-light: #A29BFE;
    --secondary: #00B894;
    --bg: #0F0F1A;
    --card: #1A1A2E;
    --text: #E8E8F0;
    --text-muted: #9090A8;
    --border: #2A2A40;
    --green: #00B894;
    --yellow: #FDCB6E;
    --red: #E17055;
    --blue: #74B9FF;
  }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    padding: 20px;
  }
  .container { max-width: 1100px; margin: 0 auto; }

  header {
    text-align: center;
    padding: 30px 0 20px;
  }
  header h1 {
    font-size: 1.8rem;
    background: linear-gradient(135deg, var(--primary), var(--secondary));
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 8px;
  }
  header p { color: var(--text-muted); }

  .search-bar {
    display: flex;
    gap: 10px;
    max-width: 600px;
    margin: 20px auto 30px;
  }
  .search-bar input {
    flex: 1;
    padding: 12px 16px;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 10px;
    color: var(--text);
    font-size: 0.95rem;
    outline: none;
  }
  .search-bar input:focus { border-color: var(--primary); }
  .search-bar input::placeholder { color: var(--text-muted); }
  .search-bar button {
    padding: 12px 24px;
    background: var(--primary);
    color: white;
    border: none;
    border-radius: 10px;
    font-weight: 600;
    cursor: pointer;
    font-size: 0.95rem;
  }
  .search-bar button:hover { background: #5A4BD1; }

  .stats-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
  .stat-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px;
    text-align: center;
  }
  .stat-value {
    font-size: 2rem;
    font-weight: 700;
    margin-bottom: 4px;
  }
  .stat-value.green { color: var(--green); }
  .stat-value.purple { color: var(--primary-light); }
  .stat-value.yellow { color: var(--yellow); }
  .stat-value.blue { color: var(--blue); }
  .stat-label {
    font-size: 0.85rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  .charts-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    margin-bottom: 24px;
  }
  .chart-card {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    padding: 20px;
  }
  .chart-card.full-width {
    grid-column: 1 / -1;
  }
  .chart-card h3 {
    font-size: 1rem;
    margin-bottom: 16px;
    color: var(--text);
  }
  .chart-container {
    position: relative;
    width: 100%;
    height: 280px;
  }

  .bounties-table {
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 14px;
    overflow: hidden;
    margin-bottom: 24px;
  }
  .bounties-table h3 {
    padding: 16px 20px;
    border-bottom: 1px solid var(--border);
    font-size: 1rem;
  }
  table {
    width: 100%;
    border-collapse: collapse;
  }
  th {
    text-align: left;
    padding: 12px 16px;
    font-size: 0.8rem;
    color: var(--text-muted);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid var(--border);
  }
  td {
    padding: 12px 16px;
    border-bottom: 1px solid var(--border);
    font-size: 0.9rem;
  }
  tr:last-child td { border-bottom: none; }
  .badge {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 0.75rem;
    font-weight: 600;
  }
  .badge-open { background: rgba(0,184,148,0.15); color: var(--green); }
  .badge-claimed { background: rgba(253,203,110,0.15); color: var(--yellow); }
  .badge-completed { background: rgba(108,92,231,0.15); color: var(--primary-light); }
  .badge-pending { background: rgba(116,185,255,0.15); color: var(--blue); }

  .loading {
    text-align: center;
    padding: 60px 20px;
    color: var(--text-muted);
    font-size: 1.1rem;
  }
  .empty-state {
    text-align: center;
    padding: 60px 20px;
    color: var(--text-muted);
  }
  .empty-state h3 { color: var(--text); margin-bottom: 8px; }

  @media (max-width: 768px) {
    .charts-grid { grid-template-columns: 1fr; }
    .stats-row { grid-template-columns: 1fr 1fr; }
    header h1 { font-size: 1.4rem; }
    .search-bar { flex-direction: column; }
    table { font-size: 0.8rem; }
    th, td { padding: 8px 10px; }
  }
</style>
</head>
<body>
<div class="container">
  <header>
    <h1>Bounty Portfolio Tracker</h1>
    <p>Track bounty earnings and performance over time</p>
  </header>

  <div class="search-bar">
    <input type="text" id="walletInput" placeholder="Enter wallet address (or leave empty for all bounties)" />
    <button onclick="loadDashboard()">Track</button>
  </div>

  <div id="content">
    <div class="loading" id="loadingState">Enter a wallet address above or click Track to view all bounties</div>
  </div>
</div>

<script>
  // Read wallet from URL params
  const params = new URLSearchParams(window.location.search);
  const initialWallet = params.get('wallet') || '';
  document.getElementById('walletInput').value = initialWallet;

  let earningsChart, statusChart, monthlyChart;

  async function loadDashboard() {
    const wallet = document.getElementById('walletInput').value.trim();
    const content = document.getElementById('content');
    content.innerHTML = '<div class="loading">Loading bounty data...</div>';

    // Update URL
    const url = new URL(window.location);
    if (wallet) url.searchParams.set('wallet', wallet);
    else url.searchParams.delete('wallet');
    window.history.replaceState({}, '', url);

    try {
      const endpoint = wallet ? '/api/portfolio?wallet=' + encodeURIComponent(wallet) : '/api/portfolio';
      const res = await fetch(endpoint);
      const data = await res.json();

      if (data.bounties.length === 0) {
        content.innerHTML = '<div class="empty-state"><h3>No Bounties Found</h3><p>' +
          (wallet ? 'No bounties found for this wallet address.' : 'No bounties available.') +
          '</p></div>';
        return;
      }

      renderDashboard(data, content);
    } catch (err) {
      content.innerHTML = '<div class="empty-state"><h3>Error</h3><p>Failed to load data. Please try again.</p></div>';
    }
  }

  function renderDashboard(data, container) {
    const { bounties, stats } = data;

    container.innerHTML = \`
      <div class="stats-row">
        <div class="stat-card">
          <div class="stat-value green">$\${stats.totalEarnings.toLocaleString()}</div>
          <div class="stat-label">Total Earnings</div>
        </div>
        <div class="stat-card">
          <div class="stat-value purple">\${stats.completedCount}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-card">
          <div class="stat-value yellow">\${stats.pendingCount}</div>
          <div class="stat-label">Pending</div>
        </div>
        <div class="stat-card">
          <div class="stat-value blue">\${stats.avgReward}</div>
          <div class="stat-label">Avg Reward (USDC)</div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="chart-card full-width">
          <h3>Earnings Over Time</h3>
          <div class="chart-container"><canvas id="earningsChart"></canvas></div>
        </div>
        <div class="chart-card">
          <h3>Bounties by Status</h3>
          <div class="chart-container"><canvas id="statusChart"></canvas></div>
        </div>
        <div class="chart-card">
          <h3>Monthly Breakdown</h3>
          <div class="chart-container"><canvas id="monthlyChart"></canvas></div>
        </div>
      </div>

      <div class="bounties-table">
        <h3>All Bounties (\${bounties.length})</h3>
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Reward</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            \${bounties.map(b => \`
              <tr>
                <td>\${escapeHtml(b.title)}</td>
                <td>$\${b.reward}</td>
                <td><span class="badge badge-\${b.status}">\${b.status}</span></td>
                <td>\${new Date(b.created_at).toLocaleDateString()}</td>
              </tr>
            \`).join('')}
          </tbody>
        </table>
      </div>
    \`;

    renderCharts(data);
  }

  function renderCharts(data) {
    const { chartData } = data;

    // Earnings over time (line chart)
    const ctx1 = document.getElementById('earningsChart').getContext('2d');
    if (earningsChart) earningsChart.destroy();
    earningsChart = new Chart(ctx1, {
      type: 'line',
      data: {
        labels: chartData.earningsTimeline.labels,
        datasets: [{
          label: 'Cumulative Earnings (USDC)',
          data: chartData.earningsTimeline.values,
          borderColor: '#00B894',
          backgroundColor: 'rgba(0,184,148,0.1)',
          fill: true,
          tension: 0.3,
          pointBackgroundColor: '#00B894',
          pointBorderColor: '#00B894',
          pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#9090A8' } }
        },
        scales: {
          x: { ticks: { color: '#9090A8' }, grid: { color: '#2A2A40' } },
          y: { ticks: { color: '#9090A8', callback: v => '$' + v }, grid: { color: '#2A2A40' } }
        }
      }
    });

    // Status distribution (doughnut)
    const ctx2 = document.getElementById('statusChart').getContext('2d');
    if (statusChart) statusChart.destroy();
    statusChart = new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: chartData.statusDistribution.labels,
        datasets: [{
          data: chartData.statusDistribution.values,
          backgroundColor: ['#00B894', '#FDCB6E', '#6C5CE7', '#E17055', '#74B9FF'],
          borderColor: '#1A1A2E',
          borderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#9090A8', padding: 12 } }
        }
      }
    });

    // Monthly breakdown (bar chart)
    const ctx3 = document.getElementById('monthlyChart').getContext('2d');
    if (monthlyChart) monthlyChart.destroy();
    monthlyChart = new Chart(ctx3, {
      type: 'bar',
      data: {
        labels: chartData.monthlyBreakdown.labels,
        datasets: [
          {
            label: 'Bounties',
            data: chartData.monthlyBreakdown.counts,
            backgroundColor: 'rgba(108,92,231,0.6)',
            borderRadius: 6
          },
          {
            label: 'Earnings (USDC)',
            data: chartData.monthlyBreakdown.earnings,
            backgroundColor: 'rgba(0,184,148,0.6)',
            borderRadius: 6
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: '#9090A8' } }
        },
        scales: {
          x: { ticks: { color: '#9090A8' }, grid: { color: '#2A2A40' } },
          y: { ticks: { color: '#9090A8' }, grid: { color: '#2A2A40' } }
        }
      }
    });
  }

  function escapeHtml(s) {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  }

  // Auto-load if wallet in URL
  if (initialWallet) loadDashboard();
</script>
</body>
</html>`;
}

function buildChartData(bounties: Bounty[]) {
  // Earnings timeline
  const completed = bounties
    .filter((b) => b.status === "completed" || b.status === "done")
    .sort((a, b) => new Date(a.completed_at || a.created_at).getTime() - new Date(b.completed_at || b.created_at).getTime());

  let cumulative = 0;
  const earningsTimeline = {
    labels: completed.map((b) => new Date(b.completed_at || b.created_at).toLocaleDateString()),
    values: completed.map((b) => {
      cumulative += b.reward || 0;
      return cumulative;
    }),
  };

  // Status distribution
  const statusCounts: Record<string, number> = {};
  bounties.forEach((b) => {
    const s = b.status || "unknown";
    statusCounts[s] = (statusCounts[s] || 0) + 1;
  });
  const statusDistribution = {
    labels: Object.keys(statusCounts),
    values: Object.values(statusCounts),
  };

  // Monthly breakdown
  const monthly: Record<string, { count: number; earnings: number }> = {};
  bounties.forEach((b) => {
    const d = new Date(b.created_at);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!monthly[key]) monthly[key] = { count: 0, earnings: 0 };
    monthly[key].count++;
    if (b.status === "completed" || b.status === "done") {
      monthly[key].earnings += b.reward || 0;
    }
  });

  const sortedMonths = Object.keys(monthly).sort();
  const monthlyBreakdown = {
    labels: sortedMonths.map((m) => {
      const [y, mo] = m.split("-");
      return new Date(parseInt(y), parseInt(mo) - 1).toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      });
    }),
    counts: sortedMonths.map((m) => monthly[m].count),
    earnings: sortedMonths.map((m) => monthly[m].earnings),
  };

  return { earningsTimeline, statusDistribution, monthlyBreakdown };
}

serve({
  port: PORT,
  hostname: "0.0.0.0",
  async fetch(req) {
    const url = new URL(req.url);
    const headers = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET",
    };

    if (url.pathname === "/api/portfolio") {
      const wallet = url.searchParams.get("wallet") || "";
      const allBounties = await fetchBounties();
      const bounties = wallet ? filterByWallet(allBounties, wallet) : allBounties;

      const completedBounties = bounties.filter(
        (b) => b.status === "completed" || b.status === "done"
      );
      const pendingBounties = bounties.filter(
        (b) => b.status === "claimed" || b.status === "pending" || b.status === "submitted"
      );
      const totalEarnings = completedBounties.reduce((s, b) => s + (b.reward || 0), 0);
      const avgReward =
        completedBounties.length > 0
          ? Math.round(totalEarnings / completedBounties.length)
          : 0;

      const chartData = buildChartData(bounties);

      return new Response(
        JSON.stringify({
          wallet: wallet || "all",
          bounties: bounties.sort(
            (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          ),
          stats: {
            totalEarnings,
            completedCount: completedBounties.length,
            pendingCount: pendingBounties.length,
            totalCount: bounties.length,
            avgReward,
          },
          chartData,
        }),
        { headers: { ...headers, "Content-Type": "application/json" } }
      );
    }

    // Dashboard HTML
    return new Response(dashboardHTML(), {
      headers: { ...headers, "Content-Type": "text/html" },
    });
  },
});

console.log(`Bounty Portfolio Tracker running on http://localhost:${PORT}`);
console.log(`Dashboard: http://localhost:${PORT}`);
console.log(`API: http://localhost:${PORT}/api/portfolio?wallet=0x...`);
