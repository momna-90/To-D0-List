let tasks = [];
let currentFilter = "all";

// Load from localStorage
function loadTasks() {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
    renderTasks();
}

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Add Task
function addTask() {
    const input = document.getElementById("taskInput");
    const deadlineInput = document.getElementById("taskDeadline");
    const text = input.value.trim();
    const deadline = deadlineInput.value;

    if (!text) return Swal.fire('Oops!', 'Please type a task!', 'warning'); // SweetAlert
    if (!deadline) return Swal.fire('Oops!', 'Please select a deadline!', 'warning'); // SweetAlert

    tasks.push({
        id: Date.now(),
        text,
        completed: false,
        deadline: deadline
    });

    saveTasks();
    input.value = "";
    deadlineInput.value = "";
    renderTasks();
}

// Delete task
function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
}

// Toggle completion
function toggleComplete(id) {
    const t = tasks.find(x => x.id === id);
    t.completed = !t.completed;
    saveTasks();
    renderTasks();
}

// Edit Task using SweetAlert
function editTask(id) {
    const t = tasks.find(x => x.id === id);

    Swal.fire({
        title: 'Edit Task',
        html:
            `<input id="swal-input1" class="swal2-input" placeholder="Task" value="${t.text}">` +
            `<input id="swal-input2" type="datetime-local" class="swal2-input" value="${t.deadline}">`,
        focusConfirm: false,
        showCancelButton: true,
        preConfirm: () => {
            const newText = document.getElementById('swal-input1').value.trim();
            const newDeadline = document.getElementById('swal-input2').value;
            if (!newText) {
                Swal.showValidationMessage('Task cannot be empty');
                return false;
            }
            if (!newDeadline) {
                Swal.showValidationMessage('Deadline cannot be empty');
                return false;
            }
            return { newText, newDeadline };
        }
    }).then((result) => {
        if (result.isConfirmed) {
            t.text = result.value.newText;
            t.deadline = result.value.newDeadline;
            saveTasks();
            renderTasks();
            Swal.fire({
                icon: 'success',
                title: 'Task Updated!',
                timer: 2000,
                showConfirmButton: false
            });
        }
    });
}

// Filters
function setFilter(type) {
    currentFilter = type;
    renderTasks();
}

function applyFilter(list) {
    if (currentFilter === "completed") return list.filter(t => t.completed);
    if (currentFilter === "pending") return list.filter(t => !t.completed);
    return list;
}

// Rendering
function renderTasks() {
    const container = document.getElementById("tasksList");
    const emptyMsg = document.getElementById("emptyMessage");

    const filtered = applyFilter(tasks);

    if (!filtered.length) {
        container.innerHTML = "";
        emptyMsg.classList.remove("hidden");
        return;
    }

    emptyMsg.classList.add("hidden");

    container.innerHTML = filtered
        .map(task => {
            const displayDeadline = task.deadline ? new Date(task.deadline).toLocaleString() : "";
            return `
                <div draggable="true" class="fade-enter">
                    <input type="checkbox" ${task.completed ? "checked" : ""} onchange="toggleComplete(${task.id})">
                    <span class="${task.completed ? "completed" : ""}">${task.text}</span>
                    <span style="font-size:0.8rem; color:#555;">${displayDeadline}</span>
                    <button class="edit-btn" onclick="editTask(${task.id})">✏ Edit</button>
                    <button class="delete-btn" onclick="deleteTask(${task.id})">🗑 Delete</button>
                </div>
            `;
        })
        .join("");
}

loadTasks();

// 🔔 SweetAlert: Alert for overdue pending tasks every 1 minute
setInterval(() => {
    const now = new Date();
    tasks.forEach(task => {
        const taskDeadline = new Date(task.deadline);
        if (!task.completed && taskDeadline < now) {
            Swal.fire({
                icon: 'warning',
                title: 'Pending Task!',
                text: `Your task "${task.text}" deadline has passed!`,
                timer: 4000,
                timerProgressBar: true,
                showConfirmButton: false
            });
        }
    });
}, 60000); // every 1 min
