const API_BASE = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
  // Statistics
  document.getElementById('statsBtn').addEventListener('click', loadStatistics);

  // Database operations
  document.getElementById('backupBtn').addEventListener('click', backupDatabase);
  document.getElementById('clearBtn').addEventListener('click', clearDatabase);

  // Queries
  document.getElementById('runQueryBtn').addEventListener('click', runQuery);

  // Bulk operations
  document.getElementById('bulkIncreaseBtn').addEventListener('click', bulkIncreaseFiction);
  document.getElementById('bulkCategoryBtn').addEventListener('click', bulkChangeCategory);

  // Add example data
  document.getElementById('addExampleBtn').addEventListener('click', addExampleData);
});

async function loadStatistics() {
  try {
    const response = await fetch(`${API_BASE}/admin/stats`);
    const stats = await response.json();
    const statsDiv = document.getElementById('stats');
    statsDiv.innerHTML = `
      <p><strong>Total Books:</strong> ${stats.totalBooks}</p>
      <p><strong>Categories:</strong> ${stats.categories}</p>
      <p><strong>Average Published Year:</strong> ${stats.averagePublishedYear}</p>
      <p><strong>Low Stock Books (< 3 copies):</strong> ${stats.lowStockBooks}</p>
      <p><strong>Books Before 1950:</strong> ${stats.oldBooks}</p>
    `;
  } catch (error) {
    showMessage('Error loading statistics', false);
  }
}

async function backupDatabase() {
  try {
    const response = await fetch(`${API_BASE}/admin/backup`);
    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `library_backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showMessage('Database backup downloaded', true);
    } else {
      showMessage('Error creating backup', false);
    }
  } catch (error) {
    showMessage('Error backing up database', false);
  }
}

async function clearDatabase() {
  if (!confirm('Are you sure you want to clear all books from the database? This action cannot be undone.')) {
    return;
  }
  try {
    const response = await fetch(`${API_BASE}/admin/clear`, { method: 'DELETE' });
    const data = await response.json();
    showMessage(data.message, response.ok);
  } catch (error) {
    showMessage('Error clearing database', false);
  }
}

async function runQuery() {
  const queryType = document.getElementById('queryType').value;
  try {
    const response = await fetch(`${API_BASE}/admin/query/${queryType}`);
    const results = await response.json();
    displayQueryResults(results, queryType);
  } catch (error) {
    showMessage('Error running query', false);
  }
}

function displayQueryResults(results, type) {
  const resultsDiv = document.getElementById('queryResults');
  resultsDiv.innerHTML = '';

  if (type === 'popularCategories') {
    resultsDiv.innerHTML = '<h3>Books by Category Count</h3>';
    results.forEach(cat => {
      resultsDiv.innerHTML += `<p><strong>${cat._id}:</strong> ${cat.count} books</p>`;
    });
  } else {
    resultsDiv.innerHTML = `<h3>Query Results (${results.length} books)</h3>`;
    results.forEach(book => {
      const bookDiv = document.createElement('div');
      bookDiv.className = 'book-item';
      bookDiv.innerHTML = `
        <h4>${book.title}</h4>
        <p><strong>Author:</strong> ${book.author}</p>
        <p><strong>Category:</strong> ${book.category}</p>
        <p><strong>Published Year:</strong> ${book.publishedYear}</p>
        <p><strong>Available Copies:</strong> ${book.availableCopies}</p>
      `;
      resultsDiv.appendChild(bookDiv);
    });
  }
}

async function bulkIncreaseFiction() {
  try {
    const response = await fetch(`${API_BASE}/admin/bulk/increase-fiction`, { method: 'PATCH' });
    const data = await response.json();
    showMessage(data.message, response.ok);
  } catch (error) {
    showMessage('Error performing bulk operation', false);
  }
}

async function bulkChangeCategory() {
  try {
    const response = await fetch(`${API_BASE}/admin/bulk/change-category`, { method: 'PATCH' });
    const data = await response.json();
    showMessage(data.message, response.ok);
  } catch (error) {
    showMessage('Error performing bulk operation', false);
  }
}

async function addExampleData() {
  try {
    const response = await fetch(`${API_BASE}/admin/add-examples`, { method: 'POST' });
    const data = await response.json();
    showMessage(data.message, response.ok);
  } catch (error) {
    showMessage('Error adding example data', false);
  }
}

function showMessage(message, isSuccess) {
  const messageDiv = document.getElementById('dbMessage');
  messageDiv.textContent = message;
  messageDiv.className = isSuccess ? 'success' : 'error';
  messageDiv.style.display = 'block';
  setTimeout(() => {
    messageDiv.style.display = 'none';
  }, 5000);
}
