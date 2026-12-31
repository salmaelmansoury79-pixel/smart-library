import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Loan } from '../types';

interface LoanCardProps {
  loan: Loan;
  onReturn?: (loanId: string) => void;
  submitting?: boolean;
}

export function LoanCard({ loan, onReturn, submitting }: LoanCardProps) {
  const isActive = !loan.returnDate;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{loan.bookTitle}</Text>
      <Text style={styles.meta}>Emprunteur : {loan.borrower}</Text>
      <Text style={styles.meta}>Emprunté le : {loan.loanDate}</Text>
      {loan.returnDate ? (
        <Text style={styles.returnedText}>Retourné le : {loan.returnDate}</Text>
      ) : (
        onReturn && (
          <Pressable
            style={[styles.button, submitting && styles.buttonDisabled]}
            onPress={() => onReturn(loan.id)}
            disabled={submitting}
          >
            <Text style={styles.buttonText}>
              {submitting ? 'Enregistrement...' : 'Enregistrer le retour'}
            </Text>
          </Pressable>
        )
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  meta: {
    fontSize: 13,
    color: '#4B5563',
    marginBottom: 2,
  },
  returnedText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#15803D',
    marginTop: 4,
  },
  button: {
    marginTop: 10,
    backgroundColor: '#1D4ED8',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 14,
  },
});