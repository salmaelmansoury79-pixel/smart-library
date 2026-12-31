const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

let books = [
  { id: '1', title: 'Python pratique', author: 'A. Karim', category: 'Informatique', totalCopies: 3 },
  { id: '2', title: 'Réseaux', author: 'M. Alami', category: 'Informatique', totalCopies: 2 },
  { id: '3', title: 'Algèbre linéaire', author: 'S. Benali', category: 'Mathématiques', totalCopies: 4 },
  { id: '4', title: 'React Native Guide', author: 'Y. Mansouri', category: 'Informatique', totalCopies: 2 },
  { id: '5', title: 'DevOps Essentiel', author: 'K. Idrissi', category: 'Informatique', totalCopies: 3 },
  { id: '6', title: 'Probabilités', author: 'N. Tazi', category: 'Mathématiques', totalCopies: 2 },
  { id: '7', title: 'Bases de données', author: 'H. Bennis', category: 'Informatique', totalCopies: 3 },
  { id: '8', title: 'Architecture Logicielle', author: 'O. Fassi', category: 'Informatique', totalCopies: 1 },
];

let loans = [
  // Scénario de référence: Python pratique (id 1) a 3 copies, 2 empruntées -> 1 dispo
  { id: 'l1', bookId: '1', bookTitle: 'Python pratique', borrower: 'Ahmed', loanDate: '2026-12-05', returnDate: null },
  { id: 'l2', bookId: '1', bookTitle: 'Python pratique', borrower: 'Sara', loanDate: '2026-12-06', returnDate: null },
  { id: 'l3', bookId: '2', bookTitle: 'Réseaux', borrower: 'Youssef', loanDate: '2026-12-06', returnDate: null },
  { id: 'l4', bookId: '3', bookTitle: 'Algèbre linéaire', borrower: 'Salma', loanDate: '2026-12-01', returnDate: '2026-12-04' },
];

const getBookWithStats = (book) => {
  const activeLoans = loans.filter(l => l.bookId === book.id && !l.returnDate).length;
  return { ...book, activeLoans, availableCopies: book.totalCopies - activeLoans };
};

// GET all books
app.get('/books', (req, res) => {
  res.json(books.map(getBookWithStats));
});

// GET single book
app.get('/books/:id', (req, res) => {
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Livre introuvable' });
  res.json(getBookWithStats(book));
});

// POST create book
app.post('/books', (req, res) => {
  const { title, author, category, totalCopies } = req.body;
  if (!title || !author || !category || totalCopies < 1) {
    return res.status(400).json({ error: 'Champs invalides' });
  }
  const newBook = { id: Date.now().toString(), title, author, category, totalCopies: Number(totalCopies) };
  books.push(newBook);
  res.status(201).json(getBookWithStats(newBook));
});

// PUT update book
app.put('/books/:id', (req, res) => {
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Livre introuvable' });
  const activeLoans = loans.filter(l => l.bookId === book.id && !l.returnDate).length;
  const { title, author, category, totalCopies } = req.body;
  if (totalCopies !== undefined && Number(totalCopies) < activeLoans) {
    return res.status(400).json({ error: 'Impossible de réduire le total sous le nombre d\'emprunts actifs' });
  }
  if (title) book.title = title;
  if (author) book.author = author;
  if (category) book.category = category;
  if (totalCopies !== undefined) book.totalCopies = Number(totalCopies);
  res.json(getBookWithStats(book));
});

// DELETE book
app.delete('/books/:id', (req, res) => {
  const book = books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ error: 'Livre introuvable' });
  const activeLoans = loans.filter(l => l.bookId === book.id && !l.returnDate).length;
  if (activeLoans > 0) {
    return res.status(400).json({ error: 'Suppression refusée: emprunt actif en cours' });
  }
  books = books.filter(b => b.id !== req.params.id);
  res.json({ message: 'Livre supprimé' });
});

// GET loans
app.get('/loans', (req, res) => res.json(loans));

// POST borrow book
app.post('/loans', (req, res) => {
  const { bookId, borrower } = req.body;
  const book = books.find(b => b.id === bookId);
  if (!book) return res.status(404).json({ error: 'Livre introuvable' });
  const stats = getBookWithStats(book);
  if (stats.availableCopies <= 0) {
    return res.status(400).json({ error: 'Aucun exemplaire disponible' });
  }
  const newLoan = {
    id: 'l' + Date.now(),
    bookId: book.id,
    bookTitle: book.title,
    borrower: borrower || 'Étudiant Anonyme',
    loanDate: new Date().toISOString().split('T')[0],
    returnDate: null
  };
  loans.unshift(newLoan);
  res.status(201).json(newLoan);
});

// PATCH return book
app.patch('/loans/:id/return', (req, res) => {
  const loan = loans.find(l => l.id === req.params.id);
  if (!loan) return res.status(404).json({ error: 'Emprunt introuvable' });
  if (loan.returnDate) {
    return res.status(400).json({ error: 'Ce livre a déjà été retourné' });
  }
  loan.returnDate = new Date().toISOString().split('T')[0];
  res.json(loan);
});
// GET health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', booksCount: books.length, loansCount: loans.length });
});

const PORT = 3000;
app.listen(PORT, () => console.log(`SmartLibrary API running on http://localhost:${PORT}`));