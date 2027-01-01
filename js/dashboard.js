
let performanceChart = null;
let analyticsChart = null;

function renderDashboard() {
    const data = window.CampusData;

    document.getElementById("totalCourses").textContent =
        data.courses.length;

    document.getElementById("totalAssignments").textContent =
        data.assignments.filter(a => a.status !== "Completed").length;

    const total = data.attendance.length;
    const present = data.attendance.filter(a => a.status === "Present").length;
    const rate = total ? Math.round((present / total) * 100) : 0;

    document.getElementById("attendanceRate").textContent = rate + "%";

    const credits = data.gpaRecords.reduce(
        (sum, item) => sum + Number(item.credits), 0
    );

    const points = data.gpaRecords.reduce(
        (sum, item) => sum + Number(item.credits) * Number(item.points), 0
    );

    const gpa = credits ? (points / credits).toFixed(2) : "0.00";

    document.getElementById("currentCGPA").textContent = gpa;

    document.getElementById("welcomeName").textContent =
        data.profile.name || "Student";

    const recentCourses = document.getElementById("recentCourses");

    recentCourses.innerHTML = data.courses.slice(0, 5).map(course => `
        <tr>
            <td>${course.name}</td>
            <td>${course.code}</td>
            <td>${course.credits}</td>
        </tr>
    `).join("") || `<tr><td colspan="3">No courses added yet.</td></tr>`;

    const overview = document.getElementById("assignmentOverview");

    overview.innerHTML = data.assignments.slice(0, 5).map(item => `
        <div class="overview-item">
            <div>
                <strong>${item.title}</strong>
                <small>${item.course}</small>
            </div>
            <span class="status ${item.status.toLowerCase().replace(" ", "-")}">${item.status}</span>
        </div>
    `).join("") || "<p>No assignments available.</p>";

    renderPerformanceChart();
}

function renderPerformanceChart() {
    const canvas = document.getElementById("performanceChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (performanceChart) {
        performanceChart.destroy();
        performanceChart = null;
    }

    const records = window.CampusData.gpaRecords;

    performanceChart = new Chart(canvas, {
        type: "line",
        data: {
            labels: records.length
                ? records.map(item => item.course)
                : ["No GPA records"],
            datasets: [{
                label: "Grade Points",
                data: records.length
                    ? records.map(item => item.points)
                    : [0],
                borderColor: "#2563eb",
                backgroundColor: "rgba(37, 99, 235, 0.12)",
                fill: true,
                tension: 0.35
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 4
                }
            }
        }
    });
}

function renderAnalyticsChart() {
    const canvas = document.getElementById("analyticsChart");

    if (!canvas || typeof Chart === "undefined") return;

    if (analyticsChart) {
        analyticsChart.destroy();
        analyticsChart = null;
    }

    const data = window.CampusData;

    const present = data.attendance.filter(
        a => a.status === "Present"
    ).length;

    const absent = data.attendance.filter(
        a => a.status === "Absent"
    ).length;

    analyticsChart = new Chart(canvas, {
        type: "doughnut",
        data: {
            labels: ["Present", "Absent"],
            datasets: [{
                data: [present, absent],
                backgroundColor: ["#2563eb", "#f59e0b"],
                borderWidth: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: "bottom" }
            }
        }
    });
}
