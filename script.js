/* =====================================================
   STUDENT ASSIGNMENT TRACKING AND DEADLINE MANAGEMENT
   SYSTEM
   Developed by:
   Ashish Polangi
   Ziauddin Mohammed
   Krishna Kumar Sah
   ===================================================== */

"use strict";

// 1. LOCAL STORAGE KEY

const STORAGE_KEY = "studentAssignmentTracker.assignments";


// 2. CONNECT HTML ELEMENTS

const form = document.getElementById("assignmentForm");

const titleInput = document.getElementById("title");

const subjectInput = document.getElementById("subject");

const dueDateInput = document.getElementById("dueDate");

const priorityInput = document.getElementById("priority");

const statusInput = document.getElementById("status");

const saveButton = document.getElementById("saveButton");

const assignmentList = document.getElementById("assignmentsList");

const searchInput = document.getElementById("searchInput");

const statusFilter = document.getElementById("filterStatus");

const currentDate = document.getElementById("currentDate");


// 3. APPLICATION VARIABLES

let assignments = loadAssignments();

let editingId = null;


// 4. CREATE FORM MESSAGE AREA

const formMessage = document.createElement("p");

formMessage.id = "formMessage";

formMessage.setAttribute("role", "status");

formMessage.setAttribute("aria-live", "polite");

formMessage.style.cssText =
    "margin-top:12px;font-size:13px;color:#2563eb";

form.appendChild(formMessage);


// 5. LOAD ASSIGNMENTS FROM LOCAL STORAGE

function loadAssignments() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {

        console.error(
            "Could not read saved assignments:",
            error
        );

        return [];
    }
}


// 6. SAVE ASSIGNMENTS TO LOCAL STORAGE

function saveAssignments() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(assignments)
        );

        return true;

    } catch (error) {

        console.error(
            "Could not save assignments:",
            error
        );

        showMessage(
            "Could not save data in this browser. Check browser storage settings.",
            true
        );

        return false;
    }
}


// 7. DISPLAY SUCCESS OR ERROR MESSAGE

function showMessage(message, isError = false) {

    formMessage.textContent = message;

    formMessage.style.color = isError
        ? "#b91c1c"
        : "#2563eb";
}


// 8. GET TODAY'S DATE

function getTodayString() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        today.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


// 9. FORMAT DEADLINE DATE

function formatDate(dateString) {

    if (!dateString) {
        return "No deadline";
    }

    const [year, month, day] =
        dateString.split("-").map(Number);

    const date = new Date(
        year,
        month - 1,
        day
    );

    return new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(date);
}


// 10. DISPLAY CURRENT DATE

function updateCurrentDate() {

    if (!currentDate) return;

    currentDate.textContent =
        new Intl.DateTimeFormat("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric"
        }).format(new Date());
}


// 11. UPDATE DASHBOARD STATISTICS

function updateSummary() {

    document.getElementById("totalCount").textContent =
        assignments.length;

    document.getElementById("pendingCount").textContent =
        assignments.filter(
            item => item.status === "Pending"
        ).length;

    document.getElementById("progressCount").textContent =
        assignments.filter(
            item => item.status === "In Progress"
        ).length;

    document.getElementById("completedCount").textContent =
        assignments.filter(
            item => item.status === "Completed"
        ).length;
}


// 12. CREATE HTML ELEMENTS

function makeElement(tag, className, text) {

    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}


// 13. CREATE ASSIGNMENT CARD

function createAssignmentCard(item) {

    const card = makeElement(
        "article",
        "assignment-item"
    );

    // Assignment title

    card.append(
        makeElement("h3", "", item.title)
    );

    // Subject

    card.append(
        makeElement(
            "p",
            "",
            `Subject: ${item.subject}`
        )
    );

    // Check overdue assignment

    const overdue =
        item.dueDate < getTodayString() &&
        item.status !== "Completed";

    const due = makeElement(
        "p",
        "",
        `${overdue ? "Overdue" : "Due"}: ${formatDate(item.dueDate)}`
    );

    if (overdue) {

        due.style.cssText =
            "color:#b91c1c;font-weight:600";
    }

    card.append(due);

    // Assignment status

    const statusClass =
        item.status.toLowerCase().replaceAll(" ", "-");

    card.append(
        makeElement(
            "span",
            `status ${statusClass}`,
            item.status
        )
    );

    // Assignment priority

    const priorityClass =
        item.priority.toLowerCase();

    card.append(
        makeElement(
            "span",
            `priority ${priorityClass}`,
            `${item.priority} priority`
        )
    );

    // Action buttons

    const actions = makeElement(
        "div",
        "card-actions"
    );

    // Edit button

    const editButton = makeElement(
        "button",
        "edit-button",
        "Edit"
    );

    editButton.type = "button";

    editButton.addEventListener("click", function () {

        startEditing(item.id);

    });

    // Delete button

    const deleteButton = makeElement(
        "button",
        "delete-button",
        "Delete"
    );

    deleteButton.type = "button";

    deleteButton.addEventListener("click", function () {

        deleteAssignment(item.id);

    });

    actions.append(
        editButton,
        deleteButton
    );

    card.append(actions);

    return card;
}


