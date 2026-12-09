/* =========================================================
   STORAGE AND APPLICATION STATE
   The app stores a small list in this browser only. localStorage is
   convenient for a learning project, but it is not secure cloud storage.
========================================================= */
const STORAGE_KEY = 'portfolio-task-planner-v1';
const starterTasks = [];
let tasks = loadTasks();
let activeFilter = 'all';

// Cache frequently used elements once for simpler event handling.
const taskForm = document.querySelector('#task-form');
const taskNameInput = document.querySelector('#task-name');
const taskDateInput = document.querySelector('#task-date');
const taskList = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const taskCount = document.querySelector('#task-count');
const remainingCount = document.querySelector('#remaining-count');

/* Parse saved data safely; malformed or unavailable storage falls back to an empty list. */
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved.filter(isValidTask) : starterTasks;
  } catch (error) {
    console.warn('Saved tasks could not be read. Starting with an empty list.', error);
    return starterTasks;
  }
}

function isValidTask(task) {
  return task && typeof task.id === 'string' && typeof task.title === 'string' && typeof task.completed === 'boolean';
}

/* Persist after every state change so a refresh does not lose the task list. */
function saveTasks() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
  catch (error) { console.error('Tasks could not be saved in this browser.', error); }
}

/* =========================================================
   RENDERING
   Rebuild the visible list from state. User-provided task text is
   inserted with textContent rather than interpreted as HTML.
========================================================= */
function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (activeFilter === 'active') return !task.completed;
    if (activeFilter === 'completed') return task.completed;
    return true;
  });

  taskList.replaceChildren();
  visibleTasks.forEach((task) => taskList.append(createTaskElement(task)));
  emptyState.hidden = visibleTasks.length > 0;

  const remaining = tasks.filter((task) => !task.completed).length;
  taskCount.textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'}`;
  remainingCount.textContent = `${remaining} remaining`;
}

/* Construct one task row using DOM methods to avoid unsafe HTML injection. */
function createTaskElement(task) {
  const item = document.createElement('li');
  item.className = `task-item${task.completed ? ' completed' : ''}`;

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox'; checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark ${task.title} as ${task.completed ? 'active' : 'completed'}`);
  checkbox.addEventListener('change', () => toggleTask(task.id));

  const content = document.createElement('div');
  const title = document.createElement('span'); title.className = 'task-title'; title.textContent = task.title;
  content.append(title);
  if (task.dueDate) {
    const date = document.createElement('time'); date.className = 'task-date'; date.dateTime = task.dueDate;
    date.textContent = `Due ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(`${task.dueDate}T12:00:00`))}`;
    content.append(date);
  }

  const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'delete-button';
  remove.textContent = 'Delete'; remove.setAttribute('aria-label', `Delete ${task.title}`);
  remove.addEventListener('click', () => deleteTask(task.id));

  item.append(checkbox, content, remove);
  return item;
}

/* =========================================================
   STATE UPDATES
   Each action updates the array, saves it, then re-renders the UI.
========================================================= */
function addTask(title, dueDate) {
  tasks.unshift({ id: createId(), title, dueDate, completed: false, createdAt: new Date().toISOString() });
  saveTasks(); renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks(); renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks(); renderTasks();
}

function clearCompleted() {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks(); renderTasks();
}

function createId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/* =========================================================
   EVENTS
   The form handles validation; filter buttons only change the view.
========================================================= */
taskForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const title = taskNameInput.value.trim();
  if (!title) { taskNameInput.focus(); return; }
  addTask(title, taskDateInput.value);
  taskForm.reset(); taskNameInput.focus();
});

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach((filterButton) => {
      const selected = filterButton === button;
      filterButton.classList.toggle('active', selected);
      filterButton.setAttribute('aria-pressed', String(selected));
    });
    renderTasks();
  });
});

document.querySelector('#clear-completed').addEventListener('click', clearCompleted);

// Initial rendering reflects any tasks restored from localStorage.
renderTasks();
