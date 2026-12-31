import { Book, Loan } from '../types';

export const BOOK_CATEGORIES = [
  'Informatique',
  'Mathématiques',
  'Physique',
  'Littérature',
];

export function computeLibraryStats(books: Book[], loans: Loan[]) {
  const totalBooks = books.length;
  const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
  const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);
  const activeLoansCount = loans.filter((l) => !l.returnDate).length;
  const returnedLoansCount = loans.filter((l) => l.returnDate !== null).length;

  return {
    totalBooks,
    totalCopies,
    availableCopies,
    activeLoansCount,
    returnedLoansCount,
  };
}

export function filterBooks(
  books: Book[],
  searchQuery: string,
  selectedCategory: string,
  onlyAvailable: boolean
): Book[] {
  const q = searchQuery.trim().toLowerCase();
  return books.filter((book) => {
    const matchesSearch =
      !q ||
      book.title.toLowerCase().includes(q) ||
      book.author.toLowerCase().includes(q);
    const matchesCategory =
      selectedCategory === 'Toutes' || book.category === selectedCategory;
    const matchesAvailability = !onlyAvailable || book.availableCopies > 0;

    return matchesSearch && matchesCategory && matchesAvailability;
  });
}

export function validateBookForm(
  title: string,
  author: string,
  category: string,
  totalCopiesStr: string
): string | null {
  if (!title.trim()) return 'Le titre est obligatoire.';
  if (!author.trim()) return "L'auteur est obligatoire.";
  if (!category.trim()) return 'La catégorie est obligatoire.';
  const copies = Number(totalCopiesStr);
  if (!Number.isInteger(copies) || copies < 1) {
    return "Le nombre d'exemplaires doit être un entier supérieur ou égal à 1.";
  }
  return null;
}