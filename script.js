
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const categoryInput = document.getElementById("category-input");
const taskList = document.getElementById("task-list");

const totalCount = document.getElementById("total-count");
const pendingCount = document.getElementById("pending-count");
const completedCount = document.getElementById("completed-count");

const progressPercent = document.getElementById("progress-percent");
const progressCompleted = document.getElementById("progress-completed");
const progressPending = document.getElementById("progress-pending");
const progressCircle = document.getElementById("progress-circle");
const visibleCount = document.getElementById("visible-count");

let tasks = [];

try {
    const savedTasks = JSON.parse(
        localStorage.getItem("taskflow-tasks")
    );

    if (Array.isArray(savedTasks)) {
        tasks = savedTasks.filter(task =>
            task &&
            typeof task.id === "string" &&
            typeof task.title === "string" &&
            typeof task.completed === "boolean" &&
            ["Personal", "Study", "Work"].includes(task.category)
        );
    }
} catch (error) {
    tasks = [];
}

let currentFilter = "all";


function saveTasks() {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
}

function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalCount.textContent = total;
    pendingCount.textContent = pending;
    completedCount.textContent = completed;

    progressPercent.textContent = percentage + "%";
    progressCompleted.textContent = completed;
    progressPending.textContent = pending;

    progressCircle.style.background =
        `conic-gradient(#37996a ${percentage * 3.6}deg, #eaf1ec 0deg)`;
}

function createTaskElement(task) {
    const taskItem = document.createElement("div");
    taskItem.className = "task-item";

    if (task.completed) {
        taskItem.classList.add("completed");
    }

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", "Mark task as completed");

    checkbox.addEventListener("change", () => {
        toggleTask(task.id);
    });

    const taskInfo = document.createElement("div");
    taskInfo.className = "task-info";

    const taskTitle = document.createElement("h3");
    taskTitle.textContent = task.title;

    const taskCategory = document.createElement("small");
    taskCategory.textContent = "Added to " + task.category;

    taskInfo.appendChild(taskTitle);
    taskInfo.appendChild(taskCategory);

    const categoryTag = document.createElement("span");
    categoryTag.className = "category-tag";
    categoryTag.textContent = task.category;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.className = "action-btn";
    editButton.textContent = "✎";
    editButton.title = "Edit task";
    editButton.setAttribute("aria-label", "Edit " + task.title);

    editButton.addEventListener("click", () => {
        editTask(task.id);
    });

    const deleteButton = document.createElement("button");
    deleteButton.className = "action-btn delete-btn";
    deleteButton.textContent = "✕";
    deleteButton.title = "Delete task";
    deleteButton.setAttribute("aria-label", "Delete " + task.title);

    deleteButton.addEventListener("click", () => {
        deleteTask(task.id);
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);

    taskItem.appendChild(checkbox);
    taskItem.appendChild(taskInfo);
    taskItem.appendChild(categoryTag);
    taskItem.appendChild(actions);

    return taskItem;
}

// Display Tasks

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "pending") {
        filteredTasks = tasks.filter(
            task => !task.completed
        );
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(
            task => task.completed
        );
    }

    visibleCount.textContent =
        `${filteredTasks.length} tasks`;

    if (filteredTasks.length === 0) {
        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const emoji = document.createElement("div");
        emoji.textContent = "📝";

        const heading = document.createElement("h3");
        heading.textContent = currentFilter === "completed"
            ? "No completed tasks"
            : currentFilter === "pending"
                ? "No pending tasks"
                : "No tasks yet";

        const message = document.createElement("p");
        message.textContent = currentFilter === "all"
            ? "Add your first task to get started!"
            : "Your tasks will appear here.";

        emptyState.appendChild(emoji);
        emptyState.appendChild(heading);
        emptyState.appendChild(message);

        taskList.appendChild(emptyState);
    } else {
        filteredTasks.forEach(task => {
            taskList.appendChild(createTaskElement(task));
        });
    }

    updateDashboard();
}

taskForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = taskInput.value.trim();

    if (!title) {
        taskInput.focus();
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        title: title,
        category: categoryInput.value,
        completed: false
    };

    tasks.unshift(newTask);

    saveTasks();

    taskForm.reset();
    taskInput.focus();

    currentFilter = "all";
    updateActiveFilter();
    renderTasks();
});

function toggleTask(id) {
    tasks = tasks.map(task => {
        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) return;

    const updatedTitle = prompt(
        "Edit your task:",
        task.title
    );

    if (updatedTitle === null) return;

    const newTitle = updatedTitle.trim();

    if (newTitle.length === 0) {
        alert("Task name cannot be empty.");
        return;
    }

    tasks = tasks.map(item => {
        if (item.id === id) {
            return {
                ...item,
                title: newTitle
            };
        }

        return item;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(button => {
    button.addEventListener("click", () => {
        currentFilter = button.dataset.filter;

        updateActiveFilter();
        renderTasks();
    });
});

function updateActiveFilter() {
    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === currentFilter
        );
    });
}

function displayDate() {
    const today = new Date();

    document.getElementById("current-date").textContent =
        today.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

displayDate();
updateActiveFilter();
renderTasks();
