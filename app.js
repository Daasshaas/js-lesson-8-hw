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