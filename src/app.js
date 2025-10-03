// ---- Keys для localStorage ----
bookmarks[idx].url = url;
saveBookmarks(bookmarks);
addBookmarkBtn.textContent = 'Додати';
delete addBookmarkBtn.dataset.editId;
bookmarkInput.value = '';
renderBookmarks();
return;



if (bookmarks.some(b => b.url === url)) {
if (!confirm('Така закладка вже існує. Додати дубль?')) return;
}


const newBookmark = { id: generateId(), url };
bookmarks.push(newBookmark);
saveBookmarks(bookmarks);
bookmarkInput.value = '';
renderBookmarks();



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


bookmarkInput.addEventListener('keydown', (e) => {
if (e.key === 'Enter') addOrEditBookmark();
});
addBookmarkBtn.addEventListener('click', addOrEditBookmark);
renderBookmarks();


const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const saveBtn = document.getElementById('saveBtn');


function loadForm() {
try {
const raw = localStorage.getItem(FORM_KEY);
if (!raw) return;
const data = JSON.parse(raw);
if (data.username) usernameInput.value = data.username;
if (data.password) passwordInput.value = data.password;
} catch (e) {
console.error('Не вдалось прочитати форму з localStorage', e);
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
loadForm();



window.addEventListener('storage', (e) => {
if (e.key === BOOKMARKS_KEY) renderBookmarks();
if (e.key === FORM_KEY) loadForm();
});


const productsData = [
  { id: 1, name: 'Чайник електричний', price: '799 грн', description: 'Швидкий кип’ятильник, 1.7 л' },
  { id: 2, name: 'Кава в зернах', price: '250 грн', description: 'Арабіка, 1 кг' },
  { id: 3, name: 'Блютуз-навушники', price: '1299 грн', description: 'Активне шумозаглушення, 20 годин' },
  { id: 4, name: 'Пляшка для води', price: '199 грн', description: 'Нержавіюча сталь, 750 мл' },
];


const productsContainer = document.getElementById('productsContainer');
const searchInput = document.getElementById('searchInput');

let compiledTemplate = null; 

async function loadTemplate(path = 'src/template.hbs') {
  try {
    const resp = await fetch(path);
    if (!resp.ok) throw new Error('Не вдалося завантажити шаблон: ' + resp.status);
    const text = await resp.text();
    return Handlebars.compile(text);
  } catch (err) {
    console.error(err);
    productsContainer.innerHTML = `<p style="color:red">Помилка при завантаженні шаблону.</p>`;
    return null;
  }
}

function renderProducts(products) {
  if (!compiledTemplate) {
    productsContainer.innerHTML = '<p>Шаблон не завантажено.</p>';
    return;
  }
  const html = compiledTemplate({ products });
  productsContainer.innerHTML = html;
}

function filterProducts(query) {
  const q = query.trim().toLowerCase();
  if (!q) return productsData.slice();

  return productsData.filter(p => {
    return (
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      (p.price && p.price.toLowerCase().includes(q))
    );
  });
}


function debounce(fn, wait = 250) {
  let t;
  return function (...args) {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(this, args), wait);
  };
}


async function init() {
  compiledTemplate = await loadTemplate('src/template.hbs');
  if (!compiledTemplate) return;

  
  renderProducts(productsData);

 
  const onSearch = debounce((e) => {
    const q = e.target.value;
    const filtered = filterProducts(q);
    renderProducts(filtered);
  }, 180);

  searchInput.addEventListener('input', onSearch);
}

init();
