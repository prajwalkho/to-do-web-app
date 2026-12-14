const STORAGE_KEY = "daylist.tasks.v1";
const form = document.querySelector("#task-form");
const input = document.querySelector("#task-input");
const pendingList = document.querySelector("#pending-list");
const completedList = document.querySelector("#completed-list");
const pendingEmpty = document.querySelector("#pending-empty");
const completedEmpty = document.querySelector("#completed-empty");
const template = document.querySelector("#task-template");
const pendingCount = document.querySelector("#pending-count");
const completedCount = document.querySelector("#completed-count");
const progressFill = document.querySelector("#progress-fill");
const progressValue = document.querySelector("#progress-value");
const progressMessage = document.querySelector("#progress-message");

function readTasks() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((task) => task && typeof task.id === "string" && typeof task.text === "string") : [];
  } catch {
    return [];
  }
}

let tasks = readTasks();

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Keep the current session usable if storage is unavailable or full.
  }
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Added just now";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(date);
}

function renderTask(task) {
  const fragment = template.content.cloneNode(true);
  const card = fragment.querySelector(".task-card");
  const toggle = fragment.querySelector(".complete-toggle");
  const text = fragment.querySelector(".task-text");
  const time = fragment.querySelector(".task-time");
  const edit = fragment.querySelector(".edit-button");
  const remove = fragment.querySelector(".delete-button");

  card.dataset.id = task.id;
  text.textContent = task.text;
  time.textContent = task.completedAt ? `Completed ${formatTime(task.completedAt)}` : `Added ${formatTime(task.createdAt)}`;
  toggle.setAttribute("aria-label", task.completed ? "Move to pending" : "Mark complete");
  toggle.addEventListener("click", () => {
    task.completed = !task.completed;
    task.completedAt = task.completed ? new Date().toISOString() : null;
    saveTasks();
    render();
  });

  edit.addEventListener("click", () => beginEdit(task, card));
  remove.addEventListener("click", () => {
    tasks = tasks.filter((item) => item.id !== task.id);
    saveTasks();
    render();
  });
  return fragment;
}

function beginEdit(task, card) {
  const content = card.querySelector(".task-content");
  const editor = document.createElement("input");
  editor.className = "inline-edit";
  editor.type = "text";
  editor.maxLength = 180;
  editor.value = task.text;
  editor.setAttribute("aria-label", "Edit task text");
  content.replaceChildren(editor);

  const finish = (save) => {
    if (!card.isConnected) return;
    const nextText = editor.value.trim();
    if (save && nextText) task.text = nextText;
    saveTasks();
    render();
  };
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter") finish(true);
    if (event.key === "Escape") finish(false);
  });
  editor.addEventListener("blur", () => finish(true), { once: true });
  editor.focus();
  editor.select();
}

function render() {
  const pending = tasks.filter((task) => !task.completed);
  const completed = tasks.filter((task) => task.completed);
  pendingList.replaceChildren(...pending.map(renderTask));
  completedList.replaceChildren(...completed.map(renderTask));
  pendingCount.textContent = `${pending.length} pending`;
  completedCount.textContent = `${completed.length} completed`;
  pendingEmpty.classList.toggle("is-hidden", pending.length > 0);
  completedEmpty.classList.toggle("is-hidden", completed.length > 0);

  const total = tasks.length;
  const percent = total ? Math.round((completed.length / total) * 100) : 0;
  progressFill.style.width = `${percent}%`;
  progressValue.textContent = `${percent}%`;
  progressMessage.textContent = total === 0 ? "Every little step counts." : completed.length === total ? "Look at you go. All done!" : `${completed.length} of ${total} ${total === 1 ? "task" : "tasks"} done`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`, text, completed: false, createdAt: new Date().toISOString(), completedAt: null });
  saveTasks();
  render();
  form.reset();
  input.focus();
});

document.querySelector("#today-date").textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());
render();
