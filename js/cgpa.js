
function renderCGPA() {
  const records = window.CampusData.gpaRecords;
  const list = document.getElementById("gpaRecords");
  const courseSelect = document.getElementById("gpaCourse");
  const creditsInput = document.getElementById("gpaCredits");

  const selectedCourse = courseSelect.value;

  const addedCourses = records.map(item => item.course);

  const availableCourses = window.CampusData.courses.filter(
    course => !addedCourses.includes(course.name)
  );

  courseSelect.innerHTML = `
    <option value="">Select a course</option>
    ${availableCourses.map(course => `
      <option value="${course.name}">${course.name}</option>
    `).join("")}
  `;

  if (availableCourses.some(course => course.name === selectedCourse)) {
    courseSelect.value = selectedCourse;
  }

  if (!courseSelect.value) {
    creditsInput.value = "";
  }

  const totalCredits = records.reduce(
    (sum, item) => sum + Number(item.credits), 0
  );

  const totalPoints = records.reduce(
    (sum, item) => sum + Number(item.credits) * Number(item.points), 0
  );

  const gpa = totalCredits > 0
    ? (totalPoints / totalCredits).toFixed(2)
    : "0.00";

  document.getElementById("semesterGPA").textContent = gpa;

  list.innerHTML = records.map(item => `
    <div class="gpa-record">
      <span>${item.course}</span>
      <span>${item.credits} Credits</span>
      <span>${Number(item.points).toFixed(2)} Points</span>
      <button class="delete-btn" onclick="deleteGPA(${item.id})">Delete</button>
    </div>
  `).join("") || "<p>No GPA records added yet.</p>";

  courseSelect.onchange = function() {
    const selected = window.CampusData.courses.find(
      course => course.name === this.value
    );

    creditsInput.value = selected ? selected.credits : "";
  };
}

function addGPA() {
  const course = document.getElementById("gpaCourse").value;
  const creditsInput = document.getElementById("gpaCredits").value;
  const pointsInput = document.getElementById("gpaPoints").value;

  const selected = window.CampusData.courses.find(
    item => item.name === course
  );

  const credits = Number(creditsInput);
  const points = Number(pointsInput);

  if (
    !selected ||
    creditsInput === "" ||
    credits !== Number(selected.credits) ||
    pointsInput === "" ||
    !Number.isFinite(points) ||
    points < 0 ||
    points > 4
  ) {
    showToast("Select a valid course and enter grade points between 0 and 4.");
    return;
  }

  const alreadyAdded = window.CampusData.gpaRecords.some(
    item => item.course === course
  );

  if (alreadyAdded) {
    showToast("This course result has already been added!");
    return;
  }

  window.CampusData.gpaRecords.push({
    id: Date.now(),
    course,
    credits,
    points
  });

  window.saveData();
  renderCGPA();
  renderDashboard();

  document.getElementById("gpaCourse").value = "";
  document.getElementById("gpaCredits").value = "";
  document.getElementById("gpaPoints").value = "";

  showToast("GPA record added successfully!");
}

function deleteGPA(id) {
  if (!confirm("Delete this GPA record?")) return;

  window.CampusData.gpaRecords =
    window.CampusData.gpaRecords.filter(item => item.id !== id);

  window.saveData();
  renderCGPA();
  renderDashboard();

  showToast("GPA record deleted. Course is available again!");
}
