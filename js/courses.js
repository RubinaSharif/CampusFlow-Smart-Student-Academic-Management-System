
const classDays = ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];

function generateTimeOptions() {
    const times = [];
    for (let hour = 9; hour <= 21; hour++) {
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour % 12 || 12;
        times.push(`${displayHour}:00 ${period}`);
    }
    return times;
}

function timeToMinutes(time) {
    if (!time) return -1;
    const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return -1;
    let hour = Number(match[1]);
    const minute = Number(match[2]);
    const period = match[3].toUpperCase();
    if (period === "PM" && hour !== 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;
    return hour * 60 + minute;
}

function minutesToTime(minutes) {
    const hour24 = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const period = hour24 >= 12 ? "PM" : "AM";
    const hour12 = hour24 % 12 || 12;
    return `${hour12}:${String(minute).padStart(2,"0")} ${period}`;
}

function dbTimeToDisplay(time) {
    if (!time) return "";
    const parts = time.split(":");
    return minutesToTime(Number(parts[0]) * 60 + Number(parts[1]));
}

function displayTimeToDB(time) {
    const minutes = timeToMinutes(time);
    if (minutes < 0) return null;
    return `${String(Math.floor(minutes / 60)).padStart(2,"0")}:${String(minutes % 60).padStart(2,"0")}:00`;
}

function getCourseSchedule(course) {
    if (!course) return {day:"",startTime:"",endTime:""};
    const match = (course.timeSlot || "").match(
        /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday),?\s*(\d{1,2}:\d{2}\s*[AP]M)\s*-\s*(\d{1,2}:\d{2}\s*[AP]M)$/i
    );
    return {
        day: course.day || (match ? match[1] : ""),
        startTime: course.startTime || (match ? match[2] : ""),
        endTime: course.endTime || (match ? match[3] : "")
    };
}

function mapDatabaseCourse(row) {
    const startTime = dbTimeToDisplay(row.start_time);
    const endTime = dbTimeToDisplay(row.end_time);
    return {
        id: row.id,
        name: row.course_name || "",
        code: row.course_code || "",
        instructor: row.instructor || "",
        type: row.course_type || "Theory",
        credits: row.credits,
        day: row.class_day || "",
        startTime,
        endTime,
        timeSlot: `${row.class_day}, ${startTime} - ${endTime}`,
        roomNo: row.room || ""
    };
}

function courseToDatabase(course, userId) {
    return {
        user_id: userId,
        course_name: course.name,
        course_code: course.code,
        instructor: course.instructor,
        course_type: course.type,
        credits: course.credits,
        class_day: course.day,
        start_time: displayTimeToDB(course.startTime),
        end_time: displayTimeToDB(course.endTime),
        room: course.roomNo
    };
}

async function loadCoursesFromSupabase() {
    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) return;

    const {data:rows,error} = await window.supabaseClient
        .from("courses")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at");

    if (error) {
        showToast("Courses loading failed: " + error.message);
        return;
    }

    window.CampusData.courses = (rows || []).map(mapDatabaseCourse);

    window.saveData();
    renderCourses();
    renderDashboard();
}

function renderCourses() {
    const list = document.getElementById("courseList");
    const courses = window.CampusData.courses.filter(Boolean);

    list.innerHTML = courses.map(course => {
        const schedule = getCourseSchedule(course);
        return `
        <div class="course-card">
            <div class="course-card-header">
                <span class="course-icon">📘</span>
                <span class="course-code">${course.code || ""}</span>
            </div>
            <h3>${course.name || ""}</h3>
            <p><strong>Course Instructor:</strong> ${course.instructor || ""}</p>
            <p><strong>Course Type:</strong> ${course.type || "Theory"}</p>
            <p><strong>Class Day:</strong> ${schedule.day}</p>
            <p><strong>Class Time:</strong> ${schedule.startTime} - ${schedule.endTime}</p>
            <p><strong>Class Room No:</strong> ${course.roomNo || ""}</p>
            <div class="course-card-footer">
                <span>${course.credits} Credit Hours</span>
                <div class="course-actions">
                    <button class="edit-btn" onclick="editCourse('${course.id}')">Edit</button>
                    <button class="delete-btn" onclick="deleteCourse('${course.id}')">Delete</button>
                </div>
            </div>
        </div>`;
    }).join("") || "<p>No courses added yet.</p>";
}

