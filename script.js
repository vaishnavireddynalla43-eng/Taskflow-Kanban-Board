
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const priorityInput = document.getElementById("priorityInput");
const searchInput = document.getElementById("searchInput");
const importBtn = document.getElementById("importBtn");
const message = document.getElementById("message");

const STORAGE_KEY = "taskflowTasks";

const defaultTasks = [
    { id: 1, title: "Design header and navigation", priority: "high", date: "Dec 20", status: "todo" },
    { id: 2, title: "Set up GitHub repository", priority: "medium", date: "Dec 21", status: "todo" },
    { id: 3, title: "Write project README", priority: "low", date: "Dec 22", status: "todo" },
    { id: 4, title: "Build CSS Grid board layout", priority: "high", date: "Dec 19", status: "in-progress" },
    { id: 5, title: "Style priority badges", priority: "medium", date: "Dec 20", status: "in-progress" },
    { id: 6, title: "Create project folder and files", priority: "low", date: "Dec 18", status: "done" }
];

// Load tasks
function loadTasks() {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (savedTasks === null) return defaultTasks;

        const parsedTasks = JSON.parse(savedTasks);

        return Array.isArray(parsedTasks) ? parsedTasks : defaultTasks;

    } catch (error) {
        console.error("Error loading tasks:", error);
        return defaultTasks;
    }
}

let tasks = loadTasks();

let nextId = tasks.reduce((max, task) => {
    return Math.max(max, Number(task.id) || 0);
}, 0) + 1;

// Save tasks
function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch (error) {
        console.error("Error saving tasks:", error);
        showMessage("Unable to save tasks.", "error");
    }
}

// Show messages
function showMessage(text, type = "") {
    message.textContent = text;
    message.className = type;
}

// Prevent HTML injection
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// Render tasks
function render() {

    const todoList = document.getElementById("todoList");
    const progressList = document.getElementById("progressList");
    const doneList = document.getElementById("doneList");

    todoList.innerHTML = "";
    progressList.innerHTML = "";
    doneList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase().trim();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    filteredTasks.forEach(task => {

        const card = document.createElement("article");

        card.className = "task-card";
        card.dataset.id = task.id;

        // WEEK 4: Enable drag and drop
        card.setAttribute("draggable", "true");

        const priority = ["low", "medium", "high"].includes(task.priority)
            ? task.priority
            : "medium";

        card.innerHTML = `
            <h4 class="task-title">
                ${escapeHTML(task.title)}
            </h4>

            <div class="task-meta">
                <span class="priority priority-${priority}">
                    ${priority}
                </span>

                <time>${escapeHTML(task.date || "")}</time>
            </div>

            <div class="task-actions">

                <button class="move-task"
                    data-id="${task.id}"
                    aria-label="Move ${escapeHTML(task.title)} to next column">
                    Move →
                </button>

                <button class="delete"
                    data-id="${task.id}"
                    aria-label="Delete ${escapeHTML(task.title)}">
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

    [todoList, progressList, doneList].forEach(list => {
        if (list.children.length === 0) {
            list.innerHTML = `<p class="empty">No tasks found</p>`;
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

// Add task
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

    saveTasks();
    render();

    taskInput.value = "";
    showMessage("Task added successfully!", "success");
});

// Move and delete tasks
document.getElementById("taskBoard").addEventListener("click", function(e) {

    const button = e.target.closest("button");

    if (!button) return;

    const id = Number(button.dataset.id);
    const task = tasks.find(t => t.id === id);

    if (!task) return;

    if (button.classList.contains("move-task")) {

        if (task.status === "todo") {
            task.status = "in-progress";
        }
        else if (task.status === "in-progress") {
            task.status = "done";
        }
        else {
            task.status = "todo";
        }

        saveTasks();
        render();

        showMessage("Task moved successfully!", "success");
    }

    else if (button.classList.contains("delete")) {

        tasks = tasks.filter(t => t.id !== id);

        saveTasks();
        render();

        showMessage("Task deleted successfully!", "success");
    }
});

// =====================================
// WEEK 4: DRAG AND DROP
// =====================================

const taskBoard = document.getElementById("taskBoard");

// Drag start
taskBoard.addEventListener("dragstart", function(e) {

    const card = e.target.closest(".task-card");

    if (!card) return;

    e.dataTransfer.setData("text/plain", card.dataset.id);
    e.dataTransfer.effectAllowed = "move";

    card.classList.add("dragging");
});

// Allow dropping on columns
taskBoard.addEventListener("dragover", function(e) {

    const list = e.target.closest(
        "#todoList, #progressList, #doneList"
    );

    if (!list) return;

    e.preventDefault();

    e.dataTransfer.dropEffect = "move";

    clearHighlights();
    list.classList.add("drag-over");
});

// Remove highlight when leaving column
taskBoard.addEventListener("dragleave", function(e) {

    const list = e.target.closest(
        "#todoList, #progressList, #doneList"
    );

    if (!list) return;

    if (!list.contains(e.relatedTarget)) {
        list.classList.remove("drag-over");
    }
});

// Drop task into another column
taskBoard.addEventListener("drop", function(e) {

    const list = e.target.closest(
        "#todoList, #progressList, #doneList"
    );

    if (!list) return;

    e.preventDefault();

    const id = Number(e.dataTransfer.getData("text/plain"));

    const task = tasks.find(t => t.id === id);

    if (!task) return;

    if (list.id === "todoList") {
        task.status = "todo";
    }
    else if (list.id === "progressList") {
        task.status = "in-progress";
    }
    else if (list.id === "doneList") {
        task.status = "done";
    }

    clearHighlights();

    saveTasks();
    render();

    showMessage("Task moved successfully!", "success");
});

// Drag end
taskBoard.addEventListener("dragend", function(e) {

    const card = e.target.closest(".task-card");

    if (card) {
        card.classList.remove("dragging");
    }

    clearHighlights();
});

// Remove column highlights
function clearHighlights() {

    document.querySelectorAll(
        "#todoList, #progressList, #doneList"
    ).forEach(list => {
        list.classList.remove("drag-over");
    });
}

// Import sample tasks
importBtn.addEventListener("click", async function() {

    importBtn.disabled = true;
    importBtn.textContent = "Importing...";

    showMessage("Please wait, importing sample tasks...");

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/todos?_limit=5"
        );

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();

        const importedTasks = data.map(item => ({
            id: nextId++,
            title: item.title,
            priority: "medium",
            date: new Date().toLocaleDateString("en-US", {
                month: "short",
                day: "numeric"
            }),
            status: item.completed ? "done" : "todo"
        }));

        tasks.push(...importedTasks);

        saveTasks();
        render();

        showMessage("5 sample tasks imported successfully!", "success");

    } catch (error) {

        console.error("Import error:", error);

        showMessage(
            "Unable to import tasks. Check your internet connection.",
            "error"
        );

    } finally {

        importBtn.disabled = false;
        importBtn.textContent = "Import Sample Tasks";

    }
});

// Live search
searchInput.addEventListener("input", render);

// Initial rendering
render();
