const key = 'my-tasks-v1';
const form = document.querySelector('form');
const field = form.querySelector('input');
const list = document.querySelector('ul');
const filters = [...document.querySelectorAll('nav button')];
const warning = document.querySelector('[role=alert]');
let filter = 0;

document.querySelector('time').textContent = new Date().toLocaleDateString('ru-RU', {
  weekday: 'long', day: 'numeric', month: 'long'
});

function loadTasks() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === null) return [
      {title: 'Составить план на неделю', done: false},
      {title: 'Купить продукты к ужину', done: false},
      {title: 'Прочитать 20 страниц книги', done: false},
      {title: 'Сделать утреннюю зарядку', done: true},
      {title: 'Ответить на письма', done: true}
    ];
    const data = JSON.parse(saved);
    if (Array.isArray(data) && data.every(t =>
      typeof t.title === 'string' && typeof t.done === 'boolean')) return data;
    warning.hidden = false;
  } catch {
    warning.hidden = false;
  }
  return [];
}

let tasks = loadTasks();

function save() {
  try {
    localStorage.setItem(key, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
  render();
}

function render() {
  const done = tasks.filter(t => t.done).length;
  document.querySelector('#summary').textContent = 'Выполнено ' + done + ' из ' + tasks.length;
  const ratio = done / (tasks.length || 1);
  document.querySelector('.ring').style.setProperty('--angle', ratio * 360 + 'deg');
  document.querySelector('.ring b').textContent = Math.round(ratio * 100) + '%';
  document.querySelector('#message').textContent =
    !tasks.length ? 'Можно начать с малого.' :
    !done ? 'Всё в своём темпе.' :
    ratio === 1 ? 'Всё готово! Время отдохнуть.' :
    tasks.length - done === 1 ? 'Остался один шаг!' :
    ratio >= 0.5 ? 'Половина уже позади!' : 'Хороший старт. Так держать!';
  filters.forEach((button, i) => button.setAttribute('aria-pressed', i === filter));
  list.replaceChildren();
  for (const task of tasks) {
    if (filter && task.done !== (filter === 2)) continue;
    const row = document.querySelector('template').content.firstElementChild.cloneNode(true);
    const check = row.querySelector('input');
    const remove = row.querySelector('button');
    row.querySelector('span').textContent = task.title;
    check.checked = task.done;
    check.onchange = () => {
      const index = [...list.children].indexOf(row);
      task.done = check.checked;
      save();
      (list.children[index]?.querySelector('input') || filters[filter]).focus();
    };
    remove.setAttribute('aria-label', 'Удалить задачу «' + task.title + '»');
    remove.onclick = () => {
      tasks = tasks.filter(t => t !== task);
      save();
    };
    list.append(row);
  }
  document.querySelector('#empty').textContent = list.childElementCount ? '' :
    ['Добавьте первую задачу', 'Нет активных задач', 'Пока нет выполненных задач'][filter];
}

filters.forEach((button, i) => button.onclick = () => {
  filter = i;
  render();
});

form.onsubmit = event => {
  event.preventDefault();
  const title = field.value.trim();
  if (!title) return;
  tasks.unshift({title, done: false});
  field.value = '';
  if (filter === 2) filter = 0;
  save();
  field.focus();
};

render();
