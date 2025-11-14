const API = "/api/students";

const studentForm = document.getElementById("studentForm");
const messageEl = document.getElementById("formMessage");
const studentsTableBody = document.getElementById("studentsTableBody");
const refreshBtn = document.getElementById("refreshBtn");
const formTitle = document.getElementById("formTitle");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

let editId = null;

// Format date
function formatDate(date) {
  return new Date(date).toLocaleString("en-IN");
}

// Load all students
async function loadStudents() {
  try {
    const res = await fetch(API);
    const students = await res.json();
    renderStudents(students);
  } catch (err) {
    console.error("Error loading students:", err);
    studentsTableBody.innerHTML =
      '<tr><td colspan="7">Failed to load students</td></tr>';
  }
}

// Render table rows
function renderStudents(students) {
  studentsTableBody.innerHTML = "";

  if (!students || students.length === 0) {
    studentsTableBody.innerHTML =
      '<tr><td colspan="7">No students found</td></tr>';
    return;
  }

  students.forEach((student, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${index + 1}</td>
      <td>${student.name}</td>
      <td>${student.email}</td>
      <td>${student.course}</td>
      <td>${student.phone}</td>
      <td>${formatDate(student.createdAt)}</td>
      <td>
        <button class="btn edit" onclick="editStudent('${student._id}')">Edit</button>
        <button class="btn danger" onclick="deleteStudent('${student._id}')">Delete</button>
      </td>
    `;
    studentsTableBody.appendChild(tr);
  });
}

// Start Editing a student
async function editStudent(id) {
  try {
    const res = await fetch(API);
    const students = await res.json();
    const student = students.find((s) => s._id === id);

    if (!student) {
      alert("Student not found");
      return;
    }

    document.getElementById("name").value = student.name;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;
    document.getElementById("phone").value = student.phone;

    formTitle.textContent = "Edit Student";
    submitBtn.textContent = "Update Student";
    cancelEditBtn.classList.remove("hidden");
    editId = id;
    messageEl.textContent = "";
    messageEl.className = "message";
  } catch (err) {
    console.error("Error starting edit:", err);
  }
}

// Make editStudent globally accessible (for inline onclick)
window.editStudent = editStudent;

// Cancel Edit
cancelEditBtn.addEventListener("click", () => {
  resetForm();
});

function resetForm() {
  studentForm.reset();
  editId = null;
  formTitle.textContent = "Add Student";
  submitBtn.textContent = "Add Student";
  cancelEditBtn.classList.add("hidden");
  messageEl.textContent = "";
  messageEl.className = "message";
}

// Delete a student
async function deleteStudent(id) {
  if (!confirm("Are you sure you want to delete this student?")) return;

  try {
    const res = await fetch(`${API}/${id}`, { method: "DELETE" });
    const data = await res.json();

    if (!res.ok) {
      alert(data.message || "Failed to delete student");
      return;
    }

    loadStudents();
  } catch (err) {
    console.error("Error deleting student:", err);
  }
}

// Make deleteStudent globally accessible
window.deleteStudent = deleteStudent;

// Add / Update submit handler
studentForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const courseInput = document.getElementById("course");
  const phoneInput = document.getElementById("phone");

  const student = {
    name: nameInput.value.trim(),
    email: emailInput.value.trim(),
    course: courseInput.value.trim(),
    phone: phoneInput.value.trim(),
  };

  // Simple frontend validation
  if (!student.name || !student.email || !student.course || !student.phone) {
    messageEl.textContent = "All fields are required!";
    messageEl.className = "message error";
    return;
  }

  const url = editId ? `${API}/${editId}` : API;
  const method = editId ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(student),
    });

    const data = await res.json();

    if (!res.ok) {
      messageEl.textContent = data.message || "Something went wrong";
      messageEl.className = "message error";
      return;
    }

    messageEl.textContent = editId
      ? "Student updated successfully!"
      : "Student added successfully!";
    messageEl.className = "message success";

    resetForm();
    loadStudents();
  } catch (err) {
    console.error("Error submitting form:", err);
    messageEl.textContent = "Failed to submit. Please try again.";
    messageEl.className = "message error";
  }
});

// Refresh button click
refreshBtn.addEventListener("click", loadStudents);

// Initial load
loadStudents();
