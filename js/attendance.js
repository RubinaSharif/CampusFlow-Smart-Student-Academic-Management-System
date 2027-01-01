
function mapDatabaseAttendance(row) {
    return {
        id: row.id,
        course: row.course_name || "",
        date: row.attendance_date || "",
        status: row.status || "Present"
    };
}

function attendanceToDatabase(item, userId) {
    return {
        user_id: userId,
        course_name: item.course,
        attendance_date: item.date,
        status: item.status
    };
}

async function loadAttendanceFromSupabase() {
    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) return;

    const {data:rows,error} = await window.supabaseClient
        .from("attendance")
        .select("*")
        .eq("user_id", user.id)
        .order("attendance_date");

    if (error) {
        showToast("Attendance loading failed: " + error.message);
        return;
    }

    window.CampusData.attendance = (rows || []).map(mapDatabaseAttendance);

    window.saveData();
    renderAttendance();
    renderDashboard();
    renderAnalyticsChart();
}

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
            <td>
                <button class="delete-btn" onclick="deleteAttendance('${item.id}')">Delete</button>
            </td>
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

    document.getElementById("attendanceForm").addEventListener("submit", async function(event) {
        event.preventDefault();

        const attendanceData = {
            course: document.getElementById("attendanceCourse").value,
            date: document.getElementById("attendanceDate").value,
            status: document.getElementById("attendanceStatus").value
        };

        const alreadyMarked = window.CampusData.attendance.some(
            item => item.course === attendanceData.course &&
                    item.date === attendanceData.date
        );

        if (alreadyMarked) {
            showToast("Attendance for this course and date already exists.");
            return;
        }

        const {data:{user},error:authError} =
            await window.supabaseClient.auth.getUser();

        if (authError || !user) {
            showToast("Please login first.");
            return;
        }

        const {data,error} = await window.supabaseClient
            .from("attendance")
            .insert(attendanceToDatabase(attendanceData, user.id))
            .select()
            .single();

        if (error) {
            showToast("Attendance save failed: " + error.message);
            return;
        }

        window.CampusData.attendance.push(mapDatabaseAttendance(data));

        window.saveData();
        renderAttendance();
        renderDashboard();
        renderAnalyticsChart();
        modal.classList.remove("show");
        showToast("Attendance saved successfully!");
    });
}

async function deleteAttendance(id) {
    if (!confirm("Delete this attendance record?")) return;

    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) {
        showToast("Please login first.");
        return;
    }

    const {error} = await window.supabaseClient
        .from("attendance")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        showToast("Attendance delete failed: " + error.message);
        return;
    }

    window.CampusData.attendance = window.CampusData.attendance.filter(
        item => String(item.id) !== String(id)
    );

    window.saveData();
    renderAttendance();
    renderDashboard();
    renderAnalyticsChart();
    showToast("Attendance record deleted.");
}
