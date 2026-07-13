const STORAGE_KEY = 'myLibrary';

let myLibrary = [];

function Book(title, author, pages, read) {
  this.id = crypto.randomUUID();
  this.title = title;
  this.author = author;
  this.pages = pages;
  this.read = read;
}

// Metode e prototipit - ndryshon statusin e leximit te nje instance te vetme te librit.
Book.prototype.toggleRead = function () {
  this.read = !this.read;
};

function saveLibrary() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(myLibrary));
}

function loadLibrary() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return [];

  try {
  // localStorage i ruan vetem te dhena te thjeshta, prandaj objektet e
  // lexuara humbasin prototipin e Book (toggleRead etj.). Rikrijo
  // instancat e verteta te Book, duke ruajtur id-ne origjinale te
  // secilit liber ne vend qe te gjenerosh nje te re.
    const rawBooks = JSON.parse(stored);
    return rawBooks.map((raw) => {
      const book = new Book(raw.title, raw.author, raw.pages, raw.read);
      book.id = raw.id;
      return book;
    });
  } catch {
    return [];
  }
}

function addBookToLibrary(title, author, pages, read) {
  const book = new Book(title, author, pages, read);
  myLibrary.push(book);
  saveLibrary();
  return book;
}

function removeBookFromLibrary(id) {
  const index = myLibrary.findIndex((book) => book.id === id);
  if (index !== -1) {
    myLibrary.splice(index, 1);
    saveLibrary();
  }
}

function findBook(id) {
  return myLibrary.find((book) => book.id === id);
}

// lexon te dhena prej myibrary dhe rinderton domin
const libraryGrid = document.getElementById('library-grid');
const emptyState = document.getElementById('empty-state');
const shelfStatus = document.getElementById('shelf-status');

function createBookCard(book) {
  const card = document.createElement('div');
  card.classList.add('book-card');
  card.dataset.id = book.id;

  const callNumber = document.createElement('p');
  callNumber.classList.add('call-number');
  callNumber.textContent = `#${book.id.slice(0, 8)}`;

  const title = document.createElement('h3');
  title.classList.add('book-title');
  title.textContent = book.title;

  const author = document.createElement('p');
  author.classList.add('book-author');
  author.textContent = `by ${book.author}`;

  const pages = document.createElement('p');
  pages.classList.add('book-pages');
  pages.textContent = `${book.pages} pages`;

  const stamp = document.createElement('span');
  stamp.classList.add('status-stamp', book.read ? 'read' : 'unread');
  stamp.textContent = book.read ? 'Read' : 'Not read';

  const actions = document.createElement('div');
  actions.classList.add('card-actions');

  const toggleBtn = document.createElement('button');
  toggleBtn.classList.add('btn-text');
  toggleBtn.textContent = book.read ? 'Mark as unread' : 'Mark as read';
  toggleBtn.addEventListener('click', () => {
    findBook(book.id).toggleRead();
    saveLibrary();
    renderLibrary();
  });

  const removeBtn = document.createElement('button');
  removeBtn.classList.add('btn-text');
  removeBtn.textContent = 'Remove';
  removeBtn.addEventListener('click', () => {
    removeBookFromLibrary(book.id);
    renderLibrary();
  });

  actions.append(toggleBtn, removeBtn);
  card.append(callNumber, title, author, pages, stamp, actions);
  return card;
}

function renderLibrary() {
  libraryGrid.innerHTML = '';

  if (myLibrary.length === 0) {
    emptyState.hidden = false;
  } else {
    emptyState.hidden = true;
    myLibrary.forEach((book) => libraryGrid.appendChild(createBookCard(book)));
  }

  shelfStatus.textContent =
    myLibrary.length === 0
      ? 'Catalog · 0 volumes'
      : `Catalog · ${myLibrary.length} volume${myLibrary.length === 1 ? '' : 's'}`;
}

// ---- Forma / Shkrim dialogu ---------------------

const dialog = document.getElementById('book-dialog');
const newBookBtn = document.getElementById('new-book-btn');
const cancelBtn = document.getElementById('cancel-btn');
const bookForm = document.getElementById('book-form');

newBookBtn.addEventListener('click', () => {
  bookForm.reset();
  dialog.showModal();
});

cancelBtn.addEventListener('click', () => {
  dialog.close();
});

bookForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const title = document.getElementById('title').value.trim();
  const author = document.getElementById('author').value.trim();
  const pages = Number(document.getElementById('pages').value);
  const read = document.getElementById('read').checked;

  if (!title || !author || !pages) return;

  addBookToLibrary(title, author, pages, read);
  renderLibrary();
  bookForm.reset();
  dialog.close();
});

// lexoj dhenat e ruajtura heren e fundit, shtoj librat heren e pare qe fillon app

myLibrary = loadLibrary();

if (myLibrary.length === 0) {
  addBookToLibrary('The Odyssey', 'Homer', 384, true);
  addBookToLibrary('Dune', 'Frank Herbert', 412, false);
  addBookToLibrary('Kite Runner', 'Khaled Hosseini', 371, true);
}

renderLibrary();