// 14. DISPLAY ASSIGNMENTS

function renderAssignments() {

    assignmentList.replaceChildren();

    const query =
        searchInput.value.trim().toLowerCase();

    const selectedStatus =
        statusFilter.value;

    // Search and filter assignments

    const visibleAssignments = assignments

        .filter(item => {

            const matchesSearch =
                item.title.toLowerCase().includes(query) ||
                item.subject.toLowerCase().includes(query);

            const matchesStatus =
                selectedStatus === "All" ||
                item.status === selectedStatus;

            return matchesSearch && matchesStatus;

        })

        // Sort by deadline

        .sort((a, b) =>
            a.dueDate.localeCompare(b.dueDate)
        );


    // Display matching assignments

    visibleAssignments.forEach(item => {

        assignmentList.appendChild(
            createAssignmentCard(item)
        );

    });


    // Display empty state

    if (visibleAssignments.length === 0) {

        const empty = makeElement(
            "div",
            "empty-state"
        );

        const heading = makeElement(
            "h3",
            "",
            assignments.length === 0
                ? "No assignments yet"
                : "No matching assignments"
        );

        const message = makeElement(
            "p",
            "",
            assignments.length === 0
                ? "Add your first assignment to start organising your coursework."
                : "Try changing your search or status filter."
        );

        empty.append(
            makeElement("div", "empty-icon", "▤"),
            heading,
            message
        );

        assignmentList.appendChild(empty);
    }

    // Refresh dashboard counts

    updateSummary();
}


// 15. RESET ASSIGNMENT FORM

function resetForm() {

    form.reset();

    editingId = null;

    saveButton.textContent =
        "+ Save Assignment";

    showMessage("");
}


// 16. EDIT EXISTING ASSIGNMENT

function startEditing(id) {

    const item = assignments.find(
        assignment => assignment.id === id
    );

    if (!item) return;

    editingId = id;

    titleInput.value = item.title;

    subjectInput.value = item.subject;

    dueDateInput.value = item.dueDate;

    priorityInput.value = item.priority;

    statusInput.value = item.status;

    saveButton.textContent =
        "Update Assignment";

    showMessage(
        "You are editing an existing assignment."
    );

    document.getElementById(
        "add-assignment"
    ).scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    titleInput.focus();
}


// 17. DELETE ASSIGNMENT

function deleteAssignment(id) {

    const item = assignments.find(
        assignment => assignment.id === id
    );

    if (!item) return;

    const confirmed = window.confirm(
        `Delete "${item.title}"?`
    );

    if (!confirmed) return;

    assignments = assignments.filter(
        assignment => assignment.id !== id
    );

    if (!saveAssignments()) return;

    if (editingId === id) {
        resetForm();
    }

    renderAssignments();

    showMessage(
        "Assignment deleted successfully."
    );
}


// 18. ADD AND UPDATE ASSIGNMENTS

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const title = titleInput.value.trim();

    const subject = subjectInput.value.trim();

    const dueDate = dueDateInput.value;


    // Validate input fields

    if (!title || !subject || !dueDate) {

        showMessage(
            "Please complete the title, subject and deadline.",
            true
        );

        return;
    }


    // Collect assignment information

    const assignmentData = {

        title: title,

        subject: subject,

        dueDate: dueDate,

        priority: priorityInput.value,

        status: statusInput.value

    };


    // Update existing assignment

    if (editingId) {

        assignments = assignments.map(item =>

            item.id === editingId
                ? { ...item, ...assignmentData }
                : item

        );

    }

    // Create new assignment

    else {

        const id =
            window.crypto && window.crypto.randomUUID
                ? window.crypto.randomUUID()
                : `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

        assignments.push({

            id: id,

            ...assignmentData

        });
    }


    // Save and refresh application

    const message = editingId
        ? "Assignment updated successfully."
        : "Assignment added successfully.";

    if (saveAssignments()) {

        resetForm();

        renderAssignments();

        showMessage(message);

    }

});


// 19. HANDLE CLEAR FORM BUTTON

form.addEventListener("reset", function() {

    editingId = null;

    saveButton.textContent =
        "+ Save Assignment";

    showMessage("");

});


// 20. SEARCH ASSIGNMENTS

searchInput.addEventListener(
    "input",
    renderAssignments
);


// 21. FILTER ASSIGNMENTS

statusFilter.addEventListener(
    "change",
    renderAssignments
);


// 22. INITIALISE APPLICATION

updateCurrentDate();

renderAssignments();

console.log(
    "Student Assignment Tracker loaded successfully."
);