const BOOKMARKS_KEY = 'bookmarks_v1';
const FORM_KEY = 'userForm_v1';


const productsData = [
  { id: 1, name: 'Чайник електричний', price: '799 грн', description: 'Швидкий кип’ятильник, 1.7 л' },
  { id: 2, name: 'Кава в зернах', price: '250 грн', description: 'Арабіка, 1 кг' },
  { id: 3, name: 'Блютуз-навушники', price: '1299 грн', description: 'Активне шумозаглушення, 20 годин' },
  { id: 4, name: 'Пляшка для води', price: '199 грн', description: 'Нержавіюча сталь, 750 мл' },
];


const bookmarkInput = document.getElementById('bookmarkInput');
const addBookmarkBtn = document.getElementById('addBookmarkBtn');
const bookmarkList = document.getElementById('bookmarkList');

const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const saveBtn = document.getElementById('saveBtn');

const productsContainer = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');


function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Не вдалось прочитати bookmarks', e);
    return [];
  }
}

function saveBookmarks(arr) {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(arr));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function normalizeUrl(url) {
  url = url.trim();
  if (!url) return '';
  if (!/^https?:\/\//i.test(url)) {
    url = 'https://' + url;
  }
  return url;
}

function isValidUrl(url) {
  try {
    new URL(url);
    return true;
  } catch (e) {
    return false;
  }
}

function renderBookmarks() {
  const bookmarks = loadBookmarks();
  bookmarkList.innerHTML = '';

  if (bookmarks.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Список закладок порожній';
    li.style.justifyContent = 'center';
    bookmarkList.appendChild(li);
    return;
  }

  bookmarks.forEach(item => {
    const li = document.createElement('li');

    const a = document.createElement('a');
    a.href = item.url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = item.url;
    a.style.flex = '1';
    a.style.marginRight = '10px';
    a.style.fontSize = '18px';

    const controls = document.createElement('div');
    controls.className = 'controls';

    const openBtn = document.createElement('button');
    openBtn.className = 'small-btn open';
    openBtn.textContent = 'Відкрити';
    openBtn.addEventListener('click', () => window.open(item.url, '_blank', 'noopener'));

    const editBtn = document.createElement('button');
    editBtn.className = 'small-btn edit';
    editBtn.textContent = 'Редагувати';
    editBtn.addEventListener('click', () => {
      bookmarkInput.value = item.url;
      bookmarkInput.focus();
      addBookmarkBtn.textContent = 'Зберегти';
      addBookmarkBtn.dataset.editId = item.id;
    });

    const delBtn = document.createElement('button');
    delBtn.className = 'small-btn delete';
    delBtn.textContent = 'X';
    delBtn.addEventListener('click', () => {
      if (!confirm('Видалити цю закладку?')) return;
      deleteBookmark(item.id);
    });

    controls.appendChild(openBtn);
    controls.appendChild(editBtn);
    controls.appendChild(delBtn);

    li.appendChild(a);
    li.appendChild(controls);

    bookmarkList.appendChild(li);
  });
}

function addOrEditBookmark() {
  const raw = bookmarkInput.value;
  const normalized = normalizeUrl(raw);
  if (!normalized || !isValidUrl(normalized)) {
    alert('Введіть коректний URL');
    return;
  }

  const bookmarks = loadBookmarks();
  const editId = addBookmarkBtn.dataset.editId;

  if (editId) {
    const idx = bookmarks.findIndex(b => b.id === editId);
    if (idx !== -1) {
      bookmarks[idx].url = normalized;
      saveBookmarks(bookmarks);
      addBookmarkBtn.textContent = 'Додати';
      delete addBookmarkBtn.dataset.editId;
      bookmarkInput.value = '';
      renderBookmarks();
      return;
    }
  }

  if (bookmarks.some(b => b.url === normalized)) {
    if (!confirm('Така закладка вже існує. Додати дубль?')) return;
  }

  bookmarks.push({ id: generateId(), url: normalized });
  saveBookmarks(bookmarks);
  bookmarkInput.value = '';
  renderBookmarks();
}

function deleteBookmark(id) {
  const bookmarks = loadBookmarks();
  const newArr = bookmarks.filter(b => b.id !== id);
  saveBookmarks(newArr);
  if (addBookmarkBtn.dataset.editId === id) {
    addBookmarkBtn.textContent = 'Додати';
    delete addBookmarkBtn.dataset.editId;
    bookmarkInput.value = '';
  }
  renderBookmarks();
}

bookmarkInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') addOrEditBookmark(); });
addBookmarkBtn.addEventListener('click', addOrEditBookmark);


function loadForm() {
  try {
    const raw = localStorage.getItem(FORM_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.username) usernameInput.value = data.username;
    if (data.password) passwordInput.value = data.password;
  } catch (e) {
    console.error('Не вдалось прочитати форму', e);
  }
}

function saveForm() {
  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  try {
    localStorage.setItem(FORM_KEY, JSON.stringify({ username, password }));
    saveBtn.textContent = 'Збережено ✓';
    setTimeout(() => saveBtn.textContent = 'Зберегти', 1000);
  } catch (e) {
    console.error('Не вдалось зберегти форму', e);
    alert('Помилка збереження');
  }
}

saveBtn.addEventListener('click', saveForm);


let compiledTemplate = null;

async function loadTemplate() {
 
  try {
    const resp = await fetch('src/template.hbs');
    if (!resp.ok) {
      throw new Error('Fetch відповів зі статусом ' + resp.status);
    }
    const text = await resp.text();

    compiledTemplate = Handlebars.compile(text);
    console.log('Шаблон завантажено з src/template.hbs');
    return;
  } catch (e) {
    console.warn('Не вдалось завантажити src/template.hbs через fetch:', e);
    const inline = document.getElementById('product-template-inline');
    if (inline) {
      compiledTemplate = Handlebars.compile(inline.innerHTML);
      console.log('Використано inline шаблон як fallback.');
      return;
    } else {
      console.error('Немає inline шаблону. Переконайся, що в index.html є <script id="product-template-inline">');
      productsContainer.innerHTML = '<p style="color:red">Шаблон не знайдено.</p>';
    }
  }
}

function renderProducts(products) {
  if (!compiledTemplate) {
    productsContainer.innerHTML = '<p style="color:gray">Шаблон не завантажено.</p>';
    return;
  }
  productsContainer.innerHTML = compiledTemplate({ products });
}

function filterProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return productsData.slice();
  return productsData.filter(p =>
    (p.name && p.name.toLowerCase().includes(q)) ||
    (p.description && p.description.toLowerCase().includes(q)) ||
    (p.price && p.price.toLowerCase().includes(q))
  );
}

function debounce(fn, wait = 200) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}


async function initApp() {
  console.log('Ініціалізація додатку...');

  renderBookmarks();
  loadForm();

  await loadTemplate();
  renderProducts(productsData);

  const onSearch = debounce((e) => {
    const q = e.target.value;
    const filtered = filterProducts(q);
    renderProducts(filtered);
  }, 180);

  searchInput.addEventListener('input', onSearch);

  window.addEventListener('storage', (e) => {
    if (e.key === BOOKMARKS_KEY) renderBookmarks();
    if (e.key === FORM_KEY) loadForm();
  });

  console.log('Готово.');
}

initApp();