function openCourseForm(course = null) {
    const modal = document.getElementById("appModal");
    const schedule = course ? getCourseSchedule(course) : {};
    const timeOptions = generateTimeOptions();

    document.getElementById("modalTitle").textContent =
        course ? "Edit Course" : "Add New Course";

    document.getElementById("modalBody").innerHTML = `
        <form id="courseForm" class="app-form">
            <label>Course Name</label>
            <input id="courseName" value="${course ? course.name || "" : ""}" placeholder="Enter course name">
            <label>Course Code</label>
            <input id="courseCode" value="${course ? course.code || "" : ""}" placeholder="Enter course code">
            <label>Course Instructor</label>
            <input id="courseInstructor" value="${course ? course.instructor || "" : ""}" placeholder="Enter instructor name">
            <label>Course Type</label>
            <select id="courseType">
                <option value="Theory" ${course?.type === "Theory" ? "selected" : ""}>Theory</option>
                <option value="Lab" ${course?.type === "Lab" ? "selected" : ""}>Lab</option>
            </select>
            <label>Credit Hours</label>
            <input id="courseCredits" type="number" min="1" max="6" value="${course ? course.credits : 2}">
            <label>Class Day</label>
            <select id="courseDay">
                <option value="">Select class day</option>
                ${classDays.map(day => `<option value="${day}" ${schedule.day === day ? "selected" : ""}>${day}</option>`).join("")}
            </select>
            <div class="time-row">
                <div>
                    <label>Class Start Time</label>
                    <select id="courseStartTime">
                        <option value="">Start Time</option>
                        ${timeOptions.map(time => `<option value="${time}" ${schedule.startTime === time ? "selected" : ""}>${time}</option>`).join("")}
                    </select>
                </div>
                <div>
                    <label>Class End Time</label>
                    <input id="courseEndTime" readonly value="${schedule.endTime || ""}" placeholder="Auto calculated">
                </div>
            </div>
            <label>Class Room No</label>
            <input id="courseRoomNo" value="${course ? course.roomNo || "" : ""}" placeholder="Enter classroom number">
            <button type="button" id="saveCourseBtn" class="primary-btn">
                ${course ? "Update Course" : "Save Course"}
            </button>
        </form>`;

    modal.classList.add("show");

    const startInput = document.getElementById("courseStartTime");
    const endInput = document.getElementById("courseEndTime");
    const creditsInput = document.getElementById("courseCredits");

    function updateEndTime() {
        const startMinutes = timeToMinutes(startInput.value);
        const credits = Number(creditsInput.value);

        if (startMinutes < 0 || !Number.isInteger(credits) || credits < 1 || credits > 6) {
            endInput.value = "";
            return;
        }

        const endMinutes = startMinutes + credits * 60;
        if (endMinutes > 21 * 60) {
            endInput.value = "";
            return;
        }
        endInput.value = minutesToTime(endMinutes);
    }

    startInput.addEventListener("change", updateEndTime);
    creditsInput.addEventListener("input", updateEndTime);
    if (schedule.startTime) updateEndTime();

    document.getElementById("saveCourseBtn").addEventListener("click", async function() {
        const courseName = document.getElementById("courseName").value.trim();
        const courseCode = document.getElementById("courseCode").value.trim();
        const instructor = document.getElementById("courseInstructor").value.trim();
        const type = document.getElementById("courseType").value;
        const credits = Number(creditsInput.value);
        const day = document.getElementById("courseDay").value;
        const startTime = startInput.value;
        const endTime = endInput.value;
        const roomNo = document.getElementById("courseRoomNo").value.trim();

        if (!courseName || !courseCode) {
            showToast("Please enter course name and course code.");
            return;
        }

        if (!Number.isInteger(credits) || credits < 1 || credits > 6) {
            showToast("Please enter credit hours between 1 and 6.");
            return;
        }

        const startMinutes = timeToMinutes(startTime);
        const endMinutes = timeToMinutes(endTime);

        if (!day || startMinutes < 0 || endMinutes <= startMinutes) {
            showToast("Please select a valid class day and start time.");
            return;
        }

        if (endMinutes > 21 * 60) {
            showToast("Class must finish by 9:00 PM.");
            return;
        }

        const duplicate = window.CampusData.courses.some(item => {
            if (!item || String(item.id) === String(course ? course.id : "")) {
                return false;
            }

            const sameName =
                String(item.name || "").trim().toLowerCase() === courseName.toLowerCase();

            const sameCode =
                String(item.code || "").trim().toLowerCase() === courseCode.toLowerCase();

            const sameType =
                String(item.type || "Theory").trim().toLowerCase() === type.toLowerCase();

            return (sameName || sameCode) && sameType;
        });

        if (duplicate) {
            showToast(`This ${type} course already exists! You cannot add it again.`);
            return;
        }

        const clash = window.CampusData.courses.find(item => {
            if (!item || (course && String(item.id) === String(course.id))) return false;
            const existing = getCourseSchedule(item);
            if (existing.day.toLowerCase() !== day.toLowerCase()) return false;
            const existingStart = timeToMinutes(existing.startTime);
            const existingEnd = timeToMinutes(existing.endTime);
            if (existingStart < 0 || existingEnd <= existingStart) return false;
            return startMinutes < existingEnd && endMinutes > existingStart;
        });

        if (clash) {
            const sameRoom = roomNo && clash.roomNo &&
                roomNo.toLowerCase() === clash.roomNo.trim().toLowerCase();
            showToast(sameRoom
                ? `Room clash! ${clash.name} already uses this room at this time.`
                : `Timing clash! ${clash.name} is already scheduled on ${day} at this time.`);
            return;
        }

        const courseData = {
            name: courseName, code: courseCode, instructor, type, credits,
            day, startTime, endTime,
            timeSlot: `${day}, ${startTime} - ${endTime}`,
            roomNo
        };

        const {data:{user},error:authError} =
            await window.supabaseClient.auth.getUser();

        if (authError || !user) {
            showToast("Please login first.");
            return;
        }

        const payload = courseToDatabase(courseData, user.id);
        let result;

        if (course) {
            result = await window.supabaseClient
                .from("courses")
                .update(payload)
                .eq("id", course.id)
                .eq("user_id", user.id)
                .select()
                .single();
        } else {
            result = await window.supabaseClient
                .from("courses")
                .insert(payload)
                .select()
                .single();
        }

        if (result.error) {
            showToast("Course save failed: " + result.error.message);
            return;
        }

        const savedCourse = mapDatabaseCourse(result.data);

        if (course) {
            const index = window.CampusData.courses.findIndex(
                item => item && String(item.id) === String(course.id)
            );
            if (index === -1) return;
            window.CampusData.courses[index] = savedCourse;
        } else {
            window.CampusData.courses.push(savedCourse);
        }

        window.saveData();
        renderCourses();
        renderDashboard();
        modal.classList.remove("show");
        showToast(course ? "Course updated successfully!" : "Course added successfully!");
    });
}

function editCourse(id) {
    const course = window.CampusData.courses.find(
        item => item && String(item.id) === String(id)
    );
    if (course) openCourseForm(course);
}

async function deleteCourse(id) {
    if (!confirm("Are you sure you want to delete this course?")) return;

    const {data:{user},error:authError} =
        await window.supabaseClient.auth.getUser();

    if (authError || !user) {
        showToast("Please login first.");
        return;
    }

    const {error} = await window.supabaseClient
        .from("courses")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);

    if (error) {
        showToast("Course delete failed: " + error.message);
        return;
    }

    window.CampusData.courses = window.CampusData.courses.filter(
        course => course && String(course.id) !== String(id)
    );

    window.saveData();
    renderCourses();
    renderDashboard();
    showToast("Course deleted successfully!");
}
