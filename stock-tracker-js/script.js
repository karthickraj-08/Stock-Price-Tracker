let chart;
let symbol = '';
let intervalId;
async function getStockData(triggeredByInterval = false) {
  if (!triggeredByInterval) {
    symbol = document.getElementById("symbol").value.toUpperCase();
    if (intervalId) clearInterval(intervalId); // stop previous auto-refresh
    intervalId = setInterval(() => getStockData(true), 60000); // auto-refresh every 60s
  }

  const API_KEY = 'S3OKY8YB5YUNNFL3'; // Replace with your key
  const url = `https://www.alphavantage.co/query?function=TIME_SERIES_INTRADAY&symbol=${symbol}&interval=5min&apikey=${API_KEY}`;

  try {
    const res = await fetch(url);
    const data = await res.json();

    if (data["Time Series (5min)"]) {
      const timeSeries = data["Time Series (5min)"];
      const labels = Object.keys(timeSeries).slice(0, 10).reverse();
      const prices = labels.map(time => parseFloat(timeSeries[time]["1. open"]));
      const change = prices[prices.length - 1] - prices[0];
      const changePercent = ((change / prices[0]) * 100).toFixed(2);

      drawChart(labels, prices, symbol, change.toFixed(2), changePercent);
      document.getElementById("error").textContent = '';
    } else {
      document.getElementById("error").textContent = "Invalid symbol or API limit reached.";
    }
  } catch (err) {
    document.getElementById("error").textContent = "Error fetching stock data.";
  }
}
function drawChart(labels, data, symbol, change, changePercent) {
  const ctx = document.getElementById('stockChart').getContext('2d');
  if (chart) chart.destroy();

  chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: `${symbol} Price (USD)`,
        data: data,
        borderColor: change >= 0 ? 'green' : 'red',
        fill: false,
        tension: 0.2
      }]
    }
  });

  document.getElementById("change-info").innerText =
    `Change: ${change} USD (${changePercent}%)`;
}
