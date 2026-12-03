const studentGrid = document.getElementById("studentGrid");
const studentSelect = document.getElementById("studentSelect");
const alertTable = document.getElementById("alertTable");

let simulationRunning = false;
let alerts = [];
let confirmedCases = 0;

const students = Array.from({ length: 40 }, (_, i) => ({
  id: i + 1,
  status: "normal"
}));

// Create 40 student seats
function createSeats() {
  studentGrid.innerHTML = "";
  studentSelect.innerHTML = '<option value="">Select a seat</option>';

  students.forEach(student => {
    const seat = document.createElement("div");
    seat.className = "student-seat";
    seat.id = `seat-${student.id}`;

    seat.innerHTML = `
      <span>👨‍🎓</span>
      <strong>S-${String(student.id).padStart(2, "0")}</strong>
      <small>Normal</small>
    `;

    studentGrid.appendChild(seat);

    const option = document.createElement("option");
    option.value = student.id;
    option.textContent = `Student ${student.id} - Seat ${student.id}`;
    studentSelect.appendChild(option);
  });
}

// Update dashboard statistics
function updateStats() {
  document.getElementById("studentCount").textContent = students.length;

  document.getElementById("alertCount").textContent =
    alerts.length;

  document.getElementById("confirmedCount").textContent =
    confirmedCases;

  document.getElementById("alertTotal").textContent =
    `${alerts.length} Alerts`;
}

// Start simulation
document.getElementById("startBtn").addEventListener("click", () => {
  if (simulationRunning) return;

  simulationRunning = true;

  document.getElementById("monitorStatus").textContent = "Active";

  document.getElementById("sessionBadge").textContent =
    "SESSION ACTIVE";

  document.getElementById("startBtn").disabled = true;
  document.getElementById("stopBtn").disabled = false;

  showToast("Examination simulation started successfully.");
});

// Stop simulation
document.getElementById("stopBtn").addEventListener("click", () => {
  simulationRunning = false;

  document.getElementById("monitorStatus").textContent = "Stopped";

  document.getElementById("sessionBadge").textContent =
    "SESSION STOPPED";

  document.getElementById("startBtn").disabled = false;
  document.getElementById("stopBtn").disabled = true;

  showToast("Simulation stopped.");
});

// Generate suspicious activity
document.getElementById("detectBtn").addEventListener("click", () => {
  if (!simulationRunning) {
    showToast("Please start the simulation first.");
    return;
  }

  const studentId = Number(studentSelect.value);
  const activity = document.getElementById("activitySelect").value;

  if (!studentId) {
    showToast("Please select a student.");
    return;
  }

  const student = students.find(s => s.id === studentId);

  if (student.status !== "normal") {
    showToast("This student already has an active alert.");
    return;
  }

  student.status = "suspicious";

  const alert = {
    id: Date.now(),
    studentId,
    activity,
    time: new Date().toLocaleTimeString(),
    status: "Pending"
  };

  alerts.unshift(alert);

  updateSeat(student);
  renderAlerts();
  updateStats();

  showToast(`Suspicious activity detected for Student ${studentId}!`);
});

// Change student seat appearance
function updateSeat(student) {
  const seat = document.getElementById(`seat-${student.id}`);

  seat.className = "student-seat";

  if (student.status === "suspicious") {
    seat.classList.add("suspicious");
    seat.querySelector("small").textContent = "Suspicious";
  }

  if (student.status === "confirmed") {
    seat.classList.add("confirmed");
    seat.querySelector("small").textContent = "Confirmed";
  }
}

// Display alert history
function renderAlerts() {
  if (alerts.length === 0) {
    alertTable.innerHTML = `
      <tr>
        <td colspan="5" class="empty-state">
          No suspicious activities detected yet.
        </td>
      </tr>
    `;
    updateReviewOptions();
    return;
  }

  alertTable.innerHTML = alerts.map(alert => `
    <tr>
      <td>${alert.time}</td>
      <td>Student ${alert.studentId}</td>
      <td>${escapeHTML(alert.activity)}</td>
      <td>
        <span class="alert-status">${alert.status}</span>
      </td>
      <td>
        ${
          alert.status === "Pending"
          ? `<button class="confirm-btn"
              data-id="${alert.id}">
              Confirm Malpractice
            </button>`
          : "Case Confirmed"
        }
      </td>
    </tr>
  `).join("");
}

