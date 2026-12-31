export interface Book {
  id: string;
  title: string;
  author: string;
  category: string;
  totalCopies: number;
  activeLoans: number;
  availableCopies: number;
}

export interface BookInput {
  title: string;
  author: string;
  category: string;
  totalCopies: number;
}

export interface Loan {
  id: string;
  bookId: string;
  bookTitle: string;
  borrower: string;
  loanDate: string;
  returnDate: string | null;
}