
function mapDatabaseAssignment(row) {
    return {
        id: row.id,
        title: row.title || "",
        course: row.course_name || "",
        dueDate: row.due_date || "",
        priority: row.priority || "Medium",
        status: row.status || "Pending"
    };
}

function assignmentToDatabase(item, userId) {
    return {
        user_id: userId,
        title: item.title,
        course_name: item.course,
        due_date: item.dueDate,
        priority: item.priority,
        status: item.status
    };
}

async function loadAssignmentsFromSupabase() {
    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) return;

    const {data:rows,error} = await window.supabaseClient
        .from("assignments")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at");

    if (error) {
        showToast("Assignments loading failed: " + error.message);
        return;
    }

    window.CampusData.assignments = (rows || []).map(mapDatabaseAssignment);

    window.saveData();
    renderAssignments();
    renderDashboard();
}

function renderAssignments() {
    const list = document.getElementById("assignmentList");

    list.innerHTML = window.CampusData.assignments.map(item => `
        <tr>
            <td><strong>${item.title}</strong></td>
            <td>${item.course}</td>
            <td>${item.dueDate}</td>
            <td><span class="status ${item.status.toLowerCase().replace(" ", "-")}">${item.status}</span></td>
            <td>
                <button class="edit-btn" onclick="editAssignment('${item.id}')">Edit</button>
                <button class="delete-btn" onclick="deleteAssignment('${item.id}')">Delete</button>
            </td>
        </tr>
    `).join("") || `<tr><td colspan="5">No assignments added yet.</td></tr>`;
}

function openAssignmentForm(item = null) {
    const modal = document.getElementById("appModal");
    const courses = window.CampusData.courses;

    const courseOptions = courses.map(course =>
        `<option value="${course.name}" ${item && item.course === course.name ? "selected" : ""}>${course.name}</option>`
    ).join("");

    document.getElementById("modalTitle").textContent =
        item ? "Edit Assignment" : "Add Assignment";

    document.getElementById("modalBody").innerHTML = `
        <form id="assignmentForm" class="app-form">
            <label>Assignment Title</label>
            <input id="assignmentTitle" required value="${item ? item.title : ""}" placeholder="Enter assignment title">

            <label>Course</label>
            <select id="assignmentCourse" required>
                <option value="">Select Course</option>
                ${courseOptions}
            </select>

            <label>Due Date</label>
            <input id="assignmentDate" type="date" required value="${item ? item.dueDate : ""}">

            <label>Priority</label>
            <select id="assignmentPriority">
                <option value="Low" ${item?.priority === "Low" ? "selected" : ""}>Low</option>
                <option value="Medium" ${!item || item.priority === "Medium" ? "selected" : ""}>Medium</option>
                <option value="High" ${item?.priority === "High" ? "selected" : ""}>High</option>
            </select>

            <label>Status</label>
            <select id="assignmentStatus">
                <option value="Pending" ${!item || item.status === "Pending" ? "selected" : ""}>Pending</option>
                <option value="In Progress" ${item?.status === "In Progress" ? "selected" : ""}>In Progress</option>
                <option value="Completed" ${item?.status === "Completed" ? "selected" : ""}>Completed</option>
            </select>

            <button type="submit" class="primary-btn">
                ${item ? "Update Assignment" : "Save Assignment"}
            </button>
        </form>
    `;

    modal.classList.add("show");

    document.getElementById("assignmentForm").addEventListener("submit", async function(event) {
        event.preventDefault();

        const assignmentData = {
            title: document.getElementById("assignmentTitle").value.trim(),
            course: document.getElementById("assignmentCourse").value,
            dueDate: document.getElementById("assignmentDate").value,
            priority: document.getElementById("assignmentPriority").value,
            status: document.getElementById("assignmentStatus").value
        };

        if (!assignmentData.title || !assignmentData.course || !assignmentData.dueDate) {
            showToast("Please fill in all required fields.");
            return;
        }

        const {data:{user},error:authError} =
            await window.supabaseClient.auth.getUser();

        if (authError || !user) {
            showToast("Please login first.");
            return;
        }

        const payload = assignmentToDatabase(assignmentData, user.id);
        let result;

        if (item) {
            result = await window.supabaseClient
                .from("assignments")
                .update(payload)
                .eq("id", item.id)
                .eq("user_id", user.id)
                .select()
                .single();
        } else {
            result = await window.supabaseClient
                .from("assignments")
                .insert(payload)
                .select()
                .single();
        }

        if (result.error) {
            showToast("Assignment save failed: " + result.error.message);
            return;
        }

        const savedAssignment = mapDatabaseAssignment(result.data);

        if (item) {
            const index = window.CampusData.assignments.findIndex(
                a => String(a.id) === String(item.id)
            );
            if (index !== -1) window.CampusData.assignments[index] = savedAssignment;
        } else {
            window.CampusData.assignments.push(savedAssignment);
        }

        window.saveData();
        renderAssignments();
        renderDashboard();
        modal.classList.remove("show");
        showToast(item ? "Assignment updated!" : "Assignment added!");
    });
}

function editAssignment(id) {
    const item = window.CampusData.assignments.find(
        a => String(a.id) === String(id)
    );
    if (item) openAssignmentForm(item);
}

async function deleteAssignment(id) {
    if (!confirm("Are you sure you want to delete this assignment?")) return;

    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) {
        showToast("Please login first.");
        return;
    }

    const {error} = await window.supabaseClient
        .from("assignments")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        showToast("Assignment delete failed: " + error.message);
        return;
    }

    window.CampusData.assignments = window.CampusData.assignments.filter(
        a => String(a.id) !== String(id)
    );

    window.saveData();
    renderAssignments();
    renderDashboard();
    showToast("Assignment deleted successfully!");
}
