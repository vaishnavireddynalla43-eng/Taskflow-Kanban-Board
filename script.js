let tasks = [];
let nextId = 1;

const form = document.getElementById("task-form");
const input = document.querySelector(".task-input");
const priority = document.querySelector(".priority-select");

// Add new task
form.addEventListener("submit", function(e) {
    e.preventDefault();

    const title = input.value.trim();

    if (title === "") return;

    tasks.push({
        id: nextId++,
        title: title,
        priority: priority.value,
        status: "todo"
    });

    input.value = "";
    render();
});

// Move task between all three columns
function moveTask(id, newStatus) {

    tasks = tasks.map(task => {
        if (task.id === id) {
            task.status = newStatus;
        }
        return task;
    });

    render();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);
    render();
}

// Display tasks
function render() {

    document.querySelectorAll(".task-list").forEach(list => {
        list.innerHTML = "";
    });

    tasks.forEach(task => {

        const card = document.createElement("div");
        card.className = "task-card";

        card.innerHTML = `
            <h4 class="task-title">${task.title}</h4>

            <div class="task-meta">
                <span class="priority priority-${task.priority}">
                    ${task.priority}
                </span>
            </div>

            <div class="task-actions">

                <button class="move-task"
                    onclick="moveTask(${task.id}, 'todo')">
                    To Do
                </button>

                <button class="move-task"
                    onclick="moveTask(${task.id}, 'in-progress')">
                    In Progress
                </button>

                <button class="move-task"
                    onclick="moveTask(${task.id}, 'done')">
                    Completed
                </button>

                <button class="delete"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>

            </div>
        `;

        const column = document.querySelector(
            `.column[data-status="${task.status}"] .task-list`
        );

        column.appendChild(card);
    });

    // Update dashboard counts
    document.getElementById("total-count").textContent =
        tasks.length;

    document.getElementById("todo-count").textContent =
        tasks.filter(t => t.status === "todo").length;

    document.getElementById("progress-count").textContent =
        tasks.filter(t => t.status === "in-progress").length;

    document.getElementById("done-count").textContent =
        tasks.filter(t => t.status === "done").length;

    // Update individual column counts
    document.querySelectorAll(".column").forEach(column => {

        const status = column.dataset.status;

        column.querySelector(".task-count").textContent =
            tasks.filter(t => t.status === status).length;
    });
}

// Initial display
render();
