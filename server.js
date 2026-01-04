require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const Book = require('./models/Book');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Admin route
app.get('/admin', (req, res) => {
  res.sendFile(__dirname + '/public/admin.html');
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes

// Get all books
app.get('/api/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get books by category
app.get('/api/books/category/:category', async (req, res) => {
  try {
    const books = await Book.find({ category: req.params.category });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get books after year
app.get('/api/books/year/:year', async (req, res) => {
  try {
    const books = await Book.find({ publishedYear: { $gt: parseInt(req.params.year) } });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add a new book
app.post('/api/books', async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400).json({ error: 'Invalid data provided' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Update book copies
app.patch('/api/books/:id/copies', async (req, res) => {
  try {
    const { action } = req.body; // 'increase' or 'decrease'
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    if (action === 'increase') {
      book.availableCopies += 1;
    } else if (action === 'decrease') {
      if (book.availableCopies - 1 < 0) {
        return res.status(400).json({ error: 'Invalid update: Negative stock not allowed' });
      }
      book.availableCopies -= 1;
    } else {
      return res.status(400).json({ error: 'Invalid action' });
    }

    await book.save();
    res.json(book);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update book category
app.patch('/api/books/:id/category', async (req, res) => {
  try {
    const { category } = req.body;
    const book = await Book.findByIdAndUpdate(req.params.id, { category }, { new: true, runValidators: true });
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    res.json(book);
  } catch (error) {
    if (error.name === 'ValidationError') {
      res.status(400).json({ error: 'Invalid data provided' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Delete book
app.delete('/api/books/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    if (book.availableCopies > 0) {
      return res.status(400).json({ error: 'Cannot delete book with available copies' });
    }
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: 'Book deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Seed database
app.post('/api/seed', async (req, res) => {
  try {
    const books = [
      { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', publishedYear: 1925, availableCopies: 3 },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', publishedYear: 1960, availableCopies: 5 },
      { title: '1984', author: 'George Orwell', category: 'Dystopian', publishedYear: 1949, availableCopies: 2 },
      { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Romance', publishedYear: 1813, availableCopies: 4 },
      { title: 'The Catcher in the Rye', author: 'J.D. Salinger', category: 'Fiction', publishedYear: 1951, availableCopies: 1 },
      { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', category: 'Fantasy', publishedYear: 1997, availableCopies: 6 },
      { title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fantasy', publishedYear: 1937, availableCopies: 3 },
      { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Non-Fiction', publishedYear: 2014, availableCopies: 2 },
      { title: 'The Alchemist', author: 'Paulo Coelho', category: 'Fiction', publishedYear: 1988, availableCopies: 4 },
      { title: 'Atomic Habits', author: 'James Clear', category: 'Self-Help', publishedYear: 2018, availableCopies: 7 },
      { title: 'Dune', author: 'Frank Herbert', category: 'Science Fiction', publishedYear: 1965, availableCopies: 3 }
    ];
    await Book.insertMany(books);
    res.json({ message: 'Database seeded successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Admin routes
app.get('/api/admin/stats', async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const categories = await Book.distinct('category');
    const averagePublishedYear = await Book.aggregate([
      { $group: { _id: null, avgYear: { $avg: '$publishedYear' } } }
    ]);
    const lowStockBooks = await Book.countDocuments({ availableCopies: { $lt: 3 } });
    const oldBooks = await Book.countDocuments({ publishedYear: { $lt: 1950 } });

    res.json({
      totalBooks,
      categories: categories.length,
      averagePublishedYear: Math.round(averagePublishedYear[0]?.avgYear || 0),
      lowStockBooks,
      oldBooks
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/backup', async (req, res) => {
  try {
    const books = await Book.find();
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="library_backup.json"');
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/admin/clear', async (req, res) => {
  try {
    await Book.deleteMany({});
    res.json({ message: 'All books cleared from database' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/admin/query/:type', async (req, res) => {
  try {
    let query = {};
    if (req.params.type === 'lowStock') {
      query = { availableCopies: { $lt: 3 } };
    } else if (req.params.type === 'oldBooks') {
      query = { publishedYear: { $lt: 1950 } };
    } else if (req.params.type === 'popularCategories') {
      const result = await Book.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]);
      return res.json(result);
    }
    const books = await Book.find(query);
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/bulk/increase-fiction', async (req, res) => {
  try {
    await Book.updateMany({ category: 'Fiction' }, { $inc: { availableCopies: 1 } });
    res.json({ message: 'Increased copies for all Fiction books' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.patch('/api/admin/bulk/change-category', async (req, res) => {
  try {
    await Book.updateMany({ category: 'Dystopian' }, { category: 'Science Fiction' });
    res.json({ message: 'Changed all Dystopian books to Science Fiction' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/add-examples', async (req, res) => {
  try {
    const exampleBooks = [
      { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', category: 'Fantasy', publishedYear: 1954, availableCopies: 5 },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', publishedYear: 1960, availableCopies: 4 },
      { title: '1984', author: 'George Orwell', category: 'Dystopian', publishedYear: 1949, availableCopies: 3 },
      { title: 'The Catcher in the Rye', author: 'J.D. Salinger', category: 'Fiction', publishedYear: 1951, availableCopies: 2 }
    ];
    await Book.insertMany(exampleBooks);
    res.json({ message: 'Example books added successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
