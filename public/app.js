const API_BASE = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
  // Seed database
  document.getElementById('seedBtn').addEventListener('click', seedDatabase);

  // Load all books
  document.getElementById('loadBooksBtn').addEventListener('click', loadAllBooks);

  // Filter by category
  document.getElementById('filterCategoryBtn').addEventListener('click', filterByCategory);

  // Filter by year
  document.getElementById('filterYearBtn').addEventListener('click', filterByYear);

  // Add book form
  document.getElementById('addBookForm').addEventListener('submit', addBook);

  // Update copies
  document.getElementById('increaseCopiesBtn').addEventListener('click', () => updateCopies('increase'));
  document.getElementById('decreaseCopiesBtn').addEventListener('click', () => updateCopies('decrease'));

  // Update category
  document.getElementById('updateCategoryBtn').addEventListener('click', updateCategory);

  // Delete book
  document.getElementById('deleteBookBtn').addEventListener('click', deleteBook);
});

async function seedDatabase() {
  try {
    const response = await fetch(`${API_BASE}/seed`, { method: 'POST' });
    const data = await response.json();
    showMessage(data.message, response.ok);
  } catch (error) {
    showMessage('Error seeding database', false);
  }
}

async function loadAllBooks() {
  try {
    const response = await fetch(`${API_BASE}/books`);
    const books = await response.json();
    displayBooks(books);
  } catch (error) {
    showMessage('Error loading books', false);
  }
}

async function filterByCategory() {
  const category = document.getElementById('categoryFilter').value;
  if (!category) {
    loadAllBooks();
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/books/category/${category}`);
    const books = await response.json();
    displayBooks(books);
  } catch (error) {
    showMessage('Error filtering books', false);
  }
}

async function filterByYear() {
  const year = document.getElementById('yearFilter').value;
  if (!year) {
    loadAllBooks();
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/books/year/${year}`);
    const books = await response.json();
    displayBooks(books);
  } catch (error) {
    showMessage('Error filtering books', false);
  }
}

async function addBook(event) {
  event.preventDefault();
  const bookData = {
    title: document.getElementById('title').value,
    author: document.getElementById('author').value,
    category: document.getElementById('category').value,
    publishedYear: parseInt(document.getElementById('publishedYear').value),
    availableCopies: parseInt(document.getElementById('availableCopies').value)
  };

  try {
    const response = await fetch(`${API_BASE}/books`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bookData)
    });
    const data = await response.json();
    if (response.ok) {
      showMessage('Book added successfully', true);
      document.getElementById('addBookForm').reset();
      loadAllBooks();
    } else {
      showMessage(data.error, false);
    }
  } catch (error) {
    showMessage('Error adding book', false);
  }
}

async function updateCopies(action) {
  const bookId = document.getElementById('updateBookId').value;
  if (!bookId) {
    showMessage('Please enter a book ID', false);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/books/${bookId}/copies`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action })
    });
    const data = await response.json();
    if (response.ok) {
      showMessage(`Copies ${action}d successfully`, true);
      loadAllBooks();
    } else {
      showMessage(data.error, false);
    }
  } catch (error) {
    showMessage('Error updating copies', false);
  }
}

async function updateCategory() {
  const bookId = document.getElementById('updateBookId').value;
  const category = document.getElementById('newCategory').value;
  if (!bookId || !category) {
    showMessage('Please enter book ID and new category', false);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/books/${bookId}/category`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category })
    });
    const data = await response.json();
    if (response.ok) {
      showMessage('Category updated successfully', true);
      loadAllBooks();
    } else {
      showMessage(data.error, false);
    }
  } catch (error) {
    showMessage('Error updating category', false);
  }
}

async function deleteBook() {
  const bookId = document.getElementById('updateBookId').value;
  if (!bookId) {
    showMessage('Please enter a book ID', false);
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/books/${bookId}`, { method: 'DELETE' });
    const data = await response.json();
    if (response.ok) {
      showMessage(data.message, true);
      loadAllBooks();
    } else {
      showMessage(data.error, false);
    }
  } catch (error) {
    showMessage('Error deleting book', false);
  }
}

function displayBooks(books) {
  const booksList = document.getElementById('booksList');
  booksList.innerHTML = '';

  if (books.length === 0) {
    booksList.innerHTML = '<p>No books found.</p>';
    return;
  }

  books.forEach(book => {
    const bookDiv = document.createElement('div');
    bookDiv.className = 'book-item';
    bookDiv.innerHTML = `
      <h3>${book.title}</h3>
      <p><strong>Author:</strong> ${book.author}</p>
      <p><strong>Category:</strong> ${book.category}</p>
      <p><strong>Published Year:</strong> ${book.publishedYear}</p>
      <p><strong>Available Copies:</strong> ${book.availableCopies}</p>
      <p><strong>ID:</strong> ${book._id}</p>
    `;
    booksList.appendChild(bookDiv);
  });
}

function showMessage(message, isSuccess) {
  const messageDiv = document.getElementById('message');
  messageDiv.textContent = message;
  messageDiv.className = isSuccess ? 'success' : 'error';
  messageDiv.style.display = 'block';
  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}
