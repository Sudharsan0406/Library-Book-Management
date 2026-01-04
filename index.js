require('dotenv').config();
const mongoose = require('mongoose');
const Book = require('./models/Book');

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Insert at least 7 books
    const books = [
      { title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', category: 'Fiction', publishedYear: 1925, availableCopies: 3 },
      { title: 'To Kill a Mockingbird', author: 'Harper Lee', category: 'Fiction', publishedYear: 1960, availableCopies: 5 },
      { title: '1984', author: 'George Orwell', category: 'Dystopian', publishedYear: 1949, availableCopies: 2 },
      { title: 'Pride and Prejudice', author: 'Jane Austen', category: 'Romance', publishedYear: 1813, availableCopies: 4 },
      { title: 'The Catcher in the Rye', author: 'J.D. Salinger', category: 'Fiction', publishedYear: 1951, availableCopies: 1 },
      { title: 'Harry Potter and the Philosopher\'s Stone', author: 'J.K. Rowling', category: 'Fantasy', publishedYear: 1997, availableCopies: 6 },
      { title: 'The Hobbit', author: 'J.R.R. Tolkien', category: 'Fantasy', publishedYear: 1937, availableCopies: 3 },
      { title: 'Sapiens', author: 'Yuval Noah Harari', category: 'Non-Fiction', publishedYear: 2014, availableCopies: 2 }
    ];
    await Book.insertMany(books);
    console.log('Books inserted successfully');

    // Read operations
    // All books
    const allBooks = await Book.find();
    console.log('All books:', allBooks.length);

    // Books by category
    const fictionBooks = await Book.find({ category: 'Fiction' });
    console.log('Fiction books:', fictionBooks.length);

    // Books after year 2015
    const recentBooks = await Book.find({ publishedYear: { $gt: 2015 } });
    console.log('Books after 2015:', recentBooks.length);

    // Update operations
    // Increase copies
    const bookToIncrease = await Book.findOne({ title: 'The Great Gatsby' });
    if (!bookToIncrease) throw new Error('Book not found for increase copies');
    bookToIncrease.availableCopies += 1;
    await bookToIncrease.save();
    console.log('Increased copies for The Great Gatsby');

    // Change category
    const bookToChange = await Book.findOne({ title: '1984' });
    if (!bookToChange) throw new Error('Book not found for change category');
    bookToChange.category = 'Science Fiction';
    await bookToChange.save();
    console.log('Changed category for 1984');

    // Decrease copies (with check for negative)
    const bookToDecrease = await Book.findOne({ title: 'To Kill a Mockingbird' });
    if (!bookToDecrease) throw new Error('Book not found for decrease copies');
    if (bookToDecrease.availableCopies - 1 < 0) throw new Error('Invalid update: Negative stock not allowed');
    bookToDecrease.availableCopies -= 1;
    await bookToDecrease.save();
    console.log('Decreased copies for To Kill a Mockingbird');

    // Delete operation
    // First, set copies to 0
    const bookToZero = await Book.findOne({ title: 'The Catcher in the Rye' });
    if (bookToZero) {
      bookToZero.availableCopies = 0;
      await bookToZero.save();
      // Then delete
      await Book.deleteOne({ _id: bookToZero._id });
      console.log('Deleted book with 0 copies');
    }

  } catch (error) {
    console.error('Error:', error.message);
    if (error.message.includes('Book not found')) {
      console.log('Error: Book not found');
    } else if (error.message.includes('Invalid update')) {
      console.log('Error: Invalid update - Negative stock prevention');
    } else if (error.name === 'ValidationError') {
      console.log('Error: Invalid data provided');
    } else {
      console.log('Other error occurred');
    }
  } finally {
    await mongoose.connection.close();
    console.log('Connection closed');
  }
}

main();
