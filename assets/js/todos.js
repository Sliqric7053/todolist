const list = document.getElementById('toDo');
const input = document.querySelector('input[type="text"]');
const plus = document.getElementById('plus');
const storageKey = 'todolist.tasks.v1';

function appendTask(text, completed = false) {
  const item = document.createElement('li');
  item.classList.toggle('completed', completed);
  const remove = document.createElement('span');
  const icon = document.createElement('i');
  icon.className = 'fa fa-trash-o';
  icon.setAttribute('aria-hidden', 'true');
  remove.append(icon);
  item.append(remove, document.createTextNode(' ' + text));
  list.append(item);
}

function saveTasks() {
  const tasks = [...list.children].map(item => ({
    text: item.textContent.trim(),
    completed: item.classList.contains('completed')
  }));
  try { localStorage.setItem(storageKey, JSON.stringify(tasks)); } catch {}
}
try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved) && saved.every(task => task && typeof task.text === 'string' && typeof task.completed === 'boolean')) {
    list.replaceChildren();
    for (const task of saved) appendTask(task.text, task.completed);
  }
} catch {}

list.addEventListener('click', event => {
  const item = event.target.closest('li');
  if (!item || item.parentNode !== list) return;
  if (event.target.closest('span')) item.remove();
  else item.classList.toggle('completed');
  saveTasks();
});
input.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || event.isComposing) return;
  const text = input.value.trim();
  if (!text) return;
  appendTask(text);
  input.value = '';
  saveTasks();
});
plus.addEventListener('click', () => {
  input.hidden = !input.hidden;
  if (!input.hidden) input.focus();
});
