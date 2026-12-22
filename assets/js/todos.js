(() => {
'use strict';
const list = document.getElementById('toDo');
const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const count = document.getElementById('task-count');
const storageStatus = document.getElementById('storage-status');
const key = 'todolist.tasks.v1';
let tasks = ["Buy Robes","Fight Malfoy","Buy New Wand","Feed Hedwig","Send Owl to Sirius","Do Dishes","Wash Robes","Buy Hagrid's Birthday Gift"].map(text => ({text, completed:false}));
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (Array.isArray(saved) && saved.every(item => item && typeof item.text === 'string' && typeof item.completed === 'boolean')) tasks = saved;
} catch { storageStatus.textContent = 'Saved tasks could not be read on this device.'; }

function save() {
  try {
    localStorage.setItem(key,JSON.stringify(tasks));
    storageStatus.textContent = 'Changes saved in this browser.';
  } catch { storageStatus.textContent = 'Tasks changed for this session, but browser storage is unavailable.'; }
}
function counters() {
  count.textContent = tasks.length ? (tasks.filter(t => t.completed).length + ' / ' + tasks.length + ' done') : 'No tasks';
}
function render() {
  const items = tasks.map((task, index) => {
    const row = document.createElement('li');
    row.className = task.completed ? 'completed' : '';
    const label = document.createElement('label');
    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.checked = task.completed;
    const labelText = document.createElement('span');
    labelText.textContent = task.text;
    label.append(toggle,labelText);
    toggle.addEventListener('change',() => {
      task.completed = toggle.checked;
      row.classList.toggle('completed',task.completed);
      save(); counters();
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn secondary remove';
    remove.setAttribute('aria-label','Delete ' + task.text);
    remove.textContent = '×';
    remove.addEventListener('click',() => {
      tasks.splice(index,1);
      save(); render();
      const neighbor = list.children[Math.min(index,list.children.length - 1)];
      (neighbor?.querySelector('button') ?? input).focus();
    });
    row.append(label,remove);
    return row;
  });
  list.replaceChildren(...items);
  counters();
}
function addTasks(lines) {
  const clean = lines.filter(value => typeof value === 'string').map(value => value.trim()).filter(value => value && value.length <= 240);
  if (!clean.length) return;
  tasks.push(...clean.map(text => ({text,completed:false})));
  save(); render();
}
form.addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim()) return;
  addTasks([input.value]); input.value = '';
  input.dispatchEvent(new Event('input',{bubbles:true}));
  input.focus();
});
window.TodoTasks = Object.freeze({addSuggestedSteps(lines) { if (Array.isArray(lines)) addTasks(lines.slice(0,4)); }});
render();
})();
