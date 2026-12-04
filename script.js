const STORAGE_KEY = "studentAssignmentTracker.assignments";

const form = document.getElementById("assignmentForm");
const titleInput = document.getElementById("title");
const subjectInput = document.getElementById("subject");
const dueDateInput = document.getElementById("dueDate");
const priorityInput = document.getElementById("priority");
const statusInput = document.getElementById("status");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const formHeading = document.getElementById("formHeading");
const formMessage = document.getElementById("formMessage");
const assignmentList = document.getElementById("assignmentList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

let assignments = loadAssignments();
let editingId = null;

function loadAssignments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Could not read saved assignments:", error);
    return [];
  }
}

function saveAssignments() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(assignments));
    return true;
  } catch (error) {
    console.error("Could not save assignments:", error);
    formMessage.textContent = "Could not save data in this browser. Check browser storage settings.";
    return false;
  }
}

function makeElement(tagName, className, text) {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(dateString) {
  if (!dateString) return "No deadline";
  const date = new Date(`${dateString}T00:00:00`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

function updateSummary() {
  document.getElementById("totalCount").textContent = assignments.length;
  document.getElementById("pendingCount").textContent =
    assignments.filter(item => item.status === "Pending").length;
  document.getElementById("progressCount").textContent =
    assignments.filter(item => item.status === "In Progress").length;
  document.getElementById("completedCount").textContent =
    assignments.filter(item => item.status === "Completed").length;
}

function createAssignmentCard(assignment) {
  const card = makeElement("article", "assignment-card");
  const top = makeElement("div", "card-top");
  const titleArea = makeElement("div");
  const title = makeElement("h3", "card-title", assignment.title);
  const subject = makeElement("p", "card-subject", assignment.subject);
  const statusClass = assignment.status.toLowerCase().replaceAll(" ", "-");
  const status = makeElement("span", `status-badge status-${statusClass}`, assignment.status);

  titleArea.append(title, subject);
  top.append(titleArea, status);

  const meta = makeElement("div", "card-meta");
  const today = new Date().toISOString().slice(0, 10);
  const isOverdue = assignment.dueDate < today && assignment.status !== "Completed";
  const due = makeElement("span", isOverdue ? "due-date overdue" : "due-date",
    `${isOverdue ? "Overdue • " : "Due • "}${formatDate(assignment.dueDate)}`);
  const priorityClass = assignment.priority.toLowerCase();
  const priority = makeElement("span", `priority-badge priority-${priorityClass}`,
    `${assignment.priority} priority`);
  meta.append(due, priority);

  const actions = makeElement("div", "card-actions");
  const editButton = makeElement("button", "small-button", "Edit");
  editButton.type = "button";
  editButton.addEventListener("click", () => startEditing(assignment.id));

  const deleteButton = makeElement("button", "small-button delete-button", "Delete");
  deleteButton.type = "button";
  deleteButton.addEventListener("click", () => deleteAssignment(assignment.id));

  actions.append(editButton, deleteButton);
  card.append(top, meta, actions);
  return card;
}

function renderAssignments() {
  assignmentList.replaceChildren();

  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedStatus = statusFilter.value;

  const visibleAssignments = assignments
    .filter(item => {
      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm) ||
        item.subject.toLowerCase().includes(searchTerm);
      const matchesStatus = selectedStatus === "All" || item.status === selectedStatus;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  visibleAssignments.forEach(item => assignmentList.append(createAssignmentCard(item)));

  document.getElementById("assignmentCount").textContent =
    `${visibleAssignments.length} ${visibleAssignments.length === 1 ? "item" : "items"}`;

  emptyState.hidden = visibleAssignments.length > 0;
  if (assignments.length > 0 && visibleAssignments.length === 0) {
    emptyState.querySelector("h3").textContent = "No matching assignments";
    emptyState.querySelector("p").textContent = "Try changing your search or status filter.";
  } else {
    emptyState.querySelector("h3").textContent = "No assignments yet";
    emptyState.querySelector("p").textContent = "Add your first assignment using the form.";
  }

  updateSummary();
}

function resetForm() {
  form.reset();
  editingId = null;
  formHeading.textContent = "Add an assignment";
  submitButton.textContent = "Save assignment";
  cancelEditButton.hidden = true;
  formMessage.textContent = "";
}

function startEditing(id) {
  const assignment = assignments.find(item => item.id === id);
  if (!assignment) return;

  editingId = id;
  titleInput.value = assignment.title;
  subjectInput.value = assignment.subject;
  dueDateInput.value = assignment.dueDate;
  priorityInput.value = assignment.priority;
  statusInput.value = assignment.status;

  formHeading.textContent = "Edit assignment";
  submitButton.textContent = "Update assignment";
  cancelEditButton.hidden = false;
  formMessage.textContent = "Editing an existing assignment.";
  titleInput.focus();
  document.querySelector(".form-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteAssignment(id) {
  const assignment = assignments.find(item => item.id === id);
  if (!assignment) return;

  const confirmed = window.confirm(`Delete "${assignment.title}"?`);
  if (!confirmed) return;

  assignments = assignments.filter(item => item.id !== id);
  saveAssignments();
  if (editingId === id) resetForm();
  renderAssignments();
}

form.addEventListener("submit", event => {
  event.preventDefault();

  const title = titleInput.value.trim();
  const subject = subjectInput.value.trim();
  const dueDate = dueDateInput.value;

  if (!title || !subject || !dueDate) {
    formMessage.textContent = "Please complete the title, subject and deadline.";
    return;
  }

  const assignmentData = {
    title,
    subject,
    dueDate,
    priority: priorityInput.value,
    status: statusInput.value
  };

  if (editingId) {
    assignments = assignments.map(item =>
      item.id === editingId ? { ...item, ...assignmentData } : item
    );
    formMessage.textContent = "Assignment updated successfully.";
  } else {
    const id = window.crypto?.randomUUID
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

    assignments.push({ id, ...assignmentData });
    formMessage.textContent = "Assignment added successfully.";
  }

  if (saveAssignments()) {
    resetForm();
    renderAssignments();
  }
});

cancelEditButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderAssignments);
statusFilter.addEventListener("change", renderAssignments);

document.getElementById("todayDate").textContent =
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date());

renderAssignments();
