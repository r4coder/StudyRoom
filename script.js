const storageKey = "studyroom-tasks";
const today = new Date();
const scheduleDate = document.getElementById("schedule-date");
const subjectFilter = document.getElementById("subject-filter");
const taskList = document.getElementById("task-list");
const form = document.getElementById("task-form");
const taskTitle = document.getElementById("task-title");
const taskSubject = document.getElementById("task-subject");
const taskDate = document.getElementById("task-date");
const formHeading = document.getElementById("form-heading");
const saveButton = document.getElementById("save-task");
const cancelButton = document.getElementById("cancel-edit");
const formMessage = document.getElementById("form-message");
const dayButton = document.getElementById("day-view");
const weekButton = document.getElementById("week-view");
let view = "day";
let editingId = null;

// Store dates in the format used by the date inputs.
function dateValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function displayDate(date) {
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(savedTasks)) {
      return savedTasks;
    }
  } catch (error) {
    // The planner still works if the browser blocks storage.
  }
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return [
    { id: 1, title: "Practice algebra problems", subject: "Mathematics", date: dateValue(today), done: false },
    { id: 2, title: "Review cell structure", subject: "Science", date: dateValue(today), done: true },
    { id: 3, title: "Outline the essay", subject: "English", date: dateValue(tomorrow), done: false }
  ];
}

let tasks = loadTasks();

function saveTasks(successMessage) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    formMessage.textContent = successMessage;
  } catch (error) {
    formMessage.textContent = "Browser storage is unavailable. Changes last for this visit.";
  }
  render();
}

function resetForm() {
  editingId = null;
  form.reset();
  taskDate.value = scheduleDate.value || dateValue(today);
  formHeading.textContent = "Add a task";
  saveButton.textContent = "Add task";
  cancelButton.hidden = true;
}

function editTask(task) {
  editingId = task.id;
  taskTitle.value = task.title;
  taskSubject.value = task.subject;
  taskDate.value = task.date;
  formHeading.textContent = "Edit task";
  saveButton.textContent = "Save changes";
  cancelButton.hidden = false;
  formMessage.textContent = "";
  taskTitle.focus();
}

function addTaskRow(task) {
  const row = document.createElement("li");
  if (task.done) {
    row.classList.add("done");
  }
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.setAttribute("aria-label", "Complete " + task.title);
  checkbox.addEventListener("change", function () {
    task.done = checkbox.checked;
    saveTasks(task.done ? "Task completed." : "Task reopened.");
    const checkboxes = taskList.querySelectorAll("input");
    for (let index = 0; index < checkboxes.length; index++) {
      if (checkboxes[index].dataset.taskId === String(task.id)) {
        checkboxes[index].focus();
      }
    }
  });
  checkbox.dataset.taskId = task.id;

  const info = document.createElement("div");
  info.className = "task-info";
  const name = document.createElement("strong");
  name.textContent = task.title;
  const details = document.createElement("small");
  details.textContent = task.subject + " · " + displayDate(new Date(task.date + "T00:00:00"));
  info.append(name, details);

  const edit = document.createElement("button");
  edit.textContent = "Edit";
  edit.setAttribute("aria-label", "Edit " + task.title);
  edit.addEventListener("click", function () {
    editTask(task);
  });

  const remove = document.createElement("button");
  remove.textContent = "Delete";
  remove.setAttribute("aria-label", "Delete " + task.title);
  remove.addEventListener("click", function () {
    tasks = tasks.filter(function (item) { return item.id !== task.id; });
    if (editingId === task.id) {
      resetForm();
    }
    saveTasks("Task deleted.");
    scheduleDate.focus();
  });

  row.append(checkbox, info, edit, remove);
  taskList.append(row);
}

function render() {
  const selectedDate = scheduleDate.value || dateValue(today);
  const start = new Date(selectedDate + "T00:00:00");
  const end = new Date(start);
  if (view === "week") {
    // Move to Monday, even when the selected day is Sunday.
    const daysSinceMonday = (start.getDay() + 6) % 7;
    start.setDate(start.getDate() - daysSinceMonday);
    end.setTime(start.getTime());
    end.setDate(end.getDate() + 6);
  }

  document.getElementById("period-label").textContent = view === "day"
    ? displayDate(start)
    : displayDate(start) + " – " + displayDate(end);
  dayButton.setAttribute("aria-pressed", view === "day");
  weekButton.setAttribute("aria-pressed", view === "week");

  const startValue = dateValue(start);
  const endValue = dateValue(end);
  const visibleTasks = tasks.filter(function (task) {
    return task.date >= startValue && task.date <= endValue &&
      (subjectFilter.value === "" || task.subject === subjectFilter.value);
  });
  visibleTasks.sort(function (first, second) {
    return first.date.localeCompare(second.date);
  });

  taskList.textContent = "";
  let completed = 0;
  for (const task of visibleTasks) {
    addTaskRow(task);
    if (task.done) {
      completed++;
    }
  }
  document.getElementById("empty-message").hidden = visibleTasks.length > 0;
  document.getElementById("progress-label").textContent =
    completed + " of " + visibleTasks.length + " tasks complete";
  document.getElementById("progress-bar").value =
    visibleTasks.length === 0 ? 0 : Math.round(completed * 100 / visibleTasks.length);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (title === "") {
    formMessage.textContent = "Enter a task name.";
    taskTitle.focus();
    return;
  }

  const newDate = taskDate.value;
  const subject = taskSubject.value;
  const existingTask = tasks.find(function (task) { return task.id === editingId; });
  if (existingTask) {
    existingTask.title = title;
    existingTask.subject = subject;
    existingTask.date = newDate;
  } else {
    tasks.push({ id: Date.now(), title: title, subject: subject, date: newDate, done: false });
  }

  // Show the saved task in the current view.
  scheduleDate.value = newDate;
  if (subjectFilter.value !== "" && subjectFilter.value !== subject) {
    subjectFilter.value = "";
  }
  resetForm();
  saveTasks(existingTask ? "Task updated." : "Task added.");
});

cancelButton.addEventListener("click", function () {
  resetForm();
  formMessage.textContent = "";
  taskTitle.focus();
});
dayButton.addEventListener("click", function () { view = "day"; render(); });
weekButton.addEventListener("click", function () { view = "week"; render(); });
scheduleDate.addEventListener("change", function () {
  if (editingId === null) {
    taskDate.value = scheduleDate.value || dateValue(today);
  }
  render();
});
subjectFilter.addEventListener("change", render);

document.getElementById("today-label").textContent =
  today.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
scheduleDate.value = dateValue(today);
resetForm();
render();
