let allTasks = [];
let currentFilter = "all";
let currentSort = "date";

$(document).ready(function () {
    loadTasks();
    $("#openTaskModal").on("click", function () {
        $("#taskModal").modal("show");
        $("#title").focus();
    });
    /* ================= ADD TASK ================= */
    $("#taskForm").on("submit", function (e) {
        e.preventDefault();

        const task = {
            title: $("#title").val().trim(),
            status: $("#status").val()
        };

        if (!task.title) return;

        $.ajax({
            url: "/api/tasks",
            type: "POST",
            contentType: "application/json",
            data: JSON.stringify(task),
            success: function () {
                $("#taskForm")[0].reset();
                loadTasks();
                animateAddButton();
                setTimeout(() => {
                    $("#taskModal").modal("hide");
                }, 500);
            }

        });
    });

    /* ================= FILTER ================= */
    $(".filter-btn").click(function () {
        $(".filter-btn").removeClass("active");
        $(this).addClass("active");
        currentFilter = $(this).data("filter");
        renderTasks();
    });

    /* ================= SORT ================= */
    $("#sortBy").change(function () {
        currentSort = $(this).val();
        renderTasks();
    });

    /* ================= KEYBOARD SHORTCUTS ================= */
    $(document).keydown(function (e) {
        if (e.ctrlKey && e.keyCode === 13) $("#taskForm").submit();
        if (e.keyCode === 191 && !$("#title").is(":focus")) {
            e.preventDefault();
            $("#title").focus();
        }
    });
});

/* ================= API ================= */

function loadTasks() {
    $.get("/api/tasks", function (tasks) {
        allTasks = tasks;
        updateStats(tasks);
        renderTasks();
    });
}

function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    $.ajax({
        url: `/api/tasks/${id}`,
        type: "DELETE",
        success: loadTasks
    });
}

function updateTask(task) {
    $.ajax({
        url: `/api/tasks/${task.id}`,
        type: "PUT",
        contentType: "application/json",
        data: JSON.stringify(task),
        success: loadTasks
    });
}

/* ================= UI ================= */

function renderTasks() {
    let tasks = [...allTasks];

    /* Filter */
    if (currentFilter !== "all") {
        tasks = tasks.filter(t => t.status === currentFilter);
    }

    /* Sort */
    tasks.sort((a, b) => {
        if (currentSort === "title") return a.title.localeCompare(b.title);
        if (currentSort === "status") return a.status.localeCompare(b.status);
        return b.id - a.id; // date fallback
    });

    const tbody = $("#taskTable");
    tbody.empty();

    if (tasks.length === 0) {
        tbody.html(emptyState());
        return;
    }

    tasks.forEach(task => {
        tbody.append(taskRow(task));
    });
}

function taskRow(task) {
    return `
        <tr>
            <td>
                <strong>${task.title}</strong><br>
                <small class="text-muted">ID: ${task.id}</small>
            </td>
            <td>
                <span class="badge bg-${statusColor(task.status)}">
                    ${task.status}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-info me-1"
                    onclick="toggleStatus(${task.id})">
                    <i class="fas fa-sync-alt"></i>
                </button>
                <button class="btn btn-sm btn-warning me-1"
                    onclick="editTask(${task.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger"
                    onclick="deleteTask(${task.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `;
}

function emptyState() {
    return `
        <tr>
            <td colspan="3" class="text-center text-muted py-4">
                <i class="fas fa-clipboard-list fa-2x mb-2"></i><br>
                No tasks found
            </td>
        </tr>
    `;
}

/* ================= FEATURES ================= */

function toggleStatus(id) {
    const task = allTasks.find(t => t.id === id);
    const statuses = ["Pending", "In Progress", "Completed"];
    const next = (statuses.indexOf(task.status) + 1) % statuses.length;
    task.status = statuses[next];
    updateTask(task);
}

function editTask(id) {
    const task = allTasks.find(t => t.id === id);
    const title = prompt("Edit task title", task.title);
    if (title && title.trim()) {
        task.title = title.trim();
        updateTask(task);
    }
}

function updateStats(tasks) {
    $("#totalTasks").text(tasks.length);
    $("#pendingTasks").text(tasks.filter(t => t.status === "Pending").length);
    $("#inProgressTasks").text(tasks.filter(t => t.status === "In Progress").length);
    $("#completedTasks").text(tasks.filter(t => t.status === "Completed").length);
    $("#taskCount").text(tasks.length);
}

function animateAddButton() {
    $(".btn-add").html('<i class="fas fa-check me-2"></i>Added!');
    setTimeout(() => {
        $(".btn-add").html('<i class="fas fa-plus me-2"></i>Add Task');
    }, 800);
}

function statusColor(status) {
    switch (status) {
        case "Pending": return "warning";
        case "In Progress": return "info";
        case "Completed": return "success";
        default: return "secondary";
    }
}
