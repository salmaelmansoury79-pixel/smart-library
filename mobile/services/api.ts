import { Book, BookInput, Loan } from '../types';

export const API_URL = 'http://192.168.0.103:3000';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Erreur serveur (${response.status})`);
  }

  return data as T;
}

export const api = {
  getBooks: () => request<Book[]>('/books'),
  getBookById: (id: string) => request<Book>(`/books/${id}`),
  createBook: (payload: BookInput) =>
    request<Book>('/books', { method: 'POST', body: JSON.stringify(payload) }),
  updateBook: (id: string, payload: BookInput) =>
    request<Book>(`/books/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteBook: (id: string) =>
    request<{ message: string }>(`/books/${id}`, { method: 'DELETE' }),

  getLoans: () => request<Loan[]>('/loans'),
  borrowBook: (bookId: string, borrower: string) =>
    request<Loan>('/loans', {
      method: 'POST',
      body: JSON.stringify({ bookId, borrower }),
    }),
  returnLoan: (loanId: string) =>
    request<Loan>(`/loans/${loanId}/return`, { method: 'PATCH' }),
};