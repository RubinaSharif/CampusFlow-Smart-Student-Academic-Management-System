

function renderAssignments() {
  const list = document.getElementById("assignmentList");

  list.innerHTML = window.CampusData.assignments.map(item => `
    <tr>
      <td><strong>${item.title}</strong></td>
      <td>${item.course}</td>
      <td>${item.dueDate}</td>
      <td><span class="status ${item.status.toLowerCase().replace(" ", "-")}">${item.status}</span></td>
      <td>
        <button class="edit-btn" onclick="editAssignment(${item.id})">Edit</button>
        <button class="delete-btn" onclick="deleteAssignment(${item.id})">Delete</button>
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

  document.getElementById("modalTitle").textContent = item ? "Edit Assignment" : "Add Assignment";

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
        <option ${item && item.priority === "Low" ? "selected" : ""}>Low</option>
        <option ${!item || item.priority === "Medium" ? "selected" : ""}>Medium</option>
        <option ${item && item.priority === "High" ? "selected" : ""}>High</option>
      </select>

      <label>Status</label>
      <select id="assignmentStatus">
        <option ${!item || item.status === "Pending" ? "selected" : ""}>Pending</option>
        <option ${item && item.status === "In Progress" ? "selected" : ""}>In Progress</option>
        <option ${item && item.status === "Completed" ? "selected" : ""}>Completed</option>
      </select>

      <button type="submit" class="primary-btn">${item ? "Update Assignment" : "Save Assignment"}</button>
    </form>
  `;

  modal.classList.add("show");

  document.getElementById("assignmentForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const assignmentData = {
      title: document.getElementById("assignmentTitle").value.trim(),
      course: document.getElementById("assignmentCourse").value,
      dueDate: document.getElementById("assignmentDate").value,
      priority: document.getElementById("assignmentPriority").value,
      status: document.getElementById("assignmentStatus").value
    };

    if (item) {
      const index = window.CampusData.assignments.findIndex(a => a.id === item.id);
      if (index !== -1) window.CampusData.assignments[index] = { ...assignmentData, id: item.id };
    } else {
      assignmentData.id = Date.now();
      window.CampusData.assignments.push(assignmentData);
    }

    window.saveData();
    renderAssignments();
    renderDashboard();
    modal.classList.remove("show");
    showToast(item ? "Assignment updated!" : "Assignment added!");
  });
}

function editAssignment(id) {
  const item = window.CampusData.assignments.find(a => a.id === id);
  if (item) openAssignmentForm(item);
}

function deleteAssignment(id) {
  if (!confirm("Are you sure you want to delete this assignment?")) return;

  window.CampusData.assignments = window.CampusData.assignments.filter(a => a.id !== id);
  window.saveData();
  renderAssignments();
  renderDashboard();
  showToast("Assignment deleted successfully!");
}
