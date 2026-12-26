
// Get all task cards
const taskCards = document.querySelectorAll(".task-card");

// Store tasks in an array
let tasks = [];

taskCards.forEach(card => {
    tasks.push({
        id: Number(card.dataset.id),
        title: card.querySelector(".task-title").textContent,
        priority: card.querySelector(".priority").textContent.toLowerCase(),
        date: card.querySelector("time").textContent,
        status: card.closest(".column").dataset.status
    });
});

// Get HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");

let nextId = 7;

// Render all tasks
function render() {

    const todoList = document.getElementById("todoList");
    const progressList = document.getElementById("progressList");
    const doneList = document.getElementById("doneList");

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    doneList.innerHTML = "";

    tasks.forEach(task => {

        const card = document.createElement("article");
        card.className = "task-card";
        card.dataset.id = task.id;

        card.innerHTML = `
            <h4 class="task-title">${escapeHTML(task.title)}</h4>

            <div class="task-meta">
                <span class="priority priority-${task.priority}">
                    ${task.priority}
                </span>
                <time>${escapeHTML(task.date)}</time>
            </div>

            <div class="task-actions">
                <button class="move-task" data-id="${task.id}">
                    Move →
                </button>

                <button class="delete" data-id="${task.id}">
                    Delete
                </button>
            </div>
        `;

        if (task.status === "todo") {
            todoList.appendChild(card);
        }
        else if (task.status === "in-progress") {
            progressList.appendChild(card);
        }
        else if (task.status === "done") {
            doneList.appendChild(card);
        }
    });

    // Update statistics
    const todo = tasks.filter(t => t.status === "todo").length;
    const progress = tasks.filter(t => t.status === "in-progress").length;
    const done = tasks.filter(t => t.status === "done").length;

    document.getElementById("totalCount").textContent = tasks.length;
    document.getElementById("todoCount").textContent = todo;
    document.getElementById("progressCount").textContent = progress;
    document.getElementById("doneCount").textContent = done;

    document.getElementById("todoHeading").textContent = `(${todo})`;
    document.getElementById("progressHeading").textContent = `(${progress})`;
    document.getElementById("doneHeading").textContent = `(${done})`;
}

// Prevent HTML injection in task text
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Add new task
taskForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const title = taskInput.value.trim();

    if (title === "") return;

    tasks.push({
        id: nextId++,
        title: title,
        priority: priorityInput.value,
        date: new Date().toLocaleDateString("en-US", {
            month: "short",
            day: "numeric"
        }),
        status: "todo"
    });

    taskInput.value = "";

    render();
});

// Move and Delete buttons using event delegation
document.getElementById("taskBoard").addEventListener("click", function(e) {

    const id = Number(e.target.dataset.id);

    // Move task
    if (e.target.classList.contains("move-task")) {

        const task = tasks.find(t => t.id === id);

        if (task.status === "todo") {
            task.status = "in-progress";
        }
        else if (task.status === "in-progress") {
            task.status = "done";
        }
        else {
            task.status = "todo";
        }

        render();
    }

    // Delete task
    if (e.target.classList.contains("delete")) {

        tasks = tasks.filter(t => t.id !== id);

        render();
    }
});

// Initial rendering
render();