// Confirm malpractice
alertTable.addEventListener("click", event => {
  const button = event.target.closest(".confirm-btn");

  if (!button) return;

  const alertId = Number(button.dataset.id);
  const alert = alerts.find(a => a.id === alertId);

  if (!alert || alert.status !== "Pending") return;

  const proceed = confirm(
    `Confirm malpractice for Student ${alert.studentId}?`
  );

  if (!proceed) return;

  alert.status = "Confirmed";

  const student = students.find(s => s.id === alert.studentId);
  student.status = "confirmed";

  confirmedCases++;

  updateSeat(student);
  renderAlerts();
  updateStats();

  showToast("Malpractice case confirmed in this demo.");
});

// Basic HTML escaping for displayed activity text
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// Notification message
function showToast(message) {
  let toast = document.getElementById("examToast");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "examToast";

    Object.assign(toast.style, {
      position: "fixed",
      bottom: "25px",
      right: "25px",
      background: "#1879eb",
      color: "white",
      padding: "16px 22px",
      borderRadius: "9px",
      zIndex: "9999",
      boxShadow: "0 5px 25px #0008",
      maxWidth: "85%"
    });

    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toast.hideTimer);

  toast.hideTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 3000);
}

// Initialize dashboard
createSeats();
updateStats();
renderAlerts();
const reviewSelect = document.getElementById("reviewSelect");
const incidentDetails = document.getElementById("incidentDetails");

document.getElementById("loadReview").addEventListener("click", () => {
  const id = Number(reviewSelect.value);
  const incident = alerts.find(a => a.id === id);

  if (!incident) {
    showToast("Please select an incident.");
    return;
  }

  incidentDetails.innerHTML = `
    <h3>Incident #${incident.id}</h3>
    <p><strong>Student:</strong> Student ${incident.studentId}</p>
    <p><strong>Seat:</strong> ${incident.studentId}</p>
    <p><strong>Activity:</strong> ${escapeHTML(incident.activity)}</p>
    <p><strong>Time:</strong> ${escapeHTML(incident.time)}</p>
    <p><strong>Status:</strong> ${escapeHTML(incident.status)}</p>
    <p><strong>Review type:</strong> Demonstration incident</p>
  `;

  document.getElementById("observationText").value =
    incident.observation || "";
});

function updateReviewOptions() {
  const selected = reviewSelect.value;

  reviewSelect.innerHTML =
    '<option value="">Select incident to review</option>';

  alerts.forEach(alert => {
    const option = document.createElement("option");
    option.value = alert.id;
    option.textContent =
      `Incident ${alert.id} - Student ${alert.studentId}`;
    reviewSelect.appendChild(option);
  });

  reviewSelect.value = selected;
}

document.getElementById("loadReview").addEventListener("click", () => {
  updateReviewOptions();
});

document.getElementById("saveObservation").addEventListener("click", () => {
  const id = Number(reviewSelect.value);
  const incident = alerts.find(a => a.id === id);
  const observation = document.getElementById("observationText").value.trim();

  if (!incident) {
    showToast("Select an incident first.");
    return;
  }

  if (!observation) {
    showToast("Enter an observation first.");
    return;
  }

  incident.observation = observation;

  document.getElementById("observationStatus").textContent =
    "Observation saved for this session.";
});

const reviewVideo = document.getElementById("reviewVideo");
const reviewPlayer = document.getElementById("reviewPlayer");

let reviewVideoURL = null;

reviewVideo.addEventListener("change", () => {
  const file = reviewVideo.files[0];

  if (!file) return;

  if (reviewVideoURL) URL.revokeObjectURL(reviewVideoURL);

  reviewVideoURL = URL.createObjectURL(file);
  reviewPlayer.src = reviewVideoURL;
  reviewPlayer.hidden = false;
});