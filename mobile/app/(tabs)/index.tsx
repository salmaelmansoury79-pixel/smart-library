import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatCard } from '../../components/StatCard';
import { StateMessage } from '../../components/StateMessage';
import { api } from '../../services/api';
import { Book, Loan } from '../../types';
import { computeLibraryStats } from '../../utils/libraryHelpers';

export default function HomeScreen() {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [booksData, loansData] = await Promise.all([
        api.getBooks(),
        api.getLoans(),
      ]);
      setBooks(booksData);
      setLoans(loansData);
    } catch (err: any) {
      setError(err.message || 'Impossible de contacter le serveur.');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  if (loading || error) {
    return (
      <View style={styles.container}>
        <StateMessage loading={loading} error={error} onRetry={loadData} />
      </View>
    );
  }

  const stats = computeLibraryStats(books, loans);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.title}>Smart Library</Text>
      <Text style={styles.subtitle}>
        Tableau de bord de la bibliothèque universitaire
      </Text>

      <View style={styles.grid}>
        <StatCard label="Livres au catalogue" value={stats.totalBooks} color="#1D4ED8" />
        <StatCard label="Exemplaires dispo." value={stats.availableCopies} color="#15803D" />
        <StatCard label="Emprunts actifs" value={stats.activeLoansCount} color="#D97706" />
        <StatCard label="Retours enregistrés" value={stats.returnedLoansCount} color="#4B5563" />
      </View>

      <View style={styles.summaryBox}>
        <Text style={styles.summaryTitle}>Capacité totale</Text>
        <Text style={styles.summaryText}>
          {stats.availableCopies} exemplaires disponibles sur {stats.totalCopies} au total.
        </Text>
      </View>

      <Pressable
        style={styles.primaryBtn}
        onPress={() => router.push('/(tabs)/catalogue')}
      >
        <Text style={styles.primaryBtnText}>Consulter le catalogue</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryBtn}
        onPress={() => router.push('/books/form')}
      >
        <Text style={styles.secondaryBtnText}>+ Ajouter un nouveau livre</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  subtitle: { fontSize: 14, color: '#6B7280', marginTop: 4, marginBottom: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  summaryBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
    marginBottom: 20,
  },
  summaryTitle: { fontSize: 15, fontWeight: '700', color: '#111827' },
  summaryText: { fontSize: 14, color: '#4B5563', marginTop: 4 },
  primaryBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 15 },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1D4ED8',
  },
  secondaryBtnText: { color: '#1D4ED8', fontWeight: '700', fontSize: 15 },
});