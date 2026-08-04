let watchId = null;
let startTime = null;
let timerInterval = null;
let currentLat = null;
let currentLng = null;

// Page load hole saved history dekhabe
document.addEventListener("DOMContentLoaded", displayLogs);

function startTracking() {
  if ("geolocation" in navigator) {
    document.getElementById("startBtn").classList.add("hidden");
    document.getElementById("stopBtn").classList.remove("hidden");
    document.getElementById("statusText").innerText = "Tracking Location...";

    // GPS tracking start
    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        
        // Dynamic location check
        if (!startTime || getDistance(currentLat, currentLng, latitude, longitude) > 0.05) { 
          if (startTime) {
            saveLog(currentLat, currentLng, Date.now() - startTime);
          }
          currentLat = latitude.toFixed(4);
          currentLng = longitude.toFixed(4);
          startTime = Date.now();
        }

        document.getElementById("currentCoords").innerText = `Lat: ${currentLat} | Long: ${currentLng}`;
      },
      (error) => {
        alert("Error accessing location: " + error.message);
        stopTracking();
      },
      { enableHighAccuracy: true }
    );

    // Stopwatch UI start
    timerInterval = setInterval(updateTimer, 1000);
  } else {
    alert("Geolocation is not supported by your browser.");
  }
}

function stopTracking() {
  if (watchId !== null) navigator.geolocation.clearWatch(watchId);
  clearInterval(timerInterval);

  if (startTime && currentLat && currentLng) {
    saveLog(currentLat, currentLng, Date.now() - startTime);
  }

  // Reset UI
  document.getElementById("startBtn").classList.remove("hidden");
  document.getElementById("stopBtn").classList.add("hidden");
  document.getElementById("statusText").innerText = "Stopped";
  document.getElementById("timer").innerText = "00:00:00";
  startTime = null;
  watchId = null;
}

function updateTimer() {
  if (!startTime) return;
  const diffMs = Date.now() - startTime;
  const secs = Math.floor((diffMs / 1000) % 60).toString().padStart(2, '0');
  const mins = Math.floor((diffMs / (1000 * 60)) % 60).toString().padStart(2, '0');
  const hrs = Math.floor((diffMs / (1000 * 60 * 60))).toString().padStart(2, '0');
  document.getElementById("timer").innerText = `${hrs}:${mins}:${secs}`;
}

function saveLog(lat, lng, durationMs) {
  if (durationMs < 3000) return; // 3 sec-er kom hole save hobe na
  
  const logs = JSON.parse(localStorage.getItem("locationLogs") || "[]");
  const hrs = Math.floor((durationMs / (1000 * 60 * 60)));
  const mins = Math.floor((durationMs / (1000 * 60)) % 60);
  const secs = Math.floor((durationMs / 1000) % 60);
  
  const newLog = {
    location: `${lat}, ${lng}`,
    duration: `${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${secs}s`,
    date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ', ' + new Date().toLocaleDateString()
  };

  logs.unshift(newLog);
  localStorage.setItem("locationLogs", JSON.stringify(logs));
  displayLogs();
}

function displayLogs() {
  const logs = JSON.parse(localStorage.getItem("locationLogs") || "[]");
  const tableBody = document.getElementById("logTableBody");
  tableBody.innerHTML = "";

  if (logs.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="3" class="p-3 text-center text-gray-400">No logs saved yet.</td></tr>`;
    return;
  }

  logs.forEach(log => {
    const row = `
      <tr class="hover:bg-gray-50">
        <td class="p-3 font-medium text-gray-700">${log.location}</td>
        <td class="p-3 text-blue-600 font-semibold">${log.duration}</td>
        <td class="p-3 text-xs text-gray-400">${log.date}</td>
      </tr>
    `;
    tableBody.innerHTML += row;
  });
}

function clearHistory() {
  if (confirm("Are you sure you want to clear all history?")) {
    localStorage.removeItem("locationLogs");
    displayLogs();
  }
}

// Distance Calculation (Haversine Formula)
function getDistance(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1) return 0;
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}
