
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

function navigateToPage(pageName) {
  document.querySelectorAll(".page").forEach(page => {
    page.classList.remove("active");
  });

  document.querySelectorAll("[data-page]").forEach(link => {
    link.classList.remove("active");
  });

  const targetPage = document.getElementById(pageName);
  if (targetPage) targetPage.classList.add("active");

  const activeLink = document.querySelector(`[data-page="${pageName}"]`);
  if (activeLink) activeLink.classList.add("active");

  const titles = {
    dashboard: "Dashboard",
    courses: "My Courses",
    assignments: "Assignments",
    attendance: "Attendance",
    cgpa: "GPA Calculator",
    analytics: "Analytics",
    profile: "My Profile",
    settings: "Settings"
  };

  document.getElementById("pageTitle").textContent = titles[pageName] || "CampusFlow";

  if (pageName === "analytics") renderAnalyticsChart();

  document.getElementById("sidebar").classList.remove("open");
}

function loadProfile() {
  const profile = window.CampusData.profile;

  document.getElementById("profileName").value = profile.name;
  document.getElementById("profileRoll").value = profile.roll;
  document.getElementById("profileDepartment").value = profile.department;
  document.getElementById("profileSemester").value = profile.semester;
}

function saveProfile() {
  window.CampusData.profile = {
    name: document.getElementById("profileName").value.trim(),
    roll: document.getElementById("profileRoll").value.trim(),
    department: document.getElementById("profileDepartment").value.trim(),
    semester: document.getElementById("profileSemester").value.trim()
  };

  if (!window.CampusData.profile.name) {
    showToast("Please enter your name.");
    return;
  }

  window.saveData();
  document.getElementById("welcomeName").textContent = window.CampusData.profile.name;
  showToast("Profile updated successfully!");
}

function initializeApp() {
  document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });

  document.querySelectorAll("[data-page]").forEach(link => {
    link.addEventListener("click", () => {
      navigateToPage(link.dataset.page);
    });
  });

  document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
  });

  document.getElementById("addCourseBtn").addEventListener("click", () => openCourseForm());
  document.getElementById("addAssignmentBtn").addEventListener("click", () => openAssignmentForm());
  document.getElementById("markAttendanceBtn").addEventListener("click", openAttendanceForm);
  document.getElementById("addGpaBtn").addEventListener("click", addGPA);
  document.getElementById("saveProfileBtn").addEventListener("click", saveProfile);

  document.getElementById("closeModal").addEventListener("click", () => {
    document.getElementById("appModal").classList.remove("show");
  });

  document.getElementById("appModal").addEventListener("click", event => {
    if (event.target.id === "appModal") {
      event.currentTarget.classList.remove("show");
    }
  });

  document.getElementById("resetDataBtn").addEventListener("click", () => {
    if (!confirm("Are you sure? All CampusFlow data will be reset.")) return;

    window.resetData();
    renderDashboard();
    renderCourses();
    renderAssignments();
    renderAttendance();
    renderCGPA();
    loadProfile();
    renderAnalyticsChart();
    showToast("CampusFlow data has been reset.");
  });

  renderDashboard();
  renderCourses();
  renderAssignments();
  renderAttendance();
  renderCGPA();
  loadProfile();
}

document.addEventListener("DOMContentLoaded", initializeApp);
