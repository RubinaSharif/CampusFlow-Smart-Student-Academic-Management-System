
function renderAttendance() {
  const data = window.CampusData.attendance;
  const present = data.filter(item => item.status === "Present").length;
  const absent = data.filter(item => item.status === "Absent").length;
  const rate = data.length ? Math.round((present / data.length) * 100) : 0;

  document.getElementById("presentCount").textContent = present;
  document.getElementById("absentCount").textContent = absent;
  document.getElementById("attendancePageRate").textContent = rate + "%";

  const list = document.getElementById("attendanceList");

  list.innerHTML = data.slice().reverse().map(item => `
    <tr>
      <td>${item.date}</td>
      <td>${item.course}</td>
      <td><span class="status ${item.status.toLowerCase()}">${item.status}</span></td>
      <td><button class="delete-btn" onclick="deleteAttendance(${item.id})">Delete</button></td>
    </tr>
  `).join("") || `<tr><td colspan="4">No attendance records yet.</td></tr>`;
}

function openAttendanceForm() {
  const modal = document.getElementById("appModal");
  const courses = window.CampusData.courses;

  if (!courses.length) {
    showToast("Please add a course first.");
    return;
  }

  const courseOptions = courses.map(course =>
    `<option value="${course.name}">${course.name}</option>`
  ).join("");

  document.getElementById("modalTitle").textContent = "Mark Attendance";

  document.getElementById("modalBody").innerHTML = `
    <form id="attendanceForm" class="app-form">
      <label>Course</label>
      <select id="attendanceCourse" required>${courseOptions}</select>

      <label>Date</label>
      <input id="attendanceDate" type="date" required value="${new Date().toISOString().split("T")[0]}">

      <label>Attendance Status</label>
      <select id="attendanceStatus" required>
        <option value="Present">Present</option>
        <option value="Absent">Absent</option>
      </select>

      <button type="submit" class="primary-btn">Save Attendance</button>
    </form>
  `;

  modal.classList.add("show");

  document.getElementById("attendanceForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const course = document.getElementById("attendanceCourse").value;
    const date = document.getElementById("attendanceDate").value;

    const alreadyMarked = window.CampusData.attendance.some(
      item => item.course === course && item.date === date
    );

    if (alreadyMarked) {
      showToast("Attendance for this course and date already exists.");
      return;
    }

    window.CampusData.attendance.push({
      id: Date.now(),
      course,
      date,
      status: document.getElementById("attendanceStatus").value
    });

    window.saveData();
    renderAttendance();
    renderDashboard();
    renderAnalyticsChart();
    modal.classList.remove("show");
    showToast("Attendance saved successfully!");
  });
}

function deleteAttendance(id) {
  if (!confirm("Delete this attendance record?")) return;

  window.CampusData.attendance = window.CampusData.attendance.filter(item => item.id !== id);
  window.saveData();
  renderAttendance();
  renderDashboard();
  renderAnalyticsChart();
  showToast("Attendance record deleted.");
}
