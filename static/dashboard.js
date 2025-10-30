async function fetchData() {
  try {
    const res = await fetch('/latest');
    const data = await res.json();

    document.getElementById('soundValue').innerText = data.sound;
    document.getElementById('gasValue').innerText = data.gas;
    document.getElementById('status').innerText = data.status;

    // Update charts dynamically
    updateCharts(data.sound, data.gas);
  } catch (err) {
    console.error("Error fetching latest:", err);
  }
}

async function loadEvents() {
  try {
    const res = await fetch('/events');
    const events = await res.json();
    const eventDiv = document.getElementById('events');
    eventDiv.innerHTML = '';

    if (events.length === 0) {
      eventDiv.innerHTML = "<p>No events yet...</p>";
      return;
    }

    events.slice().reverse().forEach(e => {
      const line = document.createElement('div');
      line.textContent = `${e.timestamp} → [Sound: ${e.sound}, Gas: ${e.gas}] - ${e.status}`;
      eventDiv.appendChild(line);
    });
  } catch (err) {
    console.error("Error loading events:", err);
  }
}

document.getElementById('downloadBtn').addEventListener('click', () => {
  window.location.href = '/download';
});

setInterval(() => {
  fetchData();
  loadEvents();
}, 2000);

fetchData();
loadEvents();

// ===== Chart Handling Section =====
let gunData = [];
let fireData = [];
let timeLabels = [];

function openModal(id) {
  document.getElementById(id).style.display = "block";
}

function closeModal(id) {
  document.getElementById(id).style.display = "none";
}

// Attach click events to open charts
document.querySelector(".gun-box").addEventListener("click", () => openModal("gunModal"));
document.querySelector(".fire-box").addEventListener("click", () => openModal("fireModal"));

// Initialize Charts
const gunCtx = document.getElementById("gunChart").getContext("2d");
const fireCtx = document.getElementById("fireChart").getContext("2d");

const gunChart = new Chart(gunCtx, {
  type: "line",
  data: {
    labels: timeLabels,
    datasets: [{
      label: "Gunshot Sound Level",
      data: gunData,
      borderColor: "red",
      fill: false,
      tension: 0.3
    }]
  },
  options: {
    scales: { y: { beginAtZero: true } },
    plugins: { legend: { labels: { color: "white" } } }
  }
});

const fireChart = new Chart(fireCtx, {
  type: "line",
  data: {
    labels: timeLabels,
    datasets: [{
      label: "Fire Gas Level",
      data: fireData,
      borderColor: "orange",
      fill: false,
      tension: 0.3
    }]
  },
  options: {
    scales: { y: { beginAtZero: true } },
    plugins: { legend: { labels: { color: "white" } } }
  }
});

// Update Charts in Real-time
function updateCharts(sound, gas) {
  const now = new Date().toLocaleTimeString();
  if (timeLabels.length > 10) {
    timeLabels.shift();
    gunData.shift();
    fireData.shift();
  }
  timeLabels.push(now);
  gunData.push(sound);
  fireData.push(gas);

  gunChart.update();
  fireChart.update();
}
