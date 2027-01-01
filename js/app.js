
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

    document.getElementById("pageTitle").textContent =
        titles[pageName] || "CampusFlow";

    if (pageName === "analytics") renderAnalyticsChart();

    document.getElementById("sidebar").classList.remove("open");
}

function loadProfile() {
    const profile = window.CampusData.profile;

    document.getElementById("profileName").value = profile.name || "";
    document.getElementById("profileRoll").value = profile.roll || "";
    document.getElementById("profileDepartment").value = profile.department || "";
    document.getElementById("profileSemester").value = profile.semester || "";
}

async function loadProfileFromSupabase(user) {
    const {data:profile,error} = await window.supabaseClient
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

    if (error) {
        showToast("Profile loading failed: " + error.message);
        return;
    }

    if (!profile) return;

    window.CampusData.profile = {
        name: profile.full_name || "",
        roll: profile.roll_number || "",
        department: profile.department || "",
        semester: profile.semester || ""
    };

    window.saveData();

    document.getElementById("profileName").value = profile.full_name || "";
    document.getElementById("profileRoll").value = profile.roll_number || "";
    document.getElementById("profileDepartment").value = profile.department || "";
    document.getElementById("profileSemester").value = profile.semester || "";

    document.getElementById("welcomeName").textContent =
        profile.full_name || "Student";

    document.getElementById("headerName").textContent =
        profile.full_name || "Student";

    document.getElementById("headerAvatar").textContent =
        (profile.full_name || "S").trim().charAt(0).toUpperCase();

    document.getElementById("welcomeSemester").textContent =
        profile.semester || "Semester";
}

async function saveProfile() {
    const profile = {
        name: document.getElementById("profileName").value.trim(),
        roll: document.getElementById("profileRoll").value.trim(),
        department: document.getElementById("profileDepartment").value.trim(),
        semester: document.getElementById("profileSemester").value.trim()
    };

    if (!profile.name) {
        showToast("Please enter your name.");
        return;
    }

    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) {
        showToast("Please login first.");
        return;
    }

    const {error} = await window.supabaseClient
        .from("profiles")
        .upsert({
            id: user.id,
            full_name: profile.name,
            roll_number: profile.roll,
            department: profile.department,
            semester: profile.semester
        }, {onConflict: "id"});

    if (error) {
        showToast("Profile save failed: " + error.message);
        return;
    }

    window.CampusData.profile = profile;
    window.saveData();

    document.getElementById("welcomeName").textContent = profile.name;
    document.getElementById("headerName").textContent = profile.name;

    document.getElementById("headerAvatar").textContent =
        profile.name.trim().charAt(0).toUpperCase();

    document.getElementById("welcomeSemester").textContent =
        profile.semester || "Semester";

    showToast("Profile saved successfully!");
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
        alert(
            "Reset Data is currently disabled to protect your saved cloud records. Please delete individual records if needed."
        );
    });

    renderDashboard();
    renderCourses();
    renderAssignments();
    renderAttendance();
    renderCGPA();
    loadProfile();
}

document.addEventListener("DOMContentLoaded", initializeApp);
